const bcrypt = require("bcryptjs");
const { randomUUID } = require("node:crypto");
const prisma = require("../../lib/prisma");
const { deleteObject, putObject } = require("../../lib/object-storage");
const { getFirebaseAuth } = require("../../config/firebase");
const { validateAndProcessImage } = require("../../lib/image-storage.utils");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function activateApprovedOwnerMembership(user) {
  if (
    user?.role !== "BUSINESS" ||
    user.businessMember?.status !== "INVITED" ||
    user.businessMember?.business?.status !== "ACTIVE"
  ) {
    return user;
  }

  await prisma.businessMember.update({
    where: { userId: user.id },
    data: { status: "ACTIVE", joinedAt: new Date() },
  });

  return prisma.user.findUnique({
    where: { id: user.id },
    include: {
      superAdmin: true,
      adminProfile: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
  });
}

function assertTenantOwnerCanAccess(user) {
  if (user?.role !== "BUSINESS" || !user.businessMember?.business) {
    return;
  }

  if (user.businessMember.business.status === "ONBOARDING") {
    const error = new Error("Your tenant registration is pending Super Admin approval.");
    error.statusCode = 403;
    throw error;
  }

  if (user.businessMember.business.status === "SUSPENDED") {
    const error = new Error("Your tenant workspace is suspended. Please contact your Super Admin.");
    error.statusCode = 403;
    throw error;
  }
}

function invalidInput(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

async function fetchGoogleProfileImage(photoUrl) {
  let targetUrl = photoUrl;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    let parsedUrl;
    try {
      parsedUrl = new URL(targetUrl);
    } catch {
      return null;
    }
    const hostname = parsedUrl.hostname.toLowerCase();
    if (
      parsedUrl.protocol !== "https:" ||
      !(hostname === "googleusercontent.com" || hostname.endsWith(".googleusercontent.com"))
    ) {
      return null;
    }

    const response = await fetch(parsedUrl, { redirect: "manual", signal: AbortSignal.timeout(8000) });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location) return null;
      targetUrl = new URL(location, parsedUrl).toString();
      continue;
    }
    if (!response.ok) return null;

    const mimeType = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (!["image/jpeg", "image/png", "image/webp"].includes(mimeType)) return null;
    const contentLength = Number(response.headers.get("content-length") || 0);
    if (!response.body || contentLength > 2 * 1024 * 1024) return null;
    const chunks = [];
    let totalBytes = 0;
    for await (const chunk of response.body) {
      const bytes = Buffer.from(chunk);
      totalBytes += bytes.length;
      if (totalBytes > 2 * 1024 * 1024) return null;
      chunks.push(bytes);
    }
    const buffer = Buffer.concat(chunks, totalBytes);
    return validateAndProcessImage({
      buffer,
      mimeType,
      originalFilename: `google-profile.${mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg"}`,
    });
  }
  return null;
}

async function persistGoogleProfileImage(user, photoUrl) {
  if (!user || user.role !== "CUSTOMER" || typeof photoUrl !== "string" || !photoUrl.trim()) return user;
  try {
    const processed = await fetchGoogleProfileImage(photoUrl.trim());
    if (!processed) return user;
    const existing = await prisma.storedImage.findFirst({
      where: { entityType: "USER", entityId: user.id, category: "avatar" },
    });
    if (existing?.checksum === processed.checksum && existing.storageKey) {
      return { ...user, avatarUrl: `/api/images/${existing.id}/raw` };
    }

    const imageId = existing?.id || randomUUID();
    const storageKey = `uploads/${imageId}/${randomUUID()}-${processed.originalFilename}`;
    await putObject(storageKey, processed.buffer, processed.mimeType);
    let stored;
    try {
      stored = existing
        ? await prisma.storedImage.update({
            where: { id: existing.id },
            data: {
              originalFilename: processed.originalFilename,
              mimeType: processed.mimeType,
              storageKey,
              fileSize: processed.fileSize,
              checksum: processed.checksum,
              updatedAt: new Date(),
            },
          })
        : await prisma.storedImage.create({
            data: {
              id: imageId,
              originalFilename: processed.originalFilename,
              mimeType: processed.mimeType,
              storageKey,
              fileSize: processed.fileSize,
              category: "avatar",
              entityType: "USER",
              entityId: user.id,
              uploadedUserId: user.id,
              checksum: processed.checksum,
            },
          });
    } catch (error) {
      await deleteObject(storageKey).catch(() => {});
      throw error;
    }
    if (existing?.storageKey) await deleteObject(existing.storageKey).catch(() => {});
    return { ...user, avatarUrl: `/api/images/${stored.id}/raw` };
  } catch {
    return user;
  }
}

function validateCredentials(body, registering) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw invalidInput("Request body must be a JSON object.");
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = body.password;

  if (!emailPattern.test(email) || email.length > 254) {
    throw invalidInput("A valid email is required.");
  }

  if (typeof password !== "string" || Buffer.byteLength(password) < 8 || Buffer.byteLength(password) > 72) {
    throw invalidInput("Password must be between 8 and 72 bytes.");
  }

  if (!registering) {
    return { email, password };
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name || name.length > 100) {
    throw invalidInput("Name is required and must be 100 characters or fewer.");
  }

  return { name, email, password };
}

const allowedRoles = ["SUPER_ADMIN", "ADMIN", "BUSINESS", "STAFF", "CUSTOMER"];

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

function isUniqueConstraintError(error) {
  return error?.code === "P2002" || error?.code === "23505" || error?.meta?.code === "23505";
}

function parseRole(role) {
  if (typeof role === "string") {
    const normalized = role.trim().toUpperCase();
    if (normalized === "TENANT_ADMIN" || normalized === "TENANT ADMIN" || normalized === "BUSINESS") {
      return "BUSINESS";
    }
    if (normalized === "SUPER_ADMIN" || normalized === "SUPER ADMIN") {
      return "SUPER_ADMIN";
    }
    if (normalized === "ADMIN") {
      return "ADMIN";
    }
    if (allowedRoles.includes(normalized)) {
      return normalized;
    }
  }
  return "CUSTOMER";
}

function getDefaultPermissionsForUser(role) {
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

function formatUserProfile(user) {
  if (!user) return null;

  const roleLabels = {
    SUPER_ADMIN: "Super Admin",
    ADMIN: "Admin",
    BUSINESS: "Tenant Admin",
    STAFF: "Staff",
    CUSTOMER: "Customer Account",
  };

  const business =
    user.businessMember?.business ||
    user.staffProfiles?.[0]?.business ||
    user.customers?.[0]?.business ||
    null;

  const designation =
    user.staffProfiles?.[0]?.designation ||
    (user.role === "SUPER_ADMIN"
      ? "Platform Administrator"
      : user.role === "ADMIN"
        ? "Platform Administrator"
        : user.role === "BUSINESS"
          ? "Workspace Administrator"
          : null);

  const phone = user.phone || user.customers?.find((customer) => customer.phone)?.phone || null;

  const initials = (user.fullName || user.email || "U")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const permissions = Array.isArray(user.adminProfile?.permissions) && user.adminProfile.permissions.length > 0
    ? user.adminProfile.permissions
    : (Array.isArray(user.roleRef?.permissions) && user.roleRef.permissions.length > 0
        ? user.roleRef.permissions
        : getDefaultPermissionsForUser(user.role));

  const platformOwnership =
    user.adminProfile?.platformOwnership ||
    (user.role === "SUPER_ADMIN" || user.role === "ADMIN" ? "Global Platform Operations" : null);

  const status = !user.isActive
    ? "Suspended"
    : user.adminProfile?.status === "SUSPENDED"
      ? "Suspended"
      : "Active";

  return {
    id: user.id,
    firebaseUid: user.firebaseUuid || user.id,
    uid: user.firebaseUuid || user.id,
    name: user.fullName,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    roleLabel: roleLabels[user.role] || "User",
    isActive: user.isActive,
    status,
    permissions,
    platformOwnership,
    superAdminId: user.adminProfile?.superAdminId || null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    initials,
    phone,
    avatarUrl: user.avatarUrl || null,
    avatar: user.avatarUrl || null,
    photoURL: user.avatarUrl || null,
    designation,
    tenantId: business?.id || null,
    tenantName: business?.name || null,
    tenant: business
      ? {
          id: business.id,
          name: business.name,
          type: business.type,
          status: business.status,
          phone: business.phone,
          email: business.email,
        }
      : null,
  };
}

async function formatUserProfileWithStoredImage(user) {
  const profile = formatUserProfile(user);
  if (!user || profile.avatarUrl) return profile;
  const image = await prisma.storedImage.findFirst({
    where: { entityType: "USER", entityId: user.id, category: "avatar" },
    orderBy: { updatedAt: "desc" },
    select: { id: true },
  });
  if (image) {
    const avatarUrl = `/api/images/${image.id}/raw`;
    profile.avatarUrl = avatarUrl;
    profile.avatar = avatarUrl;
    profile.photoURL = avatarUrl;
  }
  return profile;
}

async function getRequester(identity) {
  if (!identity || typeof identity !== "object") {
    const error = new Error("Invalid user identity.");
    error.statusCode = 401;
    throw error;
  }
  const uid = typeof identity.uid === "string" ? identity.uid.trim() : "";
  const id = typeof identity.id === "string" ? identity.id.trim() : "";
  const email = typeof identity.email === "string" ? identity.email.trim().toLowerCase() : "";
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id || uid);

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        ...(uid ? [{ firebaseUuid: uid }] : []),
        ...(isUuid ? [{ id: id || uid }] : []),
        ...(email ? [{ email }] : []),
      ],
    },
    include: {
      superAdmin: true,
      adminProfile: true,
    },
  });
  return user;
}

async function register(body) {
  const { name, email, password } = validateCredentials(body, true);
  const requestedRole = parseRole(body && body.role);
  const role = requestedRole;
  if (role === "SUPER_ADMIN") await assertSuperAdminSlotAvailable();
  const passwordHash = await bcrypt.hash(password, 12);
  let user;
  try {
    user = await prisma.user.create({
    data: {
      fullName: name,
      email,
      password: passwordHash,
      role,
      ...(role === "ADMIN"
        ? {
            adminProfile: {
              create: {
                status: "ACTIVE",
                platformOwnership: "Global Platform Operations",
                permissions: [
                  "Manage Tenants",
                  "Platform Analytics",
                  "System Monitoring",
                  "Audit Logs Access",
                  "Billing & Subscriptions",
                  "Customer Support",
                  "Manage Platform Users",
                ],
              },
            },
          }
        : role === "SUPER_ADMIN"
          ? {
              superAdmin: {
                create: {
                  isActive: true,
                },
              },
            }
          : {}),
    },
    include: {
      superAdmin: true,
      adminProfile: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
    });
  } catch (error) {
    if (role === "SUPER_ADMIN" && isUniqueConstraintError(error)) {
      const count = await prisma.user.count({ where: { role: "SUPER_ADMIN" } });
      if (count > 0) throw superAdminConflict();
    }
    throw error;
  }
  const profile = await formatUserProfileWithStoredImage(user);
  return {
    ...profile,
    token: user.id,
  };
}

async function getSignupOptions() {
  const superAdminCount = await prisma.user.count({ where: { role: "SUPER_ADMIN" } });
  return { canRegisterSuperAdmin: superAdminCount === 0 };
}

async function login(body) {
  const { email, password } = validateCredentials(body, false);
  let user = await prisma.user.findUnique({
    where: { email },
    include: {
      superAdmin: true,
      adminProfile: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
  });

  if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  if (user.isActive === false || user.adminProfile?.status === "SUSPENDED" || user.adminProfile?.status === "Suspended") {
    const error = new Error("Your account has been deactivated. Please contact your Super Admin.");
    error.statusCode = 403;
    throw error;
  }

  assertTenantOwnerCanAccess(user);
  user = await activateApprovedOwnerMembership(user);

  const profile = await formatUserProfileWithStoredImage(user);
  return {
    ...profile,
    token: user.id,
  };
}

async function syncUser(firebaseUser, body = {}) {
  if (!firebaseUser || typeof firebaseUser.uid !== "string" || !firebaseUser.uid.trim()) {
    const error = new Error("Invalid Firebase user identity.");
    error.statusCode = 401;
    throw error;
  }

  const firebaseUuid = firebaseUser.uid.trim();
  const rawEmail = typeof firebaseUser.email === "string" ? firebaseUser.email.trim().toLowerCase() : "";
  if (!rawEmail || !emailPattern.test(rawEmail) || rawEmail.length > 254) {
    throw invalidInput("A valid email is required from the authentication provider.");
  }

  const isGoogleProvider =
    firebaseUser.firebase?.sign_in_provider === "google.com" ||
    firebaseUser.app_metadata?.provider === "google" ||
    (Array.isArray(firebaseUser.firebase?.identities?.["google.com"]) && firebaseUser.firebase.identities["google.com"].length > 0);

  const requestedRole = parseRole(body && body.role);
  const googlePhotoUrl = body && (body.photoURL || body.photoUrl || firebaseUser.photoUrl || firebaseUser.picture);

  if (isGoogleProvider && body && body.role && parseRole(body.role) !== "CUSTOMER") {
    const error = new Error("Google OAuth is only available for customer accounts.");
    error.statusCode = 403;
    throw error;
  }

  let name;
  if (body && typeof body.name === "string" && body.name.trim()) {
    name = body.name.trim().slice(0, 100);
  } else if (typeof firebaseUser.name === "string" && firebaseUser.name.trim()) {
    name = firebaseUser.name.trim().slice(0, 100);
  } else {
    name = rawEmail.split("@")[0].slice(0, 100) || "User";
  }

  let user = await prisma.user.findUnique({
    where: { firebaseUuid },
    include: {
      superAdmin: true,
      adminProfile: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
  });

  if (user) {
    if (isGoogleProvider && user.role !== "CUSTOMER") {
      const error = new Error("Google OAuth is only available for customer accounts.");
      error.statusCode = 403;
      throw error;
    }
    if (user.isActive === false || user.adminProfile?.status === "SUSPENDED" || user.adminProfile?.status === "Suspended") {
      const error = new Error("Your account has been deactivated. Please contact your Super Admin.");
      error.statusCode = 403;
      throw error;
    }
    assertTenantOwnerCanAccess(user);
    if (!user.fullName && name) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { fullName: name },
        include: {
          superAdmin: true,
          adminProfile: true,
          businessMember: { include: { business: true } },
          staffProfiles: { include: { business: true } },
          customers: { include: { business: true } },
        },
      });
    }
    user = await activateApprovedOwnerMembership(user);
    if (googlePhotoUrl) user = await persistGoogleProfileImage(user, googlePhotoUrl);
    const profile = await formatUserProfileWithStoredImage(user);
    return { ...profile, token: user.id };
  }

  user = await prisma.user.findUnique({
    where: { email: rawEmail },
    include: {
      superAdmin: true,
      adminProfile: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
  });

  if (user) {
    if (isGoogleProvider && user.role !== "CUSTOMER") {
      const error = new Error("Google OAuth is only available for customer accounts.");
      error.statusCode = 403;
      throw error;
    }
    if (user.isActive === false || user.adminProfile?.status === "SUSPENDED" || user.adminProfile?.status === "Suspended") {
      const error = new Error("Your account has been deactivated. Please contact your Super Admin.");
      error.statusCode = 403;
      throw error;
    }
    assertTenantOwnerCanAccess(user);
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        firebaseUuid,
        fullName: user.fullName || name,
      },
      include: {
        superAdmin: true,
        adminProfile: true,
        businessMember: { include: { business: true } },
        staffProfiles: { include: { business: true } },
        customers: { include: { business: true } },
      },
    });
    user = await activateApprovedOwnerMembership(user);
    if (googlePhotoUrl) user = await persistGoogleProfileImage(user, googlePhotoUrl);
    const profile = await formatUserProfileWithStoredImage(user);
    return { ...profile, token: user.id };
  }

  if (!body || (!body.allowCreate && !body.isSignUp)) {
    const error = new Error("No account found with this email. Please sign up first.");
    error.statusCode = 404;
    throw error;
  }

  const role = isGoogleProvider ? "CUSTOMER" : requestedRole;

  if (role === "BUSINESS") {
    const error = new Error("A Super Admin must create your tenant before you can register this email address.");
    error.statusCode = 403;
    throw error;
  }

  if (role === "SUPER_ADMIN") await assertSuperAdminSlotAvailable();

  try {
    user = await prisma.user.create({
      data: {
        firebaseUuid,
        email: rawEmail,
        fullName: name,
        role,
        password: await bcrypt.hash(firebaseUuid, 10),
        ...(role === "ADMIN"
          ? {
              adminProfile: {
                create: {
                  status: "ACTIVE",
                  platformOwnership: "Global Platform Operations",
                  permissions: [
                    "Manage Tenants",
                    "Platform Analytics",
                    "System Monitoring",
                    "Audit Logs Access",
                    "Billing & Subscriptions",
                    "Customer Support",
                    "Manage Platform Users",
                  ],
                },
              },
            }
          : role === "SUPER_ADMIN"
            ? {
                superAdmin: {
                  create: {
                    isActive: true,
                  },
                },
              }
            : {}),
      },
      include: {
        superAdmin: true,
        adminProfile: true,
        businessMember: { include: { business: true } },
        staffProfiles: { include: { business: true } },
        customers: { include: { business: true } },
      },
    });
  } catch (error) {
    if (role === "SUPER_ADMIN" && isUniqueConstraintError(error)) {
      const count = await prisma.user.count({ where: { role: "SUPER_ADMIN" } });
      if (count > 0) throw superAdminConflict();
    }
    if (error.code === "P2002") {
      user = await prisma.user.findFirst({
        where: {
          OR: [{ firebaseUuid }, { email: rawEmail }],
        },
        include: {
          superAdmin: true,
          adminProfile: true,
          businessMember: { include: { business: true } },
          staffProfiles: { include: { business: true } },
          customers: { include: { business: true } },
        },
      });
    } else {
      throw error;
    }
  }

  if (googlePhotoUrl) user = await persistGoogleProfileImage(user, googlePhotoUrl);
  const profile = await formatUserProfileWithStoredImage(user);
  return { ...profile, token: user.id };
}

async function getCurrentUser(identity) {
  if (!identity || typeof identity !== "object") {
    const error = new Error("Invalid user identity.");
    error.statusCode = 401;
    throw error;
  }

  const uid = typeof identity.uid === "string" ? identity.uid.trim() : "";
  const id = typeof identity.id === "string" ? identity.id.trim() : "";
  const email = typeof identity.email === "string" ? identity.email.trim().toLowerCase() : "";

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id || uid);

  let user = await prisma.user.findFirst({
    where: {
      OR: [
        ...(uid ? [{ firebaseUuid: uid }] : []),
        ...(isUuid ? [{ id: id || uid }] : []),
        ...(email ? [{ email }] : []),
      ],
    },
    include: {
      superAdmin: true,
      adminProfile: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
  });

  if (user) {
    if (user.isActive === false || user.adminProfile?.status === "SUSPENDED" || user.adminProfile?.status === "Suspended") {
      const error = new Error("Your account has been deactivated. Please contact your Super Admin.");
      error.statusCode = 403;
      throw error;
    }
    assertTenantOwnerCanAccess(user);
    user = await activateApprovedOwnerMembership(user);
    const profile = await formatUserProfileWithStoredImage(user);
    return { ...profile, token: user.id };
  }

  if (uid && email) {
    const synced = await syncUser(identity);
    return getCurrentUser(synced);
  }

  const error = new Error("User record not found.");
  error.statusCode = 404;
  throw error;
}

async function updateCurrentUserProfile(identity, body = {}) {
  const current = await getCurrentUser(identity);
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  if (!fullName || fullName.length > 120) {
    const error = new Error("Enter a name between 1 and 120 characters.");
    error.statusCode = 400;
    throw error;
  }
  if (phone.length > 30) {
    const error = new Error("Phone number must be 30 characters or fewer.");
    error.statusCode = 400;
    throw error;
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: current.id }, data: { fullName, phone: phone || null } });
    await tx.customer.updateMany({
      where: { userId: current.id },
      data: { fullName, phone: phone || null },
    });
  });
  return getCurrentUser(identity);
}

async function createAdmin(creatorIdentity, body) {
  const creator = await getRequester(creatorIdentity);
  if (!creator || (creator.role !== "SUPER_ADMIN" && creator.role !== "ADMIN")) {
    const error = new Error("Access forbidden. Only authorized administrators can manage accounts.");
    error.statusCode = 403;
    throw error;
  }

  const requestedRole = parseRole(body && body.role);

  if (creator.role === "ADMIN") {
    const creatorPerms = Array.isArray(creator.adminProfile?.permissions) ? creator.adminProfile.permissions : [];
    const canManageUsers = creatorPerms.some((p) => p.toLowerCase().includes("user"));
    if (!canManageUsers) {
      const error = new Error("Access forbidden. You do not have permission to manage platform users.");
      error.statusCode = 403;
      throw error;
    }
    if (requestedRole === "SUPER_ADMIN") {
      const error = new Error("Admins are restricted from creating Super Admin accounts or changing privileged roles.");
      error.statusCode = 403;
      throw error;
    }
  }

  const { name, email, password } = validateCredentials(body, true);
  const permissions = Array.isArray(body.permissions)
    ? body.permissions
    : typeof body.permissions === "string"
      ? [body.permissions]
      : [];
  const platformOwnership = typeof body.tenant === "string" && body.tenant.trim()
    ? body.tenant.trim()
    : typeof body.platformOwnership === "string" && body.platformOwnership.trim()
      ? body.platformOwnership.trim()
      : (creator.adminProfile?.platformOwnership || "Global Platform Operations");
  const status = typeof body.status === "string" && body.status.toUpperCase() === "SUSPENDED"
    ? "SUSPENDED"
    : "ACTIVE";
  const isActive = status === "ACTIVE";

  const targetRole = requestedRole === "CUSTOMER" ? "ADMIN" : requestedRole;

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

  if (targetRole === "SUPER_ADMIN") {
    await assertSuperAdminSlotAvailable(existingDbUser?.id || null);
  }

  const parentSuperAdminId = creator.role === "SUPER_ADMIN" ? creator.id : (creator.adminProfile?.superAdminId || creator.id);

  let user;
  if (existingDbUser) {
    if (existingDbUser.role === "SUPER_ADMIN" && creator.role === "ADMIN") {
      const error = new Error("Admins are restricted from modifying Super Admin accounts.");
      error.statusCode = 403;
      throw error;
    }

    user = await prisma.user.update({
      where: { id: existingDbUser.id },
      data: {
        fullName: name,
        password: passwordHash,
        role: targetRole,
        isActive,
        firebaseUuid: firebaseUuid || existingDbUser.firebaseUuid,
        adminProfile: existingDbUser.adminProfile
          ? {
              update: {
                superAdminId: parentSuperAdminId,
                permissions,
                status,
                platformOwnership,
              },
            }
          : {
              create: {
                superAdminId: parentSuperAdminId,
                permissions,
                status,
                platformOwnership,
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
  } else {
    user = await prisma.user.create({
      data: {
        fullName: name,
        email,
        password: passwordHash,
        role: targetRole,
        isActive,
        firebaseUuid,
        adminProfile: {
          create: {
            superAdminId: parentSuperAdminId,
            permissions,
            status,
            platformOwnership,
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
  }

  const profile = await formatUserProfileWithStoredImage(user);
  return {
    ...profile,
    token: user.id,
  };
}

async function getAdmins(requesterIdentity) {
  const requester = await getRequester(requesterIdentity);
  if (!requester || (requester.role !== "SUPER_ADMIN" && requester.role !== "ADMIN")) {
    const error = new Error("Access forbidden. You do not have permission.");
    error.statusCode = 403;
    throw error;
  }

  if (requester.role === "ADMIN") {
    const permissions = Array.isArray(requester.adminProfile?.permissions) ? requester.adminProfile.permissions : [];
    const canManageUsers = permissions.some((p) => p.toLowerCase().includes("user"));
    if (!canManageUsers) {
      const error = new Error("Access forbidden. You do not have permission to view platform users.");
      error.statusCode = 403;
      throw error;
    }
  }

  const parentSuperAdminId = requester.role === "SUPER_ADMIN" ? null : (requester.adminProfile?.superAdminId || null);

  const users = await prisma.user.findMany({
    where: parentSuperAdminId
      ? {
          OR: [
            { id: requester.id },
            { adminProfile: { superAdminId: parentSuperAdminId } },
            { adminProfile: { platformOwnership: requester.adminProfile?.platformOwnership || "Global Platform Operations" } },
          ],
        }
      : {},
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return users.map((u) => {
    const roleLabel =
      u.role === "SUPER_ADMIN"
        ? "Super Admin"
        : u.role === "ADMIN"
          ? "Admin"
          : u.role === "BUSINESS"
            ? "Tenant Admin"
            : u.role === "STAFF"
              ? "Staff"
              : "Customer Account";

    const tenantName =
      u.adminProfile?.platformOwnership ||
      u.businessMember?.business?.name ||
      u.staffProfiles?.[0]?.business?.name ||
      u.customers?.[0]?.business?.name ||
      "Global Platform Operations";

    const status = !u.isActive
      ? "Suspended"
      : u.adminProfile?.status === "SUSPENDED"
        ? "Suspended"
        : "Active";

    const permissions = Array.isArray(u.adminProfile?.permissions)
      ? u.adminProfile.permissions
      : [];

    const permissionsCount =
      permissions.length ||
      (u.role === "SUPER_ADMIN" ? 48 : u.role === "ADMIN" ? 36 : u.role === "BUSINESS" ? 28 : 14);

    return {
      id: u.id,
      name: u.fullName,
      email: u.email,
      role: roleLabel,
      rawRole: u.role,
      tenant: tenantName,
      status,
      isActive: u.isActive,
      lastActive: "Just now",
      mfaEnabled: false,
      joinedDate: u.createdAt
        ? new Date(u.createdAt).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })
        : "Jan 15, 2026",
      permissions,
      permissionsCount,
      superAdminId: u.adminProfile?.superAdminId || null,
    };
  });
}

async function updateAdminStatus(creatorIdentity, targetUserId, body) {
  const creator = await getRequester(creatorIdentity);
  if (!creator || (creator.role !== "SUPER_ADMIN" && creator.role !== "ADMIN")) {
    const error = new Error("Access forbidden. Only authorized administrators can manage accounts.");
    error.statusCode = 403;
    throw error;
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    include: { adminProfile: true },
  });
  if (!target) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  if (creator.role === "ADMIN") {
    const creatorPerms = Array.isArray(creator.adminProfile?.permissions) ? creator.adminProfile.permissions : [];
    const canManageUsers = creatorPerms.some((p) => p.toLowerCase().includes("user"));
    if (!canManageUsers) {
      const error = new Error("Access forbidden. You do not have permission to manage platform users.");
      error.statusCode = 403;
      throw error;
    }
    if (target.role === "SUPER_ADMIN") {
      const error = new Error("Admins are restricted from modifying Super Admin accounts.");
      error.statusCode = 403;
      throw error;
    }
    if (body.role && parseRole(body.role) === "SUPER_ADMIN") {
      const error = new Error("Admins are restricted from changing privileged roles.");
      error.statusCode = 403;
      throw error;
    }
  }

  const nextActive =
    body.isActive !== undefined
      ? Boolean(body.isActive)
      : typeof body.status === "string"
        ? body.status.toUpperCase() === "ACTIVE"
        : !target.isActive;

  const nextStatus = nextActive ? "ACTIVE" : "SUSPENDED";
  const parentSuperAdminId = creator.role === "SUPER_ADMIN" ? creator.id : (creator.adminProfile?.superAdminId || creator.id);

  const updated = await prisma.user.update({
    where: { id: targetUserId },
    data: {
      isActive: nextActive,
      ...(target.adminProfile
        ? {
            adminProfile: {
              update: {
                status: nextStatus,
                ...(body.permissions !== undefined ? { permissions: body.permissions } : {}),
                ...(body.tenant ? { platformOwnership: body.tenant } : {}),
              },
            },
          }
        : target.role === "ADMIN"
          ? {
              adminProfile: {
                create: {
                  superAdminId: parentSuperAdminId,
                  status: nextStatus,
                  permissions: body.permissions || [],
                  platformOwnership: body.tenant || "Global Platform Operations",
                },
              },
            }
          : {}),
    },
    include: {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
  });

  if (target.firebaseUuid) {
    try {
      const auth = getFirebaseAuth();
      if (auth && typeof auth.updateUser === "function") {
        await auth.updateUser(target.firebaseUuid, { disabled: !nextActive });
      }
    } catch (_) {
      void 0;
    }
  }

  return formatUserProfileWithStoredImage(updated);
}

async function deleteAdmin(creatorIdentity, targetUserId) {
  const creator = await getRequester(creatorIdentity);
  if (!creator || (creator.role !== "SUPER_ADMIN" && creator.role !== "ADMIN")) {
    const error = new Error("Access forbidden. Only authorized administrators can manage accounts.");
    error.statusCode = 403;
    throw error;
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
  });
  if (!target) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  if (creator.role === "ADMIN") {
    const creatorPerms = Array.isArray(creator.adminProfile?.permissions) ? creator.adminProfile.permissions : [];
    const canManageUsers = creatorPerms.some((p) => p.toLowerCase().includes("user"));
    if (!canManageUsers) {
      const error = new Error("Access forbidden. You do not have permission to manage platform users.");
      error.statusCode = 403;
      throw error;
    }
    if (target.role === "SUPER_ADMIN") {
      const error = new Error("Admins are restricted from deleting Super Admin accounts.");
      error.statusCode = 403;
      throw error;
    }
  }

  if (target.id === creator.id) {
    const error = new Error("Cannot delete your own account.");
    error.statusCode = 400;
    throw error;
  }

  if (target.firebaseUuid) {
    try {
      const auth = getFirebaseAuth();
      if (auth && typeof auth.deleteUser === "function") {
        await auth.deleteUser(target.firebaseUuid);
      }
    } catch (_) {
      void 0;
    }
  }

  await prisma.user.delete({
    where: { id: targetUserId },
  });

  return { success: true, id: targetUserId };
}

module.exports = {
  register,
  getSignupOptions,
  login,
  syncUser,
  getCurrentUser,
  updateCurrentUserProfile,
  formatUserProfile,
  createAdmin,
  getAdmins,
  updateAdminStatus,
  deleteAdmin,
};
