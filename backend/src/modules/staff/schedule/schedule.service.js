const prisma = require("../../../lib/prisma");

const DAY_MAP = [
  { weekday: 1, dayKey: "Mon", dayName: "Monday", defaultStart: "09:00", defaultEnd: "17:00", defaultEnabled: true },
  { weekday: 2, dayKey: "Tue", dayName: "Tuesday", defaultStart: "09:00", defaultEnd: "17:00", defaultEnabled: true },
  { weekday: 3, dayKey: "Wed", dayName: "Wednesday", defaultStart: "09:00", defaultEnd: "17:00", defaultEnabled: true },
  { weekday: 4, dayKey: "Thu", dayName: "Thursday", defaultStart: "09:00", defaultEnd: "17:00", defaultEnabled: true },
  { weekday: 5, dayKey: "Fri", dayName: "Friday", defaultStart: "09:00", defaultEnd: "16:00", defaultEnabled: true },
  { weekday: 6, dayKey: "Sat", dayName: "Saturday", defaultStart: "09:00", defaultEnd: "14:00", defaultEnabled: false },
  { weekday: 0, dayKey: "Sun", dayName: "Sunday", defaultStart: "09:00", defaultEnd: "14:00", defaultEnabled: false },
];

function forbidden(msg) {
  const err = new Error(msg);
  err.statusCode = 403;
  return err;
}

function notFound(msg) {
  const err = new Error(msg);
  err.statusCode = 404;
  return err;
}

function conflict(msg) {
  const err = new Error(msg);
  err.statusCode = 409;
  return err;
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
      include: {
        business: true,
      },
    });
  }

  if (!staffProfile) {
    throw forbidden("Staff profile not found in this business workspace.");
  }

  return { business, staffProfile, user };
}

function formatDateOnly(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

async function getStaffSchedule(req, query = {}) {
  const { business, staffProfile } = await resolveStaff(req);

  const [dbAvail, timeOffList, appointments] = await Promise.all([
    prisma.staffAvailability.findMany({
      where: {
        staffProfileId: staffProfile.id,
      },
      orderBy: { weekday: "asc" },
    }),
    prisma.staffTimeOff.findMany({
      where: {
        staffProfileId: staffProfile.id,
        isCancelled: false,
      },
      orderBy: { startDate: "asc" },
    }),
    prisma.appointment.findMany({
      where: {
        businessId: business.id,
        staffProfileId: staffProfile.id,
        status: { in: ["CONFIRMED", "COMPLETED", "PENDING"] },
      },
      include: {
        customer: true,
        service: true,
      },
      orderBy: { startTime: "asc" },
    }),
  ]);

  const availMap = new Map();
  dbAvail.forEach((a) => availMap.set(a.weekday, a));

  const daysSchedule = DAY_MAP.map((d) => {
    const existing = availMap.get(d.weekday);
    return {
      dayKey: d.dayKey,
      dayName: d.dayName,
      enabled: existing ? existing.isAvailable : d.defaultEnabled,
      start: existing?.startTime || d.defaultStart,
      end: existing?.endTime || d.defaultEnd,
      breaks: [
        {
          id: `b-${d.dayKey.toLowerCase()}-1`,
          name: "Lunch Break",
          start: "12:00",
          end: "13:00",
        },
      ],
      location: existing?.isAvailable ? "Station B-12 • Main Clinic" : "Clinic Closed",
    };
  });

  const weekOffset = Number(query.weekOffset) || 0;
  const targetDateStr = query.selectedDate || formatDateOnly(new Date());
  const refDate = new Date(`${targetDateStr}T00:00:00.000Z`);
  const currentDayOfWeek = refDate.getUTCDay();
  const distanceToMonday = (currentDayOfWeek + 6) % 7;
  const monday = new Date(refDate);
  monday.setUTCDate(monday.getUTCDate() - distanceToMonday + weekOffset * 7);

  const todayStr = formatDateOnly(new Date());

  const calendarWeek = [];
  for (let i = 0; i < 7; i++) {
    const current = new Date(monday);
    current.setUTCDate(monday.getUTCDate() + i);
    const dateStr = formatDateOnly(current);
    const dayOfWeek = current.getUTCDay();

    const matchingSchedule = DAY_MAP.find((m) => m.weekday === dayOfWeek);
    const dayAvail = availMap.get(dayOfWeek);
    const isEnabled = dayAvail ? dayAvail.isAvailable : (matchingSchedule ? matchingSchedule.defaultEnabled : false);
    const shiftStart = dayAvail?.startTime || matchingSchedule?.defaultStart || "09:00";
    const shiftEnd = dayAvail?.endTime || matchingSchedule?.defaultEnd || "17:00";

    const dayTimeOff = timeOffList.find((to) => {
      const s = formatDateOnly(new Date(to.startDate));
      const e = formatDateOnly(new Date(to.endDate));
      return dateStr >= s && dateStr <= e;
    });

    const events = [];

    if (dayTimeOff) {
      events.push({
        id: `blk-${dayTimeOff.id}`,
        type: "blocked",
        title: dayTimeOff.reason || "Time Off / Leave",
        time: `${shiftStart} - ${shiftEnd}`,
        start: shiftStart,
        end: shiftEnd,
        duration: "Full Day",
        details: dayTimeOff.reason || "Staff blocked day off",
      });
    } else if (isEnabled) {
      events.push({
        id: `brk-${dateStr}-lunch`,
        type: "break",
        title: "Lunch Break",
        time: "12:00 - 13:00",
        start: "12:00",
        end: "13:00",
        duration: "60m",
        details: "Protected daily staff lunch break",
      });

      const dayAppointments = appointments.filter((app) => {
        const appDate = formatDateOnly(new Date(app.startTime));
        return appDate === dateStr;
      });

      dayAppointments.forEach((app) => {
        const startH = String(new Date(app.startTime).getUTCHours()).padStart(2, "0");
        const startM = String(new Date(app.startTime).getUTCMinutes()).padStart(2, "0");
        const endH = String(new Date(app.endTime).getUTCHours()).padStart(2, "0");
        const endM = String(new Date(app.endTime).getUTCMinutes()).padStart(2, "0");
        const timeFormatted = `${startH}:${startM} - ${endH}:${endM}`;

        events.push({
          id: `ev-${app.id}`,
          type: "appointment",
          customer: app.customer?.fullName || "Customer",
          email: app.customer?.email || "",
          phone: app.customer?.phone || "",
          initials: (app.customer?.fullName || "CU").slice(0, 2).toUpperCase(),
          color: "bg-violet-100 text-violet-700",
          service: app.service?.name || "Service",
          time: timeFormatted,
          start: `${startH}:${startM}`,
          end: `${endH}:${endM}`,
          duration: `${app.service?.durationMinutes || 30}m`,
          mode: "In-Person",
          status: app.status === "COMPLETED" ? "Completed" : app.status === "CONFIRMED" ? "Confirmed" : "In Progress",
          location: "Station B-12",
          notes: app.notes || "",
        });
      });
    }

    calendarWeek.push({
      day: matchingSchedule ? matchingSchedule.dayKey : "Mon",
      dateNum: String(current.getUTCDate()).padStart(2, "0"),
      fullDate: dateStr,
      dayName: matchingSchedule ? matchingSchedule.dayName : "Monday",
      isToday: dateStr === todayStr,
      isOff: !isEnabled || Boolean(dayTimeOff),
      hours: !isEnabled || Boolean(dayTimeOff) ? "Day Off" : `${shiftStart} - ${shiftEnd}`,
      events,
    });
  }

  return {
    staffProfile: {
      id: staffProfile.id,
      name: staffProfile.displayName,
      designation: staffProfile.designation,
      timezone: business.timezone || "America/New_York",
    },
    daysSchedule,
    calendarWeek,
    preferences: {
      slotDuration: 30,
      bufferTime: 10,
      advanceWindow: 14,
      autoConfirm: true,
    },
  };
}

async function updateStaffSchedule(req, schedules) {
  const { business, staffProfile } = await resolveStaff(req);

  const dayKeyToWeekday = {
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
    Sun: 0,
  };

  await prisma.$transaction(async (tx) => {
    for (const item of schedules) {
      const weekday = dayKeyToWeekday[item.dayKey];
      if (weekday === undefined) continue;

      await tx.staffAvailability.upsert({
        where: {
          staffProfileId_weekday: {
            staffProfileId: staffProfile.id,
            weekday,
          },
        },
        create: {
          businessId: business.id,
          staffProfileId: staffProfile.id,
          weekday,
          isAvailable: Boolean(item.enabled),
          startTime: item.start || "09:00",
          endTime: item.end || "17:00",
        },
        update: {
          isAvailable: Boolean(item.enabled),
          startTime: item.start || "09:00",
          endTime: item.end || "17:00",
          updatedAt: new Date(),
        },
      });
    }
  });

  return getStaffSchedule(req);
}

async function blockTime(req, blockData) {
  const { business, staffProfile } = await resolveStaff(req);
  const { date, start, end, reason } = blockData;

  const dayStart = new Date(`${date}T00:00:00.000Z`);
  const dayEnd = new Date(`${date}T23:59:59.999Z`);

  const conflicting = await prisma.appointment.findFirst({
    where: {
      businessId: business.id,
      staffProfileId: staffProfile.id,
      status: { in: ["CONFIRMED", "PENDING", "IN_PROGRESS"] },
      startTime: { lte: dayEnd },
      endTime: { gte: dayStart },
    },
    include: { customer: true },
  });

  if (conflicting) {
    const custName = conflicting.customer?.fullName || "A customer";
    throw conflict(`Conflict detected: ${custName} has an appointment on ${date}. Reschedule first.`);
  }

  const createdTimeOff = await prisma.staffTimeOff.create({
    data: {
      businessId: business.id,
      staffProfileId: staffProfile.id,
      startDate: dayStart,
      endDate: dayEnd,
      reason: reason || "Staff Blocked Period",
      isCancelled: false,
    },
  });

  return {
    success: true,
    message: `Time blocked successfully on ${date}.`,
    timeOff: createdTimeOff,
  };
}

module.exports = {
  getStaffSchedule,
  updateStaffSchedule,
  blockTime,
};

