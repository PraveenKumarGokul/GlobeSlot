const prisma = require("../../../lib/prisma");
const notificationService = require("../notifications/notifications.service");

function isUuid(val) {
  return typeof val === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
}

function formatShortDate(date) {
  if (!date) return "";
  try {
    const d = new Date(date);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

function formatDateTime(date) {
  if (!date) return "";
  try {
    const d = new Date(date);
    return (
      d.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }) +
      ", " +
      d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  } catch {
    return "";
  }
}

function mapBusinessTypeToCategory(type) {
  const norm = String(type || "").toUpperCase();
  if (norm.includes("CLINIC")) return "Clinics";
  if (norm.includes("HOSPITAL")) return "Hospitals";
  if (norm.includes("SALON") || norm.includes("RETAIL") || norm.includes("SHOP")) return "Shops";
  if (norm.includes("PHARMACY")) return "Pharmacies";
  return "Service Desks";
}

function getAdminTenantScope(user) {
  const role = (user?.role || "").toUpperCase();
  const platformOwnership =
    user?.adminProfile?.platformOwnership || user?.platformOwnership || "Global Platform Operations";
  const isGlobal =
    role === "SUPER_ADMIN" ||
    !platformOwnership ||
    platformOwnership.toLowerCase().includes("global") ||
    platformOwnership.toLowerCase() === "all";
  return { isGlobal, platformOwnership, role };
}

async function getAllowedBusinesses(user) {
  const { isGlobal, platformOwnership } = getAdminTenantScope(user);
  if (isGlobal) {
    const all = await prisma.business.findMany({
      where: { status: "ACTIVE" },
      select: { id: true, name: true, type: true, status: true },
      orderBy: { name: "asc" },
    });
    return {
      isGlobal: true,
      businesses: all,
      allowedIds: all.map((b) => b.id),
    };
  }

  const businesses = await prisma.business.findMany({
    where: {
      OR: [
        { id: isUuid(platformOwnership) ? platformOwnership : undefined },
        { name: { equals: platformOwnership.trim(), mode: "insensitive" } },
        { name: { contains: platformOwnership.trim(), mode: "insensitive" } },
      ].filter(Boolean),
    },
    select: { id: true, name: true, type: true, status: true },
    orderBy: { name: "asc" },
  });

  return {
    isGlobal: false,
    businesses,
    allowedIds: businesses.map((b) => b.id),
  };
}

function formatAnnouncement(ann) {
  if (!ann) return null;

  const displayCode = ann.announcementCode || `ANN-${ann.id.slice(0, 4).toUpperCase()}`;
  const rawPriority = ann.priority || "Normal";
  const priorityFormatted =
    rawPriority.charAt(0).toUpperCase() + rawPriority.slice(1).toLowerCase();

  const now = new Date();
  let statusFormatted = ann.status
    ? ann.status.charAt(0).toUpperCase() + ann.status.slice(1).toLowerCase()
    : "Published";

  if (statusFormatted === "Draft") {
    statusFormatted = "Draft";
  } else if (statusFormatted === "Archived") {
    statusFormatted = "Archived";
  } else if (ann.expiresAt && new Date(ann.expiresAt) <= now) {
    statusFormatted = "Archived";
  } else if (ann.scheduledAt && new Date(ann.scheduledAt) > now) {
    statusFormatted = "Scheduled";
  } else {
    statusFormatted = "Published";
  }

  const meta = ann.metadata && typeof ann.metadata === "object" ? ann.metadata : {};
  const targetAudience = meta.targetAudience || ann.target || "All Tenants";
  const tenantName = meta.tenantName || "All Tenants";
  const businessName = meta.businessName || "Platform-Wide";
  const category = meta.category || (ann.target ? mapBusinessTypeToCategory(ann.target) : "Clinics");
  const announcementType = meta.type || ann.announcementType || "General Broadcast";

  return {
    id: displayCode,
    dbId: ann.id,
    title: ann.title,
    author: ann.authorName || "Platform Administrator",
    authorId: ann.authorId,
    targetAudience,
    tenantName,
    businessName,
    category,
    type: announcementType,
    createdDate: formatShortDate(ann.createdAt),
    publishDate: formatDateTime(ann.publishedAt || ann.scheduledAt || ann.createdAt),
    expiryDate: ann.expiresAt ? formatShortDate(ann.expiresAt) : "Dec 31, 2026",
    scheduledAt: ann.scheduledAt,
    expiresAt: ann.expiresAt,
    publishedAt: ann.publishedAt,
    status: statusFormatted,
    priority: priorityFormatted,
    description: ann.description || ann.content,
    content: ann.content,
    attachment: meta.attachment || null,
    attachmentSize: meta.attachmentSize || null,
    selectedTenantIds: Array.isArray(ann.selectedTenantIds) ? ann.selectedTenantIds : [],
    createdAt: ann.createdAt,
    updatedAt: ann.updatedAt,
  };
}

async function dispatchAnnouncementNotifications(announcement, actor, targetBusinessIds = []) {
  if (!announcement || announcement.status !== "Published") return;

  const now = new Date();
  if (announcement.scheduledAt && new Date(announcement.scheduledAt) > now) return;
  if (announcement.expiresAt && new Date(announcement.expiresAt) <= now) return;

  try {
    const meta = announcement.metadata || {};
    const targetAudience = meta.targetAudience || announcement.target || "All Tenants";
    const selectedIds = Array.isArray(announcement.selectedTenantIds) && announcement.selectedTenantIds.length > 0
      ? announcement.selectedTenantIds
      : targetBusinessIds;

    let businessWhere = {};
    if (selectedIds.length > 0) {
      businessWhere = { id: { in: selectedIds } };
    } else {
      businessWhere = { status: "ACTIVE" };
    }

    const businesses = await prisma.business.findMany({
      where: businessWhere,
      select: { id: true, name: true },
      take: 20,
    });

    for (const b of businesses) {
      // 1. Log Tenant Activity
      await prisma.tenantActivity.create({
        data: {
          businessId: b.id,
          actorUserId: actor?.id || null,
          actorName: actor?.fullName || "Platform Administrator",
          action: "ANNOUNCEMENT_BROADCAST",
          entityType: "ANNOUNCEMENT",
          entityId: announcement.id,
          summary: `Announcement: ${announcement.title.slice(0, 180)}`,
          details: {
            announcementId: announcement.id,
            announcementCode: announcement.announcementCode,
            title: announcement.title,
            priority: announcement.priority,
            targetAudience,
          },
        },
      }).catch(() => null);

      // 2. Find target recipients in this business
      const isStaffAudience =
        targetAudience.includes("Staff") ||
        targetAudience.includes("Operator") ||
        targetAudience.includes("All");
      const isCustomerAudience =
        targetAudience.includes("Customer") || targetAudience.includes("All");
      const isOwnerAudience =
        targetAudience.includes("Tenant") || targetAudience.includes("All");

      const members = await prisma.businessMember.findMany({
        where: { businessId: b.id },
        select: { userId: true, role: true },
        take: 50,
      });

      for (const member of members) {
        const isOwner = member.role === "OWNER";
        const isStaff = member.role === "STAFF";

        if ((isOwner && isOwnerAudience) || (isStaff && isStaffAudience)) {
          const idempotencyKey = `announcement-${announcement.id}-${member.userId}`;
          await notificationService.createNotification({
            userId: member.userId,
            businessId: b.id,
            role: isOwner ? "BUSINESS" : "STAFF",
            title: announcement.title,
            message: announcement.description || announcement.content,
            category: "Announcement",
            type: "announcement",
            severity:
              announcement.priority === "Urgent" || announcement.priority === "High"
                ? "warning"
                : "info",
            actionUrl: "/admin/announcements",
            entityType: "ANNOUNCEMENT",
            entityId: announcement.id,
            metadata: {
              announcementId: announcement.id,
              code: announcement.announcementCode,
              priority: announcement.priority,
              businessName: b.name,
            },
            idempotencyKey,
          }).catch(() => null);
        }
      }

      if (isCustomerAudience) {
        const customers = await prisma.customer.findMany({
          where: { businessId: b.id },
          select: { userId: true },
          take: 30,
        });

        for (const cust of customers) {
          const idempotencyKey = `announcement-${announcement.id}-${cust.userId}`;
          await notificationService.createNotification({
            userId: cust.userId,
            businessId: b.id,
            role: "CUSTOMER",
            title: announcement.title,
            message: announcement.description || announcement.content,
            category: "Announcement",
            type: "announcement",
            severity: "info",
            actionUrl: "/appointments",
            entityType: "ANNOUNCEMENT",
            entityId: announcement.id,
            metadata: {
              announcementId: announcement.id,
              code: announcement.announcementCode,
            },
            idempotencyKey,
          }).catch(() => null);
        }
      }
    }
  } catch (err) {
    console.error("Error dispatching announcement notifications:", err);
  }
}

async function findAnnouncementByIdOrCode(identifier) {
  const isIdUuid = isUuid(identifier);
  return prisma.announcement.findFirst({
    where: {
      OR: [
        ...(isIdUuid ? [{ id: identifier }] : []),
        { announcementCode: identifier },
        { announcementCode: identifier.toUpperCase() },
      ],
    },
    include: {
      author: {
        select: { id: true, fullName: true, role: true },
      },
    },
  });
}

async function getAnnouncements(user, query = {}) {
  const { isGlobal, allowedIds } = await getAllowedBusinesses(user);

  const {
    q,
    search,
    status,
    priority,
    category,
    audience,
    tenant,
    type,
    page = 1,
    limit = 50,
  } = query;

  const searchQuery = (q || search || "").trim().toLowerCase();
  const statusFilter = (status || "").trim();
  const priorityFilter = (priority || "").trim();
  const categoryFilter = (category || "").trim();
  const audienceFilter = (audience || "").trim();
  const tenantFilter = (tenant || "").trim();
  const typeFilter = (type || "").trim();

  // Fetch all announcements to perform accurate tenant scoping, metadata matching, and pagination
  const allRecords = await prisma.announcement.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      author: {
        select: { id: true, fullName: true, role: true },
      },
    },
  });

  // Filter by tenant scope:
  // Non-global admins can only see announcements they created OR targeted to their allowed tenants
  const accessibleRecords = allRecords.filter((ann) => {
    if (isGlobal) return true;
    if (ann.authorId === user.id) return true;

    const selected = Array.isArray(ann.selectedTenantIds) ? ann.selectedTenantIds : [];
    const hasIntersect = selected.some((id) => allowedIds.includes(id));
    if (hasIntersect) return true;

    const meta = ann.metadata || {};
    if (meta.tenantId && allowedIds.includes(meta.tenantId)) return true;

    return false;
  });

  const formatted = accessibleRecords.map(formatAnnouncement);

  // Calculate summary metrics across all accessible announcements
  const summary = {
    total: formatted.length,
    published: formatted.filter((a) => a.status === "Published").length,
    scheduled: formatted.filter((a) => a.status === "Scheduled").length,
    drafts: formatted.filter((a) => a.status === "Draft").length,
    archived: formatted.filter((a) => a.status === "Archived").length,
  };

  // Apply filters
  let filtered = formatted.filter((item) => {
    if (statusFilter && statusFilter !== "ALL") {
      if (item.status.toLowerCase() !== statusFilter.toLowerCase()) return false;
    }
    if (priorityFilter && priorityFilter !== "ALL") {
      if (item.priority.toLowerCase() !== priorityFilter.toLowerCase()) return false;
    }
    if (categoryFilter && categoryFilter !== "ALL") {
      if (item.category.toLowerCase() !== categoryFilter.toLowerCase()) return false;
    }
    if (audienceFilter && audienceFilter !== "ALL") {
      if (item.targetAudience.toLowerCase() !== audienceFilter.toLowerCase()) return false;
    }
    if (tenantFilter && tenantFilter !== "ALL") {
      if (item.tenantName.toLowerCase() !== tenantFilter.toLowerCase()) return false;
    }
    if (typeFilter && typeFilter !== "ALL") {
      if (item.type.toLowerCase() !== typeFilter.toLowerCase()) return false;
    }
    if (searchQuery) {
      const inTitle = item.title.toLowerCase().includes(searchQuery);
      const inDesc = item.description.toLowerCase().includes(searchQuery);
      const inTenant = item.tenantName.toLowerCase().includes(searchQuery);
      const inBusiness = item.businessName.toLowerCase().includes(searchQuery);
      const inCode = item.id.toLowerCase().includes(searchQuery);
      if (!inTitle && !inDesc && !inTenant && !inBusiness && !inCode) return false;
    }
    return true;
  });

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.max(1, parseInt(limit, 10) || 50);
  const total = filtered.length;
  const totalPages = Math.ceil(total / pageSize) || 1;
  const paginated = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize);

  return {
    success: true,
    announcements: paginated,
    summary,
    pagination: {
      total,
      page: pageNum,
      limit: pageSize,
      totalPages,
    },
  };
}

async function getAnnouncementStats(user) {
  const result = await getAnnouncements(user, { limit: 1 });
  return result.summary;
}

async function getAvailableTenants(user) {
  const { businesses } = await getAllowedBusinesses(user);
  return businesses.map((b) => ({
    id: b.id,
    name: b.name,
    type: b.type,
    category: mapBusinessTypeToCategory(b.type),
  }));
}

async function getAnnouncementById(user, identifier) {
  const { isGlobal, allowedIds } = await getAllowedBusinesses(user);
  const found = await findAnnouncementByIdOrCode(identifier);
  if (!found) {
    const error = new Error("Announcement not found.");
    error.statusCode = 404;
    throw error;
  }

  // Tenant scoping check
  if (!isGlobal && found.authorId !== user.id) {
    const selected = Array.isArray(found.selectedTenantIds) ? found.selectedTenantIds : [];
    const meta = found.metadata || {};
    const isTargeted =
      selected.some((id) => allowedIds.includes(id)) ||
      (meta.tenantId && allowedIds.includes(meta.tenantId));

    if (!isTargeted) {
      const error = new Error("Access forbidden. You do not have permission to view this announcement.");
      error.statusCode = 403;
      throw error;
    }
  }

  return formatAnnouncement(found);
}

async function createAnnouncement(user, data) {
  const { isGlobal, allowedIds, businesses } = await getAllowedBusinesses(user);

  const {
    title,
    description,
    content,
    priority = "Normal",
    status = "Published",
    type = "General Broadcast",
    audience = "All Tenants",
    targetAudience,
    tenant = "All Tenants",
    tenantName,
    business = "Platform-Wide",
    businessName,
    category = "Clinics",
    publishDate,
    scheduledAt,
    expiryDate,
    expiresAt,
    attachment,
    attachmentSize,
  } = data;

  const resolvedAudience = targetAudience || audience || "All Tenants";
  const resolvedTenant = tenantName || tenant || "All Tenants";
  const resolvedBusiness = businessName || business || "Platform-Wide";
  const resolvedType = type || "General Broadcast";

  // Strict tenant scoping check
  let selectedTenantIds = [];
  if (!isGlobal) {
    if (allowedIds.length === 0) {
      const error = new Error("You are not assigned to any tenants to create announcements.");
      error.statusCode = 403;
      throw error;
    }

    // If specific tenant specified, ensure it belongs to allowed tenants
    if (resolvedTenant !== "All Tenants" && resolvedTenant !== "All Assigned Tenants") {
      const matched = businesses.find(
        (b) => b.id === resolvedTenant || b.name.toLowerCase() === resolvedTenant.toLowerCase()
      );
      if (!matched || !allowedIds.includes(matched.id)) {
        const error = new Error("Admins can only publish announcements for their assigned tenant scope.");
        error.statusCode = 403;
        throw error;
      }
      selectedTenantIds = [matched.id];
    } else {
      // Scoped Admin selecting all tenants means all their ASSIGNED tenants
      selectedTenantIds = [...allowedIds];
    }
  } else {
    // Global Super Admin
    if (resolvedTenant !== "All Tenants") {
      const matched = businesses.find(
        (b) => b.id === resolvedTenant || b.name.toLowerCase() === resolvedTenant.toLowerCase()
      );
      if (matched) {
        selectedTenantIds = [matched.id];
      }
    }
  }

  // Generate unique announcement code
  let announcementCode = null;
  let codeAttempts = 0;
  while (!announcementCode && codeAttempts < 10) {
    codeAttempts++;
    const candidate = `ANN-${Math.floor(100 + Math.random() * 900)}`;
    const existing = await prisma.announcement.findFirst({
      where: { announcementCode: candidate },
    });
    if (!existing) {
      announcementCode = candidate;
    }
  }
  if (!announcementCode) {
    announcementCode = `ANN-${Date.now().toString().slice(-4)}`;
  }

  const now = new Date();
  const schedDate = scheduledAt || publishDate ? new Date(scheduledAt || publishDate) : null;
  const expDate = expiresAt || expiryDate ? new Date(expiresAt || expiryDate) : null;

  let finalStatus = status;
  if (status === "Published" && schedDate && schedDate > now) {
    finalStatus = "Scheduled";
  }

  const metadata = {
    targetAudience: resolvedAudience,
    tenantName: resolvedTenant,
    businessName: resolvedBusiness,
    category,
    type: resolvedType,
    attachment: attachment || null,
    attachmentSize: attachmentSize || null,
    tenantId: selectedTenantIds.length === 1 ? selectedTenantIds[0] : null,
  };

  const created = await prisma.announcement.create({
    data: {
      announcementCode,
      title: title.trim(),
      description: (description || content || "").trim(),
      content: (content || description || "").trim(),
      announcementType: resolvedType,
      target: resolvedAudience,
      tenantTargeting: selectedTenantIds.length > 0 ? "SPECIFIC" : "ALL",
      selectedTenantIds,
      priority: priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase(),
      status: finalStatus,
      scheduledAt: schedDate,
      expiresAt: expDate,
      publishedAt: finalStatus === "Published" ? now : null,
      authorId: user.id,
      authorName: user.fullName ? `Admin (${user.fullName})` : "Admin",
      reach: `${selectedTenantIds.length > 0 ? selectedTenantIds.length : "All"} tenants`,
      metadata,
    },
  });

  // If published immediately, dispatch notifications safely
  if (finalStatus === "Published") {
    await dispatchAnnouncementNotifications(created, user, selectedTenantIds);
  }

  return formatAnnouncement(created);
}

async function updateAnnouncement(user, identifier, data) {
  const { isGlobal, allowedIds } = await getAllowedBusinesses(user);
  const existing = await findAnnouncementByIdOrCode(identifier);
  if (!existing) {
    const error = new Error("Announcement not found.");
    error.statusCode = 404;
    throw error;
  }

  // Scoping check: Admins cannot modify Super Admin announcements or announcements outside their scope
  if (!isGlobal) {
    const isSuperAdminAuthor = existing.author?.role === "SUPER_ADMIN";
    if (isSuperAdminAuthor && existing.authorId !== user.id) {
      const error = new Error("Cannot modify announcements created by Super Administrators.");
      error.statusCode = 403;
      throw error;
    }

    if (existing.authorId !== user.id) {
      const selected = Array.isArray(existing.selectedTenantIds) ? existing.selectedTenantIds : [];
      const meta = existing.metadata || {};
      const isTargeted =
        selected.some((id) => allowedIds.includes(id)) ||
        (meta.tenantId && allowedIds.includes(meta.tenantId));

      if (!isTargeted) {
        const error = new Error("Access forbidden. You do not have permission to manage this announcement.");
        error.statusCode = 403;
        throw error;
      }
    }
  }

  const {
    title,
    description,
    content,
    priority,
    status,
    type,
    audience,
    targetAudience,
    tenant,
    tenantName,
    business,
    businessName,
    category,
    publishDate,
    scheduledAt,
    expiryDate,
    expiresAt,
    attachment,
    attachmentSize,
  } = data;

  const now = new Date();
  const schedDate = scheduledAt || publishDate ? new Date(scheduledAt || publishDate) : existing.scheduledAt;
  const expDate = expiresAt || expiryDate ? new Date(expiresAt || expiryDate) : existing.expiresAt;

  let nextStatus = status || existing.status;
  if (nextStatus === "Published" && schedDate && schedDate > now) {
    nextStatus = "Scheduled";
  }

  const currentMeta = existing.metadata && typeof existing.metadata === "object" ? existing.metadata : {};
  const updatedMeta = {
    ...currentMeta,
    ...(targetAudience || audience ? { targetAudience: targetAudience || audience } : {}),
    ...(tenantName || tenant ? { tenantName: tenantName || tenant } : {}),
    ...(businessName || business ? { businessName: businessName || business } : {}),
    ...(category ? { category } : {}),
    ...(type ? { type } : {}),
    ...(attachment !== undefined ? { attachment } : {}),
    ...(attachmentSize !== undefined ? { attachmentSize } : {}),
  };

  const updated = await prisma.announcement.update({
    where: { id: existing.id },
    data: {
      ...(title ? { title: title.trim() } : {}),
      ...(description || content ? { description: (description || content).trim(), content: (content || description).trim() } : {}),
      ...(priority ? { priority: priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase() } : {}),
      ...(status ? { status: nextStatus } : {}),
      ...(nextStatus === "Published" && !existing.publishedAt ? { publishedAt: now } : {}),
      scheduledAt: schedDate,
      expiresAt: expDate,
      metadata: updatedMeta,
    },
  });

  if (nextStatus === "Published" && existing.status !== "Published") {
    const selectedIds = Array.isArray(updated.selectedTenantIds) ? updated.selectedTenantIds : [];
    await dispatchAnnouncementNotifications(updated, user, selectedIds);
  }

  return formatAnnouncement(updated);
}

async function toggleArchiveAnnouncement(user, identifier) {
  const existing = await findAnnouncementByIdOrCode(identifier);
  if (!existing) {
    const error = new Error("Announcement not found.");
    error.statusCode = 404;
    throw error;
  }

  const { isGlobal, allowedIds } = await getAllowedBusinesses(user);
  if (!isGlobal) {
    if (existing.author?.role === "SUPER_ADMIN" && existing.authorId !== user.id) {
      const error = new Error("Cannot modify announcements created by Super Administrators.");
      error.statusCode = 403;
      throw error;
    }
    if (existing.authorId !== user.id) {
      const selected = Array.isArray(existing.selectedTenantIds) ? existing.selectedTenantIds : [];
      const meta = existing.metadata || {};
      const isTargeted =
        selected.some((id) => allowedIds.includes(id)) ||
        (meta.tenantId && allowedIds.includes(meta.tenantId));

      if (!isTargeted) {
        const error = new Error("Access forbidden. You do not have permission to manage this announcement.");
        error.statusCode = 403;
        throw error;
      }
    }
  }

  const nextStatus = existing.status === "Archived" ? "Published" : "Archived";
  const now = new Date();

  const updated = await prisma.announcement.update({
    where: { id: existing.id },
    data: {
      status: nextStatus,
      ...(nextStatus === "Published" && !existing.publishedAt ? { publishedAt: now } : {}),
    },
  });

  if (nextStatus === "Published") {
    const selectedIds = Array.isArray(updated.selectedTenantIds) ? updated.selectedTenantIds : [];
    await dispatchAnnouncementNotifications(updated, user, selectedIds);
  }

  return formatAnnouncement(updated);
}

async function publishAnnouncement(user, identifier) {
  const publishNow = new Date();
  return updateAnnouncement(user, identifier, {
    status: "Published",
    publishDate: publishNow,
    scheduledAt: publishNow,
  });
}

async function deleteAnnouncement(user, identifier) {
  const existing = await findAnnouncementByIdOrCode(identifier);
  if (!existing) {
    const error = new Error("Announcement not found.");
    error.statusCode = 404;
    throw error;
  }

  const { isGlobal, allowedIds } = await getAllowedBusinesses(user);
  if (!isGlobal) {
    if (existing.author?.role === "SUPER_ADMIN" && existing.authorId !== user.id) {
      const error = new Error("Cannot delete announcements created by Super Administrators.");
      error.statusCode = 403;
      throw error;
    }
    if (existing.authorId !== user.id) {
      const selected = Array.isArray(existing.selectedTenantIds) ? existing.selectedTenantIds : [];
      const meta = existing.metadata || {};
      const isTargeted =
        selected.some((id) => allowedIds.includes(id)) ||
        (meta.tenantId && allowedIds.includes(meta.tenantId));

      if (!isTargeted) {
        const error = new Error("Access forbidden. You do not have permission to delete this announcement.");
        error.statusCode = 403;
        throw error;
      }
    }
  }

  await prisma.announcement.delete({
    where: { id: existing.id },
  });

  return { success: true, message: "Announcement deleted successfully." };
}

module.exports = {
  getAnnouncements,
  getAnnouncementStats,
  getAvailableTenants,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  toggleArchiveAnnouncement,
  publishAnnouncement,
  deleteAnnouncement,
};
