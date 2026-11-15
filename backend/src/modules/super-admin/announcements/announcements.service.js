const prisma = require("../../../lib/prisma");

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

  if (ann.scheduledAt && new Date(ann.scheduledAt) > now && statusFormatted !== "Archived") {
    statusFormatted = "Scheduled";
  } else if (ann.expiresAt && new Date(ann.expiresAt) <= now) {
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

async function ensureSeedAnnouncements(authorUser) {
  const initialItems = [
    {
      announcementCode: "ANN-501",
      title: "GlobeSlot Platform Infrastructure Maintenance (Oct 2026)",
      target: "All Workspaces",
      priority: "High",
      status: "Published",
      publishedAt: new Date("2026-10-28T09:00:00.000Z"),
      authorName: authorUser?.fullName ? `Super Admin (${authorUser.fullName})` : "Super Admin",
      reach: "100% of tenants",
      content: "Scheduled core database optimizations and network load balancer maintenance will occur on Sunday at 02:00 AM UTC. No downtime expected.",
    },
    {
      announcementCode: "ANN-502",
      title: "New Automated Appointment Reminders & SMS Routing Enabled",
      target: "Clinics",
      priority: "Normal",
      status: "Published",
      publishedAt: new Date("2026-10-24T14:30:00.000Z"),
      authorName: authorUser?.fullName ? `Super Admin (${authorUser.fullName})` : "Super Admin",
      reach: "Clinics & Medical Tenants",
      content: "Healthcare and dental tenants can now configure automated patient SMS appointment confirmations and real-time intake telemetry.",
    },
    {
      announcementCode: "ANN-503",
      title: "Q4 Tax Invoicing & Stripe Payout Settlement Updates",
      target: "All Workspaces",
      priority: "Normal",
      status: "Published",
      publishedAt: new Date("2026-10-18T11:00:00.000Z"),
      authorName: "Billing Operations",
      reach: "All Paid Tenants",
      content: "Standardized merchant payout schedules and revised automated tax invoice statements for the fourth quarter are now operational.",
    },
    {
      announcementCode: "ANN-504",
      title: "Upcoming Holiday Appointment Scheduling Policies",
      target: "Shops",
      priority: "Low",
      status: "Draft",
      publishedAt: null,
      scheduledAt: new Date("2026-11-10T09:00:00.000Z"),
      authorName: authorUser?.fullName ? `Super Admin (${authorUser.fullName})` : "Super Admin",
      reach: "Retail & Shops",
      content: "Reminder for retail and salon workspaces to update their branch holiday operating hours and staff shift schedules.",
    },
  ];

  for (const item of initialItems) {
    const existing = await prisma.announcement.findFirst({
      where: { announcementCode: item.announcementCode },
    });
    if (!existing) {
      await prisma.announcement.create({
        data: {
          ...item,
          authorId: authorUser?.id || null,
        },
      }).catch(() => null);
    }
  }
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
      whereCondition = { id: { in: announcement.selectedTenantIds } };
    } else if (normTarget.includes("clinic") || normTarget.includes("health")) {
      whereCondition = { type: "CLINIC" };
    } else if (normTarget.includes("shop") || normTarget.includes("salon")) {
      whereCondition = { type: "SALON" };
    } else if (normTarget.includes("service") || normTarget.includes("desk")) {
      whereCondition = { type: "OTHERS" };
    } else {
      whereCondition = { status: "ACTIVE" };
    }

    const targetBusinesses = await prisma.business.findMany({
      where: whereCondition,
      select: { id: true, name: true },
      take: 50,
    });

    for (const b of targetBusinesses) {
      await prisma.tenantActivity.create({
        data: {
          businessId: b.id,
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
      }).catch(() => null);
    }
  } catch (e) {
    void e;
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

async function getAnnouncements(actor, query = {}) {
  await ensureSeedAnnouncements(actor);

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
    prisma.business.count(),
  ]);

  return {
    totalBulletins: total,
    activePublished: published,
    platformReach: "100%",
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
  const priority = body.priority || "Normal";
  let status = body.status || "Published";
  const announcementType = body.announcementType || "OPERATIONAL";
  const recipientRoles = Array.isArray(body.recipientRoles) ? body.recipientRoles : [];
  const tenantTargeting = body.tenantTargeting || "ALL";
  const selectedTenantIds = Array.isArray(body.selectedTenantIds) ? body.selectedTenantIds : [];
  const scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : null;
  const expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

  const now = new Date();
  if (scheduledAt && scheduledAt > now) {
    status = "Scheduled";
  }

  const count = await prisma.announcement.count();
  const nextNum = 500 + count + 1;
  const announcementCode = body.announcementCode || `ANN-${nextNum}`;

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
  if (body.priority !== undefined) updateData.priority = body.priority;
  if (body.announcementType !== undefined) updateData.announcementType = body.announcementType;
  if (body.recipientRoles !== undefined) updateData.recipientRoles = body.recipientRoles;
  if (body.tenantTargeting !== undefined) updateData.tenantTargeting = body.tenantTargeting;
  if (body.selectedTenantIds !== undefined) updateData.selectedTenantIds = body.selectedTenantIds;
  if (body.scheduledAt !== undefined) updateData.scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : null;
  if (body.expiresAt !== undefined) updateData.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

  const now = new Date();
  if (updateData.scheduledAt && updateData.scheduledAt > now) {
    updateData.status = "Scheduled";
  } else if (body.status !== undefined) {
    updateData.status = body.status;
    if (body.status === "Published" && existing.status !== "Published") {
      updateData.publishedAt = new Date();
    }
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
};
