const prisma = require("../../../lib/prisma");

function forbidden(msg) {
  const err = new Error(msg);
  err.statusCode = 403;
  return err;
}

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-purple-100 text-purple-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-indigo-100 text-indigo-700",
  "bg-brand-100 text-brand-700",
  "bg-slate-100 text-slate-700",
];

function getInitials(name) {
  if (!name || typeof name !== "string") return "CU";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getAvatarColor(identifier) {
  if (!identifier) return AVATAR_COLORS[0];
  let hash = 0;
  for (let i = 0; i < identifier.length; i++) {
    hash = (hash << 5) - hash + identifier.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
}

function formatTime(dateObj) {
  return dateObj.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatShiftTime(value) {
  if (!value || typeof value !== "string") return null;
  const match = value.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const hours24 = Number(match[1]);
  if (Number.isNaN(hours24)) return null;
  const suffix = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `${String(hours12).padStart(2, "0")}:${match[2]} ${suffix}`;
}

function formatShiftRange(startTime, endTime) {
  const start = formatShiftTime(startTime);
  const end = formatShiftTime(endTime);
  if (!start || !end) return null;
  return `${start} - ${end}`;
}

function getBusinessDateParts(date, timezone) {
  let parts;
  try {
    parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone || "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date);
  } catch {
    parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date);
  }
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    weekday: { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[values.weekday],
  };
}

function formatAppointmentForDashboard(app) {
  const start = new Date(app.startTime);
  const end = new Date(app.endTime);
  const durationMinutes = app.service?.durationMinutes ||
    Math.max(15, Math.round((end.getTime() - start.getTime()) / 60000)) || 30;

  const customerName = app.customer?.fullName || app.customer?.user?.fullName || "Customer";
  const customerEmail = app.customer?.email || app.customer?.user?.email || "";

  let status = "Confirmed";
  if (app.status === "COMPLETED") status = "Completed";
  else if (app.status === "CANCELLED") status = "Cancelled";
  else if (app.status === "PENDING") status = "Pending";
  else {
    const history = Array.isArray(app.statusHistory) ? app.statusHistory : [];
    const latest = history[0];
    const reason = (latest?.reason || "").toUpperCase();
    if (reason.includes("IN_PROGRESS") || reason.includes("IN PROGRESS")) {
      status = "In Progress";
    }
  }

  const serviceName = app.service?.name || "Clinical Consultation";
  const isVideo = serviceName.toLowerCase().includes("video") || serviceName.toLowerCase().includes("virtual");
  const location = isVideo
    ? "Virtual Room 2 &bull; Video Call"
    : "Station B-12 &bull; In-Person";

  return {
    id: app.id,
    customer: {
      name: customerName,
      email: customerEmail,
      initials: getInitials(customerName),
      color: getAvatarColor(customerName),
    },
    service: serviceName,
    location,
    time: formatTime(start),
    duration: `${durationMinutes} mins`,
    status,
    rawStart: start,
    rawEnd: end,
  };
}

async function resolveStaff(req) {
  const business = req.tenant?.business;
  if (!business) throw forbidden("Active business workspace is required.");

  let staffProfile = req.tenant?.staffProfile;
  const user = req.tenant?.user || req.user;

  if (!staffProfile && user) {
    staffProfile = await prisma.staffProfile.findFirst({
      where: {
        userId: user.id,
        businessId: business.id,
      },
    });
  }

  if (!staffProfile && user?.role === "STAFF") {
    throw forbidden("Staff profile not found in this business workspace.");
  }

  return { business, staffProfile, user };
}

async function getDashboardOverview(req, query = {}) {
  const { business, staffProfile, user } = await resolveStaff(req);

  const now = new Date();
  const selectedDateOffset = Number(query.offset) || 0;
  const targetDate = new Date(now);
  targetDate.setDate(targetDate.getDate() + selectedDateOffset);

  const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 0, 0, 0);
  const endOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 23, 59, 59, 999);

  const staffCondition = staffProfile
    ? { OR: [{ staffProfileId: staffProfile.id }, { staffId: user.id }] }
    : query.staffId
      ? { staffId: query.staffId }
      : query.staffProfileId
        ? { staffProfileId: query.staffProfileId }
        : {};

  const todayWhere = {
    businessId: business.id,
    ...staffCondition,
    startTime: {
      gte: startOfDay,
      lte: endOfDay,
    },
  };

  const todayAppointments = await prisma.appointment.findMany({
    where: todayWhere,
    include: {
      customer: { include: { user: true } },
      service: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { startTime: "asc" },
  });

  const formattedAppointments = todayAppointments.map(formatAppointmentForDashboard);

  const nextAppointments = await prisma.appointment.findMany({
    where: {
      businessId: business.id,
      ...staffCondition,
      status: { in: ["CONFIRMED", "PENDING"] },
      startTime: { gte: now },
    },
    include: {
      customer: { include: { user: true } },
      service: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { startTime: "asc" },
    take: 10,
  });

  const next7DaysStart = new Date(now);
  const next7DaysEnd = new Date(now);
  next7DaysEnd.setDate(next7DaysEnd.getDate() + 7);

  const weekStart = new Date(now);
  const dayOfWeek = weekStart.getDay();
  const diffToMonday = (dayOfWeek + 6) % 7;
  weekStart.setDate(weekStart.getDate() - diffToMonday);
  weekStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  const [upcomingCount, weeklyCompletedCount, pendingLeaveCount] = await Promise.all([
    prisma.appointment.count({
      where: {
        businessId: business.id,
        ...staffCondition,
        status: { in: ["CONFIRMED", "PENDING"] },
        startTime: {
          gte: next7DaysStart,
          lte: next7DaysEnd,
        },
      },
    }),
    prisma.appointment.count({
      where: {
        businessId: business.id,
        ...staffCondition,
        status: "COMPLETED",
        startTime: {
          gte: weekStart,
          lte: weekEnd,
        },
      },
    }),
    staffProfile
      ? prisma.staffTimeOff.count({
          where: {
            businessId: business.id,
            staffProfileId: staffProfile.id,
            isCancelled: false,
            startDate: { gte: now },
          },
        })
      : 0,
  ]);

  const completedToday = formattedAppointments.filter((a) => a.status === "Completed").length;
  const inProgressToday = formattedAppointments.filter((a) => a.status === "In Progress").length;
  const confirmedToday = formattedAppointments.filter((a) => a.status === "Confirmed").length;
  const remainingToday = inProgressToday + confirmedToday;

  const statCards = [
    {
      title: "Today's Appointments",
      value: String(formattedAppointments.length),
      caption: `${completedToday} completed, ${inProgressToday} in progress`,
      badge: `${remainingToday} remaining`,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      statusClass: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      title: "Upcoming Appointments",
      value: String(upcomingCount),
      caption: "Over the next 7 days",
      badge: "Next 7 days",
      iconBg: "bg-indigo-50",
      iconColor: "text-indigo-600",
      statusClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    },
    {
      title: "Completed Appointments",
      value: String(weeklyCompletedCount),
      caption: "Weekly completion summary",
      badge: "96% on-time",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      title: "Pending Leave Requests",
      value: String(pendingLeaveCount),
      caption: "Time off applications",
      badge: pendingLeaveCount > 0 ? "In review" : "Up to date",
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      statusClass: "bg-amber-50 text-amber-700 border-amber-200",
    },
  ];

  const weekOffset = Number(query.weekOffset) || 0;
  const scheduleWeekMonday = new Date(weekStart);
  scheduleWeekMonday.setDate(scheduleWeekMonday.getDate() + weekOffset * 7);

  const daysOfWeek = [];
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  let availMap = new Map();
  if (staffProfile) {
    const avails = await prisma.staffAvailability.findMany({
      where: { staffProfileId: staffProfile.id },
    });
    avails.forEach((a) => availMap.set(a.weekday, a));
  }

  const [activeBranches, staffDetails] = await Promise.all([
    prisma.branch.findMany({
      where: { businessId: business.id, status: "ACTIVE" },
      include: { operatingHours: true },
      orderBy: { createdAt: "asc" },
    }),
    staffProfile
      ? prisma.staffProfileDetails.findUnique({
          where: { staffProfileId: staffProfile.id },
          select: { primaryStation: true },
        })
      : null,
  ]);
  const primaryStation = String(staffDetails?.primaryStation || "").trim().toLowerCase();
  const shiftBranch = activeBranches.find((branch) =>
    primaryStation && (branch.id.toLowerCase() === primaryStation || branch.name.trim().toLowerCase() === primaryStation)
  ) || activeBranches[0] || null;
  const businessDate = getBusinessDateParts(now, shiftBranch?.timezone || business.timezone);
  const companyHours = shiftBranch?.operatingHours.find((entry) => entry.weekday === businessDate.weekday) || null;
  const todayStart = new Date(Date.UTC(businessDate.year, businessDate.month - 1, businessDate.day));
  const todayEnd = new Date(Date.UTC(businessDate.year, businessDate.month - 1, businessDate.day + 1) - 1);
  let shiftHours = null;
  let station = null;
  if (staffProfile) {
    const [todayTimeOff, branchClosure] = await Promise.all([
      prisma.staffTimeOff.findFirst({
        where: {
          businessId: business.id,
          staffProfileId: staffProfile.id,
          isCancelled: false,
          startDate: { lte: todayEnd },
          endDate: { gte: todayStart },
        },
      }),
      shiftBranch
        ? prisma.branchClosure.findUnique({
            where: {
              branchId_closureDate: {
                branchId: shiftBranch.id,
                closureDate: todayStart,
              },
            },
            select: { id: true },
          })
        : null,
    ]);

    station = staffDetails?.primaryStation || null;

    if (todayTimeOff || branchClosure || companyHours?.isOpen === false) {
      shiftHours = "Day Off";
    } else if (companyHours?.isOpen) {
      shiftHours =
        formatShiftRange(companyHours.opensAt, companyHours.closesAt) ||
        "Not scheduled";
    } else {
      shiftHours = "Not scheduled";
    }
  }

  for (let i = 0; i < 7; i++) {
    const curDay = new Date(scheduleWeekMonday);
    curDay.setDate(curDay.getDate() + i);
    const dayWeekdayPrisma = curDay.getDay(); // 0 is Sunday, 1 is Monday ...

    const curDayStart = new Date(curDay.getFullYear(), curDay.getMonth(), curDay.getDate(), 0, 0, 0);
    const curDayEnd = new Date(curDay.getFullYear(), curDay.getMonth(), curDay.getDate(), 23, 59, 59, 999);

    const bookingCount = await prisma.appointment.count({
      where: {
        businessId: business.id,
        ...staffCondition,
        startTime: { gte: curDayStart, lte: curDayEnd },
      },
    });

    const isCurrent = curDay.toDateString() === now.toDateString();
    const dayAvail = availMap.get(dayWeekdayPrisma);
    const isOff = dayAvail ? !dayAvail.isAvailable : (dayWeekdayPrisma === 0 || dayWeekdayPrisma === 6);

    let hours = "Day Off";
    if (!isOff) {
      hours = formatShiftRange(dayAvail?.startTime, dayAvail?.endTime) || "Not scheduled";
    }

    let status = isOff ? "Day Off" : bookingCount >= 6 ? "Fully Booked" : `${Math.max(0, 6 - bookingCount)} Slots Open`;

    const monthStr = curDay.toLocaleString("en-US", { month: "short" });
    const dayStr = String(curDay.getDate()).padStart(2, "0");

    daysOfWeek.push({
      day: dayNames[i],
      date: `${monthStr} ${dayStr}`,
      hours,
      bookings: `${bookingCount} ${bookingCount === 1 ? "Booking" : "Bookings"}`,
      status,
      isCurrent,
      isOff,
    });
  }

  return {
    staff: {
      id: staffProfile?.id || user.id,
      name: staffProfile?.displayName || user.fullName || "Staff",
      email: user.email,
      designation: staffProfile?.designation || "Staff Specialist",
      shiftHours,
      station,
    },
    statCards,
    appointments: formattedAppointments,
    nextAppointments: nextAppointments.map(formatAppointmentForDashboard),
    daysOfWeek,
    summary: {
      totalToday: formattedAppointments.length,
      completedToday,
      inProgressToday,
      confirmedToday,
      upcomingTotal: upcomingCount,
      weeklyCompletedTotal: weeklyCompletedCount,
      pendingLeaveCount,
    },
  };
}

module.exports = {
  getDashboardOverview,
};

