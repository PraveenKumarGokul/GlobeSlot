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

async function register(body) {
  const { name, email, password } = validateCredentials(body, true);
  const role = parseRole(body && body.role);
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { fullName: name, email, password: passwordHash, role },
    select: { id: true, fullName: true, email: true, role: true },
  });
  return { id: user.id, name: user.fullName, email: user.email, role: user.role };
}

async function login(body) {
  const { email, password } = validateCredentials(body, false);
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  return { id: user.id, name: user.fullName, email: user.email, role: user.role };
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
      });
    }
    return {
      id: user.id,
      firebaseUid: user.firebaseUuid,
      name: user.fullName,
      email: user.email,
      role: user.role,
    };
  }

  user = await prisma.user.findUnique({
    where: { email: rawEmail },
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
    });
    return {
      id: user.id,
      firebaseUid: user.firebaseUuid,
      name: user.fullName,
      email: user.email,
      role: user.role,
    };
  }

  if (!body || (!body.allowCreate && !body.isSignUp)) {
    const error = new Error("No account found with this email. Please sign up first.");
    error.statusCode = 404;
    throw error;
  }

  const role = isGoogleProvider ? "CUSTOMER" : requestedRole;

  try {
    user = await prisma.user.create({
      data: {
        firebaseUuid,
        email: rawEmail,
        fullName: name,
        role,
        password: await bcrypt.hash(firebaseUuid, 10),
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      user = await prisma.user.findFirst({
        where: {
          OR: [{ firebaseUuid }, { email: rawEmail }],
        },
      });
    } else {
      throw error;
    }
  }

  return {
    id: user.id,
    firebaseUid: user.firebaseUuid,
    name: user.fullName,
    email: user.email,
    role: user.role,
  };
}

async function getCurrentUser(firebaseUser) {
  if (!firebaseUser || typeof firebaseUser.uid !== "string" || !firebaseUser.uid.trim()) {
    const error = new Error("Invalid Firebase user identity.");
    error.statusCode = 401;
    throw error;
  }

  const firebaseUuid = firebaseUser.uid.trim();
  const user = await prisma.user.findUnique({
    where: { firebaseUuid },
  });

  if (user) {
    return {
      id: user.id,
      firebaseUid: user.firebaseUuid,
      name: user.fullName,
      email: user.email,
      role: user.role,
    };
  }

  return syncUser(firebaseUser);
}

module.exports = { register, login, syncUser, getCurrentUser };
