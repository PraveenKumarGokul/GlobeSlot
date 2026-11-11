function validateAuditQuery(req, res, next) {
  const { page, pageSize, status, module: mod, role, type, dateRange, sortBy, sortOrder } = req.query || {};

  if (page && (isNaN(Number(page)) || Number(page) < 1)) {
    const error = new Error("Page parameter must be a positive integer.");
    error.statusCode = 400;
    return next(error);
  }

  if (pageSize && (isNaN(Number(pageSize)) || Number(pageSize) < 1 || Number(pageSize) > 100)) {
    const error = new Error("PageSize parameter must be between 1 and 100.");
    error.statusCode = 400;
    return next(error);
  }

  const validStatuses = ["ALL", "Success", "Failed", "Warning"];
  if (status && !validStatuses.includes(status)) {
    const error = new Error("Invalid status filter. Allowed values: ALL, Success, Failed, Warning.");
    error.statusCode = 400;
    return next(error);
  }

  const validModules = [
    "ALL",
    "Tenant Management",
    "Subscriptions & Billing",
    "Security & Authentication",
    "Platform Settings",
    "User Management",
  ];
  if (mod && !validModules.includes(mod)) {
    const error = new Error("Invalid module filter.");
    error.statusCode = 400;
    return next(error);
  }

  const validRoles = [
    "ALL",
    "Super Admin",
    "Tenant Admin",
    "SecOps",
    "System Automation",
    "Staff",
    "Anonymous Client",
  ];
  if (role && !validRoles.includes(role)) {
    const error = new Error("Invalid role filter.");
    error.statusCode = 400;
    return next(error);
  }

  const validTypes = [
    "ALL",
    "Tenant Creation",
    "Tenant Approval",
    "Subscription Updates",
    "Login Attempts",
    "Platform Setting Changes",
    "User Management Actions",
  ];
  if (type && !validTypes.includes(type)) {
    const error = new Error("Invalid activity type filter.");
    error.statusCode = 400;
    return next(error);
  }

  const validDateRanges = ["ALL", "24h", "7d", "30d", "90d"];
  if (dateRange && !validDateRanges.includes(dateRange)) {
    const error = new Error("Invalid date range filter. Allowed values: ALL, 24h, 7d, 30d, 90d.");
    error.statusCode = 400;
    return next(error);
  }

  if (sortOrder && !["asc", "desc"].includes(sortOrder.toLowerCase())) {
    const error = new Error("Sort order must be 'asc' or 'desc'.");
    error.statusCode = 400;
    return next(error);
  }

  next();
}

module.exports = {
  validateAuditQuery,
};

