const bcrypt = require("bcryptjs");
const prisma = require("../../lib/prisma");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function invalidInput(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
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

const allowedRoles = ["SUPER_ADMIN", "BUSINESS", "STAFF", "CUSTOMER"];

function parseRole(role) {
  if (typeof role === "string") {
    const normalized = role.trim().toUpperCase();
    if (normalized === "TENANT_ADMIN" || normalized === "TENANT ADMIN" || normalized === "BUSINESS") {
      return "BUSINESS";
    }
    if (allowedRoles.includes(normalized)) {
      return normalized;
    }
  }
  return "CUSTOMER";
}

function formatUserProfile(user) {
  if (!user) return null;

  const roleLabels = {
    SUPER_ADMIN: "Super Admin",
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
      : user.role === "BUSINESS"
        ? "Workspace Administrator"
        : null);

  const phone = business?.phone || null;

  const initials = (user.fullName || user.email || "U")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    initials,
    phone,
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

async function register(body) {
  const { name, email, password } = validateCredentials(body, true);
  const requestedRole = parseRole(body && body.role);
  if (requestedRole !== "CUSTOMER") {
    const error = new Error("Only customer accounts can be self-registered. Non-customer roles must be registered by a Super Admin.");
    error.statusCode = 403;
    throw error;
  }
  const role = "CUSTOMER";
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { fullName: name, email, password: passwordHash, role },
    include: {
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
  });
  const profile = formatUserProfile(user);
  return {
    ...profile,
    token: user.id,
  };
}

async function login(body) {
  const { email, password } = validateCredentials(body, false);
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      superAdmin: true,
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

  const profile = formatUserProfile(user);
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

  if (isGoogleProvider && body && body.role && parseRole(body.role) !== "CUSTOMER") {
    const error = new Error("Google OAuth is only available for customer accounts.");
    error.statusCode = 403;
    throw error;
  }

  let name = "";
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
    if (!user.fullName && name) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { fullName: name },
        include: {
          superAdmin: true,
          businessMember: { include: { business: true } },
          staffProfiles: { include: { business: true } },
          customers: { include: { business: true } },
        },
      });
    }
    const profile = formatUserProfile(user);
    return { ...profile, token: user.id };
  }

  user = await prisma.user.findUnique({
    where: { email: rawEmail },
    include: {
      superAdmin: true,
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
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        firebaseUuid,
        fullName: user.fullName || name,
      },
      include: {
        superAdmin: true,
        businessMember: { include: { business: true } },
        staffProfiles: { include: { business: true } },
        customers: { include: { business: true } },
      },
    });
    const profile = formatUserProfile(user);
    return { ...profile, token: user.id };
  }

  if (!body || (!body.allowCreate && !body.isSignUp)) {
    const error = new Error("No account found with this email. Please sign up first.");
    error.statusCode = 404;
    throw error;
  }

  if (!isGoogleProvider && requestedRole !== "CUSTOMER") {
    const error = new Error("Only customer accounts can be self-registered. Non-customer roles must be registered by a Super Admin.");
    error.statusCode = 403;
    throw error;
  }
  const role = "CUSTOMER";

  try {
    user = await prisma.user.create({
      data: {
        firebaseUuid,
        email: rawEmail,
        fullName: name,
        role,
        password: await bcrypt.hash(firebaseUuid, 10),
      },
      include: {
        superAdmin: true,
        businessMember: { include: { business: true } },
        staffProfiles: { include: { business: true } },
        customers: { include: { business: true } },
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      user = await prisma.user.findFirst({
        where: {
          OR: [{ firebaseUuid }, { email: rawEmail }],
        },
        include: {
          superAdmin: true,
          businessMember: { include: { business: true } },
          staffProfiles: { include: { business: true } },
          customers: { include: { business: true } },
        },
      });
    } else {
      throw error;
    }
  }

  const profile = formatUserProfile(user);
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
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    },
  });

  if (user) {
    const profile = formatUserProfile(user);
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

module.exports = { register, login, syncUser, getCurrentUser, formatUserProfile };
