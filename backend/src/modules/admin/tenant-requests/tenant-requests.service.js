const prisma = require("../../../lib/prisma");

const categoryTypeMap = {
  Shops: "SALON",
  Hospitals: "CLINIC",
  Clinics: "CLINIC",
  Pharmacies: "CLINIC",
  "Service Desks": "OTHERS"
};

const typeCategoryMap = {
  SALON: "Shops",
  CLINIC: "Clinics",
  OTHERS: "Service Desks"
};

function checkTenantPermission(user) {
  const role = (user?.role || "").toUpperCase();
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
    const err = new Error("Access forbidden. Admin role required.");
    err.statusCode = 403;
    throw err;
  }
  const permissions = Array.isArray(user?.permissions)
    ? user.permissions
    : Array.isArray(user?.adminProfile?.permissions)
    ? user.adminProfile.permissions
    : [];
  const hasTenantPerm =
    role === "SUPER_ADMIN" ||
    permissions.length === 0 ||
    permissions.some((p) => typeof p === "string" && p.toLowerCase().includes("tenant"));
  if (!hasTenantPerm) {
    const err = new Error("Access forbidden. You do not have permission to manage tenant requests.");
    err.statusCode = 403;
    throw err;
  }
  return { role, permissions };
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

function mapBusinessToTenantRequest(business) {
  const settings = business.settings || {};
  const storedReq = settings.tenantRequest || {};
  const cat = storedReq.category || settings.category || typeCategoryMap[business.type] || "Clinics";
  const sub = business.subscriptions?.[0];
  const planName = sub?.plan?.name || storedReq.plan || "Unassigned";
  const ownerMember = business.members?.find((m) => m.role === "OWNER");
  const owner = ownerMember?.user || business.members?.[0]?.user;
  const ownerName = storedReq.ownerName || owner?.fullName || business.name + " Owner";
  const phone = business.phone && business.phone !== "Not provided" ? business.phone : (storedReq.phone || "");
  const email = business.email || owner?.email || "";
  const submissionDate = storedReq.submissionDate || (business.createdAt ? new Date(business.createdAt).toISOString() : new Date().toISOString());

  const storedStatus = String(storedReq.status || "").trim().toLowerCase();
  const status = storedStatus.includes("reject")
    ? "Rejected"
    : storedStatus.includes("approv")
      ? "Approved"
      : storedStatus.includes("pending")
        ? "Pending Review"
        : business.status === "ONBOARDING" ? "Pending Review" : "Approved";

  const domain = storedReq.registrationDetails?.domain || (business.name.toLowerCase().replace(/[^a-z0-9]/g, "") + ".globeslot.io");

  return {
    id: storedReq.id || business.id,
    businessId: business.id,
    businessName: business.name,
    ownerName,
    category: cat,
    email,
    phone,
    submissionDate,
    status,
    plan: planName,
    businessAddress: storedReq.businessAddress || settings.address || "",
    requestedServices: Array.isArray(storedReq.requestedServices) ? storedReq.requestedServices : [],
    supportingDocuments: Array.isArray(storedReq.supportingDocuments) ? storedReq.supportingDocuments : [],
    registrationDetails: {
      businessType: storedReq.registrationDetails?.businessType || business.type || "",
      ein: storedReq.registrationDetails?.ein || "",
      expectedStaff: storedReq.registrationDetails?.expectedStaff ?? null,
      expectedMonthlyBookings: storedReq.registrationDetails?.expectedMonthlyBookings ?? null,
      requestedBranches: storedReq.registrationDetails?.requestedBranches ?? business.branches?.length ?? 0,
      requestedPlan: storedReq.registrationDetails?.requestedPlan || planName,
      domain,
      description: storedReq.registrationDetails?.description || ""
    },
    approvedAt: storedReq.approvedAt,
    approvedBy: storedReq.approvedBy,
    rejectedAt: storedReq.rejectedAt,
    rejectedBy: storedReq.rejectedBy,
    rejectionReason: storedReq.rejectionReason,
    recommendation: storedReq.recommendation
  };
}

async function getAllRequestsMerged(user) {
  const { isGlobal, platformOwnership } = getAdminTenantScope(user);
  const where = isGlobal
    ? {}
    : {
        OR: [
          { id: platformOwnership },
          { name: { equals: platformOwnership, mode: "insensitive" } },
          ...(user?.id ? [{ members: { some: { userId: user.id } } }] : []),
        ],
      };
  const businesses = await prisma.business.findMany({
    where,
    include: {
      members: { include: { user: true } },
      subscriptions: { include: { plan: true } },
      branches: true
    }
  });

  return businesses
    .filter((business) => {
      const tenantRequest = business.settings?.tenantRequest;
      return Boolean(tenantRequest && typeof tenantRequest === "object") || business.status === "ONBOARDING";
    })
    .map(mapBusinessToTenantRequest);
}

async function getRequests(user, query = {}) {
  checkTenantPermission(user);
  let list = await getAllRequestsMerged(user);

  const { search, category, status, dateRange, sortBy = "submissionDate", sortOrder = "desc", page, limit } = query;

  if (typeof category === "string" && category !== "ALL") {
    list = list.filter((r) => (r.category || "").toLowerCase() === category.toLowerCase());
  }

  if (typeof status === "string" && status !== "ALL") {
    list = list.filter((r) => (r.status || "").toLowerCase() === status.toLowerCase());
  }

  if (dateRange && dateRange !== "ALL") {
    const now = new Date();
    const currentMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const nextMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
    const previousMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
    list = list.filter((r) => {
      const submissionDate = new Date(r.submissionDate);
      if (Number.isNaN(submissionDate.getTime())) return false;
      if (dateRange === "THIS_MONTH") return submissionDate >= currentMonthStart && submissionDate < nextMonthStart;
      if (dateRange === "LAST_MONTH") return submissionDate >= previousMonthStart && submissionDate < currentMonthStart;
      if (dateRange === "OLDER") return submissionDate < previousMonthStart;
      return true;
    });
  }

  if (typeof search === "string" && search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (r) =>
        String(r.id || "").toLowerCase().includes(q) ||
        String(r.businessName || "").toLowerCase().includes(q) ||
        String(r.ownerName || "").toLowerCase().includes(q) ||
        String(r.email || "").toLowerCase().includes(q) ||
        String(r.category || "").toLowerCase().includes(q)
    );
  }

  const sortFields = new Set(["id", "businessName", "ownerName", "category", "submissionDate", "status"]);
  const safeSortBy = typeof sortBy === "string" && sortFields.has(sortBy) ? sortBy : "submissionDate";
  const safeSortOrder = String(sortOrder).toLowerCase() === "asc" ? "asc" : "desc";
  list.sort((a, b) => {
    let valA = a[safeSortBy] ?? "";
    let valB = b[safeSortBy] ?? "";
    if (typeof valA === "string") valA = valA.toLowerCase();
    if (typeof valB === "string") valB = valB.toLowerCase();
    if (valA < valB) return safeSortOrder === "asc" ? -1 : 1;
    if (valA > valB) return safeSortOrder === "asc" ? 1 : -1;
    const dateA = new Date(a.submissionDate).getTime() || 0;
    const dateB = new Date(b.submissionDate).getTime() || 0;
    if (dateA !== dateB) return dateB - dateA;
    return 0;
  });

  const total = list.length;
  const pending = list.filter((r) => r.status === "Pending Review").length;
  const approved = list.filter((r) => r.status === "Approved").length;
  const rejected = list.filter((r) => r.status === "Rejected").length;

  let paginated = list;
  if (page !== undefined || limit !== undefined) {
    const parsedPage = Number.parseInt(page, 10);
    const parsedPageSize = Number.parseInt(limit, 10);
    const pageNum = Number.isFinite(parsedPage) ? Math.max(1, parsedPage) : 1;
    const pageSize = Number.isFinite(parsedPageSize) ? Math.min(100, Math.max(1, parsedPageSize)) : 20;
    paginated = list.slice((pageNum - 1) * pageSize, pageNum * pageSize);
  }

  return {
    requests: paginated,
    total,
    summary: { total, pending, approved, rejected }
  };
}

async function getRequestById(id, user) {
  checkTenantPermission(user);
  const list = await getAllRequestsMerged(user);
  const reqItem = list.find((r) => r.id === id || r.businessId === id);
  if (!reqItem) {
    const err = new Error("Tenant onboarding request not found.");
    err.statusCode = 404;
    throw err;
  }

  return reqItem;
}

async function approveRequest(id, user) {
  const { role, permissions } = checkTenantPermission(user);
  const { isGlobal } = getAdminTenantScope(user);

  const list = await getAllRequestsMerged(user);
  const reqItem = list.find((r) => r.id === id || r.businessId === id);
  if (!reqItem) {
    const err = new Error("Tenant request not found.");
    err.statusCode = 404;
    throw err;
  }

  if (reqItem.status === "Approved") {
    const err = new Error("This tenant request has already been approved.");
    err.statusCode = 400;
    throw err;
  }

  if (reqItem.status === "Rejected") {
    const err = new Error("This tenant request has already been rejected and cannot be approved.");
    err.statusCode = 400;
    throw err;
  }

  const canApprove =
    role === "SUPER_ADMIN" ||
    isGlobal ||
    permissions.some(
      (p) =>
        typeof p === "string" &&
        (p.toLowerCase().includes("approve") ||
          p.toLowerCase().includes("provision") ||
          p.toLowerCase().includes("manage tenant"))
    );

  const adminName = user.fullName || user.name || user.email || "Admin";

  if (!canApprove) {
    reqItem.recommendation = {
      action: "APPROVE",
      recommendedBy: adminName,
      recommendedAt: new Date().toISOString(),
      note: "Admin verified documents and recommended workspace approval for Super Admin finalization."
    };

    if (reqItem.businessId) {
      const biz = await prisma.business.findUnique({ where: { id: reqItem.businessId } });
      if (biz) {
        const curSettings = biz.settings || {};
        await prisma.business.update({
          where: { id: biz.id },
          data: {
            settings: {
              ...curSettings,
              tenantRequest: {
                ...(curSettings.tenantRequest || reqItem),
                recommendation: reqItem.recommendation
              }
            }
          }
        });
        await prisma.tenantActivity.create({
          data: {
            businessId: biz.id,
            actorUserId: user.id || null,
            actorName: adminName,
            action: "REQUEST_RECOMMENDED",
            entityType: "TENANT",
            entityId: biz.id,
            summary: `Admin ${adminName} submitted an approval recommendation for Super Admin review.`,
            details: { recommendation: reqItem.recommendation }
          }
        });
      }
    }

    return {
      success: true,
      message: `Tenant request for "${reqItem.businessName}" submitted with approval recommendation for Super Admin finalization.`,
      request: reqItem
    };
  }

  const nowIso = new Date().toISOString();
  reqItem.status = "Approved";
  reqItem.approvedAt = nowIso;
  reqItem.approvedBy = adminName;

  let targetBiz;
  if (reqItem.businessId) {
    targetBiz = await prisma.business.findUnique({ where: { id: reqItem.businessId } });
  } else {
    targetBiz = await prisma.business.findFirst({
      where: {
        OR: [{ email: reqItem.email }, { name: reqItem.businessName }]
      }
    });
  }

  const mappedType = categoryTypeMap[reqItem.category] || "OTHERS";

  if (targetBiz) {
    const curSettings = targetBiz.settings || {};
    targetBiz = await prisma.business.update({
      where: { id: targetBiz.id },
      data: {
        status: "ACTIVE",
        settings: {
          ...curSettings,
          tenantRequest: {
            ...(curSettings.tenantRequest || reqItem),
            status: "Approved",
            approvedAt: nowIso,
            approvedBy: adminName
          }
        }
      }
    });

    try {
      await prisma.tenantActivity.create({
        data: {
          businessId: targetBiz.id,
          actorUserId: user.id || null,
          actorName: adminName,
          action: "REQUEST_APPROVED",
          entityType: "TENANT",
          entityId: targetBiz.id,
          summary: `Tenant onboarding request approved and provisioned by ${adminName}.`,
          details: { requestId: reqItem.id, approvedBy: adminName }
        }
      });
    } catch (_) {
      void 0;
    }
  } else {
    targetBiz = await prisma.business.create({
      data: {
        name: reqItem.businessName,
        email: reqItem.email,
        phone: reqItem.phone,
        type: mappedType,
        status: "ACTIVE",
        settings: {
          address: reqItem.businessAddress,
          category: reqItem.category,
          tenantRequest: {
            ...reqItem,
            status: "Approved",
            approvedAt: nowIso,
            approvedBy: adminName
          }
        },
        branches: {
          create: {
            name: `${reqItem.businessName} Main Branch`,
            type: mappedType,
            status: "ACTIVE"
          }
        }
      }
    });

    try {
      await prisma.tenantActivity.create({
        data: {
          businessId: targetBiz.id,
          actorUserId: user.id || null,
          actorName: adminName,
          action: "TENANT_PROVISIONED",
          entityType: "TENANT",
          entityId: targetBiz.id,
          summary: `New tenant workspace provisioned for ${reqItem.businessName} by ${adminName}.`,
          details: { requestId: reqItem.id, approvedBy: adminName }
        }
      });
    } catch (_) {
      void 0;
    }
  }

  reqItem.businessId = targetBiz.id;

  return {
    success: true,
    message: `Tenant request for "${reqItem.businessName}" has been successfully approved and workspace provisioned.`,
    request: reqItem
  };
}

async function rejectRequest(id, data = {}, user) {
  const { role, permissions } = checkTenantPermission(user);
  const { isGlobal } = getAdminTenantScope(user);

  const list = await getAllRequestsMerged(user);
  const reqItem = list.find((r) => r.id === id || r.businessId === id);
  if (!reqItem) {
    const err = new Error("Tenant request not found.");
    err.statusCode = 404;
    throw err;
  }

  if (reqItem.status === "Rejected") {
    const err = new Error("This tenant request has already been rejected.");
    err.statusCode = 400;
    throw err;
  }

  if (reqItem.status === "Approved") {
    const err = new Error("This tenant request has already been approved and cannot be rejected.");
    err.statusCode = 400;
    throw err;
  }

  const canReject =
    role === "SUPER_ADMIN" ||
    isGlobal ||
    permissions.some(
      (p) =>
        typeof p === "string" &&
        (p.toLowerCase().includes("reject") ||
          p.toLowerCase().includes("delete") ||
          p.toLowerCase().includes("manage tenant"))
    );

  const adminName = user.fullName || user.name || user.email || "Admin";
  const reason = typeof data?.reason === "string" && data.reason.trim()
    ? data.reason.trim().slice(0, 1000)
    : "Application rejected during administrative verification.";

  if (!canReject) {
    reqItem.recommendation = {
      action: "REJECT",
      recommendedBy: adminName,
      recommendedAt: new Date().toISOString(),
      reason,
      note: "Admin reviewed documents and recommended application rejection to Super Admin."
    };

    if (reqItem.businessId) {
      const biz = await prisma.business.findUnique({ where: { id: reqItem.businessId } });
      if (biz) {
        const curSettings = biz.settings || {};
        await prisma.business.update({
          where: { id: biz.id },
          data: {
            settings: {
              ...curSettings,
              tenantRequest: {
                ...(curSettings.tenantRequest || reqItem),
                recommendation: reqItem.recommendation
              }
            }
          }
        });
        await prisma.tenantActivity.create({
          data: {
            businessId: biz.id,
            actorUserId: user.id || null,
            actorName: adminName,
            action: "REQUEST_RECOMMENDED",
            entityType: "TENANT",
            entityId: biz.id,
            summary: `Admin ${adminName} submitted a rejection recommendation for Super Admin review. Reason: ${reason}.`,
            details: { recommendation: reqItem.recommendation }
          }
        });
      }
    }

    return {
      success: true,
      message: `Tenant request rejection recommendation for "${reqItem.businessName}" submitted for Super Admin review.`,
      request: reqItem
    };
  }

  const nowIso = new Date().toISOString();
  reqItem.status = "Rejected";
  reqItem.rejectedAt = nowIso;
  reqItem.rejectedBy = adminName;
  reqItem.rejectionReason = reason;

  let targetBiz;
  if (reqItem.businessId) {
    targetBiz = await prisma.business.findUnique({ where: { id: reqItem.businessId } });
  } else {
    targetBiz = await prisma.business.findFirst({
      where: {
        OR: [{ email: reqItem.email }, { name: reqItem.businessName }]
      }
    });
  }

  if (targetBiz) {
    const curSettings = targetBiz.settings || {};
    await prisma.business.update({
      where: { id: targetBiz.id },
      data: {
        status: "SUSPENDED",
        settings: {
          ...curSettings,
          tenantRequest: {
            ...(curSettings.tenantRequest || reqItem),
            status: "Rejected",
            rejectedAt: nowIso,
            rejectedBy: adminName,
            rejectionReason: reason
          }
        }
      }
    });

    try {
      await prisma.tenantActivity.create({
        data: {
          businessId: targetBiz.id,
          actorUserId: user.id || null,
          actorName: adminName,
          action: "REQUEST_REJECTED",
          entityType: "TENANT",
          entityId: targetBiz.id,
          summary: `Tenant onboarding request rejected by ${adminName}. Reason: ${reason}.`,
          details: { requestId: reqItem.id, rejectedBy: adminName, reason }
        }
      });
    } catch (_) {
      void 0;
    }
  }

  return {
    success: true,
    message: `Tenant request for "${reqItem.businessName}" has been rejected.`,
    request: reqItem
  };
}

module.exports = {
  getRequests,
  getRequestById,
  approveRequest,
  rejectRequest
};

