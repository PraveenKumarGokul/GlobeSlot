const prisma = require("../../lib/prisma");
const { recordTenantActivity } = require("./activity-log");

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parseDate(value) {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
}

function appointmentLocalTime(date, timezone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const weekday = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[values.weekday];
  return { weekday, time: `${values.hour}:${values.minute}` };
}

async function getAvailability(req, res) {
  const staff = await prisma.staffProfile.findMany({
    where: { businessId: req.tenant.business.id, isActive: true },
    select: {
      id: true,
      displayName: true,
      designation: true,
      availability: {
        orderBy: { weekday: "asc" },
        select: {
          weekday: true,
          isAvailable: true,
          startTime: true,
          endTime: true,
        },
      },
    },
    orderBy: { displayName: "asc" },
  });

  res.json({
    staff: staff.map(({ id, displayName, designation, availability }) => ({
      id,
      name: displayName,
      designation,
      availability,
    })),
  });
}

async function saveAvailability(req, res) {
  const businessId = req.tenant.business.id;
  const schedules = req.body?.schedules;

  if (!Array.isArray(schedules) || schedules.length > 1400) {
    return res.status(400).json({ error: { message: "Provide a valid weekly schedule." } });
  }

  const seenDays = new Set();
  for (const entry of schedules) {
    const key = `${entry?.staffProfileId}:${entry?.weekday}`;
    if (
      typeof entry?.staffProfileId !== "string" ||
      !Number.isInteger(entry.weekday) ||
      entry.weekday < 0 ||
      entry.weekday > 6 ||
      typeof entry.isAvailable !== "boolean" ||
      seenDays.has(key)
    ) {
      return res.status(400).json({ error: { message: "The weekly schedule contains invalid entries." } });
    }
    seenDays.add(key);

    if (entry.isAvailable) {
      if (
        typeof entry.startTime !== "string" ||
        typeof entry.endTime !== "string" ||
        !TIME_PATTERN.test(entry.startTime) ||
        !TIME_PATTERN.test(entry.endTime) ||
        entry.endTime <= entry.startTime
      ) {
        return res.status(400).json({ error: { message: "Available days need a valid start and end time." } });
      }
    }
  }

  const staffIds = [...new Set(schedules.map((entry) => entry.staffProfileId))];
  const staffProfiles = staffIds.length
    ? await prisma.staffProfile.findMany({
        where: { businessId, id: { in: staffIds }, isActive: true },
        select: { id: true, displayName: true },
      })
    : [];

  if (staffProfiles.length !== staffIds.length) {
    return res.status(400).json({ error: { message: "One or more staff members are unavailable." } });
  }

  const upcomingBookings = staffIds.length ? await prisma.appointment.findMany({
    where: { businessId, staffProfileId: { in: staffIds }, status: { not: "CANCELLED" }, startTime: { gte: new Date() } },
    select: { staffProfileId: true, startTime: true, endTime: true, branch: { select: { timezone: true } } },
  }) : [];
  const proposedSchedule = new Map(schedules.map((entry) => [`${entry.staffProfileId}:${entry.weekday}`, entry]));
  for (const booking of upcomingBookings) {
    const timezone = booking.branch?.timezone || req.tenant.business.timezone;
    let localStart; let localEnd;
    try {
      localStart = appointmentLocalTime(booking.startTime, timezone);
      localEnd = appointmentLocalTime(booking.endTime, timezone);
    } catch {
      return res.status(400).json({ error: { message: "A branch has an invalid time zone; update it before changing staff availability." } });
    }
    const schedule = proposedSchedule.get(`${booking.staffProfileId}:${localStart.weekday}`);
    if (
      !schedule?.isAvailable || localEnd.weekday !== localStart.weekday ||
      localStart.time < schedule.startTime || localEnd.time > schedule.endTime
    ) {
      return res.status(409).json({ error: { message: "The proposed schedule would make an existing booking unavailable. Reschedule or cancel that booking first." } });
    }
  }

  await prisma.$transaction(async (transaction) => {
    await transaction.staffAvailability.deleteMany({ where: { businessId } });
    if (schedules.length) {
      await transaction.staffAvailability.createMany({
        data: schedules.map((entry) => ({
          businessId,
          staffProfileId: entry.staffProfileId,
          weekday: entry.weekday,
          isAvailable: entry.isAvailable,
          startTime: entry.isAvailable ? entry.startTime : null,
          endTime: entry.isAvailable ? entry.endTime : null,
        })),
      });
    }
    await recordTenantActivity(transaction, req, {
      action: "UPDATED",
      entityType: "STAFF_SCHEDULE",
      summary: staffProfiles.length
        ? `Updated weekly availability for ${staffProfiles.map((staff) => staff.displayName).join(", ")}.`
        : "Cleared the weekly staff availability schedule.",
      details: {
        staffCount: staffProfiles.length,
        dayCount: schedules.length,
        staff: staffProfiles.map((staff) => ({
          name: staff.displayName,
          availableDays: schedules.filter((entry) => entry.staffProfileId === staff.id && entry.isAvailable).length,
        })),
      },
    });
  });

  return res.json({ saved: schedules.length });
}

async function getTimeOff(req, res) {
  const items = await prisma.staffTimeOff.findMany({
    where: { businessId: req.tenant.business.id },
    include: { staffProfile: { select: { displayName: true } } },
    orderBy: [{ startDate: "asc" }, { createdAt: "desc" }],
  });

  res.json({
    timeOff: items.map((item) => ({
      id: item.id,
      staffProfileId: item.staffProfileId,
      staffName: item.staffProfile.displayName,
      startDate: item.startDate,
      endDate: item.endDate,
      reason: item.reason,
      isCancelled: item.isCancelled,
    })),
  });
}

async function createTimeOff(req, res) {
  const businessId = req.tenant.business.id;
  const { staffProfileId, startDate: startInput, endDate: endInput, reason: reasonInput } = req.body || {};
  const startDate = parseDate(startInput);
  const endDate = parseDate(endInput);
  const reason = typeof reasonInput === "string" ? reasonInput.trim() : "";

  if (
    typeof staffProfileId !== "string" ||
    !startDate ||
    !endDate ||
    endDate < startDate ||
    reason.length > 160
  ) {
    return res.status(400).json({ error: { message: "Enter a staff member and a valid time-off date range." } });
  }

  const staff = await prisma.staffProfile.findFirst({
    where: { id: staffProfileId, businessId, isActive: true },
    select: { id: true, displayName: true },
  });
  if (!staff) {
    return res.status(400).json({ error: { message: "Choose an active staff member from this workspace." } });
  }

  const timeOffEndExclusive = new Date(endDate.getTime() + 86400000);
  const bookingConflict = await prisma.appointment.findFirst({
    where: {
      businessId,
      staffProfileId,
      status: { not: "CANCELLED" },
      startTime: { lt: timeOffEndExclusive },
      endTime: { gt: startDate },
    },
    select: { id: true, startTime: true },
  });
  if (bookingConflict) {
    return res.status(409).json({ error: { message: "Time off overlaps a scheduled appointment. Reschedule or cancel the booking first." } });
  }

  const overlap = await prisma.staffTimeOff.findFirst({
    where: {
      businessId,
      staffProfileId,
      isCancelled: false,
      startDate: { lte: endDate },
      endDate: { gte: startDate },
    },
    select: { id: true },
  });
  if (overlap) {
    return res.status(409).json({ error: { message: "This time-off period overlaps an existing request for this staff member." } });
  }

  const item = await prisma.$transaction(async (transaction) => {
    const created = await transaction.staffTimeOff.create({
      data: { businessId, staffProfileId, startDate, endDate, reason: reason || null },
    });
    await recordTenantActivity(transaction, req, {
      action: "ADDED",
      entityType: "STAFF_TIME_OFF",
      entityId: created.id,
      summary: `Added time off for ${staff.displayName}.`,
      details: { staffProfileId, startDate: startInput, endDate: endInput },
    });
    return created;
  });

  return res.status(201).json({
    timeOff: {
      id: item.id,
      staffProfileId,
      staffName: staff.displayName,
      startDate: item.startDate,
      endDate: item.endDate,
      reason: item.reason,
      isCancelled: item.isCancelled,
    },
  });
}

async function cancelTimeOff(req, res) {
  const item = await prisma.staffTimeOff.findFirst({
    where: {
      id: req.params.id,
      businessId: req.tenant.business.id,
      isCancelled: false,
    },
    include: { staffProfile: { select: { displayName: true } } },
  });

  if (!item) {
    return res.status(404).json({ error: { message: "The time-off entry was not found." } });
  }

  await prisma.$transaction(async (transaction) => {
    await transaction.staffTimeOff.update({ where: { id: item.id }, data: { isCancelled: true } });
    await recordTenantActivity(transaction, req, {
      action: "CANCELLED",
      entityType: "STAFF_TIME_OFF",
      entityId: item.id,
      summary: `Cancelled time off for ${item.staffProfile.displayName}.`,
      details: { staffProfileId: item.staffProfileId },
    });
  });

  return res.json({ cancelled: true });
}

module.exports = { getAvailability, saveAvailability, getTimeOff, createTimeOff, cancelTimeOff };
