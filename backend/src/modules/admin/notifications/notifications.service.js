const EventEmitter = require("events");
const prisma = require("../../../lib/prisma");

class NotificationBroker extends EventEmitter {}
const notificationBroker = new NotificationBroker();
notificationBroker.setMaxListeners(200);

const tenantEventQueue = [];
let isDispatchingTenantEvents = false;

function enqueueTenantEvent(event) {
  tenantEventQueue.push(event);
  if (isDispatchingTenantEvents) return;

  isDispatchingTenantEvents = true;
  const drain = () => {
    while (tenantEventQueue.length) {
      const nextEvent = tenantEventQueue.shift();
      try {
        notificationBroker.emit("tenant-event", nextEvent);
      } catch (error) {
        console.error("Tenant real-time event dispatch failed:", error.message);
      }
    }
    isDispatchingTenantEvents = false;
    if (tenantEventQueue.length) {
      isDispatchingTenantEvents = true;
      queueMicrotask(drain);
    }
  };

  queueMicrotask(drain);
}

async function createNotification(data) {
  try {
    const {
      userId = null,
      businessId = null,
      role = null,
      title,
      message,
      category = "General",
      type = "system",
      severity = "info",
      actionUrl = null,
      entityType = null,
      entityId = null,
      metadata = {},
      idempotencyKey = null,
    } = data;

    if (!title || !message) {
      throw new Error("Title and message are required for notification creation.");
    }

    if (idempotencyKey) {
      const existing = await prisma.notification.findUnique({
        where: { idempotencyKey },
      });
      if (existing) {
        return existing;
      }
    }

    const created = await prisma.notification.create({
      data: {
        userId: userId || undefined,
        businessId: businessId || undefined,
        role: role ? String(role).toUpperCase() : undefined,
        title,
        message,
        category,
        type,
        severity,
        actionUrl,
        entityType,
        entityId: entityId || undefined,
        metadata: metadata || {},
        idempotencyKey,
      },
    });

    const formatted = formatNotification(created);
    notificationBroker.emit("notification", formatted);
    return formatted;
  } catch (error) {
    if (error?.code === "P2002") {
      return await prisma.notification.findUnique({
        where: { idempotencyKey: data.idempotencyKey },
      });
    }
    throw error;
  }
}

function formatNotification(record) {
  if (!record) return null;
  return {
    id: record.id,
    userId: record.userId,
    businessId: record.businessId,
    role: record.role,
    title: record.title,
    message: record.message,
    category: record.category || "General",
    type: record.type || "system",
    severity: record.severity || "info",
    actionUrl: record.actionUrl,
    entityType: record.entityType,
    entityId: record.entityId,
    metadata: record.metadata || {},
    isRead: Boolean(record.readAt),
    read: Boolean(record.readAt),
    readAt: record.readAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

async function getUserNotifications(user, options = {}) {
  const { limit = 50, offset = 0, category, unreadOnly } = options;
  const userId = user?.id || null;
  const role = (user?.role || "").toUpperCase();
  const businessId = user?.businessId || user?.tenant?.business?.id || null;

  const orConditions = [];

  if (userId) {
    orConditions.push({ userId });
  }

  if (role === "SUPER_ADMIN") {
    orConditions.push({ role: "SUPER_ADMIN" });
    orConditions.push({ userId: null, businessId: null });
  } else if (role === "ADMIN") {
    orConditions.push({ role: "ADMIN" });
    if (businessId) {
      orConditions.push({ businessId, role: null });
    }
  } else if (role === "BUSINESS" || role === "TENANT_ADMIN") {
    if (businessId) {
      orConditions.push({ businessId });
    }
    orConditions.push({ role: "BUSINESS" }, { role: "TENANT_ADMIN" });
  } else if (role === "STAFF") {
    if (businessId) {
      orConditions.push({ businessId, role: "STAFF" });
    }
  }

  if (orConditions.length === 0) {
    orConditions.push({ userId: "00000000-0000-0000-0000-000000000000" });
  }

  const where = {
    OR: orConditions,
  };

  if (unreadOnly) {
    where.readAt = null;
  }

  if (category && category !== "All") {
    where.category = { equals: category, mode: "insensitive" };
  }

  const [records, totalCount, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: Math.min(Number(limit) || 50, 100),
      skip: Number(offset) || 0,
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({
      where: {
        ...where,
        readAt: null,
      },
    }),
  ]);

  return {
    notifications: records.map(formatNotification),
    totalCount,
    unreadCount,
  };
}

async function markAsRead(notificationId, user) {
  const userId = user?.id || null;
  const role = (user?.role || "").toUpperCase();
  const businessId = user?.businessId || user?.tenant?.business?.id || null;

  const notification = await prisma.notification.findUnique({
    where: { id: notificationId },
  });

  if (!notification) {
    const error = new Error("Notification not found.");
    error.statusCode = 404;
    throw error;
  }

  const isOwner =
    (notification.userId && notification.userId === userId) ||
    role === "SUPER_ADMIN" ||
    (notification.businessId && notification.businessId === businessId) ||
    (notification.role && notification.role === role);

  if (!isOwner) {
    const error = new Error("Access denied. You cannot modify this notification.");
    error.statusCode = 403;
    throw error;
  }

  const updated = await prisma.notification.update({
    where: { id: notificationId },
    data: { readAt: new Date() },
  });

  return formatNotification(updated);
}

async function markAllAsRead(user) {
  const userId = user?.id || null;
  const role = (user?.role || "").toUpperCase();
  const businessId = user?.businessId || user?.tenant?.business?.id || null;

  const orConditions = [];
  if (userId) orConditions.push({ userId });

  if (role === "SUPER_ADMIN") {
    orConditions.push({ role: "SUPER_ADMIN" });
    orConditions.push({ userId: null, businessId: null });
  } else if (role === "ADMIN") {
    orConditions.push({ role: "ADMIN" });
    if (businessId) {
      orConditions.push({ businessId, role: null });
    }
  } else if (role === "BUSINESS" || role === "TENANT_ADMIN") {
    if (businessId) {
      orConditions.push({ businessId });
    }
    orConditions.push({ role: "BUSINESS" }, { role: "TENANT_ADMIN" });
  } else if (role === "STAFF") {
    if (businessId) {
      orConditions.push({ businessId, role: "STAFF" });
    }
  }

  if (orConditions.length === 0) {
    return { count: 0 };
  }

  const result = await prisma.notification.updateMany({
    where: {
      OR: orConditions,
      readAt: null,
    },
    data: {
      readAt: new Date(),
    },
  });

  return { count: result.count };
}

async function deleteNotification(notificationId, user) {
  const userId = user?.id || null;
  const role = (user?.role || "").toUpperCase();
  const businessId = user?.businessId || user?.tenant?.business?.id || null;

  const notification = await prisma.notification.findUnique({
    where: { id: notificationId },
  });

  if (!notification) {
    const error = new Error("Notification not found.");
    error.statusCode = 404;
    throw error;
  }

  const isOwner =
    (notification.userId && notification.userId === userId) ||
    role === "SUPER_ADMIN" ||
    (notification.businessId && notification.businessId === businessId) ||
    (notification.role && notification.role === role);

  if (!isOwner) {
    const error = new Error("Access denied. You cannot delete this notification.");
    error.statusCode = 403;
    throw error;
  }

  await prisma.notification.delete({
    where: { id: notificationId },
  });

  return { success: true, id: notificationId };
}

function canUserReceive(notification, user) {
  if (!notification || !user) return false;
  const userId = user.id;
  const role = (user.role || "").toUpperCase();
  const businessId = user.businessId || user.tenant?.business?.id;

  if (notification.userId && notification.userId === userId) return true;
  if (role === "SUPER_ADMIN") return true;
  if (notification.role && notification.role === role) {
    if (!notification.businessId) return true;
    return notification.businessId === businessId;
  }
  if (notification.businessId && notification.businessId === businessId) return true;
  return false;
}

module.exports = {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  notificationBroker,
  enqueueTenantEvent,
  canUserReceive,
  formatNotification,
};
