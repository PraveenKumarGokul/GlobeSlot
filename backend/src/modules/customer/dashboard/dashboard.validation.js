function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function validateDashboardQuery(query = {}) {
  const dateRange = typeof query.dateRange === "string" ? query.dateRange.trim().toLowerCase() : "all";
  const parsedLimit = parseInt(query.limit, 10);
  const limit = Number.isInteger(parsedLimit) && parsedLimit > 0 && parsedLimit <= 100 ? parsedLimit : 10;
  const includePayments = query.includePayments !== "false";
  const includeNotifications = query.includeNotifications !== "false";

  return {
    dateRange,
    limit,
    includePayments,
    includeNotifications,
  };
}

module.exports = {
  validateDashboardQuery,
};

