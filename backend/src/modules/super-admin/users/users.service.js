const bcrypt = require("bcryptjs");
const prisma = require("../../../lib/prisma");
const { getFirebaseAuth } = require("../../../config/firebase");
const { formatTenantAssociation } = require("./user-formatters");

function superAdminConflict() {
  const error = new Error("A Super Admin account already exists.");
  error.statusCode = 409;
  return error;
}

async function assertSuperAdminSlotAvailable(excludeUserId = null) {
  const count = await prisma.user.count({
    where: {
      role: "SUPER_ADMIN",
      ...(excludeUserId ? { id: { not: excludeUserId } } : {}),
    },
  });
  if (count > 0) throw superAdminConflict();
}

function normalizeRoleToLabel(role) {
  const r = (role || "").toUpperCase();
  if (r === "SUPER_ADMIN") return "Super Admin";
  if (r === "ADMIN") return "Admin";
  if (r === "BUSINESS") return "Tenant Admin";
  if (r === "STAFF") return "Staff";
  if (r === "CUSTOMER") return "Customer Account";
  return role || "Customer Account";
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
      "Modify Global Security Settings",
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
      "Manage Platform Users",
    ];
  }
  if (r === "BUSINESS" || r === "TENANT ADMIN" || r === "TENANT_ADMIN") {
    return [
      "Manage Branches",
      "Manage Staff",
      "Manage Appointments",
      "Service Catalog Management",
      "View Reports",
      "Manage Availability",
      "Billing & Invoices",
      "Activity History",
    ];
  }
  if (r === "STAFF") {
    return [
      "View Schedule",
      "Accept Bookings",
      "Update Appointment Status",
      "Manage Availability",
      "Assigned Services",
      "Performance Metrics",
    ];
  }
  return [
    "Book Appointments",
    "View Personal History",
    "Browse Services",
    "Payment History",
    "Saved Addresses",
    "Profile Settings",
  ];
}

function getDefaultPermissionsCount(role) {
  const r = (role || "").toUpperCase();
  if (r === "SUPER_ADMIN") return 8;
  if (r === "ADMIN") return 7;
  if (r === "BUSINESS") return 8;
  if (r === "STAFF") return 6;
  return 6;
}

function formatUserRecord(u) {
  const roleLabel = normalizeRoleToLabel(u.role);

  const rawStatus = (u.adminProfile?.status || (u.isActive ? "ACTIVE" : "SUSPENDED")).toUpperCase();
  let status;
  if (!u.isActive || rawStatus === "SUSPENDED" || rawStatus === "INACTIVE") {
    status = "Suspended";
  } else if (rawStatus === "AWAY") {
    status = "Away";
  } else if (rawStatus === "DO NOT DISTURB" || rawStatus === "DND") {
    status = "Do Not Disturb";
  } else if (rawStatus === "LEAVE") {
    status = "Leave";
  } else {
    status = "Active";
  }

  const permissions = Array.isArray(u.adminProfile?.permissions) && u.adminProfile.permissions.length > 0
    ? u.adminProfile.permissions
    : (Array.isArray(u.roleRef?.permissions) && u.roleRef.permissions.length > 0
        ? u.roleRef.permissions
        : getDefaultPermissionsForRole(u.role));

  const permissionsCount = permissions.length || getDefaultPermissionsCount(u.role);

  const joinedDate = u.createdAt
    ? new Date(u.createdAt).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })
    : "Jan 15, 2026";

  return {
    id: u.id,
    name: u.fullName,
    email: u.email,
    role: roleLabel,
    rawRole: u.role,
    tenant: formatTenantAssociation(u),
    status,
    isActive: u.isActive,
    lastActive: "Recently",
    mfaEnabled: Boolean(u.superAdmin || (u.role === "SUPER_ADMIN")),
    joinedDate,
    permissions,
    permissionsCount,
    superAdminId: u.adminProfile?.superAdminId || null,
  };
}

function verifyUserManagementAccess(requester) {
  const role = (requester?.role || "").toUpperCase();
  if (role !== "SUPER_ADMIN" && role !== "ADMIN") {
    const error = new Error("Access forbidden. Platform operator privileges required.");
    error.statusCode = 403;
    throw error;
  }
  if (role === "ADMIN") {
    const permissions = Array.isArray(requester?.permissions)
      ? requester.permissions
      : (Array.isArray(requester?.adminProfile?.permissions) ? requester.adminProfile.permissions : []);
    const canManageUsers = permissions.length === 0 || permissions.some((p) => typeof p === "string" && p.toLowerCase().includes("user"));
    if (!canManageUsers) {
      const error = new Error("Access forbidden. You do not have permission to manage platform users.");
      error.statusCode = 403;
      throw error;
    }
  }
}

async function notifyStaffWorkspaceChange(staffProfiles, requester, action, summaryForProfile, database = prisma) {
  if (!staffProfiles?.length) return;
  const actorName = requester?.fullName || requester?.name || requester?.email || "Super Administrator";
  await Promise.all(staffProfiles.map((profile) => database.tenantActivity.create({
    data: {
      businessId: profile.businessId,
      actorUserId: requester?.id || null,
      actorName,
      action,
      entityType: "STAFF",
      entityId: profile.id,
      summary: summaryForProfile(profile),
      details: { changeSource: "SUPER_ADMIN", staffEmail: profile.user?.email || null },
    },
  })));
}

function verifyTargetModificationAccess(requester, targetUser) {
  const requesterRole = (requester?.role || "").toUpperCase();
  const targetRole = (targetUser?.role || "").toUpperCase();

  if (targetRole === "SUPER_ADMIN" && requesterRole !== "SUPER_ADMIN") {
    const error = new Error("Admins are restricted from modifying Super Admin accounts or changing privileged roles.");
    error.statusCode = 403;
    throw error;
  }
}

async function getUsers(requester, query = {}) {
  verifyUserManagementAccess(requester);

  const requesterRole = (requester?.role || "").toUpperCase();
  const parentSuperAdminId = requesterRole === "SUPER_ADMIN" ? null : (requester?.superAdminId || requester?.adminProfile?.superAdminId || null);

  let whereClause = {};
  if (parentSuperAdminId) {
    const platformOwnership = requester.adminProfile?.platformOwnership || requester.platformOwnership || "Global Platform Operations";
    const isGlobal = platformOwnership.toLowerCase().includes("global") || platformOwnership.toLowerCase() === "all";
    if (!isGlobal) {
      whereClause = {
        OR: [
          { id: requester.id },
          { adminProfile: { superAdminId: parentSuperAdminId } },
          { adminProfile: { platformOwnership } },
        ],
      };
    }
  }

  const allUsers = await prisma.user.findMany({
    where: whereClause,
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const formattedUsers = allUsers.map(formatUserRecord);

  let filtered = formattedUsers;
  if (query.role && query.role !== "ALL") {
    const filterRoleNorm = query.role.trim().toLowerCase();
    filtered = filtered.filter((u) => u.role.toLowerCase() === filterRoleNorm || u.rawRole.toLowerCase() === filterRoleNorm);
  }
  if (query.status && query.status !== "ALL") {
    const filterStatusNorm = query.status.trim().toLowerCase();
    filtered = filtered.filter((u) => u.status.toLowerCase() === filterStatusNorm);
  }
  if (query.search && query.search.trim()) {
    const q = query.search.trim().toLowerCase();
    filtered = filtered.filter((u) =>
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.tenant.toLowerCase().includes(q) ||
      u.id.toLowerCase().includes(q)
    );
  }

  const summary = {
    total: formattedUsers.length,
    superAdmins: formattedUsers.filter((u) => u.rawRole === "SUPER_ADMIN" || u.rawRole === "ADMIN").length,
    tenantAdmins: formattedUsers.filter((u) => u.rawRole === "BUSINESS").length,
    active: formattedUsers.filter((u) => u.status === "Active").length,
  };

  return {
    users: filtered,
    data: filtered,
    total: filtered.length,
    summary,
  };
}

async function getUserById(id, requester) {
  verifyUserManagementAccess(requester);

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
  });

  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  verifyTargetModificationAccess(requester, user);
  return formatUserRecord(user);
}

async function createUser(data = {}, requester) {
  verifyUserManagementAccess(requester);

  const requesterRole = (requester?.role || "").toUpperCase();
  const requestedRole = parseLabelToRole(data.role);

  if (requestedRole === "SUPER_ADMIN" && requesterRole !== "SUPER_ADMIN") {
    const error = new Error("Admins are restricted from creating Super Admin accounts or changing privileged roles.");
    error.statusCode = 403;
    throw error;
  }

  const email = (data.email || "").trim().toLowerCase();
  const name = (data.name || "").trim();
  const password = data.password && typeof data.password === "string" && data.password.trim().length >= 8
    ? data.password.trim()
    : "GlobeSlotAdmin#2026";
  const permissions = Array.isArray(data.permissions) && data.permissions.length > 0
    ? data.permissions
    : getDefaultPermissionsForRole(requestedRole);
  const tenant = (data.tenant || "Global Platform Operations").trim();

  let firebaseUuid = null;
  try {
    const auth = getFirebaseAuth();
    if (auth && typeof auth.createUser === "function") {
      try {
        const createdFirebaseUser = await auth.createUser({
          email,
          password,
          displayName: name,
        });
        firebaseUuid = createdFirebaseUser.uid;
      } catch (fbErr) {
        if (fbErr.code === "auth/email-already-exists") {
          try {
            const existingFbUser = await auth.getUserByEmail(email);
            firebaseUuid = existingFbUser.uid;
            await auth.updateUser(firebaseUuid, {
              password,
              displayName: name,
            });
          } catch (_) {
            void 0;
          }
        }
      }
    }
  } catch (_) {
    void 0;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const parentSuperAdminId = requesterRole === "SUPER_ADMIN" ? requester.id : (requester.superAdminId || null);

  const existingDbUser = await prisma.user.findUnique({
    where: { email },
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
  });

  if (requestedRole === "SUPER_ADMIN") {
    await assertSuperAdminSlotAvailable(existingDbUser?.id || null);
  }

  let user;
  if (existingDbUser) {
    verifyTargetModificationAccess(requester, existingDbUser);

    user = await prisma.user.update({
      where: { id: existingDbUser.id },
      data: {
        fullName: name,
        password: passwordHash,
        role: requestedRole,
        isActive: true,
        firebaseUuid: firebaseUuid || existingDbUser.firebaseUuid,
        adminProfile: requestedRole === "ADMIN"
          ? (existingDbUser.adminProfile
              ? {
                  update: {
                    superAdminId: parentSuperAdminId,
                    permissions,
                    status: "ACTIVE",
                    platformOwnership: tenant,
                  },
                }
              : {
                  create: {
                    superAdminId: parentSuperAdminId,
                    permissions,
                    status: "ACTIVE",
                    platformOwnership: tenant,
                  },
                })
          : undefined,
        superAdmin: requestedRole === "SUPER_ADMIN"
          ? (existingDbUser.superAdmin
              ? { update: { isActive: true } }
              : { create: { isActive: true } })
          : undefined,
      },
      include: {
        adminProfile: true,
        superAdmin: true,
        businessMember: { include: { business: true } },
        staffProfiles: { include: { business: true } },
        customers: { include: { business: true } },
      },
    });
  } else {
    user = await prisma.user.create({
      data: {
        fullName: name,
        email,
        password: passwordHash,
        role: requestedRole,
        isActive: true,
        firebaseUuid,
        adminProfile: requestedRole === "ADMIN"
          ? {
              create: {
                superAdminId: parentSuperAdminId,
                permissions,
                status: "ACTIVE",
                platformOwnership: tenant,
              },
            }
          : undefined,
        superAdmin: requestedRole === "SUPER_ADMIN"
          ? {
              create: {
                isActive: true,
              },
            }
          : undefined,
      },
      include: {
        adminProfile: true,
        superAdmin: true,
        businessMember: { include: { business: true } },
        staffProfiles: { include: { business: true } },
        customers: { include: { business: true } },
      },
    });
  }

  try {
    const matchedRole = await prisma.role.findFirst({
      where: { OR: [{ code: requestedRole }, { name: requestedRole }] },
    });
    if (matchedRole) {
      await prisma.user.update({
        where: { id: user.id },
        data: { roleId: matchedRole.id },
      });
      await prisma.userRoleAssignment.upsert({
        where: { userId_roleId: { userId: user.id, roleId: matchedRole.id } },
        update: {},
        create: { userId: user.id, roleId: matchedRole.id },
      });
    }
  } catch (_) {
    void 0;
  }

  return formatUserRecord(user);
}

async function updateUser(id, data = {}, requester) {
  verifyUserManagementAccess(requester);

  const existing = await prisma.user.findUnique({
    where: { id },
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
  });

  if (!existing) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  verifyTargetModificationAccess(requester, existing);

  const updateData = {};
  if (data.name && typeof data.name === "string") {
    updateData.fullName = data.name.trim();
  }
  if (data.email && typeof data.email === "string") {
    updateData.email = data.email.trim().toLowerCase();
  }

  let adminProfileUpdate = null;
  if (data.permissions !== undefined || data.tenant !== undefined || data.status !== undefined) {
    adminProfileUpdate = {};
    if (Array.isArray(data.permissions)) {
      adminProfileUpdate.permissions = data.permissions;
    }
    if (typeof data.tenant === "string") {
      adminProfileUpdate.platformOwnership = data.tenant.trim();
    }
    if (typeof data.status === "string") {
      adminProfileUpdate.status = data.status.toUpperCase();
    }
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      ...updateData,
      adminProfile: adminProfileUpdate
        ? (existing.adminProfile
            ? { update: adminProfileUpdate }
            : {
                create: {
                  status: adminProfileUpdate.status || "ACTIVE",
                  platformOwnership: adminProfileUpdate.platformOwnership || "Global Platform Operations",
                  permissions: adminProfileUpdate.permissions || getDefaultPermissionsForRole(existing.role),
                },
              })
        : undefined,
    },
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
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

  return formatUserRecord(updated);
}

async function updateUserRole(id, roleStr, requester) {
  verifyUserManagementAccess(requester);

  const requesterRole = (requester?.role || "").toUpperCase();
  const newRole = parseLabelToRole(roleStr);

  const existing = await prisma.user.findUnique({
    where: { id },
    include: {
      adminProfile: true,
      superAdmin: true,
      staffProfiles: { include: { user: { select: { email: true } } } },
    },
  });

  if (!existing) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  verifyTargetModificationAccess(requester, existing);

  if (newRole === "SUPER_ADMIN" && existing.role !== "SUPER_ADMIN") {
    await assertSuperAdminSlotAvailable(existing.id);
  }

  if (newRole === "SUPER_ADMIN" && requesterRole !== "SUPER_ADMIN") {
    const error = new Error("Admins are restricted from promoting users to Super Admin.");
    error.statusCode = 403;
    throw error;
  }

  if (existing.role === "SUPER_ADMIN" && newRole !== "SUPER_ADMIN") {
    if (requesterRole !== "SUPER_ADMIN") {
      const error = new Error("Only a Super Admin can change Super Admin privileges.");
      error.statusCode = 403;
      throw error;
    }
    const superAdminCount = await prisma.user.count({ where: { role: "SUPER_ADMIN" } });
    if (superAdminCount <= 1) {
      const error = new Error("Cannot demote the primary root Super Admin.");
      error.statusCode = 400;
      throw error;
    }
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      role: newRole,
      adminProfile: newRole === "ADMIN"
        ? (existing.adminProfile
            ? { update: { status: "ACTIVE" } }
            : {
                create: {
                  status: "ACTIVE",
                  platformOwnership: "Global Platform Operations",
                  permissions: getDefaultPermissionsForRole("ADMIN"),
                },
              })
        : undefined,
      superAdmin: newRole === "SUPER_ADMIN"
        ? (existing.superAdmin
            ? { update: { isActive: true } }
            : { create: { isActive: true } })
        : undefined,
    },
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
  });

  try {
    const matchedRole = await prisma.role.findFirst({
      where: { OR: [{ code: newRole }, { name: newRole }] },
    });
    if (matchedRole) {
      await prisma.user.update({
        where: { id: updated.id },
        data: { roleId: matchedRole.id },
      });
      await prisma.userRoleAssignment.deleteMany({ where: { userId: updated.id } });
      await prisma.userRoleAssignment.create({
        data: { userId: updated.id, roleId: matchedRole.id },
      });
    }
  } catch (_) {
    void 0;
  }

  if (existing.role !== newRole && existing.staffProfiles?.length) {
    await notifyStaffWorkspaceChange(
      existing.staffProfiles,
      requester,
      "ADMIN_ROLE_CHANGED",
      (profile) => `Super Admin changed ${profile.displayName}'s platform role to ${normalizeRoleToLabel(newRole)}.`,
    );
  }

  return formatUserRecord(updated);
}

async function updateUserTenant(id, tenantData = {}, requester) {
  verifyUserManagementAccess(requester);

  const existing = await prisma.user.findUnique({
    where: { id },
    include: { adminProfile: true, businessMember: true },
  });

  if (!existing) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  verifyTargetModificationAccess(requester, existing);

  const tenantName = (typeof tenantData === "string" ? tenantData : tenantData.tenant || "").trim();

  const updated = await prisma.user.update({
    where: { id },
    data: {
      adminProfile: existing.adminProfile
        ? { update: { platformOwnership: tenantName } }
        : {
            create: {
              status: "ACTIVE",
              platformOwnership: tenantName,
              permissions: getDefaultPermissionsForRole(existing.role),
            },
          },
    },
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
  });

  return formatUserRecord(updated);
}

async function updateUserStatus(id, body = {}, requester) {
  verifyUserManagementAccess(requester);

  const existing = await prisma.user.findUnique({
    where: { id },
    include: {
      adminProfile: true,
      staffProfiles: { include: { user: { select: { email: true } } } },
    },
  });

  if (!existing) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  verifyTargetModificationAccess(requester, existing);

  let nextActive = existing.isActive;
  let nextStatus = existing.adminProfile?.status || "ACTIVE";

  if (body.isActive !== undefined) {
    nextActive = Boolean(body.isActive);
    nextStatus = nextActive ? "ACTIVE" : "SUSPENDED";
  } else if (body.status !== undefined) {
    const s = String(body.status).toUpperCase();
    if (s === "ACTIVE" || s === "AWAY" || s === "DO NOT DISTURB" || s === "DND" || s === "LEAVE") {
      nextActive = true;
      nextStatus = s;
    } else {
      nextActive = false;
      nextStatus = "SUSPENDED";
    }
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      isActive: nextActive,
      adminProfile: existing.adminProfile
        ? { update: { status: nextStatus } }
        : {
            create: {
              status: nextStatus,
              platformOwnership: "Global Platform Operations",
              permissions: getDefaultPermissionsForRole(existing.role),
            },
          },
    },
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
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

  const statusChanged = existing.isActive !== nextActive || Boolean(existing.adminProfile && existing.adminProfile.status !== nextStatus);
  if (statusChanged && existing.staffProfiles?.length) {
    const change = nextActive ? `set ${nextStatus.toLowerCase()}` : "deactivated";
    await notifyStaffWorkspaceChange(
      existing.staffProfiles,
      requester,
      "ADMIN_STATUS_CHANGED",
      (profile) => `Super Admin ${change} staff account for ${profile.displayName}.`,
    );
  }

  return formatUserRecord(updated);
}

async function deleteUser(id, requester) {
  verifyUserManagementAccess(requester);

  if (requester?.id === id) {
    const error = new Error("You cannot revoke your own account through User Management.");
    error.statusCode = 400;
    throw error;
  }

  const existing = await prisma.user.findUnique({
    where: { id },
    include: {
      superAdmin: true,
      staffProfiles: { include: { user: { select: { email: true } } } },
    },
  });

  if (!existing) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  verifyTargetModificationAccess(requester, existing);

  if (existing.role === "SUPER_ADMIN") {
    const superAdminCount = await prisma.user.count({ where: { role: "SUPER_ADMIN" } });
    if (superAdminCount <= 1) {
      const error = new Error("Cannot delete the root Super Admin identity.");
      error.statusCode = 400;
      throw error;
    }
  }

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

  await prisma.$transaction(async (transaction) => {
    await notifyStaffWorkspaceChange(
      existing.staffProfiles,
      requester,
      "ADMIN_REMOVED",
      (profile) => `Super Admin removed ${profile.displayName} from the workspace staff directory.`,
      transaction,
    );
    await transaction.user.delete({ where: { id } });
  });

  return { success: true, message: "User identity revoked successfully." };
}

async function getRoles(requester) {
  verifyUserManagementAccess(requester);
  const [dbRoles, userRoleCounts] = await Promise.all([
    prisma.role.findMany({
      include: {
        _count: {
          select: { users: true },
        },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.user.groupBy({
      by: ["role"],
      where: { isActive: true },
      _count: { id: true },
    }),
  ]);

  const countByRoleCode = userRoleCounts.reduce((acc, curr) => {
    acc[curr.role] = curr._count.id;
    return acc;
  }, {});

  return {
    success: true,
    roles: dbRoles.map((r) => {
      const activeCount = countByRoleCode[r.code] ?? (r._count?.users || 0);

      return {
        id: r.id,
        code: r.code,
        name: r.name,
        description: r.description,
        type: r.type,
        accessLevelBadge: r.accessLevelBadge,
        badgeColor: r.badgeColor,
        isImmutable: r.isImmutable,
        permissions: r.permissions,
        assignedAdminsCount: activeCount,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      };
    }),
  };
}

async function createRole(data = {}, requester) {
  const role = (requester?.role || "").toUpperCase();
  if (role !== "SUPER_ADMIN") {
    const error = new Error("Only Super Admin can create custom operational roles.");
    error.statusCode = 403;
    throw error;
  }

  const name = (data.name || "").trim();
  const code = (data.code || data.name || "").trim().toUpperCase().replace(/[^A-Z0-9_]/g, "_");
  if (!name) {
    const error = new Error("Role name is required.");
    error.statusCode = 400;
    throw error;
  }

  const existing = await prisma.role.findFirst({
    where: { OR: [{ code }, { name }] },
  });
  if (existing) {
    const error = new Error("A role with this name or code already exists.");
    error.statusCode = 400;
    throw error;
  }

  const newRole = await prisma.role.create({
    data: {
      name,
      code,
      description: data.description || "",
      type: "CUSTOM",
      accessLevelBadge: data.accessLevelBadge || "Custom Tier",
      badgeColor: data.badgeColor || "bg-indigo-50 text-indigo-700 border-indigo-200/60",
      isImmutable: false,
      permissions: data.permissions || {},
    },
  });

  return {
    success: true,
    message: "Role created successfully.",
    role: newRole,
  };
}

async function updateRole(id, data = {}, requester) {
  const role = (requester?.role || "").toUpperCase();
  if (role !== "SUPER_ADMIN") {
    const error = new Error("Only Super Admin can modify operational roles.");
    error.statusCode = 403;
    throw error;
  }

  const existing = await prisma.role.findUnique({ where: { id } });
  if (!existing) {
    const error = new Error("Role not found.");
    error.statusCode = 404;
    throw error;
  }

  if (existing.isImmutable && data.code && data.code !== existing.code) {
    const error = new Error("System roles cannot have their core identifier modified.");
    error.statusCode = 400;
    throw error;
  }

  const updated = await prisma.role.update({
    where: { id },
    data: {
      name: data.name !== undefined ? data.name.trim() : existing.name,
      description: data.description !== undefined ? data.description : existing.description,
      permissions: data.permissions !== undefined ? data.permissions : existing.permissions,
      accessLevelBadge: data.accessLevelBadge !== undefined ? data.accessLevelBadge : existing.accessLevelBadge,
      badgeColor: data.badgeColor !== undefined ? data.badgeColor : existing.badgeColor,
    },
  });

  return {
    success: true,
    message: "Role updated successfully.",
    role: updated,
  };
}

async function deleteRole(id, requester) {
  const role = (requester?.role || "").toUpperCase();
  if (role !== "SUPER_ADMIN") {
    const error = new Error("Only Super Admin can delete operational roles.");
    error.statusCode = 403;
    throw error;
  }

  const existing = await prisma.role.findUnique({
    where: { id },
    include: { _count: { select: { users: true, userRoles: true } } },
  });
  if (!existing) {
    const error = new Error("Role not found.");
    error.statusCode = 404;
    throw error;
  }

  if (existing.isImmutable || existing.type === "SYSTEM") {
    const error = new Error("Core system roles cannot be deleted.");
    error.statusCode = 400;
    throw error;
  }

  const inUse = (existing._count?.users || 0) + (existing._count?.userRoles || 0);
  if (inUse > 0) {
    const error = new Error("Cannot delete a role that is currently assigned to users.");
    error.statusCode = 400;
    throw error;
  }

  await prisma.role.delete({ where: { id } });
  return {
    success: true,
    message: "Role deleted successfully.",
  };
}

async function getRolesAndPermissions() {
  const dbRoles = await prisma.role.findMany({
    include: {
      _count: {
        select: { users: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const roles = dbRoles.map((r, idx) => ({
    id: r.code,
    dbId: r.id,
    name: r.name,
    code: r.code,
    level: idx + 1,
    description: r.description,
    assignedAdminsCount: r._count?.users || 0,
    permissions: r.permissions,
    isImmutable: r.isImmutable,
    type: r.type,
    badgeColor: r.badgeColor,
    accessLevelBadge: r.accessLevelBadge,
  }));

  return {
    success: true,
    roles,
    permissions: [
      "Manage Tenants",
      "Platform Analytics",
      "System Monitoring",
      "Audit Logs Access",
      "Billing & Subscriptions",
      "Customer Support",
      "Manage Platform Users",
      "Modify Global Security Settings",
    ],
    statusPool: ["Active", "Away", "Do Not Disturb", "Leave", "Suspended"],
  };
}

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserRole,
  updateUserTenant,
  updateUserStatus,
  deleteUser,
  getRolesAndPermissions,
  getRoles,
  createRole,
  updateRole,
  deleteRole,
};

