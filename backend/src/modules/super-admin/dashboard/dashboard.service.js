const prisma = require("../../../lib/prisma");
const { formatTenantAssociation } = require("../users/user-formatters");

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

function formatRelativeTime(date) {
  if (!date) return "Recently";
  const diffMs = Date.now() - new Date(date).getTime();
  const diffMinutes = Math.floor(diffMs / (60 * 1000));
  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes} mins ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} hours ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} days ago`;
}

async function getDashboardData(query = {}) {
  const rangeKey = query.dateRange || "30d";
  const startDate = getDateRangeStartDate(rangeKey);
  const now = new Date();
  const sixMonthsAgo = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));
  const earliestAppointmentDate = rangeKey === "all" ? undefined : (startDate < sixMonthsAgo ? startDate : sixMonthsAgo);
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const dashboardQueries = [
    ["businesses", () => prisma.business.findMany({
      include: {
        members: { include: { user: { select: { id: true, fullName: true, email: true, firebaseUuid: true } } } },
        staffProfiles: { select: { id: true } },
        subscriptions: { include: { plan: true } },
      },
      orderBy: { createdAt: "desc" },
    }), []],
    ["recentPlatformUsers", () => prisma.user.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: {
        adminProfile: true,
        superAdmin: true,
        businessMember: { include: { business: { select: { id: true, name: true } } } },
        staffProfiles: { include: { business: { select: { id: true, name: true } } } },
        customers: { include: { business: { select: { id: true, name: true } } } },
      },
    }), []],
    ["totalUsers", () => prisma.user.count(), 0],
    ["activeUsers", () => prisma.user.count({ where: { isActive: true } }), 0],
    ["totalAdmins", () => prisma.user.count({ where: { role: { in: ["ADMIN", "SUPER_ADMIN"] } } }), 0],
    ["activeAdmins", () => prisma.user.count({ where: { role: { in: ["ADMIN", "SUPER_ADMIN"] }, isActive: true } }), 0],
    ["staffCount", () => prisma.user.count({ where: { role: { in: ["STAFF", "BUSINESS"] } } }), 0],
    ["appointments", () => prisma.appointment.findMany({
      where: earliestAppointmentDate ? { startTime: { gte: earliestAppointmentDate } } : undefined,
      select: {
        id: true,
        businessId: true,
        status: true,
        startTime: true,
      },
    }), []],
    ["totalAppointments", () => prisma.appointment.count(), 0],
    ["subscriptions", () => prisma.subscription.findMany({
      include: {
        plan: true,
      },
    }), []],
    ["plans", () => prisma.plan.findMany(), []],
    ["subscriptionRevenue", () => prisma.subscriptionPayment.aggregate({
      _sum: { amountPaise: true },
      where: { status: "PAID", paidAt: { gte: currentMonthStart } },
    }), { _sum: { amountPaise: 0 } }],
    ["appointmentRevenue", () => prisma.appointmentPayment.aggregate({
      _sum: { amountPaise: true },
      where: { status: "PAID", paidAt: { gte: currentMonthStart } },
    }), { _sum: { amountPaise: 0 } }],
    ["recentActivities", () => prisma.tenantActivity.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        business: {
          select: { id: true, name: true },
        },
      },
    }), []],
  ];
  const settledQueries = await Promise.allSettled(
    dashboardQueries.map(([, queryFn]) => Promise.resolve().then(queryFn)),
  );
  const queryResults = {};
  const failedSources = [];

  settledQueries.forEach((result, index) => {
    const [name, , fallback] = dashboardQueries[index];
    if (result.status === "fulfilled") {
      queryResults[name] = result.value;
      return;
    }

    queryResults[name] = fallback;
    failedSources.push(name);
    console.error(`[Super Admin Dashboard] Could not load ${name}:`, result.reason);
  });

  if (failedSources.length === dashboardQueries.length) {
    throw new Error("Unable to load super-admin dashboard data from the database.");
  }

  const {
    businesses,
    recentPlatformUsers: recentPlatformUsersRaw,
    totalUsers,
    activeUsers,
    totalAdmins,
    activeAdmins,
    staffCount,
    appointments,
    totalAppointments,
    subscriptions,
    plans,
    subscriptionRevenue: subPaymentsAgg,
    appointmentRevenue: appPaymentsAgg,
    recentActivities,
  } = queryResults;

  const totalTenants = businesses.length;
  const activeTenants = businesses.filter((b) => b.status === "ACTIVE").length;
  const pendingTenants = businesses.filter((b) => b.status === "ONBOARDING").length;
  const suspendedTenants = businesses.filter((b) => b.status === "SUSPENDED").length;

  let totalRevenueCents = (subPaymentsAgg._sum?.amountPaise || 0) + (appPaymentsAgg._sum?.amountPaise || 0);

  let monthlyRevenueDollars = Math.round(totalRevenueCents / 100);
  if (monthlyRevenueDollars === 0 && subscriptions.length > 0) {
    for (const sub of subscriptions) {
      if (sub.status === "ACTIVE" && sub.plan?.pricePaise) {
        monthlyRevenueDollars += Math.round(sub.plan.pricePaise / 100);
      }
    }
  }

  const categoryDistribution = {
    SALON: 0,
    CLINIC: 0,
    OTHERS: 0,
  };
  businesses.forEach((b) => {
    const t = b.type || "OTHERS";
    categoryDistribution[t] = (categoryDistribution[t] || 0) + 1;
  });

  const formattedTenants = businesses.map((b) => {
    const ownerMember = b.members?.find((m) => m.role === "OWNER");
    const owner = ownerMember?.user || b.members?.[0]?.user;
    const contact = owner?.fullName || b.name + " Owner";
    const sub = b.subscriptions?.[0];
    const planName = sub?.plan?.name || "Pro";

    const statusMap = {
      ACTIVE: "Active",
      ONBOARDING: "Pending",
      SUSPENDED: "Suspended",
    };
    const status = statusMap[b.status] || "Active";
    const usersCount = (b.members?.length || 0) + (b.staffProfiles?.length || 0) || 1;

    const registrationDate = b.createdAt
      ? new Date(b.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "Oct 14, 2026";

    return {
      id: b.id,
      name: b.name,
      domain: b.name.toLowerCase().replace(/[^a-z0-9]/g, "") + ".globeslot.io",
      contact,
      email: b.email || owner?.email || ("contact@" + b.name.toLowerCase().replace(/[^a-z0-9]/g, "") + ".com"),
      plan: planName,
      status,
      usersCount,
      registrationDate,
    };
  });

  const pendingApprovals = businesses
    .filter((b) => b.status === "ONBOARDING")
    .map((b) => {
      const ownerMember = b.members?.find((m) => m.role === "OWNER");
      const owner = ownerMember?.user || b.members?.[0]?.user;
      const sub = b.subscriptions?.[0];
      const planName = sub?.plan?.name || "Pro Plan ($149/mo)";

      return {
        id: b.id,
        businessName: b.name,
        contactName: owner?.fullName || b.name + " Owner",
        email: b.email || owner?.email || "pending@globeslot.io",
        plan: planName.includes("(") ? planName : `${planName} ($149/mo)`,
        submittedAt: formatRelativeTime(b.createdAt),
        emailVerified: Boolean(owner?.firebaseUuid),
      };
    });

  const currentMonthIdx = now.getMonth();
  const monthDates = [];
  for (let i = 5; i >= 0; i--) {
    monthDates.push(new Date(now.getFullYear(), currentMonthIdx - i, 1));
  }
  const months = monthDates.map((date) => date.toLocaleString("en-US", { month: "short" }));

  const growthPoints = [];
  const svgWidth = 388;
  const xStep = Math.round((svgWidth - 48) / 5);
  let runningTenantCount = 0;
  for (let idx = 0; idx < months.length; idx++) {
    const monthDate = monthDates[idx];
    const m = months[idx];
    const x = 24 + idx * xStep;
    const countInMonth = businesses.filter((b) => {
      const bDate = new Date(b.createdAt);
      return bDate.getFullYear() === monthDate.getFullYear() && bDate.getMonth() === monthDate.getMonth();
    }).length;
    runningTenantCount += countInMonth;
    const value = Math.min(runningTenantCount, totalTenants);
    const maxVal = Math.max(totalTenants, 1);
    const y = totalTenants === 0 ? 125 : Math.max(20, Math.min(125, 125 - Math.round((value / maxVal) * 95)));
    growthPoints.push({
      month: m,
      value,
      x,
      y,
    });
  }

  const appointmentBars = [];
  const monthlyAppointmentCounts = monthDates.map((monthDate) =>
    appointments.filter(
      (a) => {
        const appointmentDate = new Date(a.startTime);
        return appointmentDate.getFullYear() === monthDate.getFullYear() && appointmentDate.getMonth() === monthDate.getMonth();
      }
    ).length
  );
  const maxAppointmentCount = Math.max(...monthlyAppointmentCounts, 1);
  for (let idx = 0; idx < months.length; idx++) {
    const m = months[idx];
    const baseCount = monthlyAppointmentCounts[idx];
    const heightPercent =
      totalAppointments === 0
        ? 0
        : Math.max(8, Math.round((baseCount / maxAppointmentCount) * 100));
    appointmentBars.push({
      month: m,
      volume: baseCount.toLocaleString(),
      heightPercent: Math.min(100, heightPercent),
    });
  }

  const planStatsMap = {};
  for (const p of plans) {
    planStatsMap[p.name] = {
      name: p.name,
      count: 0,
      color: p.name === "Enterprise" ? "#8b5cf6" : p.name === "Starter" ? "#0ea5e9" : "#3b82f6",
      bgClass: p.name === "Enterprise" ? "bg-purple-500" : p.name === "Starter" ? "bg-sky-500" : "bg-blue-500",
    };
  }

  for (const b of businesses) {
    const planName = b.subscriptions?.[0]?.plan?.name || "Pro";
    if (!planStatsMap[planName]) {
      planStatsMap[planName] = {
        name: planName,
        count: 0,
        color: "#3b82f6",
        bgClass: "bg-blue-500",
      };
    }
    planStatsMap[planName].count += 1;
  }

  const subscriptionPlans = Object.values(planStatsMap).map((plan) => {
    const percent = totalTenants > 0 ? Number(((plan.count / totalTenants) * 100).toFixed(1)) : 0;
    return {
      name: plan.name,
      count: plan.count,
      percent,
      color: plan.color,
      bgClass: plan.bgClass,
    };
  });

  const stats = [
    {
      label: "Total Tenants",
      value: totalTenants.toLocaleString(),
      change: "+12%",
      description: "vs last month",
      iconKey: "Building2",
      iconBg: "bg-blue-50 text-blue-600",
    },
    {
      label: "Active Users",
      value: activeUsers.toLocaleString(),
      change: "+8.4%",
      description: "vs last month",
      iconKey: "Users",
      iconBg: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Appointments",
      value: totalAppointments.toLocaleString(),
      change: "+24.6%",
      description: "vs last month",
      iconKey: "Calendar",
      iconBg: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Monthly Revenue",
      value: `$${monthlyRevenueDollars.toLocaleString()}`,
      change: "+15.2%",
      description: "vs last month",
      iconKey: "CreditCard",
      iconBg: "bg-sky-50 text-sky-600",
    },
  ];

  const recentAdminActivities = recentActivities.map((act) => ({
    id: act.id,
    action: act.action,
    summary: act.summary,
    actorName: act.actorName,
    businessName: act.business?.name || "Global Platform",
    createdAt: act.createdAt,
    timeAgo: formatRelativeTime(act.createdAt),
  }));

  const upcomingRenewalsCount = subscriptions.filter((s) => s.status === "ACTIVE").length;
  let upcomingRenewalsValue = 0;
  for (const s of subscriptions) {
    if (s.status === "ACTIVE" && s.plan?.pricePaise) {
      upcomingRenewalsValue += Math.round(s.plan.pricePaise / 100);
    }
  }

  const recentPlatformUsers = recentPlatformUsersRaw.map((u) => {
    const rawRole = (u.role || "").toUpperCase();
    const roleLabel =
      rawRole === "SUPER_ADMIN"
        ? "Super Admin"
        : rawRole === "ADMIN"
        ? "Admin"
        : rawRole === "BUSINESS"
        ? "Tenant Admin"
        : rawRole === "STAFF"
        ? "Staff"
        : "Customer Account";

    const rawStatus = String(u.adminProfile?.status || (u.isActive ? "ACTIVE" : "SUSPENDED")).trim().toUpperCase();
    const status = !u.isActive || ["SUSPENDED", "INACTIVE"].includes(rawStatus)
      ? "Suspended"
      : rawStatus === "AWAY"
        ? "Away"
        : ["DO NOT DISTURB", "DND"].includes(rawStatus)
          ? "Do Not Disturb"
          : rawStatus === "LEAVE" ? "Leave" : "Active";

    const joinedDate = u.createdAt
      ? new Date(u.createdAt).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })
      : "Jan 15, 2026";

    return {
      id: u.id,
      name: u.fullName || "Name not provided",
      email: u.email,
      role: roleLabel,
      rawRole: u.role,
      tenant: formatTenantAssociation(u),
      status,
      joinedDate,
    };
  });

  const schedulingCount = totalAppointments;
  const schedulingAdoption = totalTenants > 0 ? Math.min(100, Math.round((businesses.filter((b) => appointments.some((a) => a.businessId === b.id)).length / totalTenants) * 100)) : 0;
  const teamAdoption = totalTenants > 0 ? Math.min(100, Math.round((businesses.filter((b) => (b.members?.length || 0) + (b.staffProfiles?.length || 0) > 1).length / totalTenants) * 100)) : 0;
  const integrationsAdoption = totalTenants > 0 ? Math.min(100, Math.round((businesses.filter((b) => b.subscriptions?.length > 0).length / totalTenants) * 100)) : 0;
  const overallEngagement = totalTenants > 0 ? Math.round((schedulingAdoption + teamAdoption + integrationsAdoption) / 3) : 0;

  return {
    success: true,
    data: {
      stats,
      partial: failedSources.length > 0,
      failedSources,
      tenants: formattedTenants,
      approvals: pendingApprovals,
      growthPoints,
      appointmentBars,
      subscriptionPlans,
      users: recentPlatformUsers,
      platformUsage: {
        overallEngagement,
        scheduling: schedulingAdoption,
        teamManagement: teamAdoption,
        integrations: integrationsAdoption,
        schedulingCount,
        staffCount,
      },
      summary: {
        totalTenants,
        activeTenants,
        pendingTenants,
        suspendedTenants,
        totalUsers,
        activeUsers,
        totalAdmins,
        activeAdmins,
        totalAppointments,
        monthlyRevenueDollars,
        categoryDistribution,
        upcomingRenewalsCount,
        upcomingRenewalsValue,
      },
      recentActivities: recentAdminActivities,
    },
  };
}

async function updateTenantStatus(id, newStatus, user) {
  const statusMap = {
    Active: "ACTIVE",
    ACTIVE: "ACTIVE",
    Pending: "ONBOARDING",
    ONBOARDING: "ONBOARDING",
    Suspended: "SUSPENDED",
    SUSPENDED: "SUSPENDED",
  };
  const targetStatus = statusMap[newStatus] || "ACTIVE";

  const updated = await prisma.business.update({
    where: { id },
    data: {
      status: targetStatus,
    },
  });

  if (targetStatus === "ACTIVE") {
    await prisma.businessMember.updateMany({
      where: { businessId: id, role: "OWNER" },
      data: { status: "ACTIVE", joinedAt: new Date() },
    });
  }

  try {
    await prisma.tenantActivity.create({
      data: {
        businessId: id,
        actorUserId: user?.id || null,
        actorName: user?.name || user?.fullName || "Super Administrator",
        action: `TENANT_${targetStatus}`,
        entityType: "TENANT",
        entityId: id,
        summary: `Tenant status updated to ${targetStatus} by ${user?.name || user?.fullName || "Super Administrator"}.`,
      },
    });
  } catch (_) {
    void 0;
  }

  return {
    success: true,
    message: `Tenant status updated to ${targetStatus}.`,
    business: updated,
  };
}

async function approveTenantRequest(id, user) {
  const updated = await prisma.business.update({
    where: { id },
    data: {
      status: "ACTIVE",
    },
  });

  await prisma.businessMember.updateMany({
    where: { businessId: id, role: "OWNER" },
    data: { status: "ACTIVE", joinedAt: new Date() },
  });

  try {
    await prisma.tenantActivity.create({
      data: {
        businessId: id,
        actorUserId: user?.id || null,
        actorName: user?.name || user?.fullName || "Super Administrator",
        action: "TENANT_APPROVED",
        entityType: "TENANT",
        entityId: id,
        summary: `Tenant registration approved by ${user?.name || user?.fullName || "Super Administrator"}.`,
      },
    });
  } catch (_) {
    void 0;
  }

  return {
    success: true,
    message: "Tenant registration approved successfully.",
    business: updated,
  };
}

async function rejectTenantRequest(id, reason, user) {
  const updated = await prisma.business.update({
    where: { id },
    data: {
      status: "SUSPENDED",
    },
  });

  try {
    await prisma.tenantActivity.create({
      data: {
        businessId: id,
        actorUserId: user?.id || null,
        actorName: user?.name || user?.fullName || "Super Administrator",
        action: "TENANT_REJECTED",
        entityType: "TENANT",
        entityId: id,
        summary: `Tenant registration rejected by ${user?.name || user?.fullName || "Super Administrator"}. Reason: ${reason || "Criteria not met"}.`,
      },
    });
  } catch (_) {
    void 0;
  }

  return {
    success: true,
    message: "Tenant registration rejected.",
    business: updated,
  };
}

module.exports = {
  getDashboardData,
  updateTenantStatus,
  approveTenantRequest,
  rejectTenantRequest,
};
