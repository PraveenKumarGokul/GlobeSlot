const prisma = require("../../lib/prisma");
const { recordTenantActivity } = require("./activity-log");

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
      include: { service: { select: { id: true, name: true } } },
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
