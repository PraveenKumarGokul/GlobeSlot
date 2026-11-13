function validatePerformanceQuery(req, res, next) {
  const { timeframe } = req.query;
  const validTimeframes = ["This Week", "This Month", "Last 3 Months", "Year to Date"];

  if (timeframe && !validTimeframes.includes(timeframe)) {
    const error = new Error(`Invalid timeframe '${timeframe}'. Must be one of: ${validTimeframes.join(", ")}`);
    error.statusCode = 400;
    return next(error);
  }

  return next();
}

module.exports = {
  validatePerformanceQuery,
};

