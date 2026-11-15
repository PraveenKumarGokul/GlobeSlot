function validateReportsQuery(req, res, next) {
  const { period, tenantId, status, category, sortField, sortDirection, search } = req.query;

  if (period && !["7d", "30d", "90d", "ytd", "all"].includes(period)) {
    return res.status(400).json({ error: "Invalid period parameter." });
  }

  if (status && status !== "ALL") {
    const validStatuses = ["COMPLETED", "PENDING", "CANCELLED"];
    if (!validStatuses.includes(status.toUpperCase())) {
      return res.status(400).json({ error: "Invalid status parameter." });
    }
  }

  if (tenantId && (typeof tenantId !== "string" || tenantId.length > 100)) {
    return res.status(400).json({ error: "Invalid tenantId parameter." });
  }
  if (category && (typeof category !== "string" || category.length > 100)) {
    return res.status(400).json({ error: "Invalid category parameter." });
  }
  if (search && (typeof search !== "string" || search.length > 120)) {
    return res.status(400).json({ error: "Invalid search parameter." });
  }

  if (sortDirection && !["asc", "desc"].includes(sortDirection.toLowerCase())) {
    return res.status(400).json({ error: "Invalid sortDirection parameter." });
  }

  if (sortField) {
    const validFields = ["name", "appointments", "completionRate", "revenue", "status"];
    if (!validFields.includes(sortField)) {
      return res.status(400).json({ error: "Invalid sortField parameter." });
    }
  }

  next();
}

module.exports = {
  validateReportsQuery,
};

