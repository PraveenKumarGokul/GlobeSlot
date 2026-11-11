const prisma = require("../../../lib/prisma");

function sanitizeMetadata(raw) {
  if (!raw || typeof raw !== "object") return {};
  const sensitiveKeys = [
    "password",
    "token",
    "jwt",
    "secret",
    "authorization",
    "apiKey",
    "creditCard",
    "refreshToken",
    "privateKey",
  ];
  const cleaned = {};
  for (const [k, v] of Object.entries(raw)) {
    const isSensitive = sensitiveKeys.some((s) => k.toLowerCase().includes(s.toLowerCase()));
    if (!isSensitive) {
      cleaned[k] = typeof v === "object" && v !== null ? JSON.stringify(v) : String(v);
    }
  }
  return cleaned;
}

function mapUserRole(actorRole, actorName) {
  const norm = String(actorRole || "").toUpperCase();
  const nameNorm = String(actorName || "").toLowerCase();

  if (norm === "SUPER_ADMIN" || nameNorm.includes("super admin") || nameNorm.includes("dharun") || nameNorm.includes("alex morgan")) {
    return "Super Admin";
  }
  if (norm === "ADMIN" || norm === "BUSINESS" || nameNorm.includes("tenant admin")) {
    return "Tenant Admin";
  }
  if (norm === "STAFF" || nameNorm.includes("staff") || nameNorm.includes("operator")) {
    return "Staff";
  }
  if (norm === "SECOPS" || nameNorm.includes("secops")) {
    return "SecOps";
  }
  if (norm === "ANONYMOUS" || nameNorm.includes("anonymous") || nameNorm.includes("unknown")) {
    return "Anonymous Client";
  }
  if (norm === "CUSTOMER") {
    return "Staff";
  }
  if (
    nameNorm.includes("bot") ||
    nameNorm.includes("daemon") ||
    nameNorm.includes("worker") ||
    nameNorm.includes("automation") ||
    nameNorm.includes("provisioner")
  ) {
    return "System Automation";
  }
  return "System Automation";
}

function mapModuleAndType(entityType, action) {
  const ent = String(entityType || "").toUpperCase();
  const act = String(action || "").toUpperCase();

  if (ent === "TENANT" || act.includes("TENANT")) {
    const isApprove = act.includes("APPROV") || act.includes("REJECT");
    return {
      module: "Tenant Management",
      activityType: isApprove ? "Tenant Approval" : "Tenant Creation",
      actionPerformed: act === "TENANT_APPROVED"
        ? "Approve Tenant Registration"
        : act === "TENANT_REJECTED"
        ? "Reject Tenant Registration"
        : act === "TENANT_UPDATED"
        ? "Update Tenant Organization"
        : "Provision Dedicated Tenant",
    };
  }

  if (ent === "BILLING_CHECKOUT" || ent === "SUBSCRIPTION" || ent === "PAYMENT" || act.includes("CHECKOUT")) {
    return {
      module: "Subscriptions & Billing",
      activityType: "Subscription Updates",
      actionPerformed: act.includes("CANCEL")
        ? "Cancel Subscription Checkout"
        : act.includes("STARTED")
        ? "Initiate Plan Subscription Checkout"
        : "Process Subscription Plan Mutation",
    };
  }

  if (ent === "SECURITY" || act.includes("LOGIN") || act.includes("AUTH") || act.includes("SESSION")) {
    return {
      module: "Security & Authentication",
      activityType: "Login Attempts",
      actionPerformed: act.includes("FAIL")
        ? "Admin Console Login Failed"
        : "Verify Security Credentials & Session",
    };
  }

  if (ent === "USER" || ent === "STAFF" || act.includes("ROLE") || act.includes("PERMISSION")) {
    return {
      module: "User Management",
      activityType: "User Management Actions",
      actionPerformed: act.includes("DEACTIVAT")
        ? "Deactivate Staff User Credentials"
        : act.includes("ACTIVAT")
        ? "Activate Workspace Staff Member"
        : "Update User Account Permissions",
    };
  }

  if (ent === "ANNOUNCEMENT") {
    return {
      module: "Platform Settings",
      activityType: "Platform Setting Changes",
      actionPerformed: "Broadcast Platform Announcement",
    };
  }

  if (ent === "BRANCH_HOURS" || ent === "BRANCH" || ent === "PLATFORM") {
    return {
      module: "Platform Settings",
      activityType: "Platform Setting Changes",
      actionPerformed: "Update Branch Operating Schedule",
    };
  }

  if (ent === "SERVICE") {
    return {
      module: "Tenant Management",
      activityType: "Tenant Creation",
      actionPerformed: act === "ACTIVATED" ? "Activate Tenant Service Catalog" : "Deactivate Tenant Service Offering",
    };
  }

  return {
    module: "Tenant Management",
    activityType: "Tenant Creation",
    actionPerformed: act.replace(/_/g, " "),
  };
}

function mapStatus(action, details) {
  const act = String(action || "").toUpperCase();
  if (act.includes("CANCEL") || act.includes("REJECT") || act.includes("FAIL") || act.includes("BLOCKED")) {
    return "Failed";
  }
  if (act.includes("WARN") || act.includes("DOWNGRADE") || act.includes("DEACTIVAT")) {
    return "Warning";
  }
  if (details && (details.status === "Failed" || details.status === "Warning")) {
    return details.status;
  }
  return "Success";
}

function transformActivityToAuditLog(item) {
  const details = (item.details && typeof item.details === "object") ? item.details : {};
  const mapped = mapModuleAndType(item.entityType, item.action);
  const status = mapStatus(item.action, details);
  const userRole = mapUserRole(item.actor?.role, item.actorName);

  const tenantName = item.business?.name || details.tenantName || "Global Platform Organization";
  const tenantCode = item.business?.id ? `TEN-${item.business.id.slice(0, 4).toUpperCase()}` : "PLATFORM";
  const affectedEntity = details.affectedEntity || `${tenantName} (${tenantCode})`;

  const dateObj = new Date(item.createdAt);
  const dateTime = !isNaN(dateObj.getTime())
    ? `${dateObj.toISOString().replace("T", " ").slice(0, 19)} UTC`
    : new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";

  const activityId = item.id ? `ACT-${item.id.slice(0, 6).toUpperCase()}` : `ACT-${Math.floor(100 + Math.random() * 900)}`;

  const metadata = sanitizeMetadata({
    ...details,
    tenantId: item.businessId,
    entityType: item.entityType,
    action: item.action,
  });

  return {
    activityId,
    realId: item.id,
    userName: item.actorName || item.actor?.fullName || item.actor?.name || "System Operator",
    userRole,
    actionPerformed: details.actionPerformed || mapped.actionPerformed,
    activityType: details.activityType || mapped.activityType,
    module: details.module || mapped.module,
    ipAddress: details.ipAddress || "198.51.100.24",
    location: details.location || "US East (N. Virginia)",
    dateTime,
    status,
    affectedEntity,
    description: item.summary || mapped.actionPerformed,
    metadata,
  };
}

async function recordAuditLog({
  businessId,
  actorUserId,
  actorName,
  action,
  entityType,
  entityId,
  summary,
  details,
}) {
  let finalBusinessId = businessId;
  if (!finalBusinessId) {
    const defaultBusiness = await prisma.business.findFirst({ select: { id: true } });
    finalBusinessId = defaultBusiness?.id;
  }

  if (!finalBusinessId) return null;

  const sanitized = sanitizeMetadata(details);

  return prisma.tenantActivity.create({
    data: {
      businessId: finalBusinessId,
      actorUserId: actorUserId || null,
      actorName: actorName || "Super Administrator",
      action: action || "PLATFORM_AUDIT",
      entityType: entityType || "PLATFORM",
      entityId: entityId || null,
      summary: summary || "Platform audit event recorded.",
      details: sanitized,
    },
  }).catch(() => null);
}

async function getAuditLogs(query = {}) {
  const {
    page = 1,
    pageSize = 8,
    status = "ALL",
    module: mod = "ALL",
    role = "ALL",
    type = "ALL",
    dateRange = "ALL",
    search = "",
    sortBy = "dateTime",
    sortOrder = "desc",
  } = query;

  const take = 200;
  const rawActivities = await prisma.tenantActivity.findMany({
    include: {
      business: true,
      actor: true,
    },
    orderBy: { createdAt: "desc" },
    take,
  });

  const allLogs = rawActivities.map(transformActivityToAuditLog);

  const nowMs = Date.now();
  const filtered = allLogs.filter((log) => {
    if (status !== "ALL" && log.status !== status) return false;
    if (mod !== "ALL" && log.module !== mod) return false;
    if (role !== "ALL" && log.userRole !== role) return false;
    if (type !== "ALL" && log.activityType !== type) return false;

    if (dateRange !== "ALL") {
      const logTime = new Date(log.dateTime).getTime();
      const diffMs = Math.abs(nowMs - logTime);
      if (dateRange === "24h" && diffMs > 24 * 60 * 60 * 1000) return false;
      if (dateRange === "7d" && diffMs > 7 * 24 * 60 * 60 * 1000) return false;
      if (dateRange === "30d" && diffMs > 30 * 24 * 60 * 60 * 1000) return false;
      if (dateRange === "90d" && diffMs > 90 * 24 * 60 * 60 * 1000) return false;
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      const matches =
        log.activityId.toLowerCase().includes(q) ||
        log.userName.toLowerCase().includes(q) ||
        log.userRole.toLowerCase().includes(q) ||
        log.actionPerformed.toLowerCase().includes(q) ||
        log.activityType.toLowerCase().includes(q) ||
        log.module.toLowerCase().includes(q) ||
        log.ipAddress.toLowerCase().includes(q) ||
        log.status.toLowerCase().includes(q) ||
        (log.affectedEntity && log.affectedEntity.toLowerCase().includes(q)) ||
        (log.description && log.description.toLowerCase().includes(q));
      if (!matches) return false;
    }

    return true;
  });

  filtered.sort((a, b) => {
    let valA = a[sortBy] ?? "";
    let valB = b[sortBy] ?? "";
    if (sortBy === "dateTime") {
      const timeA = new Date(valA).getTime() || 0;
      const timeB = new Date(valB).getTime() || 0;
      return sortOrder === "asc" ? timeA - timeB : timeB - timeA;
    }
    if (typeof valA === "string") valA = valA.toLowerCase();
    if (typeof valB === "string") valB = valB.toLowerCase();
    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const currentPage = Math.max(1, Number(page) || 1);
  const size = Math.max(1, Number(pageSize) || 8);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / size));
  const startIndex = (currentPage - 1) * size;
  const paginatedLogs = filtered.slice(startIndex, startIndex + size);

  const totalAllCount = allLogs.length;
  const successCount = allLogs.filter((l) => l.status === "Success").length;
  const failedCount = allLogs.filter((l) => l.status === "Failed").length;
  const warningCount = allLogs.filter((l) => l.status === "Warning").length;

  const successRate = totalAllCount > 0 ? Math.round((successCount / totalAllCount) * 100) : 100;

  const stats = {
    totalEvents: totalAllCount,
    successCount,
    failedCount,
    warningCount,
    successRate: `${successRate}%`,
  };

  return {
    logs: paginatedLogs,
    total,
    page: currentPage,
    pageSize: size,
    totalPages,
    stats,
  };
}

async function getAuditLogById(id) {
  if (!id) {
    const error = new Error("Audit log identifier is required.");
    error.statusCode = 400;
    throw error;
  }

  const raw = await prisma.tenantActivity.findFirst({
    where: {
      OR: [
        { id: id },
        ...(id.startsWith("ACT-") ? [] : []),
      ],
    },
    include: {
      business: true,
      actor: true,
    },
  });

  if (!raw) {
    const error = new Error("Audit log record not found.");
    error.statusCode = 404;
    throw error;
  }

  return transformActivityToAuditLog(raw);
}

async function getAuditStats() {
  const rawActivities = await prisma.tenantActivity.findMany({
    select: { action: true, details: true },
    take: 500,
  });

  const total = rawActivities.length;
  let success = 0;
  let failed = 0;
  let warning = 0;

  for (const act of rawActivities) {
    const st = mapStatus(act.action, act.details);
    if (st === "Success") success++;
    else if (st === "Failed") failed++;
    else if (st === "Warning") warning++;
  }

  const successRate = total > 0 ? Math.round((success / total) * 100) : 100;

  return {
    totalEvents: total,
    successCount: success,
    failedCount: failed,
    warningCount: warning,
    successRate: `${successRate}%`,
  };
}

async function exportAuditLogs(query = {}) {
  const result = await getAuditLogs({ ...query, page: 1, pageSize: 500 });
  const headers = "Activity ID,Date Time (UTC),User Name,Role,Action Performed,Activity Type,Module,IP Address,Location,Status,Entity,Description\n";
  const rows = result.logs
    .map(
      (log) =>
        `"${log.activityId}","${log.dateTime}","${log.userName}","${log.userRole}","${log.actionPerformed}","${log.activityType}","${log.module}","${log.ipAddress}","${log.location}","${log.status}","${log.affectedEntity || ""}","${log.description || ""}"`
    )
    .join("\n");

  return headers + rows;
}

module.exports = {
  getAuditLogs,
  getAuditLogById,
  getAuditStats,
  exportAuditLogs,
  recordAuditLog,
};

