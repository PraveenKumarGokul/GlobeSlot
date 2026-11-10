const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");
const prisma = require("../../../lib/prisma");

function mapBusinessToTenant(b) {
  const ownerMember = b.members?.find((m) => m.role === "OWNER");
  const owner = ownerMember?.user || b.members?.[0]?.user;
  const contact = owner?.fullName || b.name + " Owner";
  const sub = b.subscriptions?.[0];
  const planName = sub?.plan?.name || "Pro";
  const planPrice = sub?.plan?.pricePaise
    ? `$${Math.round(sub.plan.pricePaise / 100)} / month`
    : planName === "Enterprise"
    ? "$499 / month"
    : planName === "Starter"
    ? "$49 / month"
    : "$149 / month";
  const renewalDate = sub?.currentPeriodEnd
    ? new Date(sub.currentPeriodEnd).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Dec 14, 2026";
  const registrationDate = b.createdAt
    ? new Date(b.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Oct 14, 2026";

  const categoryMap = {
    SALON: "Shops & Salons",
    CLINIC: "Healthcare & Medical",
    OTHERS: "Professional Services",
  };
  const category = categoryMap[b.type] || "Professional Services";
  const statusMap = {
    ACTIVE: "Active",
    ONBOARDING: "Pending",
    SUSPENDED: "Suspended",
  };
  const status = statusMap[b.status] || "Active";
  const usersCount = (b.members?.length || 0) + (b.staffProfiles?.length || 0) || 1;

  return {
    id: b.id,
    name: b.name,
    category,
    domain: b.name.toLowerCase().replace(/[^a-z0-9]/g, "") + ".globeslot.io",
    contact,
    ownerName: contact,
    email: b.email || owner?.email || ("contact@" + b.name.toLowerCase().replace(/[^a-z0-9]/g, "") + ".com"),
    phone: b.phone && b.phone !== "Not provided" ? b.phone : "+1 (555) 019-2834",
    plan: planName,
    status,
    usersCount,
    registrationDate,
    createdAt: b.createdAt,
    branchesCount: b.branches?.length || 1,
    branches:
      b.branches && b.branches.length > 0
        ? b.branches.map((br) => ({
            id: br.id,
            name: br.name,
            phone: br.phone || b.phone || "+1 (555) 019-2834",
            status: br.status === "ACTIVE" ? "Active" : "Suspended",
          }))
        : [
            {
              id: "BR-" + b.id.slice(0, 4),
              name: b.name + " Main Branch",
              phone: b.phone || "+1 (555) 019-2834",
              status: "Active",
            },
          ],
    staffCount: b.staffProfiles?.length || 0,
    staff:
      b.staffProfiles && b.staffProfiles.length > 0
        ? b.staffProfiles.map((s) => ({
            id: s.id,
            name: s.displayName || s.user?.fullName || "Staff Specialist",
            designation: s.designation || "Staff Specialist",
            email: s.user?.email || b.email,
          }))
        : [
            {
              id: "ST-OWNER",
              name: contact,
              designation: "Account Owner",
              email: b.email,
            },
          ],
    servicesCount: b.services?.length || 0,
    services:
      b.services && b.services.length > 0
        ? b.services.map((svc) => ({
            id: svc.id,
            name: svc.name,
            price: `$${Math.round((svc.pricePaise || 5000) / 100)}`,
            duration: `${svc.durationMinutes || 30} mins`,
          }))
        : [
            {
              id: "SVC-DEFAULT",
              name: "Standard Consultation",
              price: "$50",
              duration: "30 mins",
            },
          ],
    subscription: {
      id: sub?.id || "sub-default",
      planName: `${planName} Tier`,
      billingCycle: sub?.plan?.billingInterval === "YEARLY" ? "Annual" : "Monthly",
      renewalDate,
      monthlyValue: planPrice,
      status: sub?.status === "ACTIVE" ? "Active" : "Active",
    },
    activities:
      b.tenantActivities && b.tenantActivities.length > 0
        ? b.tenantActivities.map((a) => ({
            date: new Date(a.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }),
            text: a.summary,
          }))
        : [
            {
              date: registrationDate,
              text: `Workspace initialized for ${b.name}.`,
            },
          ],
  };
}

function resolveBusinessType(category = "") {
  const norm = String(category).toLowerCase();
  if (
    norm.includes("health") ||
    norm.includes("clinic") ||
    norm.includes("hospital") ||
    norm.includes("dental") ||
    norm.includes("medical") ||
    norm.includes("therap")
  ) {
    return "CLINIC";
  }
  if (
    norm.includes("salon") ||
    norm.includes("shop") ||
    norm.includes("beauty") ||
    norm.includes("hair") ||
    norm.includes("design")
  ) {
    return "SALON";
  }
  return "OTHERS";
}

async function getTenants(query = {}) {
  const whereConditions = [];

  if (query.search && typeof query.search === "string" && query.search.trim()) {
    const q = query.search.trim();
    whereConditions.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
      ],
    });
  }

  if (query.status && query.status !== "ALL") {
    const stMap = {
      Active: "ACTIVE",
      ACTIVE: "ACTIVE",
      Pending: "ONBOARDING",
      ONBOARDING: "ONBOARDING",
      Suspended: "SUSPENDED",
      SUSPENDED: "SUSPENDED",
      Inactive: "SUSPENDED",
      INACTIVE: "SUSPENDED",
    };
    if (stMap[query.status]) {
      whereConditions.push({ status: stMap[query.status] });
    }
  }

  if (query.category && query.category !== "ALL") {
    const resolvedType = resolveBusinessType(query.category);
    whereConditions.push({ type: resolvedType });
  }

  if (query.plan && query.plan !== "ALL") {
    whereConditions.push({
      subscriptions: {
        some: {
          plan: {
            name: { equals: query.plan, mode: "insensitive" },
          },
        },
      },
    });
  }

  const finalWhere = whereConditions.length > 0 ? { AND: whereConditions } : {};

  const businesses = await prisma.business.findMany({
    where: finalWhere,
    orderBy: { createdAt: "desc" },
    include: {
      branches: true,
      staffProfiles: { include: { user: true } },
      services: true,
      subscriptions: { include: { plan: true }, take: 1 },
      tenantActivities: { take: 10, orderBy: { createdAt: "desc" } },
      members: { include: { user: true } },
    },
  });

  const mapped = businesses.map(mapBusinessToTenant);

  const total = mapped.length;
  const active = mapped.filter((t) => t.status === "Active").length;
  const pending = mapped.filter((t) => t.status === "Pending").length;
  const suspended = mapped.filter((t) => t.status === "Suspended").length;

  return {
    tenants: mapped,
    summary: { total, active, pending, suspended },
  };
}

async function getTenantById(id) {
  const business = await prisma.business.findUnique({
    where: { id },
    include: {
      branches: true,
      staffProfiles: { include: { user: true } },
      services: true,
      subscriptions: { include: { plan: true }, take: 1 },
      tenantActivities: { take: 15, orderBy: { createdAt: "desc" } },
      members: { include: { user: true } },
    },
  });

  if (!business) {
    const err = new Error("Tenant organization not found.");
    err.statusCode = 404;
    throw err;
  }

  return mapBusinessToTenant(business);
}

async function createTenant(data, user) {
  const bType = resolveBusinessType(data.category);
  const name = data.name.trim();
  const domainPrefix = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const email = data.email?.trim().toLowerCase() || `contact@${domainPrefix}.globeslot.io`;
  const phone = data.phone?.trim() || "+1 (555) 019-2834";

  const statusMap = {
    Active: "ACTIVE",
    ACTIVE: "ACTIVE",
    Pending: "ONBOARDING",
    ONBOARDING: "ONBOARDING",
    Suspended: "SUSPENDED",
    SUSPENDED: "SUSPENDED",
  };
  const targetStatus = statusMap[data.status] || "ACTIVE";

  let ownerUser = null;

  if (data.contact && data.email) {
    ownerUser = await prisma.user.findUnique({ where: { email } });
    if (ownerUser && (ownerUser.role !== "BUSINESS" || ownerUser.businessMember)) {
      const error = new Error("This email already belongs to an account or workspace. Use a different owner email.");
      error.statusCode = 409;
      throw error;
    }
  }

  const planName = data.plan || "Pro";
  let targetPlan = await prisma.plan.findFirst({
    where: { name: { equals: planName, mode: "insensitive" } },
  });
  if (!targetPlan) {
    const defaultPrices = { starter: 4900, pro: 14900, enterprise: 49900 };
    const price = defaultPrices[planName.toLowerCase()] || 14900;
    targetPlan = await prisma.plan.create({
      data: {
        name: planName,
        pricePaise: price,
        billingInterval: planName.toLowerCase() === "enterprise" ? "YEARLY" : "MONTHLY",
        staffLimit: planName.toLowerCase() === "enterprise" ? 100 : 20,
        branchLimit: planName.toLowerCase() === "enterprise" ? 20 : 5,
        monthlyBookingLimit: planName.toLowerCase() === "enterprise" ? 5000 : 500,
        features: ["Standard Super Admin Workspace Provision"],
      },
    });
  }

  const placeholderPassword = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 12);
  const business = await prisma.business.create({
    data: {
      name,
      email,
      phone,
      type: bType,
      status: targetStatus,
      branches: {
        create: {
          name: `${name} Main Facility`,
          type: bType,
          status: targetStatus,
          phone,
        },
      },
      ...(ownerUser
        ? {
            members: {
              create: { user: { connect: { id: ownerUser.id } }, role: "OWNER", status: "INVITED" },
            },
          }
        : data.contact && data.email
          ? {
              members: {
                create: {
                  role: "OWNER",
                  status: "INVITED",
                  user: {
                    create: {
                      email,
                      fullName: data.contact.trim(),
                      password: placeholderPassword,
                      role: "BUSINESS",
                      isActive: true,
                    },
                  },
                },
              },
            }
          : {}),
      subscriptions: {
        create: {
          planId: targetPlan.id,
          status: targetStatus === "ACTIVE" ? "ACTIVE" : "TRIALING",
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      },
      tenantActivities: {
        create: {
          actorUserId: user?.id || null,
          actorName: user?.name || user?.fullName || "Super Administrator",
          action: "TENANT_PROVISIONED",
          entityType: "TENANT",
          summary: `Workspace provisioned under Super Admin authority for ${name}. Primary contact: ${data.contact || "Platform Administrator"}.`,
        },
      },
    },
    include: {
      branches: true,
      staffProfiles: { include: { user: true } },
      services: true,
      subscriptions: { include: { plan: true }, take: 1 },
      tenantActivities: true,
      members: { include: { user: true } },
    },
  });

  return mapBusinessToTenant(business);
}

async function updateTenant(id, data, user) {
  const existing = await prisma.business.findUnique({
    where: { id },
    include: { subscriptions: true, members: { include: { user: true } } },
  });

  if (!existing) {
    const err = new Error("Tenant organization not found.");
    err.statusCode = 404;
    throw err;
  }

  const updatePayload = {};
  if (data.name && typeof data.name === "string" && data.name.trim()) {
    updatePayload.name = data.name.trim();
  }
  if (data.email && typeof data.email === "string" && data.email.trim()) {
    updatePayload.email = data.email.trim();
  }
  if (data.phone && typeof data.phone === "string" && data.phone.trim()) {
    updatePayload.phone = data.phone.trim();
  }
  if (data.status) {
    const statusMap = {
      Active: "ACTIVE",
      ACTIVE: "ACTIVE",
      Pending: "ONBOARDING",
      ONBOARDING: "ONBOARDING",
      Suspended: "SUSPENDED",
      SUSPENDED: "SUSPENDED",
      Inactive: "SUSPENDED",
      INACTIVE: "SUSPENDED",
    };
    updatePayload.status = statusMap[data.status] || data.status;
  }
  if (data.category) {
    updatePayload.type = resolveBusinessType(data.category);
  }

  if (Object.keys(updatePayload).length > 0) {
    await prisma.business.update({
      where: { id },
      data: updatePayload,
    });
  }

  if (data.contact && typeof data.contact === "string" && data.contact.trim()) {
    const ownerMember = existing.members?.find((m) => m.role === "OWNER") || existing.members?.[0];
    if (ownerMember?.userId) {
      await prisma.user.update({
        where: { id: ownerMember.userId },
        data: { fullName: data.contact.trim() },
      });
    }
  }

  if (data.plan && typeof data.plan === "string" && data.plan.trim()) {
    const planName = data.plan.trim();
    let targetPlan = await prisma.plan.findFirst({
      where: { name: { equals: planName, mode: "insensitive" } },
    });
    if (!targetPlan) {
      const defaultPrices = { starter: 4900, pro: 14900, enterprise: 49900 };
      const price = defaultPrices[planName.toLowerCase()] || 14900;
      targetPlan = await prisma.plan.create({
        data: {
          name: planName,
          pricePaise: price,
          billingInterval: planName.toLowerCase() === "enterprise" ? "YEARLY" : "MONTHLY",
          staffLimit: planName.toLowerCase() === "enterprise" ? 100 : 20,
          branchLimit: planName.toLowerCase() === "enterprise" ? 20 : 5,
          monthlyBookingLimit: planName.toLowerCase() === "enterprise" ? 5000 : 500,
          features: ["Updated Super Admin Plan"],
        },
      });
    }

    const existingSub = await prisma.subscription.findFirst({
      where: { businessId: id },
    });
    if (existingSub) {
      await prisma.subscription.update({
        where: { id: existingSub.id },
        data: { planId: targetPlan.id },
      });
    } else {
      await prisma.subscription.create({
        data: {
          businessId: id,
          planId: targetPlan.id,
          status: "ACTIVE",
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });
    }
  }

  await prisma.tenantActivity.create({
    data: {
      businessId: id,
      actorUserId: user?.id || null,
      actorName: user?.name || user?.fullName || "Super Administrator",
      action: "TENANT_UPDATED",
      entityType: "TENANT",
      entityId: id,
      summary: `Workspace configuration updated by ${user?.name || user?.fullName || "Super Administrator"}.`,
    },
  });

  const refreshed = await prisma.business.findUnique({
    where: { id },
    include: {
      branches: true,
      staffProfiles: { include: { user: true } },
      services: true,
      subscriptions: { include: { plan: true }, take: 1 },
      tenantActivities: { take: 10, orderBy: { createdAt: "desc" } },
      members: { include: { user: true } },
    },
  });

  return mapBusinessToTenant(refreshed);
}

async function deleteTenant(id, user) {
  const existing = await prisma.business.findUnique({
    where: { id },
  });

  if (!existing) {
    const err = new Error("Tenant organization not found.");
    err.statusCode = 404;
    throw err;
  }

  await prisma.business.delete({
    where: { id },
  });

  return { success: true, message: `Tenant organization ${existing.name} permanently deleted.` };
}

module.exports = {
  getTenants,
  getTenantById,
  createTenant,
  updateTenant,
  deleteTenant,
};

