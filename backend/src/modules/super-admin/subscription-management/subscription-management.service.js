const prisma = require("../../../lib/prisma");

function isUuid(val) {
  return typeof val === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
}

function formatDate(date) {
  if (!date) return "Nov 14, 2026";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "Nov 14, 2026";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function isExpiringSoon(endDate) {
  if (!endDate) return false;
  const end = new Date(endDate);
  const now = new Date();
  const diffDays = (end.getTime() - now.getTime()) / (1000 * 3600 * 24);
  return diffDays >= 0 && diffDays <= 14;
}

function mapStatusToEnum(statusStr) {
  const s = String(statusStr || "").toUpperCase();
  if (s === "TRIAL") return "TRIALING";
  if (s === "EXPIRING SOON" || s === "ACTIVE") return "ACTIVE";
  if (s === "CANCELLED") return "CANCELLED";
  if (s === "EXPIRED" || s === "PAST DUE") return "EXPIRED";
  return "ACTIVE";
}

function formatSubscription(sub, business) {
  const b = business || sub.business || {};
  const plan = sub.plan || {};
  const ownerMember = b.members?.find((m) => m.role === "OWNER");
  const owner = ownerMember?.user || b.members?.[0]?.user;
  const contact = owner?.fullName || b.name + " Administrator";
  const domain = b.name ? b.name.toLowerCase().replace(/[^a-z0-9]/g, "") + ".globeslot.io" : "portal.globeslot.io";
  const email = b.email || owner?.email || ("admin@" + (b.name ? b.name.toLowerCase().replace(/[^a-z0-9]/g, "") : "tenant") + ".com");

  const feat = plan.features && typeof plan.features === "object" ? plan.features : {};
  const monthlyPrice = feat.monthlyPrice !== undefined ? Number(feat.monthlyPrice) : (plan.pricePaise ? Math.round(plan.pricePaise / 100) : 149);
  const isAnnual = (sub.billingInterval || plan.billingInterval) === "YEARLY" || String(sub.providerSubscriptionId || "").includes("annual");
  const billingCycle = isAnnual ? "Annual" : "Monthly";
  const amount = isAnnual ? (feat.annualPrice || monthlyPrice * 10) : monthlyPrice;

  let subscriptionStatus = "Active";
  if (sub.status === "TRIALING") {
    subscriptionStatus = "Trial";
  } else if (sub.status === "CANCELLED") {
    subscriptionStatus = "Cancelled";
  } else if (sub.status === "EXPIRED" || sub.status === "PAST_DUE") {
    subscriptionStatus = "Expired";
  } else if (isExpiringSoon(sub.currentPeriodEnd)) {
    subscriptionStatus = "Expiring Soon";
  }

  const latestPayment = sub.payments && sub.payments.length > 0 ? sub.payments[0] : null;
  const paymentStatus = (latestPayment?.status === "PAID" || sub.status === "ACTIVE") ? "Paid" : "Pending Payment";

  const staffCount = b.staffProfiles?.length || b.members?.length || 1;
  const seatsLimit = plan.staffLimit || 35;
  const seatsUsed = Math.min(staffCount, seatsLimit);

  const storageLimitGB = (plan.branchLimit || 1) * 25 + 25;
  const storageUsedGB = Math.min(storageLimitGB, Math.max(3, Math.round(staffCount * 2.8)));

  const cardLast4 = latestPayment?.cardLast4 || "4242";
  const paymentMethod = latestPayment?.paymentMethod ? `${latestPayment.paymentMethod} ending in ${cardLast4}` : `Visa ending in ${cardLast4}`;

  return {
    id: sub.id,
    subscriptionId: sub.id,
    tenantId: b.id,
    tenantName: b.name || "Enterprise Tenant",
    domain,
    contact,
    email,
    plan: plan.name || "Pro",
    planId: plan.id,
    billingCycle,
    amount,
    paymentStatus,
    subscriptionStatus,
    rawStatus: sub.status,
    startDate: formatDate(sub.currentPeriodStart || b.createdAt),
    renewalDate: formatDate(sub.currentPeriodEnd || new Date(Date.now() + 365 * 24 * 3600 * 1000)),
    seatsUsed,
    seatsLimit,
    storageUsedGB,
    storageLimitGB,
    paymentMethod,
    autoRenew: !sub.cancelAtPeriodEnd,
  };
}

async function ensureDefaultSubscriptions() {
  const businesses = await prisma.business.findMany({
    include: {
      subscriptions: true,
    },
  });

  const plans = await prisma.plan.findMany();
  const proPlan = plans.find((p) => p.name.toLowerCase().includes("pro")) || plans[0];
  const enterprisePlan = plans.find((p) => p.name.toLowerCase().includes("enterprise")) || proPlan;
  const starterPlan = plans.find((p) => p.name.toLowerCase().includes("starter")) || proPlan;

  for (const b of businesses) {
    if (!b.subscriptions || b.subscriptions.length === 0) {
      let chosenPlan = proPlan;
      let status = "ACTIVE";
      const bLower = b.name.toLowerCase();
      if (bLower.includes("hospital") || bLower.includes("flagship") || bLower.includes("municipal")) {
        chosenPlan = enterprisePlan;
      } else if (bLower.includes("pharmacy") || bLower.includes("carewell")) {
        chosenPlan = starterPlan;
        if (bLower.includes("pharmacy")) status = "TRIALING";
      }

      const now = new Date();
      const oneYearLater = new Date(now.getTime() + 365 * 24 * 3600 * 1000);

      const createdSub = await prisma.subscription.create({
        data: {
          businessId: b.id,
          planId: chosenPlan.id,
          billingInterval: chosenPlan.billingInterval,
          status,
          currentPeriodStart: now,
          currentPeriodEnd: oneYearLater,
          cancelAtPeriodEnd: false,
          providerSubscriptionId: `SUB-${b.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 6).toUpperCase()}`,
        },
      });

      await prisma.subscriptionPayment.create({
        data: {
          subscriptionId: createdSub.id,
          providerPaymentId: `PAY-${createdSub.id.slice(0, 8).toUpperCase()}`,
          amountPaise: chosenPlan.pricePaise || 14900,
          currency: "INR",
          status: "PAID",
          paidAt: now,
          paymentMethod: "Visa",
          cardLast4: "4242",
          cardNetwork: "Visa",
        },
      }).catch(() => null);
    }
  }
}

async function getSubscriptions(query = {}) {
  await ensureDefaultSubscriptions();

  const subscriptions = await prisma.subscription.findMany({
    include: {
      business: {
        include: {
          members: { include: { user: true } },
          branches: true,
          staffProfiles: true,
        },
      },
      plan: true,
      payments: {
        orderBy: { paidAt: "desc" },
      },
    },
    orderBy: {
      currentPeriodStart: "desc",
    },
  });

  const formatted = subscriptions.map((s) => formatSubscription(s, s.business));

  const total = formatted.length;
  const active = formatted.filter((s) => s.subscriptionStatus === "Active").length;
  const expiring = formatted.filter((s) => s.subscriptionStatus === "Expiring Soon").length;
  const pending = formatted.filter((s) => s.paymentStatus === "Pending Payment").length;

  const upcoming = formatted.filter((s) => s.subscriptionStatus === "Expiring Soon");
  const upcomingCount = upcoming.length;
  const upcomingValue = upcoming.reduce((acc, s) => acc + s.amount, 0);

  const paymentReview = formatted.filter((s) => s.paymentStatus === "Pending Payment");
  const paymentReviewCount = paymentReview.length;
  const paymentReviewValue = paymentReview.reduce((acc, s) => acc + s.amount, 0);

  const expired = formatted.filter((s) => s.subscriptionStatus === "Expired");
  const expiredCount = expired.length;

  const summary = { total, active, expiring, pending };
  const renewalStats = {
    upcomingCount,
    upcomingValue,
    paymentReviewCount,
    paymentReviewValue,
    expiredCount,
  };

  return {
    success: true,
    subscriptions: formatted,
    summary,
    renewalStats,
  };
}

async function getSubscriptionById(id) {
  const sub = await prisma.subscription.findFirst({
    where: {
      OR: [
        ...(isUuid(id) ? [{ id }, { businessId: id }] : []),
        { providerSubscriptionId: id },
      ],
    },
    include: {
      business: {
        include: {
          members: { include: { user: true } },
          branches: true,
          staffProfiles: true,
        },
      },
      plan: true,
      payments: {
        orderBy: { paidAt: "desc" },
      },
    },
  });

  if (!sub) {
    const error = new Error("Subscription not found.");
    error.statusCode = 404;
    throw error;
  }

  return {
    success: true,
    subscription: formatSubscription(sub, sub.business),
  };
}

async function updateSubscription(id, data) {
  const existing = await prisma.subscription.findFirst({
    where: {
      OR: [
        ...(isUuid(id) ? [{ id }, { businessId: id }] : []),
        { providerSubscriptionId: id },
      ],
    },
    include: { plan: true },
  });

  if (!existing) {
    const error = new Error("Subscription not found.");
    error.statusCode = 404;
    throw error;
  }

  let planId = existing.planId;
  let billingInterval = existing.billingInterval || existing.plan.billingInterval;
  if (data.plan) {
    const foundPlan = await prisma.plan.findFirst({
      where: {
        OR: [
          ...(isUuid(data.plan) ? [{ id: data.plan }] : []),
          { name: { equals: data.plan, mode: "insensitive" } },
        ],
      },
    });
    if (foundPlan) {
      planId = foundPlan.id;
      billingInterval = foundPlan.billingInterval;
    }
  }
  if (data.billingCycle) billingInterval = String(data.billingCycle).toLowerCase().startsWith("annual") ? "YEARLY" : "MONTHLY";

  const updatePayload = {};
  if (planId) updatePayload.planId = planId;
  if (billingInterval) updatePayload.billingInterval = billingInterval;
  if (data.subscriptionStatus) {
    updatePayload.status = mapStatusToEnum(data.subscriptionStatus);
  }
  if (data.autoRenew !== undefined) {
    updatePayload.cancelAtPeriodEnd = !data.autoRenew;
  }
  if (data.renewalDate) {
    const parsed = new Date(data.renewalDate);
    if (!isNaN(parsed.getTime())) {
      updatePayload.currentPeriodEnd = parsed;
    }
  }

  const updated = await prisma.subscription.update({
    where: { id: existing.id },
    data: updatePayload,
    include: {
      business: {
        include: {
          members: { include: { user: true } },
          branches: true,
          staffProfiles: true,
        },
      },
      plan: true,
      payments: { orderBy: { paidAt: "desc" } },
    },
  });

  if (data.paymentStatus === "Paid") {
    await prisma.subscriptionPayment.create({
      data: {
        subscriptionId: updated.id,
        providerPaymentId: `PAY-${Date.now()}`,
        amountPaise: Math.round((Number(data.amount) || updated.plan.pricePaise / 100) * 100),
        currency: "INR",
        status: "PAID",
        paidAt: new Date(),
        paymentMethod: data.paymentMethod || "Visa",
        cardLast4: "4242",
        cardNetwork: "Visa",
      },
    }).catch(() => null);
  }

  return {
    success: true,
    subscription: formatSubscription(updated, updated.business),
  };
}

async function changePlan(id, { plan, planName, billingCycle }) {
  const targetPlanName = plan || planName;
  const targetPlan = await prisma.plan.findFirst({
    where: {
      OR: [
        ...(isUuid(targetPlanName) ? [{ id: targetPlanName }] : []),
        { name: { equals: targetPlanName, mode: "insensitive" } },
      ],
    },
  });

  if (!targetPlan) {
    const error = new Error(`Target plan "${targetPlanName}" does not exist.`);
    error.statusCode = 404;
    throw error;
  }

  const existing = await prisma.subscription.findFirst({
    where: {
      OR: [
        ...(isUuid(id) ? [{ id }, { businessId: id }] : []),
        { providerSubscriptionId: id },
      ],
    },
  });

  if (!existing) {
    const error = new Error("Subscription not found.");
    error.statusCode = 404;
    throw error;
  }

  const updated = await prisma.subscription.update({
    where: { id: existing.id },
    data: {
      planId: targetPlan.id,
      billingInterval: existing.billingInterval || targetPlan.billingInterval,
      status: "ACTIVE",
    },
    include: {
      business: {
        include: {
          members: { include: { user: true } },
          branches: true,
          staffProfiles: true,
        },
      },
      plan: true,
      payments: { orderBy: { paidAt: "desc" } },
    },
  });

  return {
    success: true,
    subscription: formatSubscription(updated, updated.business),
  };
}

async function renewSubscription(id, { durationMonths = 12 } = {}) {
  const existing = await prisma.subscription.findFirst({
    where: {
      OR: [
        ...(isUuid(id) ? [{ id }, { businessId: id }] : []),
        { providerSubscriptionId: id },
      ],
    },
    include: { plan: true },
  });

  if (!existing) {
    const error = new Error("Subscription not found.");
    error.statusCode = 404;
    throw error;
  }

  const baseDate = existing.currentPeriodEnd && existing.currentPeriodEnd > new Date()
    ? existing.currentPeriodEnd
    : new Date();

  const newPeriodEnd = new Date(baseDate.getTime() + durationMonths * 30.5 * 24 * 3600 * 1000);

  const updated = await prisma.subscription.update({
    where: { id: existing.id },
    data: {
      status: "ACTIVE",
      currentPeriodEnd: newPeriodEnd,
      cancelAtPeriodEnd: false,
    },
    include: {
      business: {
        include: {
          members: { include: { user: true } },
          branches: true,
          staffProfiles: true,
        },
      },
      plan: true,
      payments: { orderBy: { paidAt: "desc" } },
    },
  });

  await prisma.subscriptionPayment.create({
    data: {
      subscriptionId: updated.id,
      providerPaymentId: `PAY-RENEW-${Date.now()}`,
      amountPaise: existing.plan?.pricePaise || 14900,
      currency: "INR",
      status: "PAID",
      paidAt: new Date(),
      paymentMethod: "Visa",
      cardLast4: "4242",
      cardNetwork: "Visa",
    },
  }).catch(() => null);

  return {
    success: true,
    subscription: formatSubscription(updated, updated.business),
  };
}

async function cancelSubscription(id, { reason = "Client requested termination" } = {}) {
  const existing = await prisma.subscription.findFirst({
    where: {
      OR: [
        ...(isUuid(id) ? [{ id }, { businessId: id }] : []),
        { providerSubscriptionId: id },
      ],
    },
    include: {
      business: true,
      plan: true,
    },
  });

  if (!existing) {
    const error = new Error("Subscription not found.");
    error.statusCode = 404;
    throw error;
  }

  await prisma.subscription.delete({
    where: { id: existing.id },
  });

  return {
    success: true,
    deletedId: existing.id,
    businessId: existing.businessId,
    message: `Subscription for ${existing.business?.name || "tenant"} deleted successfully.`,
  };
}

async function toggleAutoRenew(id, autoRenew) {
  const existing = await prisma.subscription.findFirst({
    where: {
      OR: [
        ...(isUuid(id) ? [{ id }, { businessId: id }] : []),
        { providerSubscriptionId: id },
      ],
    },
  });

  if (!existing) {
    const error = new Error("Subscription not found.");
    error.statusCode = 404;
    throw error;
  }

  const nextAutoRenew = autoRenew !== undefined ? Boolean(autoRenew) : existing.cancelAtPeriodEnd;

  const updated = await prisma.subscription.update({
    where: { id: existing.id },
    data: {
      cancelAtPeriodEnd: !nextAutoRenew,
    },
    include: {
      business: {
        include: {
          members: { include: { user: true } },
          branches: true,
          staffProfiles: true,
        },
      },
      plan: true,
      payments: { orderBy: { paidAt: "desc" } },
    },
  });

  return {
    success: true,
    subscription: formatSubscription(updated, updated.business),
  };
}

module.exports = {
  getSubscriptions,
  getSubscriptionById,
  updateSubscription,
  changePlan,
  renewSubscription,
  cancelSubscription,
  toggleAutoRenew,
};
