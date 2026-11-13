function validateAssignedServicesQuery(req, res, next) {
  const { page, limit } = req.query;

  if (page && (isNaN(Number(page)) || Number(page) < 1)) {
    const error = new Error("Query parameter 'page' must be a positive integer.");
    error.statusCode = 400;
    return next(error);
  }

  if (limit && (isNaN(Number(limit)) || Number(limit) < 1 || Number(limit) > 100)) {
    const error = new Error("Query parameter 'limit' must be an integer between 1 and 100.");
    error.statusCode = 400;
    return next(error);
  }

  return next();
}

module.exports = {
  validateAssignedServicesQuery,
};

