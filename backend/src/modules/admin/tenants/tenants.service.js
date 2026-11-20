const prisma = require("../../../lib/prisma");

function checkTenantPermission(user) {
  const role = (user?.role || "").toUpperCase();
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
    const err = new Error("Access forbidden. Admin role required.");
    err.statusCode = 403;
    throw err;
  }
  const permissions = Array.isArray(user?.permissions)
    ? user.permissions
    : (Array.isArray(user?.adminProfile?.permissions) ? user.adminProfile.permissions : []);
  const hasTenantPerm =
    role === "SUPER_ADMIN" ||
    permissions.length === 0 ||
    permissions.some((p) => typeof p === "string" && p.toLowerCase().includes("tenant"));
  if (!hasTenantPerm) {
    const err = new Error("Access forbidden. You do not have permission to manage tenants.");
    err.statusCode = 403;
    throw err;
  }
  return { role, permissions };
}

function getTenantScope(user) {
  const role = (user?.role || "").toUpperCase();
  const platformOwnership =
    user?.adminProfile?.platformOwnership || user?.platformOwnership || "Global Platform Operations";
  const isGlobal =
    role === "SUPER_ADMIN" ||
    !platformOwnership ||
    platformOwnership.toLowerCase().includes("global") ||
    platformOwnership.toLowerCase() === "all";
  return { isGlobal, platformOwnership };
}

function mapBusinessToTenant(b) {
  const ownerMember = b.members?.find((m) => m.role === "OWNER");
  const owner = ownerMember?.user || b.members?.[0]?.user;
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
    CLINIC: "Clinics",
    OTHERS: "Service Desks",
  };
  const storedCategory =
    b.settings && typeof b.settings === "object" ? b.settings.category : null;
  const category = storedCategory || categoryMap[b.type] || "Service Desks";
  const statusMap = {
    ACTIVE: "Active",
    ONBOARDING: "Pending",
    SUSPENDED: "Suspended",
  };
  const status = statusMap[b.status] || "Active";

  const usersCount = (b.members?.length || 0) + (b.staffProfiles?.length || 0) || 1;
  const contact = owner?.fullName || b.name + " Owner";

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
              name: owner?.fullName || b.name + " Owner",
              designation: "Account Owner",
              email: b.email,
            },
          ],
    servicesCount: b.services?.length || 0,
    services: (b.services || []).map((svc) => ({
      id: svc.id,
      name: svc.name,
      price: Math.round((svc.pricePaise || 0) / 100),
      duration: `${svc.durationMinutes || 0} mins`,
      status: svc.isActive ? "Active" : "Inactive",
    })),
    subscription: {
      id: sub?.id || "sub-default",
      planName: `${planName} Tier`,
      billingCycle: (sub?.billingInterval || sub?.plan?.billingInterval) === "YEARLY" ? "Annual" : "Monthly",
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

async function getTenants(user, query = {}) {
  checkTenantPermission(user);
  const { isGlobal, platformOwnership } = getTenantScope(user);

  const whereConditions = [];

  if (!isGlobal) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const isOwnerUuid = uuidRegex.test(platformOwnership);
    whereConditions.push({
      OR: [
        ...(isOwnerUuid ? [{ id: platformOwnership }] : []),
        { name: { equals: platformOwnership, mode: "insensitive" } },
        { members: { some: { userId: user.id } } },
      ],
    });
  }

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

  if (query.category && query.category !== "ALL") {
    const catMap = {
      Shops: "SALON",
      Hospitals: "CLINIC",
      Clinics: "CLINIC",
      Pharmacies: "CLINIC",
      "Service Desks": "OTHERS",
    };
    if (catMap[query.category]) {
      whereConditions.push({ type: catMap[query.category] });
    }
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
  const inactive = mapped.filter((t) => t.status === "Pending" || t.status === "Inactive").length;
  const suspended = mapped.filter((t) => t.status === "Suspended").length;

  return {
    tenants: mapped,
    summary: { total, active, inactive, suspended },
  };
}

async function getTenantById(id, user) {
  checkTenantPermission(user);
  const { isGlobal, platformOwnership } = getTenantScope(user);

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

  if (!isGlobal) {
    const isOwnerOrMember = business.members?.some((m) => m.userId === user.id);
    const matchesOwnership =
      business.id === platformOwnership ||
      business.name.toLowerCase() === platformOwnership.toLowerCase();
    if (!isOwnerOrMember && !matchesOwnership) {
      const err = new Error("Access forbidden. You are not authorized to view this tenant.");
      err.statusCode = 403;
      throw err;
    }
  }

  return mapBusinessToTenant(business);
}

async function createTenant(data, user) {
  const { role, permissions } = checkTenantPermission(user);

  const canCreate =
    role === "SUPER_ADMIN" ||
    permissions.some(
      (p) =>
        typeof p === "string" &&
        (p.toLowerCase().includes("create") || p.toLowerCase().includes("provision"))
    );

  if (!canCreate) {
    const err = new Error("Access forbidden. Only Super Admins can create new tenants globally.");
    err.statusCode = 403;
    throw err;
  }

  const typeMapping = {
    "Shops & Salons": "SALON",
    Hospitals: "CLINIC",
    Clinics: "CLINIC",
    "Service Desks": "OTHERS",
    "Pharmacies & Labs": "CLINIC",
    "Healthcare & Medical": "CLINIC",
    "Professional Services": "OTHERS",
    Shops: "SALON",
    Pharmacies: "CLINIC",
  };

  const category = typeof data.category === "string" ? data.category.trim() : "";
  const businessType = typeMapping[category] || "OTHERS";
  const businessName = data.name.trim();
  const email = typeof data.email === "string" && data.email.trim()
    ? data.email.trim().toLowerCase()
    : `contact+${Date.now()}@${businessName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "tenant"}.globeslot.io`;

  const business = await prisma.business.create({
    data: {
      name: businessName,
      email,
      phone: data.phone?.trim() || "+1 (555) 019-2834",
      type: businessType,
      status: "ACTIVE",
      settings: category ? { category } : {},
      branches: {
        create: {
          name: data.name.trim() + " Main Branch",
          type: businessType,
          status: "ACTIVE",
          phone: data.phone?.trim() || "+1 (555) 019-2834",
        },
      },
      tenantActivities: {
        create: {
          actorUserId: user.id,
          actorName: user.name || user.fullName || "Administrator",
          action: "TENANT_PROVISIONED",
          entityType: "TENANT",
          summary: `Workspace provisioned by ${user.name || user.fullName || "Administrator"}.`,
        },
      },
    },
    include: {
      branches: true,
      staffProfiles: { include: { user: true } },
      services: true,
      subscriptions: { include: { plan: true } },
      tenantActivities: true,
      members: { include: { user: true } },
    },
  });

  return mapBusinessToTenant(business);
}

async function updateTenant(id, data, user) {
  const { role, permissions } = checkTenantPermission(user);
  const { isGlobal, platformOwnership } = getTenantScope(user);

  const existing = await prisma.business.findUnique({
    where: { id },
    include: { members: true },
  });

  if (!existing) {
    const err = new Error("Tenant organization not found.");
    err.statusCode = 404;
    throw err;
  }

  if (!isGlobal) {
    const isOwnerOrMember = existing.members?.some((m) => m.userId === user.id);
    const matchesOwnership =
      existing.id === platformOwnership ||
      existing.name.toLowerCase() === platformOwnership.toLowerCase();
    if (!isOwnerOrMember && !matchesOwnership) {
      const err = new Error("Access forbidden. You are not authorized to modify this tenant.");
      err.statusCode = 403;
      throw err;
    }
  }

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
    updatePayload.status = statusMap[data.status] || data.status;
  }
  if (data.category && typeof data.category === "string" && data.category.trim()) {
    const category = data.category.trim();
    const catMap = {
      "Shops & Salons": "SALON",
      Hospitals: "CLINIC",
      Clinics: "CLINIC",
      "Service Desks": "OTHERS",
      "Pharmacies & Labs": "CLINIC",
      "Healthcare & Medical": "CLINIC",
      "Professional Services": "OTHERS",
      Shops: "SALON",
      Pharmacies: "CLINIC",
    };
    if (catMap[category]) {
      updatePayload.type = catMap[category];
    }
    updatePayload.settings = {
      ...(existing.settings && typeof existing.settings === "object"
        ? existing.settings
        : {}),
      category,
    };
  }

  if (data.plan && role === "SUPER_ADMIN" && typeof data.plan === "string" && data.plan.trim()) {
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
          features: ["Standard Plan Provision"],
        },
      });
    }

    const existingSub = await prisma.subscription.findFirst({
      where: { businessId: id },
    });
    if (existingSub) {
      await prisma.subscription.update({
        where: { id: existingSub.id },
        data: { planId: targetPlan.id, billingInterval: targetPlan.billingInterval },
      });
    } else {
      await prisma.subscription.create({
        data: {
          businessId: id,
          planId: targetPlan.id,
          billingInterval: targetPlan.billingInterval,
          status: "ACTIVE",
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });
    }
  }

  const updated = await prisma.business.update({
    where: { id },
    data: updatePayload,
    include: {
      branches: true,
      staffProfiles: { include: { user: true } },
      services: true,
      subscriptions: { include: { plan: true }, take: 1 },
      tenantActivities: { take: 10, orderBy: { createdAt: "desc" } },
      members: { include: { user: true } },
    },
  });

  await prisma.tenantActivity.create({
    data: {
      businessId: id,
      actorUserId: user.id,
      actorName: user.name || user.fullName || "Administrator",
      action: "TENANT_UPDATED",
      entityType: "TENANT",
      entityId: id,
      summary: `Tenant updated by ${user.name || user.fullName || "Administrator"}.`,
    },
  });

  return mapBusinessToTenant(updated);
}

module.exports = {
  getTenants,
  getTenantById,
  createTenant,
  updateTenant,
};
