async function recordTenantActivity(database, req, activity) {
  const user = req.tenant.user;

  return database.tenantActivity.create({
    data: {
      businessId: req.tenant.business.id,
      actorUserId: user.id,
      actorName: user.fullName || user.email || "Workspace administrator",
      action: activity.action,
      entityType: activity.entityType,
      entityId: activity.entityId || null,
      summary: activity.summary,
      details: activity.details || undefined,
    },
  });
}

module.exports = { recordTenantActivity };
