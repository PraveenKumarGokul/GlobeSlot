const prisma = require("../../../lib/prisma");

function getDateRangeStartDate(rangeKey) {
  const now = new Date();
  if (rangeKey === "7d") {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }
  if (rangeKey === "90d") {
    return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  }
  if (rangeKey === "ytd") {
    return new Date(now.getFullYear(), 0, 1);
  }
  if (rangeKey === "all") {
    return new Date(0);
  }
  return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
}

function resolveCategory(business) {
  const typeMap = {
    CLINIC: "Healthcare & Medical",
    SALON: "Health & Fitness",
    OTHERS: "Technology & Software",
  };
  return typeMap[business.type] || "Technology & Software";
}

function resolvePlanName(subscription) {
  if (!subscription || !subscription.plan) {
    return "No active plan";
  }
  return subscription.plan.name || "No active plan";
}

function resolveMonthlyRevenue(subscription) {
  if (!subscription || !subscription.plan || !subscription.plan.pricePaise) {
    return 0;
  }
  const billingInterval = subscription.billingInterval || subscription.plan.billingInterval;
  const annualPricePaise = Math.round(Number(subscription.plan.features?.annualPrice ?? (subscription.plan.pricePaise / 100) * 10) * 100);
  const monthlyPaise = billingInterval === "YEARLY"
    ? annualPricePaise / 12
    : subscription.plan.pricePaise;
  return Number((monthlyPaise / 100).toFixed(2));
}

function sumRupees(payments) {
  const totalPaise = payments.reduce((sum, payment) => sum + (Number(payment.amountPaise) || 0), 0);
  return Number((totalPaise / 100).toFixed(2));
}

async function getAnalyticsData(query = {}) {
  const rangeKey = query.period || "30d";
  const startDate = getDateRangeStartDate(rangeKey);
  const now = new Date();
  const tenMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 9, 1);
  // Also cover the previous period window so trends can be computed from real data.
  const prevWindowStart =
    rangeKey === "all"
      ? null
      : new Date(startDate.getTime() - (now.getTime() - startDate.getTime()));
  const earliestCandidates = [startDate.getTime(), tenMonthsAgo.getTime()];
  if (prevWindowStart) earliestCandidates.push(prevWindowStart.getTime());
  const earliestDate =
    rangeKey === "all" ? undefined : new Date(Math.min(...earliestCandidates));

  const [businesses, allAppointments, allPayments] = await Promise.all([
    prisma.business.findMany({
      include: {
        subscriptions: {
          include: { plan: true },
          orderBy: { currentPeriodEnd: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.appointment.findMany({
      where: earliestDate ? { startTime: { gte: earliestDate } } : undefined,
      select: {
        id: true,
        businessId: true,
        status: true,
        startTime: true,
        price: true,
      },
    }),
    prisma.subscriptionPayment.findMany({
      where: earliestDate ? { paidAt: { gte: earliestDate } } : undefined,
      select: {
        id: true,
        subscriptionId: true,
        amountPaise: true,
        currency: true,
        status: true,
        paidAt: true,
      },
    }),
  ]);

  const appointmentsInPeriod = allAppointments.filter((a) => {
    const appointmentDate = new Date(a.startTime);
    return appointmentDate <= now && (rangeKey === "all" || appointmentDate >= startDate);
  });

  const tenantOptions = [
    { value: "ALL", label: "All Tenants" },
    ...businesses.map((b) => ({
      value: b.id,
      label: b.name,
    })),
  ];

  const categorySet = new Set();
  businesses.forEach((b) => {
    categorySet.add(resolveCategory(b));
  });

  const categoryOptions = [
    { value: "ALL", label: "All Categories" },
    ...Array.from(categorySet).map((cat) => ({
      value: cat,
      label: cat,
    })),
  ];

  const statusMap = {
    ACTIVE: "Active",
    ONBOARDING: "Pending",
    SUSPENDED: "Suspended",
  };

  const paidPayments = allPayments.filter((p) =>
    p.status === "PAID" && p.paidAt && String(p.currency || "INR").toUpperCase() === "INR"
  );
  const subscriptionBusinessMap = new Map();
  businesses.forEach((b) => {
    (b.subscriptions || []).forEach((s) => {
      subscriptionBusinessMap.set(s.id, b.id);
    });
  });

  const tenantsData = businesses.map((b) => {
    const activeSub = b.subscriptions?.find((subscription) =>
      subscription.status === "ACTIVE" || subscription.status === "TRIALING"
    );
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

    const completionRate =
      totalCount > 0 ? Number(((completedCount / totalCount) * 100).toFixed(1)) : 0;

    return {
      id: b.id,
      name: b.name,
      domain: b.settings?.domain || `${b.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.globeslot.io`,
      category,
      plan,
      appointments: totalCount,
      completed: completedCount,
      pending: pendingCount,
      cancelled: cancelledCount,
      completionRate,
      revenue,
      periodRevenue: paidPayments
        .filter(
          (p) =>
            new Date(p.paidAt) >= startDate &&
            subscriptionBusinessMap.get(p.subscriptionId) === b.id
        )
        .filter((p) => new Date(p.paidAt) <= now)
        .reduce((sum, p) => sum + (Number(p.amountPaise) || 0), 0) / 100,
      status: tenantStatus,
    };
  });

  const currentMonthIdx = now.getMonth();
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const monthsData = [];
  for (let i = 9; i >= 0; i--) {
    const mDate = new Date(now.getFullYear(), currentMonthIdx - i, 1);
    const mName = monthNames[mDate.getMonth()];
    const mYear = mDate.getFullYear();
    const mStart = new Date(mYear, mDate.getMonth(), 1);
    const mEnd = new Date(mYear, mDate.getMonth() + 1, 0, 23, 59, 59, 999);

    const mAppointments = allAppointments.filter((a) => {
      const aDate = new Date(a.startTime);
      return aDate >= mStart && aDate <= mEnd && aDate <= now;
    });

    const mPayments = allPayments.filter((p) => {
      if (p.status !== "PAID" || !p.paidAt) return false;
      const pDate = new Date(p.paidAt);
      return pDate >= mStart && pDate <= mEnd && pDate <= now &&
        String(p.currency || "INR").toUpperCase() === "INR";
    });

    const mNewTenants = businesses.filter((b) => {
      const bDate = new Date(b.createdAt);
      return bDate >= mStart && bDate <= mEnd;
    }).length;

    const mActiveTenants = businesses.filter((b) => {
      const bDate = new Date(b.createdAt);
      return bDate <= mEnd && b.status === "ACTIVE";
    }).length;

    const baseRevenue = sumRupees(mPayments);

    const appCount = mAppointments.length;
    const completedCount = mAppointments.filter(
      (a) => a.status === "COMPLETED" || a.status === "CONFIRMED"
    ).length;
    const pendingCount = mAppointments.filter((a) => a.status === "PENDING").length;
    const cancelledCount = mAppointments.filter((a) => a.status === "CANCELLED").length;

    monthsData.push({
      month: mName,
      year: mYear,
      revenue: baseRevenue,
      appointments: appCount,
      completed: completedCount,
      pending: pendingCount,
      cancelled: cancelledCount,
      newTenants: mNewTenants,
      activeTenants: mActiveTenants,
    });
  }

  const registeredTenantsCount = businesses.length;
  const activeTenantsCount = businesses.filter((b) => b.status === "ACTIVE").length;

  const periodAppointments = appointmentsInPeriod.length;
  const periodRevenue = sumRupees(paidPayments.filter((p) =>
    new Date(p.paidAt) <= now && (rangeKey === "all" || new Date(p.paidAt) >= startDate)
  ));
  const periodNewTenants = businesses.filter(
    (b) => new Date(b.createdAt) >= startDate
  ).length;
  const operationalRate =
    registeredTenantsCount > 0
      ? Number(((activeTenantsCount / registeredTenantsCount) * 100).toFixed(1))
      : 0;

  const search = String(query.search || "").trim().toLowerCase();
  const requestedStatus = String(query.status || "ALL").toUpperCase();
  const filteredTenants = tenantsData.filter((tenant) => {
    if (query.tenantId && query.tenantId !== "ALL" && tenant.id !== query.tenantId) return false;
    if (query.category && query.category !== "ALL" && tenant.category !== query.category) return false;
    if (search && ![tenant.name, tenant.domain, tenant.category].some((value) =>
      String(value || "").toLowerCase().includes(search)
    )) return false;
    if (requestedStatus === "COMPLETED" && tenant.completed === 0) return false;
    if (requestedStatus === "PENDING" && tenant.pending === 0) return false;
    if (requestedStatus === "CANCELLED" && tenant.cancelled === 0) return false;
    return true;
  });

  let trends = {
    registeredTenants: null,
    activeTenants: null,
    appointments: null,
    revenue: null,
  };
  if (rangeKey !== "all" && prevWindowStart) {
    const pct = (current, previous) =>
      previous > 0 ? Number((((current - previous) / previous) * 100).toFixed(1)) : null;

    const prevAppointments = allAppointments.filter((a) => {
      const t = new Date(a.startTime);
      return t >= prevWindowStart && t < startDate;
    }).length;
    const prevRevenue = sumRupees(paidPayments
      .filter((p) => {
        const t = new Date(p.paidAt);
        return t >= prevWindowStart && t < startDate;
      }));
    const prevRegistered = businesses.filter(
      (b) => new Date(b.createdAt) < startDate
    ).length;
    const prevActive = businesses.filter(
      (b) => new Date(b.createdAt) < startDate && b.status === "ACTIVE"
    ).length;

    trends = {
      registeredTenants: pct(registeredTenantsCount, prevRegistered),
      activeTenants: pct(activeTenantsCount, prevActive),
      appointments: pct(periodAppointments, prevAppointments),
      revenue: pct(periodRevenue, prevRevenue),
    };
  }

  return {
    period: rangeKey,
    tenantOptions,
    categoryOptions,
    tenants: filteredTenants,
    months: monthsData,
    metrics: {
      registeredTenants: registeredTenantsCount,
      activeTenants: activeTenantsCount,
      operationalRate,
      totalAppointments: periodAppointments,
      totalRevenue: periodRevenue,
      newTenants: periodNewTenants,
      trends,
    },
  };
}

module.exports = {
  getAnalyticsData,
};

