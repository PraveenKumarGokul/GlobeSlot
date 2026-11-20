const prisma = require("../../../lib/prisma");
const notificationService = require("../../admin/notifications/notifications.service");
const { randomUUID } = require("node:crypto");

const statusValues = new Set(["Published", "Draft", "Scheduled", "Archived"]);
const priorityValues = new Set(["High", "Normal", "Low", "Critical"]);

function normalizeValue(value, allowedValues, field) {
  const normalized = String(value || "").trim().toLowerCase();
  const match = [...allowedValues].find((item) => item.toLowerCase() === normalized);
  if (!match) {
    const error = new Error(`${field} is invalid.`);
    error.statusCode = 400;
    throw error;
  }
  return match;
}

async function settleInBatches(tasks, batchSize = 50) {
  for (let index = 0; index < tasks.length; index += batchSize) {
    const results = await Promise.allSettled(
      tasks.slice(index, index + batchSize).map((task) => task()),
    );
    const failures = results.filter((result) => result.status === "rejected");
    if (failures.length) {
      console.error(`Announcement delivery batch had ${failures.length} failures.`);
    }
  }
}

async function validateAnnouncementAudience(recipientRoles, selectedTenantIds) {
  const validRoles = new Set(["ADMIN", "BUSINESS", "STAFF", "CUSTOMER"]);
  if (!Array.isArray(recipientRoles) || recipientRoles.some((role) => !validRoles.has(role))) {
    const error = new Error("Recipient roles must be ADMIN, BUSINESS, STAFF, or CUSTOMER.");
    error.statusCode = 400;
    throw error;
  }
  if (!Array.isArray(selectedTenantIds)) {
    const error = new Error("Selected workspace identifiers must be an array.");
    error.statusCode = 400;
    throw error;
  }
  if (selectedTenantIds.length) {
    const matchingTenants = await prisma.business.count({
      where: { id: { in: selectedTenantIds }, status: "ACTIVE" },
    });
    if (matchingTenants !== new Set(selectedTenantIds).size) {
      const error = new Error("One or more selected workspaces are unavailable.");
      error.statusCode = 400;
      throw error;
    }
  }
}

function formatDate(date) {
  if (!date) return "Just now";
  try {
    const d = new Date(date);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Just now";
  }
}

function calculateReach(target, tenantCount) {
  const norm = (target || "").toLowerCase();
  if (norm.includes("all") || norm.includes("workspace")) {
    return "100% of tenants";
  }
  if (norm.includes("clinic") || norm.includes("medical") || norm.includes("health")) {
    return "Clinics & Medical Tenants";
  }
  if (norm.includes("shop") || norm.includes("salon") || norm.includes("retail")) {
    return "Retail & Shops";
  }
  if (norm.includes("service") || norm.includes("desk")) {
    return "Service Desks";
  }
  if (tenantCount !== undefined && tenantCount > 0) {
    return `${tenantCount} targeted tenants`;
  }
  return `${target} tenants`;
}

function formatAnnouncement(ann) {
  if (!ann) return null;

  const displayCode = ann.announcementCode || `ANN-${ann.id.slice(0, 4).toUpperCase()}`;
  const priorityFormatted = ann.priority
    ? ann.priority.charAt(0).toUpperCase() + ann.priority.slice(1).toLowerCase()
    : "Normal";

  const now = new Date();
  let statusFormatted = ann.status
    ? ann.status.charAt(0).toUpperCase() + ann.status.slice(1).toLowerCase()
    : "Published";

  if (ann.status === "Scheduled" && ann.scheduledAt && new Date(ann.scheduledAt) > now) {
    statusFormatted = "Scheduled";
  } else if (ann.status !== "Draft" && ann.status !== "Archived" && ann.expiresAt && new Date(ann.expiresAt) <= now) {
    statusFormatted = "Archived";
  }

  return {
    id: displayCode,
    dbId: ann.id,
    announcementCode: displayCode,
    title: ann.title,
    description: ann.description || "",
    content: ann.content,
    target: ann.target || "All Workspaces",
    priority: priorityFormatted,
    status: statusFormatted,
    publishedAt: ann.publishedAt ? formatDate(ann.publishedAt) : (ann.status === "Draft" ? "Scheduled draft" : "Just now"),
    scheduledAt: ann.scheduledAt,
    expiresAt: ann.expiresAt,
    author: ann.authorName || "Super Admin",
    authorId: ann.authorId,
    reach: ann.reach || calculateReach(ann.target),
    announcementType: ann.announcementType || "OPERATIONAL",
    recipientRoles: Array.isArray(ann.recipientRoles) ? ann.recipientRoles : [],
    tenantTargeting: ann.tenantTargeting || "ALL",
    selectedTenantIds: Array.isArray(ann.selectedTenantIds) ? ann.selectedTenantIds : [],
    createdAt: ann.createdAt,
    updatedAt: ann.updatedAt,
  };
}

async function broadcastToTenants(announcement, actor) {
  if (!announcement || announcement.status !== "Published") return;

  const now = new Date();
  if (announcement.scheduledAt && new Date(announcement.scheduledAt) > now) {
    return;
  }
  if (announcement.expiresAt && new Date(announcement.expiresAt) <= now) {
    return;
  }

  try {
    let whereCondition = {};
    const normTarget = (announcement.target || "").toLowerCase();

    if (Array.isArray(announcement.selectedTenantIds) && announcement.selectedTenantIds.length > 0) {
      whereCondition = { id: { in: announcement.selectedTenantIds }, status: "ACTIVE" };
    } else if (normTarget.includes("clinic") || normTarget.includes("health")) {
      whereCondition = { type: "CLINIC", status: "ACTIVE" };
    } else if (normTarget.includes("shop") || normTarget.includes("salon")) {
      whereCondition = { type: "SALON", status: "ACTIVE" };
    } else if (normTarget.includes("service") || normTarget.includes("desk")) {
      whereCondition = { type: "OTHERS", status: "ACTIVE" };
    } else {
      whereCondition = { status: "ACTIVE" };
    }

    const [targetBusinesses, platformAdmins] = await Promise.all([
      prisma.business.findMany({
        where: whereCondition,
        select: { id: true, name: true },
      }),
      (announcement.recipientRoles || []).includes("ADMIN")
        ? prisma.user.findMany({ where: { role: "ADMIN", isActive: true }, select: { id: true } })
        : Promise.resolve([]),
    ]);

    const businessIds = targetBusinesses.map((business) => business.id);
    const recipientRoles = new Set(announcement.recipientRoles || []);
    const [members, customers] = await Promise.all([
      businessIds.length && (recipientRoles.has("BUSINESS") || recipientRoles.has("STAFF"))
        ? prisma.businessMember.findMany({
            where: {
              businessId: { in: businessIds },
              status: "ACTIVE",
              role: { in: [
                ...(recipientRoles.has("BUSINESS") ? ["OWNER"] : []),
                ...(recipientRoles.has("STAFF") ? ["STAFF"] : []),
              ] },
            },
            select: { userId: true, businessId: true, role: true },
          })
        : Promise.resolve([]),
      businessIds.length && recipientRoles.has("CUSTOMER")
        ? prisma.customer.findMany({
            where: { businessId: { in: businessIds } },
            select: { userId: true, businessId: true },
          })
        : Promise.resolve([]),
    ]);

    const businessNames = new Map(targetBusinesses.map((business) => [business.id, business.name]));
    const notificationJobs = [
      ...platformAdmins.map(({ id }) => ({ userId: id, role: "ADMIN", actionUrl: "/super-admin/announcements" })),
      ...members.map((member) => ({
        userId: member.userId,
        businessId: member.businessId,
        role: member.role === "OWNER" ? "BUSINESS" : "STAFF",
        actionUrl: "/admin/announcements",
      })),
      ...customers.map((customer) => ({
        userId: customer.userId,
        businessId: customer.businessId,
        role: "CUSTOMER",
        actionUrl: "/appointments",
      })),
    ];

    const existingActivities = businessIds.length
      ? await prisma.tenantActivity.findMany({
          where: {
            businessId: { in: businessIds },
            entityId: announcement.id,
            action: "ANNOUNCEMENT_BROADCAST",
          },
          select: { businessId: true },
        })
      : [];
    const activeBusinessIds = new Set(existingActivities.map((activity) => activity.businessId));
    const activityJobs = targetBusinesses
      .filter((business) => !activeBusinessIds.has(business.id))
      .map((business) => () => prisma.tenantActivity.create({
        data: {
          businessId: business.id,
          actorUserId: actor?.id || null,
          actorName: actor?.fullName || "Super Administrator",
          action: "ANNOUNCEMENT_BROADCAST",
          entityType: "ANNOUNCEMENT",
          entityId: announcement.id,
          summary: `Platform Notice: ${announcement.title.slice(0, 180)}`,
          details: {
            announcementId: announcement.id,
            code: announcement.announcementCode,
            title: announcement.title,
            priority: announcement.priority,
            target: announcement.target,
            content: announcement.content,
            recipientRoles: announcement.recipientRoles,
          },
        },
      }));
    const notificationTasks = notificationJobs.map((recipient) =>
      () => notificationService.createNotification({
        ...recipient,
        title: announcement.title,
        message: announcement.description || announcement.content,
        category: "Announcement",
        type: "announcement",
        severity: announcement.priority === "High" || announcement.priority === "Critical" ? "warning" : "info",
        entityType: "ANNOUNCEMENT",
        entityId: announcement.id,
        metadata: { announcementId: announcement.id, code: announcement.announcementCode, businessName: businessNames.get(recipient.businessId) },
        idempotencyKey: `announcement-${announcement.id}-${recipient.userId}`,
      }),
    );
    await settleInBatches([...activityJobs, ...notificationTasks]);
  } catch (e) {
    console.error("Announcement broadcast preparation failed:", e);
  }
}

async function findAnnouncementByIdOrCode(identifier) {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier || "");
  const found = await prisma.announcement.findFirst({
    where: {
      OR: [
        ...(isUuid ? [{ id: identifier }] : []),
        { announcementCode: identifier },
        { announcementCode: identifier.toUpperCase() },
      ],
    },
  });
  return found;
}

async function getAnnouncements(query = {}) {
  const {
    q,
    search,
    status,
    priority,
    target,
    sortBy = "createdAt",
    sortOrder = "desc",
    page = 1,
    limit = 50,
  } = query;

  const searchQuery = (q || search || "").trim().toLowerCase();
  const statusFilter = (status || "").trim().toUpperCase();
  const priorityFilter = (priority || "").trim().toUpperCase();
  const targetFilter = (target || "").trim();

  const where = {};

  if (searchQuery) {
    where.OR = [
      { title: { contains: searchQuery, mode: "insensitive" } },
      { content: { contains: searchQuery, mode: "insensitive" } },
      { target: { contains: searchQuery, mode: "insensitive" } },
      { announcementCode: { contains: searchQuery, mode: "insensitive" } },
    ];
  }

  if (statusFilter && statusFilter !== "ALL") {
    where.status = {
      equals: statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1).toLowerCase(),
      mode: "insensitive",
    };
  }

  if (priorityFilter && priorityFilter !== "ALL") {
    where.priority = {
      equals: priorityFilter.charAt(0).toUpperCase() + priorityFilter.slice(1).toLowerCase(),
      mode: "insensitive",
    };
  }

  if (targetFilter && targetFilter !== "ALL") {
    where.target = { contains: targetFilter, mode: "insensitive" };
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const takeNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 50));
  const skipNum = (pageNum - 1) * takeNum;

  const allowedSortFields = ["createdAt", "publishedAt", "priority", "title", "status"];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
  const orderDirection = sortOrder.toLowerCase() === "asc" ? "asc" : "desc";

  const [announcements, total] = await Promise.all([
    prisma.announcement.findMany({
      where,
      orderBy: { [sortField]: orderDirection },
      skip: skipNum,
      take: takeNum,
    }),
    prisma.announcement.count({ where }),
  ]);

  const stats = await getAnnouncementStats();

  return {
    announcements: announcements.map(formatAnnouncement),
    data: announcements.map(formatAnnouncement),
    pagination: {
      page: pageNum,
      limit: takeNum,
      total,
      totalPages: Math.ceil(total / takeNum) || 1,
    },
    stats,
  };
}

async function getAnnouncementStats() {
  const now = new Date();
  const [total, published, drafts, tenantsCount] = await Promise.all([
    prisma.announcement.count(),
    prisma.announcement.count({
      where: {
        status: { in: ["Published", "PUBLISHED", "published"] },
        AND: [
          { OR: [{ scheduledAt: null }, { scheduledAt: { lte: now } }] },
          { OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
        ],
      },
    }),
    prisma.announcement.count({
      where: {
        OR: [
          { status: { in: ["Draft", "DRAFT", "draft", "Scheduled", "SCHEDULED", "scheduled"] } },
          { scheduledAt: { gt: now } },
        ],
      },
    }),
    prisma.business.count({ where: { status: "ACTIVE" } }),
  ]);

  return {
    totalBulletins: total,
    activePublished: published,
    platformReach: tenantsCount ? "100%" : "0%",
    draftsQueued: drafts,
    totalTenants: tenantsCount,
  };
}

async function getAnnouncementById(identifier) {
  const item = await findAnnouncementByIdOrCode(identifier);
  if (!item) {
    const error = new Error("Announcement record not found.");
    error.statusCode = 404;
    throw error;
  }
  return formatAnnouncement(item);
}

async function getAvailableTenants() {
  const tenants = await prisma.business.findMany({
    where: { status: "ACTIVE" },
    select: {
      id: true,
      name: true,
      type: true,
      status: true,
    },
    orderBy: { name: "asc" },
  });
  return tenants;
}

async function createAnnouncement(actor, body) {
  const title = body.title;
  const content = body.content;
  const target = body.target || "All Workspaces";
  const priority = normalizeValue(body.priority || "Normal", priorityValues, "Priority");
  let status = normalizeValue(body.status || "Published", statusValues, "Status");
  const announcementType = body.announcementType || "OPERATIONAL";
  const recipientRoles = Array.isArray(body.recipientRoles)
    ? body.recipientRoles
    : ["ADMIN", "BUSINESS", "STAFF", "CUSTOMER"];
  const tenantTargeting = body.tenantTargeting || "ALL";
  const selectedTenantIds = Array.isArray(body.selectedTenantIds) ? body.selectedTenantIds : [];
  const scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : null;
  const expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

  const now = new Date();
  await validateAnnouncementAudience(recipientRoles, selectedTenantIds);
  if (status.toLowerCase() !== "draft" && status.toLowerCase() !== "archived" && scheduledAt && scheduledAt > now) {
    status = "Scheduled";
  }
  if (status === "Scheduled" && (!scheduledAt || scheduledAt <= now)) {
    const error = new Error("Scheduled announcements require a future publication date.");
    error.statusCode = 400;
    throw error;
  }
  if (expiresAt && expiresAt <= (status === "Scheduled" ? scheduledAt : now)) {
    const error = new Error("The expiry date must be after publication.");
    error.statusCode = 400;
    throw error;
  }

  const announcementCode = `ANN-${randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase()}`;

  const authorName = actor?.fullName
    ? `Super Admin (${actor.fullName})`
    : "Super Admin (Platform Operations)";

  const reach = calculateReach(target, selectedTenantIds.length);

  const created = await prisma.announcement.create({
    data: {
      announcementCode,
      title,
      description: body.description || "",
      content,
      announcementType,
      target,
      priority,
      status,
      scheduledAt,
      expiresAt,
      publishedAt: status === "Published" ? new Date() : null,
      authorId: actor?.id || null,
      authorName,
      reach,
      recipientRoles,
      tenantTargeting,
      selectedTenantIds,
    },
  });

  if (created.status === "Published" && (!scheduledAt || scheduledAt <= now)) {
    await broadcastToTenants(created, actor);
  }

  return formatAnnouncement(created);
}

async function updateAnnouncement(identifier, body, actor) {
  const existing = await findAnnouncementByIdOrCode(identifier);
  if (!existing) {
    const error = new Error("Announcement not found.");
    error.statusCode = 404;
    throw error;
  }

  const updateData = { updatedAt: new Date() };

  if (body.title !== undefined) updateData.title = body.title;
  if (body.description !== undefined) updateData.description = body.description;
  if (body.content !== undefined) updateData.content = body.content;
  if (body.target !== undefined) {
    updateData.target = body.target;
    updateData.reach = calculateReach(body.target, Array.isArray(body.selectedTenantIds) ? body.selectedTenantIds.length : existing.selectedTenantIds?.length);
  }
  if (body.priority !== undefined) {
    updateData.priority = normalizeValue(body.priority, priorityValues, "Priority");
  }
  if (body.announcementType !== undefined) updateData.announcementType = body.announcementType;
  if (body.recipientRoles !== undefined) updateData.recipientRoles = body.recipientRoles;
  if (body.tenantTargeting !== undefined) updateData.tenantTargeting = body.tenantTargeting;
  if (body.selectedTenantIds !== undefined) updateData.selectedTenantIds = body.selectedTenantIds;
  if (body.scheduledAt !== undefined) updateData.scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : null;
  if (body.expiresAt !== undefined) updateData.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

  const now = new Date();
  await validateAnnouncementAudience(
    body.recipientRoles !== undefined
      ? body.recipientRoles
      : Array.isArray(existing.recipientRoles) && existing.recipientRoles.length
        ? existing.recipientRoles
        : ["ADMIN", "BUSINESS", "STAFF", "CUSTOMER"],
    body.selectedTenantIds !== undefined ? body.selectedTenantIds : existing.selectedTenantIds || [],
  );
  const resultingSchedule = updateData.scheduledAt !== undefined ? updateData.scheduledAt : existing.scheduledAt;
  const requestedStatus = body.status !== undefined
    ? normalizeValue(body.status, statusValues, "Status")
    : existing.status;
  if (requestedStatus !== "Draft" && requestedStatus !== "Archived" && resultingSchedule && resultingSchedule > now) {
    updateData.status = "Scheduled";
  } else if (body.status !== undefined) {
    updateData.status = requestedStatus;
    if (requestedStatus === "Published" && existing.status !== "Published") {
      updateData.publishedAt = new Date();
    }
  }

  const resultingExpiry = updateData.expiresAt !== undefined ? updateData.expiresAt : existing.expiresAt;
  const effectivePublicationDate = updateData.status === "Scheduled" ? resultingSchedule : now;
  if (updateData.status === "Scheduled" && (!resultingSchedule || resultingSchedule <= now)) {
    const error = new Error("Scheduled announcements require a future publication date.");
    error.statusCode = 400;
    throw error;
  }
  if (resultingExpiry && effectivePublicationDate && resultingExpiry <= effectivePublicationDate) {
    const error = new Error("The expiry date must be after publication.");
    error.statusCode = 400;
    throw error;
  }

  const updated = await prisma.announcement.update({
    where: { id: existing.id },
    data: updateData,
  });

  if (updated.status === "Published" && (!updated.scheduledAt || updated.scheduledAt <= now)) {
    await broadcastToTenants(updated, actor);
  }

  return formatAnnouncement(updated);
}

async function publishAnnouncement(identifier, actor) {
  const existing = await findAnnouncementByIdOrCode(identifier);
  if (!existing) {
    const error = new Error("Announcement not found.");
    error.statusCode = 404;
    throw error;
  }

  if (existing.expiresAt && new Date(existing.expiresAt) <= new Date()) {
    const error = new Error("Expired announcements cannot be published.");
    error.statusCode = 400;
    throw error;
  }

  const updated = await prisma.announcement.update({
    where: { id: existing.id },
    data: {
      status: "Published",
      publishedAt: new Date(),
      scheduledAt: null,
      updatedAt: new Date(),
    },
  });

  await broadcastToTenants(updated, actor);
  return formatAnnouncement(updated);
}

async function deactivateAnnouncement(identifier) {
  const existing = await findAnnouncementByIdOrCode(identifier);
  if (!existing) {
    const error = new Error("Announcement not found.");
    error.statusCode = 404;
    throw error;
  }

  const updated = await prisma.announcement.update({
    where: { id: existing.id },
    data: {
      status: "Archived",
      updatedAt: new Date(),
    },
  });

  return formatAnnouncement(updated);
}

async function deleteAnnouncement(identifier) {
  const existing = await findAnnouncementByIdOrCode(identifier);
  if (!existing) {
    const error = new Error("Announcement not found.");
    error.statusCode = 404;
    throw error;
  }

  await prisma.announcement.delete({
    where: { id: existing.id },
  });

  return {
    success: true,
    message: "Announcement removed successfully.",
  };
}

async function publishDueAnnouncements() {
  const now = new Date();
  await prisma.announcement.updateMany({
    where: {
      status: { in: ["Published", "Scheduled"] },
      expiresAt: { lte: now },
    },
    data: { status: "Archived", updatedAt: now },
  });

  const dueAnnouncements = await prisma.announcement.findMany({
    where: {
      status: "Scheduled",
      scheduledAt: { lte: now },
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    select: { id: true },
  });

  await Promise.allSettled(dueAnnouncements.map(async ({ id }) => {
    const claimed = await prisma.announcement.updateMany({
      where: { id, status: "Scheduled", scheduledAt: { lte: now } },
      data: { status: "Published", publishedAt: now, updatedAt: now },
    });
    if (!claimed.count) return;
    const announcement = await prisma.announcement.findUnique({ where: { id } });
    await broadcastToTenants(announcement, null);
  }));
}

module.exports = {
  getAnnouncements,
  getAnnouncementStats,
  getAnnouncementById,
  getAvailableTenants,
  createAnnouncement,
  updateAnnouncement,
  publishAnnouncement,
  deactivateAnnouncement,
  deleteAnnouncement,
  publishDueAnnouncements,
};
