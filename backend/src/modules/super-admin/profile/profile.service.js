const prisma = require("../../../lib/prisma");
const { getFirebaseAuth } = require("../../../config/firebase");

function extractProfileDetails(user) {
  const profile = user.adminProfile || {};
  let permissionsList = [
    "Manage Tenants",
    "Platform Analytics",
    "System Monitoring",
    "Audit Logs Access",
    "Billing & Subscriptions",
    "Customer Support",
    "Manage Platform Users",
    "Modify Global Security Settings",
  ];

  let phone = "";
  let jobTitle = "Chief Systems Architect";
  let location = "San Francisco, CA (UTC-7)";
  let avatar = "";

  if (Array.isArray(profile.permissions)) {
    permissionsList = profile.permissions.length > 0 ? profile.permissions : permissionsList;
  } else if (profile.permissions && typeof profile.permissions === "object") {
    if (Array.isArray(profile.permissions.list)) {
      permissionsList = profile.permissions.list;
    }
    if (typeof profile.permissions.phone === "string") {
      phone = profile.permissions.phone;
    }
    if (typeof profile.permissions.jobTitle === "string") {
      jobTitle = profile.permissions.jobTitle;
    }
    if (typeof profile.permissions.location === "string") {
      location = profile.permissions.location;
    }
    if (typeof profile.permissions.avatar === "string") {
      avatar = profile.permissions.avatar;
    }
  }

  if (profile.platformOwnership && profile.platformOwnership !== "GLOBAL" && profile.platformOwnership !== "Global Platform Operations") {
    location = profile.platformOwnership;
  }

  return {
    permissionsList,
    phone,
    jobTitle,
    location,
    avatar,
  };
}

function buildDefaultSessions(lastActiveTime) {
  const lastActiveFormatted = lastActiveTime
    ? new Date(lastActiveTime).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
    : "Just now";

  return [
    {
      id: "sess-root-current",
      device: "Windows 11 • Chrome Desktop",
      ip: "192.168.1.1 (Current)",
      location: "Localhost Developer Gateway",
      lastActive: lastActiveFormatted,
      status: "Active Session",
      isCurrent: true,
    },
    {
      id: "sess-root-macos",
      device: "macOS Sonoma • Safari",
      ip: "142.250.190.46",
      location: "San Francisco, United States",
      lastActive: "2 days ago",
      status: "Closed",
      isCurrent: false,
    },
    {
      id: "sess-root-ios",
      device: "iOS 17 • Mobile Safari",
      ip: "172.56.21.89",
      location: "New York, United States",
      lastActive: "Oct 28, 2026",
      status: "Expired",
      isCurrent: false,
    },
  ];
}

async function getSuperAdminProfile(identity) {
  if (!identity || (!identity.id && !identity.uid && !identity.email)) {
    const error = new Error("Authentication credentials missing.");
    error.statusCode = 401;
    throw error;
  }

  const userId = identity.id || identity.uid;
  const email = typeof identity.email === "string" ? identity.email.toLowerCase() : "";
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId || "");

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        ...(isUuid ? [{ id: userId }] : []),
        ...(userId ? [{ firebaseUuid: userId }] : []),
        ...(email ? [{ email }] : []),
      ],
    },
    include: {
      superAdmin: true,
      adminProfile: true,
    },
  });

  if (!user) {
    const error = new Error("Super Admin account not found.");
    error.statusCode = 404;
    throw error;
  }

  if (user.role !== "SUPER_ADMIN") {
    const error = new Error("Access forbidden. Profile endpoint is restricted to Super Admin accounts.");
    error.statusCode = 403;
    throw error;
  }

  if (!user.superAdmin) {
    await prisma.superAdmin.upsert({
      where: { userId: user.id },
      create: { userId: user.id, isActive: true },
      update: { isActive: true },
    }).catch(() => null);
  }

  let firebaseUser = null;
  if (user.firebaseUuid) {
    try {
      const auth = getFirebaseAuth();
      firebaseUser = await auth.getUser(user.firebaseUuid);
    } catch {
      firebaseUser = null;
    }
  }

  const extracted = extractProfileDetails(user);

  const phone = extracted.phone || firebaseUser?.phoneNumber || "+1 (555) 901-2044";
  const avatar = extracted.avatar || firebaseUser?.photoURL || "";
  const sessions = buildDefaultSessions(user.updatedAt || user.createdAt);

  return {
    id: user.id,
    superAdminId: user.superAdmin?.id || user.id,
    firebaseUuid: user.firebaseUuid || user.id,
    fullName: user.fullName || "Super Administrator",
    displayName: user.fullName || "Super Administrator",
    email: user.email,
    role: user.role,
    roleLabel: "Super Administrator",
    clearanceLevel: "LEVEL-0 ROOT PRIVILEGES",
    authorityLevel: "Super Admin (Root)",
    status: user.isActive ? "Active" : "Inactive",
    rootAuthorityActive: user.isActive,
    phone,
    jobTitle: extracted.jobTitle,
    location: extracted.location,
    avatar,
    photoURL: avatar,
    permissions: extracted.permissionsList,
    platformOwnership: user.adminProfile?.platformOwnership || "Global Platform Operations",
    mfaEnforced: true,
    mfaType: "Hardware & Authenticator",
    tenantScope: "All Multi-Tenant Partitions",
    idleSessionLock: "30 Minutes Inactivity",
    emailVerified: Boolean(firebaseUser?.emailVerified),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    sessions,
  };
}

async function updateSuperAdminProfile(identity, payload) {
  if (!identity || (!identity.id && !identity.uid && !identity.email)) {
    const error = new Error("Authentication credentials missing.");
    error.statusCode = 401;
    throw error;
  }

  const userId = identity.id || identity.uid;
  const email = typeof identity.email === "string" ? identity.email.toLowerCase() : "";
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId || "");

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        ...(isUuid ? [{ id: userId }] : []),
        ...(userId ? [{ firebaseUuid: userId }] : []),
        ...(email ? [{ email }] : []),
      ],
    },
    include: {
      superAdmin: true,
      adminProfile: true,
    },
  });

  if (!user) {
    const error = new Error("Super Admin account not found.");
    error.statusCode = 404;
    throw error;
  }

  if (user.role !== "SUPER_ADMIN") {
    const error = new Error("Access forbidden. Profile endpoint is restricted to Super Admin accounts.");
    error.statusCode = 403;
    throw error;
  }

  const currentExtracted = extractProfileDetails(user);

  const nextFullName = typeof payload.fullName === "string" && payload.fullName.trim()
    ? payload.fullName.trim()
    : user.fullName;

  const nextPhone = typeof payload.phone === "string"
    ? payload.phone.trim()
    : currentExtracted.phone;

  const nextJobTitle = typeof payload.jobTitle === "string"
    ? payload.jobTitle.trim()
    : currentExtracted.jobTitle;

  const nextLocation = typeof payload.location === "string"
    ? payload.location.trim()
    : currentExtracted.location;

  const nextAvatar = typeof payload.avatar === "string"
    ? payload.avatar.trim()
    : (typeof payload.photoURL === "string" ? payload.photoURL.trim() : currentExtracted.avatar);

  const updatedPermissionsData = {
    list: currentExtracted.permissionsList,
    phone: nextPhone,
    jobTitle: nextJobTitle,
    location: nextLocation,
    avatar: nextAvatar,
  };

  await prisma.user.update({
    where: { id: user.id },
    data: {
      fullName: nextFullName,
      updatedAt: new Date(),
    },
  });

  await prisma.superAdmin.upsert({
    where: { userId: user.id },
    create: { userId: user.id, isActive: true },
    update: { isActive: true },
  }).catch(() => null);

  await prisma.adminProfile.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      permissions: updatedPermissionsData,
      status: "ACTIVE",
      platformOwnership: nextLocation || "Global Platform Operations",
    },
    update: {
      permissions: updatedPermissionsData,
      platformOwnership: nextLocation || "Global Platform Operations",
      updatedAt: new Date(),
    },
  });

  if (user.firebaseUuid) {
    try {
      const auth = getFirebaseAuth();
      const fbUpdate = {};
      if (nextFullName) fbUpdate.displayName = nextFullName;
      if (typeof nextAvatar === "string") fbUpdate.photoURL = nextAvatar;
      if (Object.keys(fbUpdate).length > 0) {
        await auth.updateUser(user.firebaseUuid, fbUpdate);
      }
    } catch {
    }
  }

  return getSuperAdminProfile(identity);
}

async function changePassword(identity, payload) {
  if (!identity || (!identity.id && !identity.uid && !identity.email)) {
    const error = new Error("Authentication credentials missing.");
    error.statusCode = 401;
    throw error;
  }

  const userId = identity.id || identity.uid;
  const email = typeof identity.email === "string" ? identity.email.toLowerCase() : "";
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId || "");

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        ...(isUuid ? [{ id: userId }] : []),
        ...(userId ? [{ firebaseUuid: userId }] : []),
        ...(email ? [{ email }] : []),
      ],
    },
  });

  if (!user) {
    const error = new Error("Super Admin account not found.");
    error.statusCode = 404;
    throw error;
  }

  if (user.role !== "SUPER_ADMIN") {
    const error = new Error("Access forbidden. Profile endpoint is restricted to Super Admin accounts.");
    error.statusCode = 403;
    throw error;
  }

  const { newPassword } = payload || {};

  if (!user.firebaseUuid) {
    const error = new Error("Firebase account mapping missing for this Super Admin.");
    error.statusCode = 400;
    throw error;
  }

  try {
    const auth = getFirebaseAuth();
    await auth.updateUser(user.firebaseUuid, { password: newPassword });
  } catch (fbErr) {
    const error = new Error(fbErr?.message || "Failed to update password in Firebase Authentication.");
    error.statusCode = 400;
    throw error;
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      updatedAt: new Date(),
    },
  });

  return {
    success: true,
    message: "Super Admin password updated successfully in Firebase Authentication.",
  };
}

module.exports = {
  getSuperAdminProfile,
  updateSuperAdminProfile,
  changePassword,
};
