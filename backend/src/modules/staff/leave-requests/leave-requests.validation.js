function validateCreateLeaveRequest(req, res, next) {
  const { type, startDate, endDate, reason } = req.body || {};

  const validTypes = ["Annual Leave", "Sick Leave", "Casual Leave", "Emergency Leave"];
  if (type && !validTypes.includes(type)) {
    const error = new Error(`Invalid leave type: ${type}. Must be one of ${validTypes.join(", ")}.`);
    error.statusCode = 400;
    return next(error);
  }

  const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
  if (!startDate || !DATE_PATTERN.test(startDate)) {
    const error = new Error("Valid start date in YYYY-MM-DD format is required.");
    error.statusCode = 400;
    return next(error);
  }

  if (!endDate || !DATE_PATTERN.test(endDate)) {
    const error = new Error("Valid end date in YYYY-MM-DD format is required.");
    error.statusCode = 400;
    return next(error);
  }

  if (endDate < startDate) {
    const error = new Error("End date cannot be prior to start date.");
    error.statusCode = 400;
    return next(error);
  }

  if (!reason || typeof reason !== "string" || !reason.trim()) {
    const error = new Error("A clear reason for the leave request is required.");
    error.statusCode = 400;
    return next(error);
  }

  return next();
}

module.exports = {
  validateCreateLeaveRequest,
};

