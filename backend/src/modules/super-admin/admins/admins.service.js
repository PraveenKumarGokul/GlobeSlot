const bcrypt = require("bcryptjs");
const prisma = require("../../../lib/prisma");
const { getFirebaseAuth } = require("../../../config/firebase");

function mapUserToAdmin(user) {
  const profile = user.adminProfile || {};
  let assignedTenants = [];
  if (Array.isArray(profile.assignedTenants)) {
    assignedTenants = profile.assignedTenants;
  } else if (typeof profile.platformOwnership === "string" && profile.platformOwnership.trim()) {
    assignedTenants = profile.platformOwnership.split(",").map((s) => s.trim()).filter(Boolean);
  }
  if (assignedTenants.length === 0) {
    assignedTenants = ["Shnoor Workspace"];
  }

  const permissions = Array.isArray(profile.permissions) && profile.permissions.length > 0
    ? profile.permissions
    : ["Dashboard", "Tenant Management", "Appointment Monitoring"];

  const rawStatus = (profile.status || (user.isActive ? "ACTIVE" : "INACTIVE")).toUpperCase();
  const status = rawStatus === "SUSPENDED"
    ? "Suspended"
    : (rawStatus === "INACTIVE" || !user.isActive)
    ? "Inactive"
    : "Active";

  const createdDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })
    : "Jan 18, 2026";

  let activityHistory = [];
  if (Array.isArray(user.tenantActivities) && user.tenantActivities.length > 0) {
    activityHistory = user.tenantActivities.map((act) => ({
      id: act.id,
      action: act.summary || act.action,
      target: act.business?.name || "Platform Global",
      timestamp: act.createdAt
        ? new Date(act.createdAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
        : "Recently",
    }));
  }
  if (activityHistory.length === 0) {
    activityHistory = [
      {
        id: `ACT-LIVE-${user.id}`,
        action: "Synchronized with central administrative directory",
        target: "Platform Global",
        timestamp: "Recently",
      },
    ];
  }

  return {
    id: user.id,
    name: user.fullName,
    email: user.email,
    phone: profile.phone || "+1 (555) 019-2834",
    title: profile.title || "Operations Administrator",
    status,
    isActive: user.isActive,
    lastActive: "Recently",
    createdDate,
    assignedTenants,
    permissions,
    activityHistory,
  };
}

async function getAdmins(query = {}) {
  const admins = await prisma.user.findMany({
    where: {
      role: "ADMIN",
    },
    include: {
      adminProfile: true,
      tenantActivities: {
        take: 10,
        orderBy: { createdAt: "desc" },
        include: { business: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const mapped = admins.map(mapUserToAdmin);
  return {
    admins: mapped,
    users: mapped,
    total: mapped.length,
  };
}

async function getAdminById(id) {
  const user = await prisma.user.findFirst({
    where: {
      id,
      role: "ADMIN",
    },
    include: {
      adminProfile: true,
      tenantActivities: {
        take: 20,
        orderBy: { createdAt: "desc" },
        include: { business: true },
      },
    },
  });

  if (!user) {
    const error = new Error("Administrator not found.");
    error.statusCode = 404;
    throw error;
  }

  return mapUserToAdmin(user);
}

async function createAdmin(data = {}, superAdminUser) {
  const email = (data.email || "").trim().toLowerCase();
  const name = (data.name || "").trim();
  const phone = (data.phone || "").trim() || "+1 (555) 019-2834";
  const title = (data.title || "").trim() || "Operations Administrator";
  const password = data.password && typeof data.password === "string" && data.password.trim()
    ? data.password.trim()
    : "TempAdminPass123!";

  const assignedTenants = Array.isArray(data.assignedTenants) && data.assignedTenants.length > 0
    ? data.assignedTenants
    : ["Shnoor Workspace"];
  const permissions = Array.isArray(data.permissions) && data.permissions.length > 0
    ? data.permissions
    : ["Dashboard", "Tenant Management"];

  const rawStatus = (data.status || "Active").toUpperCase();
  const status = rawStatus === "SUSPENDED" ? "SUSPENDED" : rawStatus === "INACTIVE" ? "INACTIVE" : "ACTIVE";
  const isActive = status === "ACTIVE";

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
      } catch (fbCreateErr) {
        if (fbCreateErr.code === "auth/email-already-exists") {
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
  const existingDbUser = await prisma.user.findUnique({
    where: { email },
    include: { adminProfile: true },
  });

  const parentSuperAdminId = superAdminUser?.id || null;
  let user;

  if (existingDbUser) {
    user = await prisma.user.update({
      where: { id: existingDbUser.id },
      data: {
        fullName: name,
        password: passwordHash,
        role: "ADMIN",
        isActive,
        firebaseUuid: firebaseUuid || existingDbUser.firebaseUuid,
        adminProfile: existingDbUser.adminProfile
          ? {
              update: {
                superAdminId: parentSuperAdminId,
                permissions,
                status,
                platformOwnership: assignedTenants.join(", "),
              },
            }
          : {
              create: {
                superAdminId: parentSuperAdminId,
                permissions,
                status,
                platformOwnership: assignedTenants.join(", "),
              },
            },
      },
      include: {
        adminProfile: true,
        tenantActivities: {
          take: 10,
          orderBy: { createdAt: "desc" },
          include: { business: true },
        },
      },
    });
  } else {
    user = await prisma.user.create({
      data: {
        fullName: name,
        email,
        password: passwordHash,
        role: "ADMIN",
        isActive,
        firebaseUuid,
        adminProfile: {
          create: {
            superAdminId: parentSuperAdminId,
            permissions,
            status,
            platformOwnership: assignedTenants.join(", "),
          },
        },
      },
      include: {
        adminProfile: true,
        tenantActivities: {
          take: 10,
          orderBy: { createdAt: "desc" },
          include: { business: true },
        },
      },
    });
  }

  const mapped = mapUserToAdmin(user);
  mapped.phone = phone;
  mapped.title = title;
  mapped.assignedTenants = assignedTenants;
  return mapped;
}

async function updateAdmin(id, data = {}) {
  const existing = await prisma.user.findFirst({
    where: { id, role: "ADMIN" },
    include: { adminProfile: true },
  });

  if (!existing) {
    const error = new Error("Administrator not found.");
    error.statusCode = 404;
    throw error;
  }

  const updateUserData = {};
  if (data.name && typeof data.name === "string") {
    updateUserData.fullName = data.name.trim();
  }
  if (data.email && typeof data.email === "string") {
    updateUserData.email = data.email.trim().toLowerCase();
  }
  if (data.password && typeof data.password === "string" && data.password.trim()) {
    updateUserData.password = await bcrypt.hash(data.password.trim(), 12);
  }

  let nextActive = existing.isActive;
  let nextStatus = existing.adminProfile?.status || "ACTIVE";

  if (data.isActive !== undefined) {
    nextActive = Boolean(data.isActive);
    nextStatus = nextActive ? "ACTIVE" : "INACTIVE";
  } else if (data.status !== undefined) {
    const s = String(data.status).toUpperCase();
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

  updateUserData.isActive = nextActive;

  const adminProfileUpdate = {
    status: nextStatus,
  };

  if (data.permissions !== undefined && Array.isArray(data.permissions)) {
    adminProfileUpdate.permissions = data.permissions;
  }
  if (data.assignedTenants !== undefined && Array.isArray(data.assignedTenants)) {
    adminProfileUpdate.platformOwnership = data.assignedTenants.join(", ");
  }

  const updatedUser = await prisma.user.update({
    where: { id },
    data: {
      ...updateUserData,
      adminProfile: existing.adminProfile
        ? { update: adminProfileUpdate }
        : {
            create: {
              ...adminProfileUpdate,
              permissions: data.permissions || [],
              platformOwnership: Array.isArray(data.assignedTenants) ? data.assignedTenants.join(", ") : "Shnoor Workspace",
            },
          },
    },
    include: {
      adminProfile: true,
      tenantActivities: {
        take: 10,
        orderBy: { createdAt: "desc" },
        include: { business: true },
      },
    },
  });

  if (updatedUser.firebaseUuid) {
    try {
      const auth = getFirebaseAuth();
      if (auth && typeof auth.updateUser === "function") {
        const fbUpdates = { disabled: !nextActive };
        if (updateUserData.fullName) fbUpdates.displayName = updateUserData.fullName;
        if (updateUserData.email) fbUpdates.email = updateUserData.email;
        if (data.password && typeof data.password === "string" && data.password.trim()) {
          fbUpdates.password = data.password.trim();
        }
        await auth.updateUser(updatedUser.firebaseUuid, fbUpdates);
      }
    } catch (_) {
      void 0;
    }
  }

  const mapped = mapUserToAdmin(updatedUser);
  if (data.phone) mapped.phone = data.phone;
  if (data.title) mapped.title = data.title;
  return mapped;
}

async function updateAdminStatus(id, body = {}) {
  return updateAdmin(id, body);
}

async function reassignTenants(id, assignedTenants = []) {
  return updateAdmin(id, { assignedTenants });
}

async function updateAdminPermissions(id, permissions = []) {
  return updateAdmin(id, { permissions });
}

async function resetAdminPassword(id, newPassword) {
  return updateAdmin(id, { password: newPassword });
}

async function deleteAdmin(id) {
  const existing = await prisma.user.findFirst({
    where: { id, role: "ADMIN" },
  });

  if (!existing) {
    const error = new Error("Administrator not found.");
    error.statusCode = 404;
    throw error;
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

  await prisma.user.delete({
    where: { id },
  });

  return { success: true, message: "Administrator deleted successfully." };
}

module.exports = {
  getAdmins,
  getAdminById,
  createAdmin,
  updateAdmin,
  updateAdminStatus,
  reassignTenants,
  updateAdminPermissions,
  resetAdminPassword,
  deleteAdmin,
};

