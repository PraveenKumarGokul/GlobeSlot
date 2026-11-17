const bcrypt = require("bcryptjs");
const prisma = require("../../../lib/prisma");
const { getFirebaseAuth } = require("../../../config/firebase");

function normalizeRoleToLabel(role) {
  const r = (role || "").toUpperCase();
  if (r === "SUPER_ADMIN") return "Super Admin";
  if (r === "ADMIN") return "Admin";
  if (r === "BUSINESS") return "Tenant Admin";
  if (r === "STAFF") return "Staff";
  if (r === "CUSTOMER") return "Customer";
  return role || "Customer";
}

function parseLabelToRole(label) {
  const l = (label || "").trim().toUpperCase();
  if (l === "SUPER ADMIN" || l === "SUPER_ADMIN") return "SUPER_ADMIN";
  if (l === "ADMIN") return "ADMIN";
  if (l === "TENANT ADMIN" || l === "BUSINESS" || l === "TENANT_ADMIN") return "BUSINESS";
  if (l === "STAFF") return "STAFF";
  if (l === "CUSTOMER" || l === "CUSTOMER ACCOUNT" || l === "CUSTOMER_ACCOUNT") return "CUSTOMER";
  return "CUSTOMER";
}

function getDefaultPermissionsForRole(role) {
  const r = (role || "").toUpperCase();
  if (r === "SUPER_ADMIN") {
    return [
      "Manage Tenants",
      "Platform Analytics",
      "System Monitoring",
      "Audit Logs Access",
      "Billing & Subscriptions",
      "Customer Support",
      "Manage Platform Users",
      "Modify Global Security Settings"
    ];
  }
  if (r === "ADMIN") {
    return [
      "Manage Tenants",
      "Platform Analytics",
      "System Monitoring",
      "Audit Logs Access",
      "Billing & Subscriptions",
      "Customer Support",
      "Manage Platform Users"
    ];
  }
  if (r === "BUSINESS" || r === "TENANT ADMIN" || r === "TENANT_ADMIN") {
    return ["Manage Branch", "Manage Staff", "Manage Appointments", "View Schedule"];
  }
  if (r === "STAFF") {
    return ["View Schedule", "Accept Bookings"];
  }
  return ["Book Appointments", "View History"];
}

function verifyUserManagementPermission(user) {
  const role = (user?.role || "").toUpperCase();
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
    const err = new Error("Access forbidden. Admin role required.");
    err.statusCode = 403;
    throw err;
  }
  const permissions = Array.isArray(user?.permissions)
    ? user.permissions
    : (Array.isArray(user?.adminProfile?.permissions) ? user.adminProfile.permissions : []);
  const canManage =
    role === "SUPER_ADMIN" ||
    permissions.length === 0 ||
    permissions.some((p) => typeof p === "string" && p.toLowerCase().includes("user"));
  if (!canManage) {
    const err = new Error("Access forbidden. You do not have permission to manage platform users.");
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

function formatUser(u) {
  const roleLabel = normalizeRoleToLabel(u.role);
  let tenantName = "Global Platform Operations";

  if (u.adminProfile?.platformOwnership) {
    tenantName = u.adminProfile.platformOwnership;
  } else if (u.businessMember?.business?.name) {
    tenantName = u.businessMember.business.name;
  } else if (u.staffProfiles?.[0]?.business?.name) {
    tenantName = u.staffProfiles[0].business.name;
  } else if (u.customers?.[0]?.business?.name) {
    tenantName = u.customers[0].business.name;
  } else if (u.role === "CUSTOMER") {
    tenantName = "Customer Portal";
  }

  const rawStatus = (u.adminProfile?.status || (u.isActive ? "ACTIVE" : "INACTIVE")).toUpperCase();
  let status;
  if (!u.isActive || rawStatus === "INACTIVE" || rawStatus === "SUSPENDED") {
    status = rawStatus === "SUSPENDED" ? "Suspended" : "Inactive";
  } else {
    status = "Active";
  }

  const permissions = Array.isArray(u.adminProfile?.permissions) && u.adminProfile.permissions.length > 0
    ? u.adminProfile.permissions
    : (Array.isArray(u.roleRef?.permissions) && u.roleRef.permissions.length > 0
        ? u.roleRef.permissions
        : getDefaultPermissionsForRole(u.role));

  const registrationDate = u.createdAt
    ? new Date(u.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "Jan 15, 2026";

  let department = "Platform Operations";
  if (roleLabel === "Super Admin") department = "Executive Management";
  else if (roleLabel === "Admin") department = "Platform Operations";
  else if (roleLabel === "Tenant Admin") department = "General Operations";
  else if (roleLabel === "Staff") department = "Front Desk & Reception";
  else if (roleLabel === "Customer") department = "Client";

  return {
    id: u.id,
    name: u.fullName,
    fullName: u.fullName,
    email: u.email,
    phone: u.staffProfiles?.[0]?.phone || u.customers?.[0]?.phone || "+1 (555) 019-2834",
    role: roleLabel,
    rawRole: u.role,
    tenant: tenantName,
    department,
    status,
    isActive: u.isActive,
    registrationDate,
    joinedDate: registrationDate,
    createdAt: u.createdAt,
    permissions,
    mfaEnabled: Boolean(u.superAdmin || u.role === "SUPER_ADMIN"),
    superAdminId: u.adminProfile?.superAdminId || null
  };
}

function verifyAdminTargetAccess(requester, targetUser, isGlobal, platformOwnership) {
  const requesterRole = (requester?.role || "").toUpperCase();
  const targetRole = (targetUser?.role || "").toUpperCase();

  if (targetRole === "SUPER_ADMIN" && requesterRole !== "SUPER_ADMIN") {
    const err = new Error("Admins are restricted from modifying Super Admin accounts.");
    err.statusCode = 403;
    throw err;
  }

  if (targetRole === "ADMIN" && requesterRole !== "SUPER_ADMIN") {
    if (requester.id !== targetUser.id) {
      const err = new Error("Admins are restricted from managing other Admin accounts.");
      err.statusCode = 403;
      throw err;
    }
  }

  if (!isGlobal) {
    const formatted = formatUser(targetUser);
    const pLower = (platformOwnership || "").toLowerCase().trim();
    const tLower = (formatted.tenant || "").toLowerCase().trim();
    const matchesTenant = tLower === pLower || tLower.includes(pLower) || pLower.includes(tLower);
    if (!matchesTenant && requester.id !== targetUser.id) {
      const err = new Error("Access forbidden. Target user does not belong to your assigned tenant workspace.");
      err.statusCode = 403;
      throw err;
    }
  }
}

async function getUsers(requester, query = {}) {
  verifyUserManagementPermission(requester);
  const { isGlobal, platformOwnership } = getAdminTenantScope(requester);

  let whereConditions = [];

  if (!isGlobal) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(platformOwnership);
    const bizOr = isUuid
      ? [{ id: platformOwnership }, { name: { equals: platformOwnership, mode: "insensitive" } }]
      : [{ name: { equals: platformOwnership, mode: "insensitive" } }];

    whereConditions.push({
      OR: [
        { id: requester.id },
        { adminProfile: { platformOwnership } },
        { businessMember: { business: { OR: bizOr } } },
        { staffProfiles: { some: { business: { OR: bizOr } } } },
        { customers: { some: { business: { OR: bizOr } } } }
      ]
    });
  }

  if (query.search && typeof query.search === "string" && query.search.trim()) {
    const q = query.search.trim();
    whereConditions.push({
      OR: [
        { fullName: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } }
      ]
    });
  }

  if (query.role && query.role !== "ALL") {
    const mapped = parseLabelToRole(query.role);
    whereConditions.push({ role: mapped });
  }

  if (query.status && query.status !== "ALL") {
    const s = query.status.toUpperCase();
    if (s === "ACTIVE") {
      whereConditions.push({ isActive: true });
    } else {
      whereConditions.push({ isActive: false });
    }
  }

  const finalWhere = whereConditions.length > 0 ? { AND: whereConditions } : {};

  const sortField = query.sortBy || query.sortField || "createdAt";
  const sortDirection = (query.sortOrder || query.sortDirection || "desc").toLowerCase() === "asc" ? "asc" : "desc";

  const prismaSortField = sortField === "name" ? "fullName" : (sortField === "email" ? "email" : "createdAt");

  const users = await prisma.user.findMany({
    where: finalWhere,
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } }
    },
    orderBy: { [prismaSortField]: sortDirection }
  });

  let formatted = users.map(formatUser);

  if (query.tenant && query.tenant !== "ALL") {
    const tNorm = query.tenant.toLowerCase().trim();
    formatted = formatted.filter((u) => u.tenant.toLowerCase().trim() === tNorm);
  }

  const total = formatted.length;
  const active = formatted.filter((u) => u.status === "Active").length;
  const inactive = formatted.filter((u) => u.status === "Inactive").length;
  const suspended = formatted.filter((u) => u.status === "Suspended").length;

  let paginated = formatted;
  if (query.page && query.limit) {
    const p = Math.max(1, parseInt(query.page, 10));
    const l = Math.max(1, parseInt(query.limit, 10));
    paginated = formatted.slice((p - 1) * l, p * l);
  }

  return {
    success: true,
    users: paginated,
    data: paginated,
    total,
    summary: { total, active, inactive, suspended }
  };
}

async function getUserById(id, requester) {
  verifyUserManagementPermission(requester);
  const { isGlobal, platformOwnership } = getAdminTenantScope(requester);

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } }
    }
  });

  if (!user) {
    const err = new Error("User identity record not found.");
    err.statusCode = 404;
    throw err;
  }

  verifyAdminTargetAccess(requester, user, isGlobal, platformOwnership);

  return formatUser(user);
}

async function createUser(data = {}, requester) {
  const { role: requesterRole } = verifyUserManagementPermission(requester);
  const { isGlobal, platformOwnership } = getAdminTenantScope(requester);

  const requestedRole = parseLabelToRole(data.role);

  if (requestedRole === "SUPER_ADMIN") {
    const superAdminCount = await prisma.user.count({ where: { role: "SUPER_ADMIN" } });
    if (superAdminCount > 0) {
      const error = new Error("A Super Admin account already exists.");
      error.statusCode = 409;
      throw error;
    }
  }

  if (requestedRole === "SUPER_ADMIN" || requestedRole === "ADMIN") {
    if (requesterRole !== "SUPER_ADMIN") {
      const err = new Error("Admins are restricted from creating Super Admin or Admin accounts.");
      err.statusCode = 403;
      throw err;
    }
  }

  const email = (data.email || "").trim().toLowerCase();
  const name = (data.name || "").trim();
  const password = data.password && typeof data.password === "string" && data.password.trim().length >= 8
    ? data.password.trim()
    : "GlobeSlotUser#2026";
  const permissions = Array.isArray(data.permissions) && data.permissions.length > 0
    ? data.permissions
    : getDefaultPermissionsForRole(requestedRole);

  let targetTenant = (data.tenant || (isGlobal ? "Global Platform Operations" : platformOwnership)).trim();
  if (!isGlobal) {
    targetTenant = platformOwnership;
  }

  let business = null;
  if (targetTenant && !targetTenant.toLowerCase().includes("global")) {
    business = await prisma.business.findFirst({
      where: {
        OR: [
          { id: targetTenant },
          { name: { equals: targetTenant, mode: "insensitive" } }
        ]
      }
    });
  }

  let firebaseUuid = null;
  try {
    const auth = getFirebaseAuth();
    if (auth && typeof auth.createUser === "function") {
      try {
        const created = await auth.createUser({
          email,
          password,
          displayName: name
        });
        firebaseUuid = created.uid;
      } catch (fbErr) {
        if (fbErr.code === "auth/email-already-exists") {
          const existingFb = await auth.getUserByEmail(email);
          firebaseUuid = existingFb.uid;
        }
      }
    }
  } catch (_) {
    void 0;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const createdUser = await prisma.$transaction(async (tx) => {
    const existing = await tx.user.findUnique({ where: { email } });
    if (existing) {
      const err = new Error("A user account with this email address already exists.");
      err.statusCode = 400;
      throw err;
    }

    const newUser = await tx.user.create({
      data: {
        fullName: name,
        email,
        password: passwordHash,
        role: requestedRole,
        isActive: data.status !== "Inactive" && data.status !== "Suspended",
        firebaseUuid
      }
    });

    if (business) {
      if (requestedRole === "BUSINESS") {
        await tx.businessMember.create({
          data: {
            businessId: business.id,
            userId: newUser.id,
            role: "OWNER",
            status: "ACTIVE"
          }
        });
      } else if (requestedRole === "STAFF") {
        await tx.staffProfile.create({
          data: {
            businessId: business.id,
            userId: newUser.id,
            displayName: name,
            phone: data.phone || null,
            isActive: true
          }
        });
      } else if (requestedRole === "CUSTOMER") {
        await tx.customer.create({
          data: {
            businessId: business.id,
            userId: newUser.id,
            fullName: name,
            email,
            phone: data.phone || null
          }
        });
      }
    }

    if (requestedRole === "ADMIN" && requesterRole === "SUPER_ADMIN") {
      await tx.adminProfile.create({
        data: {
          userId: newUser.id,
          superAdminId: requester.id,
          permissions,
          status: "ACTIVE",
          platformOwnership: targetTenant
        }
      });
    }

    return tx.user.findUnique({
      where: { id: newUser.id },
      include: {
        adminProfile: true,
        superAdmin: true,
        businessMember: { include: { business: true } },
        staffProfiles: { include: { business: true } },
        customers: { include: { business: true } }
      }
    });
  });

  return formatUser(createdUser);
}

async function updateUser(id, data = {}, requester) {
  verifyUserManagementPermission(requester);
  const { isGlobal, platformOwnership } = getAdminTenantScope(requester);

  const existing = await prisma.user.findUnique({
    where: { id },
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } }
    }
  });

  if (!existing) {
    const err = new Error("User record not found.");
    err.statusCode = 404;
    throw err;
  }

  verifyAdminTargetAccess(requester, existing, isGlobal, platformOwnership);

  const updateData = {};
  if (data.name && typeof data.name === "string") updateData.fullName = data.name.trim();
  if (data.email && typeof data.email === "string") updateData.email = data.email.trim().toLowerCase();

  if (data.status) {
    const s = data.status.toUpperCase();
    if (s === "ACTIVE") updateData.isActive = true;
    else if (s === "INACTIVE" || s === "SUSPENDED") updateData.isActive = false;
  }

  const updated = await prisma.user.update({
    where: { id },
    data: updateData,
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } }
    }
  });

  if (updated.firebaseUuid && (updateData.fullName || updateData.email)) {
    try {
      const auth = getFirebaseAuth();
      if (auth && typeof auth.updateUser === "function") {
        const fbUpdates = {};
        if (updateData.fullName) fbUpdates.displayName = updateData.fullName;
        if (updateData.email) fbUpdates.email = updateData.email;
        await auth.updateUser(updated.firebaseUuid, fbUpdates);
      }
    } catch (_) {
      void 0;
    }
  }

  return formatUser(updated);
}

async function updateUserStatus(id, body = {}, requester) {
  verifyUserManagementPermission(requester);
  const { isGlobal, platformOwnership } = getAdminTenantScope(requester);

  const existing = await prisma.user.findUnique({
    where: { id },
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } }
    }
  });

  if (!existing) {
    const err = new Error("User not found.");
    err.statusCode = 404;
    throw err;
  }

  verifyAdminTargetAccess(requester, existing, isGlobal, platformOwnership);

  let nextActive = existing.isActive;
  let nextStatus = existing.adminProfile?.status || "ACTIVE";

  if (body.isActive !== undefined) {
    nextActive = Boolean(body.isActive);
    nextStatus = nextActive ? "ACTIVE" : "SUSPENDED";
  } else if (body.status !== undefined) {
    const s = String(body.status).toUpperCase();
    if (s === "ACTIVE") {
      nextActive = true;
      nextStatus = "ACTIVE";
    } else if (s === "SUSPENDED") {
      nextActive = false;
      nextStatus = "SUSPENDED";
    } else {
      nextActive = false;
      nextStatus = "INACTIVE";
    }
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      isActive: nextActive,
      adminProfile: existing.adminProfile
        ? { update: { status: nextStatus } }
        : undefined
    },
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } }
    }
  });

  if (updated.firebaseUuid) {
    try {
      const auth = getFirebaseAuth();
      if (auth && typeof auth.updateUser === "function") {
        await auth.updateUser(updated.firebaseUuid, { disabled: !nextActive });
      }
    } catch (_) {
      void 0;
    }
  }

  return formatUser(updated);
}

async function deleteUser(id, requester) {
  verifyUserManagementPermission(requester);
  const { isGlobal, platformOwnership } = getAdminTenantScope(requester);

  if (requester.id === id) {
    const err = new Error("You cannot delete your own account.");
    err.statusCode = 400;
    throw err;
  }

  const existing = await prisma.user.findUnique({
    where: { id },
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } }
    }
  });

  if (!existing) {
    const err = new Error("User record not found.");
    err.statusCode = 404;
    throw err;
  }

  verifyAdminTargetAccess(requester, existing, isGlobal, platformOwnership);

  if (existing.firebaseUuid) {
    try {
      const auth = getFirebaseAuth();
      if (auth && typeof auth.deleteUser === "function") {
        await auth.deleteUser(existing.firebaseUuid);
      }
    } catch (_) {
      void 0;
    }
  }

  await prisma.user.delete({ where: { id } });

  return { success: true, message: "User deleted successfully." };
}

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserStatus,
  deleteUser
};
