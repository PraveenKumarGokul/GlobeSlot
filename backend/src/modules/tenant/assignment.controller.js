const prisma = require("../../lib/prisma");
const { recordTenantActivity } = require("./activity-log");

function localDateParts(date, timezone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric", month: "2-digit", day: "2-digit", weekday: "short",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const weekday = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[values.weekday];
  return {
    year: Number(values.year), month: Number(values.month), day: Number(values.day), weekday,
    time: `${values.hour}:${values.minute}`,
  };
}

function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function notFound(message) {
  const error = new Error(message);
  error.statusCode = 404;
  return error;
}

async function updateStaffServices(req, res, next) {
  try {
    const businessId = req.tenant.business.id;
    const staffId = req.params.id;
    const requestedIds = req.body?.serviceIds;

    if (!Array.isArray(requestedIds) || requestedIds.some((id) => typeof id !== "string")) {
      throw badRequest("Choose a valid list of services for this staff member.");
    }

    const serviceIds = [...new Set(requestedIds)];
    const staff = await prisma.staffProfile.findFirst({
      where: { id: staffId, businessId, isActive: true },
      include: { user: { select: { isActive: true } } },
    });
    if (!staff || staff.user?.isActive === false) {
      throw notFound("Active staff member not found in this workspace.");
    }

    const existing = await prisma.staffService.findMany({
      where: { staffId },
      select: { serviceId: true },
    });
    const existingIds = new Set(existing.map((item) => item.serviceId));
    const services = serviceIds.length
      ? await prisma.service.findMany({
          where: { id: { in: serviceIds }, businessId },
          select: { id: true, name: true, isActive: true },
        })
      : [];

    if (services.length !== serviceIds.length) {
      throw badRequest("One or more services do not belong to this workspace.");
    }
    if (services.some((service) => !service.isActive && !existingIds.has(service.id))) {
      throw badRequest("Inactive services cannot be newly assigned.");
    }

    const currentIds = [...existingIds].sort();
    const nextIds = [...serviceIds].sort();
    if (currentIds.length === nextIds.length && currentIds.every((id, index) => id === nextIds[index])) {
      return res.json({ staffId, serviceIds: nextIds, services });
    }

    await prisma.$transaction(async (transaction) => {
      await transaction.staffService.deleteMany({ where: { staffId } });
      if (serviceIds.length) {
        await transaction.staffService.createMany({
          data: serviceIds.map((serviceId) => ({ staffId, serviceId })),
        });
      }
      await recordTenantActivity(transaction, req, {
        action: "UPDATED",
        entityType: "STAFF_SERVICE_ASSIGNMENT",
        entityId: staffId,
        summary: `Updated services assigned to ${staff.displayName}.`,
        details: {
          staffName: staff.displayName,
          serviceNames: services.map((service) => service.name),
          serviceCount: services.length,
        },
      });
    });

    return res.json({ staffId, serviceIds: nextIds, services });
  } catch (error) {
    return next(error);
  }
}

async function assignAppointmentStaff(req, res, next) {
  try {
    const businessId = req.tenant.business.id;
    const appointment = await prisma.appointment.findFirst({
      where: { id: req.params.id, businessId },
      include: {
        service: { select: { id: true, name: true } },
        branch: { select: { id: true, name: true, timezone: true } },
      },
    });
    if (!appointment) throw notFound("Booking not found in this workspace.");

    const staffProfileId = req.body?.staffProfileId;
    if (typeof staffProfileId !== "string" || !staffProfileId) {
      throw badRequest("Choose a staff member to assign.");
    }

    const staff = await prisma.staffProfile.findFirst({
      where: { id: staffProfileId, businessId, isActive: true },
      select: {
        id: true,
        userId: true,
        displayName: true,
        user: { select: { isActive: true } },
      },
    });
    if (!staff || !staff.user?.isActive) {
      throw notFound("Active staff member not found in this workspace.");
    }

    const qualifies = await prisma.staffService.findUnique({
      where: { staffId_serviceId: { staffId: staff.id, serviceId: appointment.serviceId } },
      select: { id: true },
    });
    if (!qualifies) {
      throw badRequest(`${staff.displayName} is not assigned to ${appointment.service.name}.`);
    }

    if (appointment.staffProfileId === staff.id) {
      return res.json({
        appointment: { id: appointment.id, staffProfileId: staff.id, staffId: staff.userId, staffName: staff.displayName },
      });
    }

    const timezone = appointment.branch?.timezone || req.tenant.business.timezone;
    let localStart;
    let localEnd;
    try {
      localStart = localDateParts(appointment.startTime, timezone);
      localEnd = localDateParts(appointment.endTime, timezone);
    } catch {
      throw badRequest("The booking location has an invalid time zone.");
    }
    if (localStart.year !== localEnd.year || localStart.month !== localEnd.month || localStart.day !== localEnd.day) {
      throw badRequest("The booking must finish on the same local day it starts.");
    }

    const dayStart = new Date(Date.UTC(localStart.year, localStart.month - 1, localStart.day));
    const dayEnd = new Date(Date.UTC(localStart.year, localStart.month - 1, localStart.day + 1));
    const [staffHours, branchHours, closure, timeOff] = await Promise.all([
      prisma.staffAvailability.findUnique({
        where: { staffProfileId_weekday: { staffProfileId: staff.id, weekday: localStart.weekday } },
      }),
      appointment.branchId
        ? prisma.branchOperatingHour.findUnique({
            where: { branchId_weekday: { branchId: appointment.branchId, weekday: localStart.weekday } },
          })
        : null,
      appointment.branchId
        ? prisma.branchClosure.findUnique({
            where: { branchId_closureDate: { branchId: appointment.branchId, closureDate: dayStart } },
          })
        : null,
      prisma.staffTimeOff.findFirst({
        where: {
          businessId,
          staffProfileId: staff.id,
          isCancelled: false,
          startDate: { lt: dayEnd },
          endDate: { gte: dayStart },
        },
        select: { id: true },
      }),
    ]);
    if (!staffHours?.isAvailable || !staffHours.startTime || !staffHours.endTime || localStart.time < staffHours.startTime || localEnd.time > staffHours.endTime) {
      const error = new Error(`${staff.displayName} is not available during this booking time.`);
      error.statusCode = 409;
      throw error;
    }
    if (appointment.branchId && (!branchHours?.isOpen || !branchHours.opensAt || !branchHours.closesAt || localStart.time < branchHours.opensAt || localEnd.time > branchHours.closesAt)) {
      const error = new Error(`${appointment.branch?.name || "The branch"} is closed during this booking time.`);
      error.statusCode = 409;
      throw error;
    }
    if (closure) {
      const error = new Error(`${appointment.branch?.name || "The branch"} is closed on the booking date.`);
      error.statusCode = 409;
      throw error;
    }
    if (timeOff) {
      const error = new Error(`${staff.displayName} is on time off during this booking date.`);
      error.statusCode = 409;
      throw error;
    }

    const conflict = await prisma.appointment.findFirst({
      where: {
        businessId,
        staffProfileId: staff.id,
        id: { not: appointment.id },
        status: { not: "CANCELLED" },
        startTime: { lt: appointment.endTime },
        endTime: { gt: appointment.startTime },
      },
      select: { id: true },
    });
    if (conflict) {
      const error = new Error(`${staff.displayName} already has a booking during that time.`);
      error.statusCode = 409;
      throw error;
    }

    const updated = await prisma.$transaction(async (transaction) => {
      const saved = await transaction.appointment.update({
        where: { id: appointment.id },
        data: { staffProfileId: staff.id, staffId: staff.userId },
      });
      await recordTenantActivity(transaction, req, {
        action: "REASSIGNED",
        entityType: "APPOINTMENT_STAFF",
        entityId: appointment.id,
        summary: `Assigned ${appointment.service.name} booking to ${staff.displayName}.`,
        details: { serviceId: appointment.serviceId, serviceName: appointment.service.name, staffProfileId: staff.id, staffName: staff.displayName },
      });
      return saved;
    });

    return res.json({
      appointment: { id: updated.id, staffProfileId: staff.id, staffId: staff.userId, staffName: staff.displayName },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { updateStaffServices, assignAppointmentStaff };
