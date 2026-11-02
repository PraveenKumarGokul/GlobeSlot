const bcrypt = require("bcryptjs");
const crypto = require("node:crypto");
const prisma = require("../lib/prisma");

function requiredValue(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} must be set before creating the tenant administrator.`);
  }
  return value;
}

async function setupTenantAdmin() {
  const email = requiredValue("TENANT_ADMIN_EMAIL").toLowerCase();
  const name = requiredValue("TENANT_ADMIN_NAME");
  const businessName =
    process.env.TENANT_BUSINESS_NAME?.trim() || `${name}'s Workspace`;
  const phone = process.env.TENANT_BUSINESS_PHONE?.trim() || "Not provided";
  const businessType = process.env.TENANT_BUSINESS_TYPE?.trim().toUpperCase() || "OTHERS";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("TENANT_ADMIN_EMAIL must be a valid email address.");
  }
  if (!Object.hasOwn({ SALON: true, CLINIC: true, OTHERS: true }, businessType)) {
    throw new Error("TENANT_BUSINESS_TYPE must be SALON, CLINIC, or OTHERS.");
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
    include: { businessMember: true },
  });

  if (existingUser?.businessMember) {
    console.log("This account is already linked to a workspace; nothing was changed.");
    return;
  }
  if (existingUser && existingUser.role !== "BUSINESS") {
    throw new Error(
      "That email already belongs to a non-tenant account. No roles or account data were changed.",
    );
  }

  const temporaryPassword = crypto.randomBytes(32).toString("base64url");
  const passwordHash = await bcrypt.hash(temporaryPassword, 12);

  await prisma.$transaction(async (transaction) => {
    const admin =
      existingUser ||
      (await transaction.user.create({
        data: {
          fullName: name,
          email,
          password: passwordHash,
          role: "BUSINESS",
        },
      }));

    const business = await transaction.business.create({
      data: {
        name: businessName,
        type: businessType,
        status: "ACTIVE",
        email,
        phone,
        timezone: "ASIA/KOLKATA",
        branches: {
          create: {
            name: businessName,
            type: businessType,
            status: "ACTIVE",
            timezone: "ASIA/KOLKATA",
            phone,
          },
        },
      },
    });

    await transaction.businessMember.create({
      data: {
        userId: admin.id,
        businessId: business.id,
        role: "OWNER",
        status: "ACTIVE",
        joinedAt: new Date(),
      },
    });
  });

  console.log("Tenant administrator and workspace created.");
  console.log("The admin must sign up or sign in through Firebase with this email to link the account.");
}

setupTenantAdmin()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
