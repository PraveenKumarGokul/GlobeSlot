const prisma = require("../../lib/prisma");

function getReadAt(settings) {
  const value = settings?.tenantNotificationsReadAt;
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
}

async function getNotifications(req, res) {
  const businessId = req.tenant.business.id;
  const [business, events, bookingChanges] = await Promise.all([
    prisma.business.findUnique({ where: { id: businessId }, select: { settings: true } }),
    prisma.tenantActivity.findMany({
      where: { businessId },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        actorName: true,
        action: true,
        entityType: true,
        entityId: true,
        summary: true,
        createdAt: true,
      },
    }),
    prisma.appointmentStatusHistory.findMany({
      where: { appointment: { businessId } },
      include: {
        user: { select: { fullName: true, email: true } },
        appointment: { select: { id: true, customer: { select: { fullName: true } } } },
      },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const readAt = getReadAt(business?.settings);
  const notifications = [
    ...events,
    ...bookingChanges.map((change) => ({
      id: `booking-${change.id}`,
      actorName: change.user?.fullName || change.user?.email || "Workspace user",
      action: "STATUS_CHANGED",
      entityType: "APPOINTMENT",
      entityId: change.appointmentId,
      summary: `Changed ${change.appointment?.customer?.fullName || "a booking"} from ${change.previousStatus || "new"} to ${change.newStatus}.`,
      createdAt: change.createdAt,
    })),
  ]
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .slice(0, 30)
    .map((event) => ({ ...event, isRead: Boolean(readAt && event.createdAt <= readAt) }));

  return res.json({
    notifications,
    unreadCount: notifications.filter((notification) => !notification.isRead).length,
    readAt,
  });
}

async function markNotificationsRead(req, res) {
  const businessId = req.tenant.business.id;
  const readAt = new Date();

  // Merge this preference in-place so concurrent workspace settings are preserved.
  await prisma.$executeRaw`
    UPDATE businesses
    SET settings = COALESCE(settings, '{}'::jsonb) || jsonb_build_object('tenantNotificationsReadAt', ${readAt.toISOString()})
    WHERE id = ${businessId}::uuid
  `;

  return res.json({ readAt });
}

module.exports = { getNotifications, markNotificationsRead };
