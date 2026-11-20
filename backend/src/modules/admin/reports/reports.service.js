const prisma = require("../../../lib/prisma");

function isUuid(val) {
  return typeof val === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
}

function verifyReportsPermission(user) {
  const role = (user?.role || "").toUpperCase();
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
    const err = new Error("Access forbidden. Admin role required.");
    err.statusCode = 403;
    throw err;
  }

  const permissions = Array.isArray(user?.permissions)
    ? user.permissions
    : (Array.isArray(user?.adminProfile?.permissions) ? user.adminProfile.permissions : []);

  const hasPerm =
    role === "SUPER_ADMIN" ||
    permissions.length === 0 ||
    permissions.some((p) => {
      const pl = (typeof p === "string" ? p : "").toLowerCase();
      return (
        pl.includes("analytic") ||
        pl.includes("report") ||
        pl.includes("monitor") ||
        pl.includes("system") ||
        pl.includes("telemetry")
      );
    });

  if (!hasPerm) {
    const err = new Error("Access forbidden. You do not have permission to view reports and analytics.");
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
  return { isGlobal, platformOwnership, role };
}

async function getAllowedBusinessIds(user) {
  const { isGlobal, platformOwnership } = getTenantScope(user);
  if (isGlobal) {
    return null; // Global access
  }

  const businesses = await prisma.business.findMany({
    where: {
      OR: [
        { id: isUuid(platformOwnership) ? platformOwnership : undefined },
        { name: { equals: platformOwnership.trim(), mode: "insensitive" } },
        { name: { contains: platformOwnership.trim(), mode: "insensitive" } }
      ].filter(Boolean)
    },
    select: { id: true, name: true }
  });

  return businesses.map((b) => b.id);
}

function getDateRangeBoundaries(period = "30d") {
  const now = new Date();
  let currentStart;
  let prevStart;
  let prevEnd;

  if (period === "7d") {
    currentStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    prevStart = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    prevEnd = currentStart;
  } else if (period === "90d") {
    currentStart = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    prevStart = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
    prevEnd = currentStart;
  } else if (period === "ytd") {
    currentStart = new Date(now.getFullYear(), 0, 1);
    const daysPassed = Math.max(1, Math.floor((now.getTime() - currentStart.getTime()) / (24 * 60 * 60 * 1000)));
    prevStart = new Date(currentStart.getTime() - daysPassed * 24 * 60 * 60 * 1000);
    prevEnd = currentStart;
  } else if (period === "all") {
    currentStart = new Date(0);
    prevStart = new Date(0);
    prevEnd = new Date(0);
  } else {
    // 30d default
    currentStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    prevStart = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    prevEnd = currentStart;
  }

  return { currentStart, currentEnd: now, prevStart, prevEnd };
}

function resolveCategory(business) {
  const typeMap = {
    CLINIC: "Healthcare & Medical",
    SALON: "Health & Fitness",
    OTHERS: "Technology & Software"
  };
  return typeMap[business.type] || "Technology & Software";
}

function resolvePlanName(subscription) {
  if (!subscription || !subscription.plan) {
    return "Basic";
  }
  return subscription.plan.name || "Basic";
}

function resolveMonthlyRevenue(subscription) {
  if (!subscription || !subscription.plan || !subscription.plan.pricePaise) {
    return 0;
  }
  const plan = subscription.plan;
  const interval = subscription.billingInterval || plan.billingInterval;
  if (interval === "YEARLY") {
    const meta = plan.features && typeof plan.features === "object" ? plan.features : {};
    const annualPrice = Number(meta.annualPrice ?? ((plan.pricePaise / 100) * 10));
    return Math.round(annualPrice / 12);
  }
  return Math.round(plan.pricePaise / 100);
}

function calculateTrend(currentVal, previousVal) {
  if (previousVal === 0) {
    if (currentVal > 0) return { trend: "+100%", trendType: "positive" };
    return { trend: "0%", trendType: "neutral" };
  }
  const diff = currentVal - previousVal;
  const pct = Number(((diff / previousVal) * 100).toFixed(1));
  if (pct > 0) return { trend: `+${pct}%`, trendType: "positive" };
  if (pct < 0) return { trend: `${pct}%`, trendType: "negative" };
  return { trend: "0%", trendType: "neutral" };
}

const statusMap = {
  ACTIVE: "Active",
  ONBOARDING: "Pending",
  SUSPENDED: "Suspended"
};

async function getAnalyticsData(user, query = {}) {
  verifyReportsPermission(user);

  const allowedBusinessIds = await getAllowedBusinessIds(user);

  if (allowedBusinessIds !== null && allowedBusinessIds.length === 0) {
    return {
      period: query.period || "30d",
      tenantOptions: [{ value: "ALL", label: "All Tenants" }],
      categoryOptions: [{ value: "ALL", label: "All Categories" }],
      tenants: [],
      months: [],
      metrics: {
        registeredTenants: 0,
        activeTenants: 0,
        totalAppointments: 0,
        totalRevenue: 0,
        completionRate: 0,
        resolutionRate: 0,
        appointmentGrowth: "0%",
        revenueGrowth: "0%",
        tenantGrowth: "0%"
      }
    };
  }

  const requestedTenant = query.tenantId || query.tenant;
  let effectiveBusinessIds = allowedBusinessIds;

  if (requestedTenant && requestedTenant !== "ALL") {
    if (allowedBusinessIds !== null && !allowedBusinessIds.includes(requestedTenant)) {
      const err = new Error("Access forbidden. You are not authorized to view reports for this tenant.");
      err.statusCode = 403;
      throw err;
    }
    effectiveBusinessIds = [requestedTenant];
  }

  const rangeKey = query.period || "30d";
  const { currentStart, currentEnd, prevStart, prevEnd } = getDateRangeBoundaries(rangeKey);
  const now = new Date();
  const tenMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 9, 1);
  const earliestDate = rangeKey === "all" ? undefined : new Date(Math.min(prevStart.getTime(), tenMonthsAgo.getTime()));

  const businessWhere = {};
  if (effectiveBusinessIds !== null) {
    businessWhere.id = { in: effectiveBusinessIds };
  }

  const allScopedBusinessesWhere = {};
  if (allowedBusinessIds !== null) {
    allScopedBusinessesWhere.id = { in: allowedBusinessIds };
  }

  const [allScopedBusinesses, businesses, allAppointments, allSubscriptionPayments, allAppointmentPayments] =
    await Promise.all([
      prisma.business.findMany({
        where: allScopedBusinessesWhere,
        select: { id: true, name: true, type: true }
      }),
      prisma.business.findMany({
        where: businessWhere,
        select: {
          id: true,
          name: true,
          type: true,
          status: true,
          createdAt: true,
          subscriptions: {
            take: 1,
            orderBy: { currentPeriodEnd: "desc" },
            select: {
              id: true,
              billingInterval: true,
              plan: {
                select: {
                  name: true,
                  pricePaise: true,
                  billingInterval: true,
                  features: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: "asc" }
      }),
      prisma.appointment.findMany({
        where: {
          ...(effectiveBusinessIds !== null ? { businessId: { in: effectiveBusinessIds } } : {}),
          ...(earliestDate ? { startTime: { gte: earliestDate } } : {}),
        },
        select: {
          id: true,
          businessId: true,
          status: true,
          startTime: true,
          price: true
        }
      }),
      prisma.subscriptionPayment.findMany({
        where: {
          status: { in: ["PAID", "REFUNDED"] },
          ...(effectiveBusinessIds !== null ? { subscription: { businessId: { in: effectiveBusinessIds } } } : {}),
          ...(earliestDate ? { paidAt: { gte: earliestDate } } : {}),
        },
        select: {
          id: true,
          subscriptionId: true,
          amountPaise: true,
          status: true,
          paidAt: true
        }
      }),
      prisma.appointmentPayment.findMany({
        where: {
          status: { in: ["PAID", "REFUNDED"] },
          ...(effectiveBusinessIds !== null ? { appointment: { businessId: { in: effectiveBusinessIds } } } : {}),
          ...(earliestDate ? { paidAt: { gte: earliestDate } } : {}),
        },
        select: {
          id: true,
          appointmentId: true,
          amountPaise: true,
          status: true,
          paidAt: true
        }
      })
    ]);

  const appointmentsInPeriod = allAppointments.filter((a) => {
    if (rangeKey === "all") return true;
    const aDate = new Date(a.startTime);
    return aDate >= currentStart && aDate <= currentEnd;
  });

  const appointmentsInPrevPeriod = allAppointments.filter((a) => {
    if (rangeKey === "all") return false;
    const aDate = new Date(a.startTime);
    return aDate >= prevStart && aDate < prevEnd;
  });

  const subPaymentsInPeriod = allSubscriptionPayments.filter((p) => {
    if (!p.paidAt) return false;
    if (rangeKey === "all") return true;
    const pDate = new Date(p.paidAt);
    return pDate >= currentStart && pDate <= currentEnd;
  });

  const subPaymentsInPrevPeriod = allSubscriptionPayments.filter((p) => {
    if (!p.paidAt) return false;
    if (rangeKey === "all") return false;
    const pDate = new Date(p.paidAt);
    return pDate >= prevStart && pDate < prevEnd;
  });

  const appPaymentsInPeriod = allAppointmentPayments.filter((p) => {
    if (!p.paidAt) return false;
    if (rangeKey === "all") return true;
    const pDate = new Date(p.paidAt);
    return pDate >= currentStart && pDate <= currentEnd;
  });

  const appPaymentsInPrevPeriod = allAppointmentPayments.filter((p) => {
    if (!p.paidAt) return false;
    if (rangeKey === "all") return false;
    const pDate = new Date(p.paidAt);
    return pDate >= prevStart && pDate < prevEnd;
  });

  // Calculate revenue accounting for verified payments and subtracting refunds
  const paidSubAmount = subPaymentsInPeriod
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + Math.round((p.amountPaise || 0) / 100), 0);
  const refundedSubAmount = subPaymentsInPeriod
    .filter((p) => p.status === "REFUNDED")
    .reduce((sum, p) => sum + Math.round((p.amountPaise || 0) / 100), 0);

  const paidAppAmount = appPaymentsInPeriod
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + Math.round((p.amountPaise || 0) / 100), 0);
  const refundedAppAmount = appPaymentsInPeriod
    .filter((p) => p.status === "REFUNDED")
    .reduce((sum, p) => sum + Math.round((p.amountPaise || 0) / 100), 0);

  const revenueInPeriod = Math.max(
    0,
    (paidSubAmount - refundedSubAmount) + (paidAppAmount - refundedAppAmount)
  );

  const prevPaidSubAmount = subPaymentsInPrevPeriod
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + Math.round((p.amountPaise || 0) / 100), 0);
  const prevRefundedSubAmount = subPaymentsInPrevPeriod
    .filter((p) => p.status === "REFUNDED")
    .reduce((sum, p) => sum + Math.round((p.amountPaise || 0) / 100), 0);

  const prevPaidAppAmount = appPaymentsInPrevPeriod
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + Math.round((p.amountPaise || 0) / 100), 0);
  const prevRefundedAppAmount = appPaymentsInPrevPeriod
    .filter((p) => p.status === "REFUNDED")
    .reduce((sum, p) => sum + Math.round((p.amountPaise || 0) / 100), 0);

  const revenueInPrevPeriod = Math.max(
    0,
    (prevPaidSubAmount - prevRefundedSubAmount) + (prevPaidAppAmount - prevRefundedAppAmount)
  );

  const tenantOptions = [
    { value: "ALL", label: "All Tenants" },
    ...allScopedBusinesses.map((b) => ({
      value: b.id,
      label: b.name
    }))
  ];

  const categorySet = new Set();
  allScopedBusinesses.forEach((b) => {
    categorySet.add(resolveCategory(b));
  });

  const categoryOptions = [
    { value: "ALL", label: "All Categories" },
    ...Array.from(categorySet).map((cat) => ({
      value: cat,
      label: cat
    }))
  ];

  const tenantsData = businesses.map((b) => {
    const activeSub = b.subscriptions?.[0];
    const category = resolveCategory(b);
    const plan = resolvePlanName(activeSub);
    const revenue = resolveMonthlyRevenue(activeSub);
    const tenantStatus = statusMap[b.status] || "Active";

    const bAppointments = appointmentsInPeriod.filter((a) => a.businessId === b.id);
    const totalCount = bAppointments.length;
    const completedCount = bAppointments.filter(
      (a) => a.status === "COMPLETED" || a.status === "CONFIRMED"
    ).length;
    const pendingCount = bAppointments.filter((a) => a.status === "PENDING").length;
    const cancelledCount = bAppointments.filter((a) => a.status === "CANCELLED").length;
    const rejectedCount = bAppointments.filter((a) => a.status === "REJECTED").length;

    const completionRate =
      totalCount > 0 ? Number(((completedCount / totalCount) * 100).toFixed(1)) : 0;

    return {
      id: b.id,
      name: b.name,
      domain: `${b.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.globeslot.io`,
      category,
      plan,
      appointments: totalCount,
      completed: completedCount,
      pending: pendingCount,
      cancelled: cancelledCount,
      rejected: rejectedCount,
      completionRate,
      revenue,
      status: tenantStatus
    };
  });

  const currentMonthIdx = now.getMonth();
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  const monthsData = [];
  let prevMonthAppointments = 0;

  for (let i = 9; i >= 0; i--) {
    const mDate = new Date(now.getFullYear(), currentMonthIdx - i, 1);
    const mName = monthNames[mDate.getMonth()];
    const mYear = mDate.getFullYear();
    const mStart = new Date(mYear, mDate.getMonth(), 1);
    const mEnd = new Date(mYear, mDate.getMonth() + 1, 0, 23, 59, 59, 999);

    const mAppointments = allAppointments.filter((a) => {
      const aDate = new Date(a.startTime);
      return aDate >= mStart && aDate <= mEnd;
    });

    const mSubPayments = allSubscriptionPayments.filter((p) => {
      if (!p.paidAt) return false;
      const pDate = new Date(p.paidAt);
      return pDate >= mStart && pDate <= mEnd;
    });

    const mAppPayments = allAppointmentPayments.filter((p) => {
      if (!p.paidAt) return false;
      const pDate = new Date(p.paidAt);
      return pDate >= mStart && pDate <= mEnd;
    });

    const mNewTenants = businesses.filter((b) => {
      const bDate = new Date(b.createdAt);
      return bDate >= mStart && bDate <= mEnd;
    }).length;

    const mActiveTenants = businesses.filter((b) => {
      const bDate = new Date(b.createdAt);
      return bDate <= mEnd && b.status === "ACTIVE";
    }).length;

    const mPaidSub = mSubPayments
      .filter((p) => p.status === "PAID")
      .reduce((sum, p) => sum + Math.round((p.amountPaise || 0) / 100), 0);
    const mRefundedSub = mSubPayments
      .filter((p) => p.status === "REFUNDED")
      .reduce((sum, p) => sum + Math.round((p.amountPaise || 0) / 100), 0);

    const mPaidApp = mAppPayments
      .filter((p) => p.status === "PAID")
      .reduce((sum, p) => sum + Math.round((p.amountPaise || 0) / 100), 0);
    const mRefundedApp = mAppPayments
      .filter((p) => p.status === "REFUNDED")
      .reduce((sum, p) => sum + Math.round((p.amountPaise || 0) / 100), 0);

    const baseRevenue = Math.max(
      0,
      (mPaidSub - mRefundedSub) + (mPaidApp - mRefundedApp)
    );

    const appCount = mAppointments.length;
    const completedCount = mAppointments.filter(
      (a) => a.status === "COMPLETED" || a.status === "CONFIRMED"
    ).length;
    const pendingCount = mAppointments.filter((a) => a.status === "PENDING").length;
    const cancelledCount = mAppointments.filter((a) => a.status === "CANCELLED").length;
    const rejectedCount = mAppointments.filter((a) => a.status === "REJECTED").length;

    let growthStr = "+0.0%";
    if (prevMonthAppointments > 0) {
      const diff = appCount - prevMonthAppointments;
      const pct = Number(((diff / prevMonthAppointments) * 100).toFixed(1));
      growthStr = pct >= 0 ? `+${pct}%` : `${pct}%`;
    }
    prevMonthAppointments = appCount;

    monthsData.push({
      month: mName,
      year: mYear,
      revenue: baseRevenue,
      appointments: appCount,
      completed: completedCount,
      pending: pendingCount,
      cancelled: cancelledCount,
      rejected: rejectedCount,
      newTenants: mNewTenants,
      activeTenants: mActiveTenants,
      growth: growthStr
    });
  }

  const registeredTenantsCount = businesses.length;
  const activeTenantsCount = businesses.filter((b) => b.status === "ACTIVE").length;

  const totalCompleted = appointmentsInPeriod.filter(
    (a) => a.status === "COMPLETED" || a.status === "CONFIRMED"
  ).length;
  const totalCancelled = appointmentsInPeriod.filter((a) => a.status === "CANCELLED").length;
  const totalRejected = appointmentsInPeriod.filter((a) => a.status === "REJECTED").length;
  const totalPending = appointmentsInPeriod.filter((a) => a.status === "PENDING").length;
  const totalApps = appointmentsInPeriod.length;

  const totalPrevApps = appointmentsInPrevPeriod.length;
  const appointmentTrend = calculateTrend(totalApps, totalPrevApps);
  const revenueTrend = calculateTrend(revenueInPeriod, revenueInPrevPeriod);

  const prevRegisteredTenants = businesses.filter((b) => new Date(b.createdAt) <= currentStart).length;
  const tenantTrend = calculateTrend(registeredTenantsCount, prevRegisteredTenants);

  const overallCompletionRate = totalApps > 0 ? Number(((totalCompleted / totalApps) * 100).toFixed(1)) : 0;
  const overallResolutionRate =
    totalApps > 0
      ? Number((((totalCompleted + totalCancelled + totalRejected) / totalApps) * 100).toFixed(1))
      : 0;

  return {
    period: rangeKey,
    tenantOptions,
    categoryOptions,
    tenants: tenantsData,
    months: monthsData,
    metrics: {
      registeredTenants: registeredTenantsCount,
      activeTenants: activeTenantsCount,
      totalAppointments: totalApps,
      totalRevenue: revenueInPeriod,
      completionRate: overallCompletionRate,
      resolutionRate: overallResolutionRate,
      appointmentGrowth: appointmentTrend.trend,
      revenueGrowth: revenueTrend.trend,
      tenantGrowth: tenantTrend.trend
    }
  };
}

module.exports = {
  getAnalyticsData,
  verifyReportsPermission,
  getAllowedBusinessIds
};
