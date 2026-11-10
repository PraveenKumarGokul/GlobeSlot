const prisma = require("../../../lib/prisma");

function isUuid(val) {
  return typeof val === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
}

function parseNumericLimit(val, fallback) {
  if (typeof val === "number") return val;
  if (!val) return fallback;
  const num = parseInt(String(val).replace(/[^0-9]/g, ""), 10);
  return isNaN(num) ? fallback : num;
}

function formatPlanRecord(plan, activeCount = 0) {
  const feat = plan.features && typeof plan.features === "object" ? plan.features : {};
  const monthlyPrice = feat.monthlyPrice !== undefined ? Number(feat.monthlyPrice) : Math.round(plan.pricePaise / 100);
  const annualPrice = feat.annualPrice !== undefined ? Number(feat.annualPrice) : (monthlyPrice * 10);
  const billingInterval = feat.billingInterval || (plan.billingInterval === "YEARLY" ? "Annual" : "Monthly or Annual");

  let badgeColor = "bg-slate-100 text-slate-700 border-slate-200";
  const lower = plan.name.toLowerCase();
  if (lower.includes("pro")) {
    badgeColor = "bg-blue-50 text-blue-700 border-blue-200";
  } else if (lower.includes("enterprise")) {
    badgeColor = "bg-purple-50 text-purple-700 border-purple-200";
  }

  const featuresList = Array.isArray(feat.featuresList)
    ? feat.featuresList
    : Array.isArray(plan.features)
    ? plan.features
    : [
        "Core Scheduling & Calendar Engine",
        "Standard Web Booking Portal",
        "Automated Notifications & Reminders",
      ];

  const status = feat.status || (plan.isActive ? "Active" : "Archived");

  return {
    id: plan.id,
    name: plan.name,
    monthlyPrice,
    annualPrice,
    billingInterval,
    status,
    seats: feat.seats || `Up to ${plan.staffLimit} Seats`,
    storage: feat.storage || `${feat.storageGB || 20} GB Cloud`,
    apiQuota: feat.apiQuota || (plan.monthlyBookingLimit ? `${plan.monthlyBookingLimit.toLocaleString()} requests / month` : "15,000 requests / day"),
    description: feat.description || `${plan.name} subscription plan for healthcare, wellness, and appointment-driven enterprises.`,
    features: featuresList,
    popular: Boolean(feat.popular),
    activeCount,
    badgeColor: feat.badgeColor || badgeColor,
    staffLimit: plan.staffLimit,
    branchLimit: plan.branchLimit,
    isActive: plan.isActive,
  };
}

async function getPlans(query = {}) {
  const plans = await prisma.plan.findMany({
    orderBy: { pricePaise: "asc" },
  });

  const subscriptionCounts = await prisma.subscription.groupBy({
    by: ["planId"],
    where: {
      status: { in: ["ACTIVE", "TRIALING"] },
    },
    _count: { id: true },
  });

  const countsMap = new Map();
  for (const item of subscriptionCounts) {
    countsMap.set(item.planId, item._count.id);
  }

  const formattedPlans = plans.map((p) => {
    const count = countsMap.get(p.id) || 0;
    return formatPlanRecord(p, count);
  });

  if (query.status && query.status !== "ALL") {
    return {
      success: true,
      plans: formattedPlans.filter((p) => p.status.toUpperCase() === query.status.toUpperCase()),
      count: formattedPlans.length,
    };
  }

  return {
    success: true,
    plans: formattedPlans,
    count: formattedPlans.length,
  };
}

async function getPlanById(id) {
  const plan = await prisma.plan.findFirst({
    where: {
      OR: [
        ...(isUuid(id) ? [{ id }] : []),
        { name: { equals: id, mode: "insensitive" } },
      ],
    },
  });

  if (!plan) {
    const error = new Error("Plan not found.");
    error.statusCode = 404;
    throw error;
  }

  const activeCount = await prisma.subscription.count({
    where: {
      planId: plan.id,
      status: { in: ["ACTIVE", "TRIALING"] },
    },
  });

  return {
    success: true,
    plan: formatPlanRecord(plan, activeCount),
  };
}

async function createPlan(data) {
  const name = String(data.name || "").trim();
  const monthlyPrice = Number(data.monthlyPrice) || 0;
  const annualPrice = data.annualPrice ? Number(data.annualPrice) : monthlyPrice * 10;
  const billingInterval = data.billingInterval || "Monthly or Annual";
  const intervalEnum = billingInterval.toLowerCase().includes("annual") && !billingInterval.toLowerCase().includes("monthly")
    ? "YEARLY"
    : "MONTHLY";

  const staffLimit = parseNumericLimit(data.seats, 20);
  const branchLimit = parseNumericLimit(data.branchLimit, 5);
  const monthlyBookingLimit = parseNumericLimit(data.apiQuota, 15000);

  const featuresList = Array.isArray(data.features)
    ? data.features
    : typeof data.features === "string"
    ? data.features.split(",").map((f) => f.trim()).filter(Boolean)
    : ["Core Scheduling & Calendar Engine", "Standard Web Booking Portal"];

  const status = data.status || "Active";
  const isActive = status !== "Archived";

  const featuresMeta = {
    monthlyPrice,
    annualPrice,
    billingInterval,
    status,
    seats: data.seats || `Up to ${staffLimit} Seats`,
    storage: data.storage || "50 GB Cloud",
    apiQuota: data.apiQuota || "15,000 requests / day",
    description: data.description || `${name} custom subscription tier.`,
    featuresList,
    popular: Boolean(data.popular),
    badgeColor: data.badgeColor || (name.toLowerCase().includes("pro") ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-slate-100 text-slate-700 border-slate-200"),
  };

  const created = await prisma.plan.create({
    data: {
      name,
      pricePaise: Math.round(monthlyPrice * 100),
      billingInterval: intervalEnum,
      staffLimit,
      branchLimit,
      monthlyBookingLimit,
      features: featuresMeta,
      isActive,
    },
  });

  return {
    success: true,
    plan: formatPlanRecord(created, 0),
  };
}

async function updatePlan(id, data) {
  const existing = await prisma.plan.findFirst({
    where: {
      OR: [
        ...(isUuid(id) ? [{ id }] : []),
        { name: { equals: id, mode: "insensitive" } },
      ],
    },
  });

  if (!existing) {
    const error = new Error("Plan not found.");
    error.statusCode = 404;
    throw error;
  }

  const prevFeatures = existing.features && typeof existing.features === "object" ? existing.features : {};
  const name = data.name !== undefined ? String(data.name).trim() : existing.name;
  const monthlyPrice = data.monthlyPrice !== undefined ? Number(data.monthlyPrice) : Math.round(existing.pricePaise / 100);
  const annualPrice = data.annualPrice !== undefined ? Number(data.annualPrice) : (prevFeatures.annualPrice || monthlyPrice * 10);
  const billingInterval = data.billingInterval || prevFeatures.billingInterval || "Monthly or Annual";
  const intervalEnum = billingInterval.toLowerCase().includes("annual") && !billingInterval.toLowerCase().includes("monthly")
    ? "YEARLY"
    : "MONTHLY";

  const staffLimit = data.seats ? parseNumericLimit(data.seats, existing.staffLimit) : existing.staffLimit;
  const branchLimit = data.branchLimit ? parseNumericLimit(data.branchLimit, existing.branchLimit) : existing.branchLimit;
  const monthlyBookingLimit = data.apiQuota ? parseNumericLimit(data.apiQuota, existing.monthlyBookingLimit || 15000) : existing.monthlyBookingLimit;

  let featuresList = prevFeatures.featuresList || existing.features;
  if (data.features !== undefined) {
    featuresList = Array.isArray(data.features)
      ? data.features
      : typeof data.features === "string"
      ? data.features.split(",").map((f) => f.trim()).filter(Boolean)
      : featuresList;
  }

  const status = data.status || prevFeatures.status || (existing.isActive ? "Active" : "Archived");
  const isActive = status !== "Archived";

  const updatedMeta = {
    ...prevFeatures,
    monthlyPrice,
    annualPrice,
    billingInterval,
    status,
    seats: data.seats || prevFeatures.seats || `Up to ${staffLimit} Seats`,
    storage: data.storage || prevFeatures.storage || "50 GB Cloud",
    apiQuota: data.apiQuota || prevFeatures.apiQuota || "15,000 requests / day",
    description: data.description !== undefined ? data.description : prevFeatures.description,
    featuresList,
    popular: data.popular !== undefined ? Boolean(data.popular) : Boolean(prevFeatures.popular),
    badgeColor: data.badgeColor || prevFeatures.badgeColor,
  };

  const updated = await prisma.plan.update({
    where: { id: existing.id },
    data: {
      name,
      pricePaise: Math.round(monthlyPrice * 100),
      billingInterval: intervalEnum,
      staffLimit,
      branchLimit,
      monthlyBookingLimit,
      features: updatedMeta,
      isActive,
    },
  });

  const activeCount = await prisma.subscription.count({
    where: {
      planId: updated.id,
      status: { in: ["ACTIVE", "TRIALING"] },
    },
  });

  return {
    success: true,
    plan: formatPlanRecord(updated, activeCount),
  };
}

async function deletePlan(id) {
  const existing = await prisma.plan.findFirst({
    where: {
      OR: [
        ...(isUuid(id) ? [{ id }] : []),
        { name: { equals: id, mode: "insensitive" } },
      ],
    },
  });

  if (!existing) {
    const error = new Error("Plan not found.");
    error.statusCode = 404;
    throw error;
  }

  const activeCount = await prisma.subscription.count({
    where: { planId: existing.id },
  });

  const checkoutCount = await prisma.planCheckout.count({
    where: { planId: existing.id },
  });

  if (activeCount > 0) {
    const updated = await prisma.plan.update({
      where: { id: existing.id },
      data: {
        isActive: false,
        features: {
          ...(typeof existing.features === "object" ? existing.features : {}),
          status: "Archived",
        },
      },
    });
    return {
      success: true,
      archived: true,
      message: `Plan "${existing.name}" has ${activeCount} active subscriptions and was archived rather than permanently removed.`,
      plan: formatPlanRecord(updated, activeCount),
    };
  }

  try {
    if (checkoutCount > 0) {
      await prisma.planCheckout.deleteMany({
        where: { planId: existing.id },
      });
    }

    await prisma.plan.delete({
      where: { id: existing.id },
    });

    return {
      success: true,
      message: `Plan "${existing.name}" was successfully deleted.`,
    };
  } catch {
    const updated = await prisma.plan.update({
      where: { id: existing.id },
      data: {
        isActive: false,
        features: {
          ...(typeof existing.features === "object" ? existing.features : {}),
          status: "Archived",
        },
      },
    });
    return {
      success: true,
      archived: true,
      message: `Plan "${existing.name}" was archived safely.`,
      plan: formatPlanRecord(updated, activeCount),
    };
  }
}

async function togglePlanStatus(id, targetStatus) {
  return updatePlan(id, { status: targetStatus });
}

module.exports = {
  getPlans,
  getPlanById,
  createPlan,
  updatePlan,
  deletePlan,
  togglePlanStatus,
};
