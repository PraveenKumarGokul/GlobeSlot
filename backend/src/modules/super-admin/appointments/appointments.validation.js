function validateUpdateStatus(req, res, next) {
  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ error: "Appointment status is required" });
  }

  const normalized = String(status).toUpperCase().trim();
  const validStatuses = ["CONFIRMED", "PENDING", "IN PROGRESS", "COMPLETED", "CANCELLED"];
  if (!validStatuses.includes(normalized)) {
    return res.status(400).json({
      error: `Invalid status '${status}'. Must be one of: ${validStatuses.join(", ")}`
    });
  }

  req.body.normalizedStatus =
    normalized === "IN PROGRESS" ? "PENDING" : normalized;
  next();
}

function validateCancel(req, res, next) {
  if (req.body.reason && typeof req.body.reason !== "string") {
    return res.status(400).json({ error: "Cancellation reason must be a string" });
  }
  next();
}

module.exports = {
  validateUpdateStatus,
  validateCancel
};

