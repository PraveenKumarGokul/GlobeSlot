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

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  return { id: user.id, name: user.name, email: user.email };
}

module.exports = { register, login };
