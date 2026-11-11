function validateSystemMonitoringQuery(req, res, next) {
  const { status, search } = req.query;

  if (status && status !== "ALL") {
    const validStatuses = ["IN PROGRESS", "CONFIRMED", "COMPLETED", "CANCELLED"];
    if (!validStatuses.includes(status.toUpperCase())) {
      return res.status(400).json({ error: "Invalid status filter." });
    }
  }

  if (search && typeof search !== "string") {
    return res.status(400).json({ error: "Search must be a string." });
  }

  next();
}

module.exports = {
  validateSystemMonitoringQuery,
};

