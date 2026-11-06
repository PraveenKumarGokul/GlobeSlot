function validateDashboardQuery(query) {
  const allowedRanges = ["7d", "30d", "90d", "ytd", "all"];
  const range = typeof query?.dateRange === "string" ? query.dateRange.toLowerCase() : "30d";
  return {
    dateRange: allowedRanges.includes(range) ? range : "30d",
  };
}

module.exports = {
  validateDashboardQuery,
};

