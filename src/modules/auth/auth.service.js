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

async function register(body) {
  const { name, email, password } = validateCredentials(body, true);
  const passwordHash = await bcrypt.hash(password, 12);
  return prisma.user.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true },
  });
}

async function login(body) {
  const { email, password } = validateCredentials(body, false);
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  return { id: user.id, name: user.name, email: user.email };
}

async function syncUser(firebaseUser, body = {}) {
  if (!firebaseUser || typeof firebaseUser.uid !== "string" || !firebaseUser.uid.trim()) {
    const error = new Error("Invalid Firebase user identity.");
    error.statusCode = 401;
    throw error;
  }

  const firebaseUid = firebaseUser.uid.trim();
  const rawEmail = typeof firebaseUser.email === "string" ? firebaseUser.email.trim().toLowerCase() : "";

  if (!rawEmail || !emailPattern.test(rawEmail) || rawEmail.length > 254) {
    throw invalidInput("A valid email is required from the authentication provider.");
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
    where: { firebaseUid },
  });

  if (user) {
    if (!user.name && name) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { name },
      });
    }
    return {
      id: user.id,
      firebaseUid: user.firebaseUid,
      name: user.name,
      email: user.email,
    };
  }

  user = await prisma.user.findUnique({
    where: { email: rawEmail },
  });

  if (user) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        firebaseUid,
        name: user.name || name,
      },
    });
    return {
      id: user.id,
      firebaseUid: user.firebaseUid,
      name: user.name,
      email: user.email,
    };
  }

  try {
    user = await prisma.user.create({
      data: {
        firebaseUid,
        email: rawEmail,
        name,
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      user = await prisma.user.findFirst({
        where: {
          OR: [{ firebaseUid }, { email: rawEmail }],
        },
      });
    } else {
      throw error;
    }
  }

  return {
    id: user.id,
    firebaseUid: user.firebaseUid,
    name: user.name,
    email: user.email,
  };
}

async function getCurrentUser(firebaseUser) {
  if (!firebaseUser || typeof firebaseUser.uid !== "string" || !firebaseUser.uid.trim()) {
    const error = new Error("Invalid Firebase user identity.");
    error.statusCode = 401;
    throw error;
  }

  const firebaseUid = firebaseUser.uid.trim();
  const user = await prisma.user.findUnique({
    where: { firebaseUid },
  });

  if (user) {
    return {
      id: user.id,
      firebaseUid: user.firebaseUid,
      name: user.name,
      email: user.email,
    };
  }

  return syncUser(firebaseUser);
}

module.exports = { register, login, syncUser, getCurrentUser };
