const prisma = require("../../../lib/prisma");

function getTimeframeDateRange(timeframe) {
  const now = new Date();
  let start = new Date(now);

  switch (timeframe) {
    case "This Week": {
      const day = now.getUTCDay();
      const diff = (day + 6) % 7;
      start.setUTCDate(now.getUTCDate() - diff);
      start.setUTCHours(0, 0, 0, 0);
      break;
    }
    case "Last 3 Months": {
      start.setUTCMonth(now.getUTCMonth() - 3);
      start.setUTCHours(0, 0, 0, 0);
      break;
    }
    case "Year to Date": {
      start = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
      break;
    }
    case "This Month":
    default: {
      start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
      break;
    }
  }

  return { start, end: now };
}

async function getStaffPerformance(req, query = {}) {
  const staffProfile = req.tenant?.staffProfile;
  const businessId = req.tenant?.business?.id;

  if (!staffProfile || !businessId) {
    return {
      kpiCards: [],
      monthlyData: [],
      weeklyBreakdown: [],
      serviceDistribution: [],
    };
  }

  const timeframe = query.timeframe || "This Month";
  const { start } = getTimeframeDateRange(timeframe);

  const appointments = await prisma.appointment.findMany({
    where: {
      businessId,
      staffProfileId: staffProfile.id,
      startTime: {
        gte: start,
      },
    },
    include: {
      service: {
        select: {
          id: true,
          name: true,
        },
      },
      customer: {
        select: {
          id: true,
        },
      },
    },
    orderBy: {
      startTime: "asc",
    },
  });

  const total = appointments.length;
  const completed = appointments.filter((a) => a.status === "COMPLETED").length;
  const cancelled = appointments.filter((a) => a.status === "CANCELLED").length;
  const pending = appointments.filter((a) => a.status === "PENDING" || a.status === "CONFIRMED").length;

  const resolvedAppointments = completed + cancelled;
  const completionRateNum = resolvedAppointments > 0 ? (completed / resolvedAppointments) * 100 : null;
  const completionRate = completionRateNum === null ? "—" : `${completionRateNum.toFixed(1)}%`;

  const customerSessionCounts = {};
  appointments.forEach((a) => {
    if (a.customerId) {
      customerSessionCounts[a.customerId] = (customerSessionCounts[a.customerId] || 0) + 1;
    }
  });

  const uniqueCustomers = Object.keys(customerSessionCounts).length;
  const repeatCustomers = Object.values(customerSessionCounts).filter((c) => c > 1).length;
  const retentionRateNum = uniqueCustomers > 0 ? (repeatCustomers / uniqueCustomers) * 100 : 0;
  const clientRetention = `${retentionRateNum.toFixed(1)}%`;

  const kpiCards = [
    {
      title: "Service Volume",
      value: String(total),
      change: "Current period",
      isPositive: true,
      caption: `${total} appointments in selected period`,
      iconName: "CalendarCheck",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      statusClass: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      title: "Completion Rate",
      value: completionRate,
      change: "Completed vs cancelled",
      isPositive: true,
      caption: `${completed} completed of ${resolvedAppointments} resolved bookings`,
      iconName: "CheckCircle2",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      title: "Schedule Punctuality",
      value: "—",
      change: "Not tracked",
      isPositive: true,
      caption: "Appointment check-in times are not recorded",
      iconName: "Clock",
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      statusClass: "bg-amber-50 text-amber-700 border-amber-200",
    },
    {
      title: "Client Retention",
      value: clientRetention,
      change: "Repeat clients",
      isPositive: true,
      caption: `${repeatCustomers} repeat clients in period`,
      iconName: "Users",
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
      statusClass: "bg-purple-50 text-purple-700 border-purple-200",
    },
  ];

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setUTCMonth(sixMonthsAgo.getUTCMonth() - 5);
  sixMonthsAgo.setUTCDate(1);
  sixMonthsAgo.setUTCHours(0, 0, 0, 0);

  const historicalAppointments = await prisma.appointment.findMany({
    where: {
      businessId,
      staffProfileId: staffProfile.id,
      startTime: {
        gte: sixMonthsAgo,
      },
    },
    select: {
      startTime: true,
      status: true,
    },
  });

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlyBuckets = {};

  for (let i = 0; i < 6; i++) {
    const d = new Date(sixMonthsAgo);
    d.setUTCMonth(sixMonthsAgo.getUTCMonth() + i);
    const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
    monthlyBuckets[key] = {
      month: monthNames[d.getUTCMonth()],
      year: d.getUTCFullYear(),
      appointments: 0,
      completed: 0,
    };
  }

  historicalAppointments.forEach((a) => {
    const d = new Date(a.startTime);
    const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
    if (monthlyBuckets[key]) {
      monthlyBuckets[key].appointments += 1;
      if (a.status === "COMPLETED") {
        monthlyBuckets[key].completed += 1;
      }
    }
  });

  const monthlyData = Object.values(monthlyBuckets).map((m) => {
    const rate = m.appointments > 0 ? Math.round((m.completed / m.appointments) * 100) : 0;
    return {
      month: m.month,
      year: m.year,
      appointments: m.appointments,
      completion: rate,
      onTime: null,
    };
  });

  const dayKeys = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const weeklyCounts = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };

  appointments.forEach((a) => {
    const day = dayKeys[new Date(a.startTime).getUTCDay()];
    weeklyCounts[day] += 1;
  });

  const weeklyBreakdown = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({
    day,
    sessions: weeklyCounts[day],
  }));

  const serviceCounts = {};
  appointments.forEach((a) => {
    const sName = a.service?.name || "Standard Session";
    serviceCounts[sName] = (serviceCounts[sName] || 0) + 1;
  });

  const colors = ["bg-blue-600", "bg-emerald-500", "bg-amber-500", "bg-purple-500", "bg-sky-500"];
  const serviceDistribution = Object.entries(serviceCounts).map(([name, count], index) => {
    const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
    return {
      name,
      count,
      percentage,
      color: colors[index % colors.length],
    };
  });

  return {
    kpiCards,
    monthlyData,
    weeklyBreakdown,
    serviceDistribution,
    summary: {
      total,
      completed,
      cancelled,
      pending,
      uniqueCustomers,
      repeatCustomers,
    },
  };
}

module.exports = {
  getStaffPerformance,
};

