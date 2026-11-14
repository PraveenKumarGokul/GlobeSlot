function validateReportsQuery(req, res, next) {
  const { period, tenantId, status, category, plan, sortField, sortDirection } = req.query;

  if (period && !["7d", "30d", "90d", "ytd", "all"].includes(period)) {
    return res.status(400).json({ error: "Invalid period parameter. Supported periods: 7d, 30d, 90d, ytd, all." });
  }

  if (status && status !== "ALL") {
    const validStatuses = ["COMPLETED", "PENDING", "CANCELLED", "REJECTED"];
    if (!validStatuses.includes(status.toUpperCase())) {
      return res.status(400).json({ error: "Invalid status parameter. Supported: ALL, COMPLETED, PENDING, CANCELLED, REJECTED." });
    }
  }

  if (sortDirection && !["asc", "desc"].includes(sortDirection.toLowerCase())) {
    return res.status(400).json({ error: "Invalid sortDirection parameter. Supported: asc, desc." });
  }

  if (sortField) {
    const validFields = ["name", "appointments", "completionRate", "revenue", "status"];
    if (!validFields.includes(sortField)) {
      return res.status(400).json({ error: "Invalid sortField parameter. Supported: name, appointments, completionRate, revenue, status." });
    }
  }

  next();
}

module.exports = {
  validateReportsQuery,
};
