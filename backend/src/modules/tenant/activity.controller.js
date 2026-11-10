const prisma = require("../../lib/prisma");

async function getActivity(req, res) {
  const businessId = req.tenant.business.id;
  const requestedLimit = Number(req.query.limit) || 100;
  const limit = Math.max(1, Math.min(requestedLimit, 200));

  const [events, bookingChanges] = await Promise.all([
    prisma.tenantActivity.findMany({
      where: { businessId },
      orderBy: { createdAt: "desc" },
      take: limit,
    }),
    prisma.appointmentStatusHistory.findMany({
      where: { appointment: { businessId } },
      include: {
        user: { select: { fullName: true, email: true } },
        appointment: { select: { id: true, customer: { select: { fullName: true } } } },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    }),
  ]);

  const activity = [
    ...events.map((event) => ({
      id: event.id,
      actorName: event.actorName,
      action: event.action,
      entityType: event.entityType,
      entityId: event.entityId,
      summary: event.summary,
      details: event.details,
      createdAt: event.createdAt,
    })),
    ...bookingChanges.map((change) => ({
      id: `booking-${change.id}`,
      actorName: change.user?.fullName || change.user?.email || "Workspace user",
      action: "STATUS_CHANGED",
      entityType: "APPOINTMENT",
      entityId: change.appointmentId,
      summary: `Changed ${change.appointment?.customer?.fullName || "a booking"} from ${change.previousStatus || "new"} to ${change.newStatus}.`,
      details: { previousStatus: change.previousStatus, newStatus: change.newStatus, reason: change.reason || null },
      createdAt: change.createdAt,
    })),
  ].sort((left, right) => new Date(right.createdAt || 0) - new Date(left.createdAt || 0)).slice(0, limit);

  return res.json({ activity });
}

module.exports = { getActivity };
