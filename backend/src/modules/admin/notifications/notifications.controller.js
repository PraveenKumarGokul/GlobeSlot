const notificationService = require("./notifications.service");

async function listNotifications(req, res, next) {
  try {
    const { limit, offset, category, unreadOnly } = req.query;
    const result = await notificationService.getUserNotifications(req.user, {
      limit,
      offset,
      category,
      unreadOnly: unreadOnly === "true",
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function createActivityNotification(req, res, next) {
  try {
    const role = String(req.user?.role || req.user?.user?.role || "").toUpperCase();
    if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
      return res.status(403).json({ message: "Only administrators can create admin activity notifications." });
    }

    const userId = req.user?.id || req.user?.dbUser?.id;
    if (!userId) {
      return res.status(401).json({ message: "An authenticated administrator account is required." });
    }

    const { title, message, actionUrl, entityType, category, severity, metadata } = req.body || {};
    const validDestination = role === "ADMIN"
      ? actionUrl?.startsWith("/admin/")
      : actionUrl?.startsWith("/super-admin/") || actionUrl === "/admin/services";
    const isSafeActionUrl = typeof actionUrl === "string" &&
      actionUrl.startsWith("/") &&
      !actionUrl.startsWith("//") &&
      !actionUrl.includes("..") &&
      validDestination;

    if (!title || typeof title !== "string" || !message || typeof message !== "string" || !isSafeActionUrl) {
      return res.status(400).json({ message: "A title, message, and valid admin destination are required." });
    }

    const notification = await notificationService.createNotification({
      userId,
      title: title.slice(0, 255),
      message: message.slice(0, 1000),
      actionUrl,
      entityType: typeof entityType === "string" ? entityType.slice(0, 100) : "ADMIN_ACTIVITY",
      category: typeof category === "string" ? category.slice(0, 100) : "Admin Activity",
      type: "admin_activity",
      severity: ["info", "success", "warning", "error"].includes(severity) ? severity : "success",
      metadata: {
        source: "admin-dashboard",
        ...(metadata && typeof metadata === "object" && !Array.isArray(metadata) ? metadata : {}),
      },
    });

    return res.status(201).json({ notification });
  } catch (error) {
    next(error);
  }
}

async function markNotificationAsRead(req, res, next) {
  try {
    const { id } = req.params;
    const result = await notificationService.markAsRead(id, req.user);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function markAllNotificationsAsRead(req, res, next) {
  try {
    const result = await notificationService.markAllAsRead(req.user);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function deleteNotification(req, res, next) {
  try {
    const { id } = req.params;
    const result = await notificationService.deleteNotification(id, req.user);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

function streamNotifications(req, res) {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  res.write("data: " + JSON.stringify({ type: "CONNECTED" }) + "\n\n");

  const onNotification = (notification) => {
    if (notificationService.canUserReceive(notification, req.user) && !res.writableEnded) {
      res.write("data: " + JSON.stringify({ type: "NOTIFICATION", data: notification }) + "\n\n");
    }
  };

  const onTenantEvent = (event) => {
    const role = String(req.user?.role || "").toUpperCase();
    const businessId = req.user?.businessId || req.user?.tenant?.business?.id;
    if (["BUSINESS", "TENANT_ADMIN", "STAFF"].includes(role) && event.businessId === businessId && !res.writableEnded) {
      res.write("data: " + JSON.stringify({ type: event.type, data: event.data }) + "\n\n");
    }
  };

  notificationService.notificationBroker.on("notification", onNotification);
  notificationService.notificationBroker.on("tenant-event", onTenantEvent);

  const heartbeatInterval = setInterval(() => {
    res.write(": heartbeat\n\n");
  }, 25000);

  req.on("close", () => {
    clearInterval(heartbeatInterval);
    notificationService.notificationBroker.removeListener("notification", onNotification);
    notificationService.notificationBroker.removeListener("tenant-event", onTenantEvent);
    res.end();
  });
}

module.exports = {
  listNotifications,
  createActivityNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  streamNotifications,
};
