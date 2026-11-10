function validateCreatePlan(req, res, next) {
  const body = req.body || {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    const error = new Error("Plan name is required.");
    error.statusCode = 400;
    return next(error);
  }

  const monthlyPrice = Number(body.monthlyPrice);
  if (isNaN(monthlyPrice) || monthlyPrice < 0) {
    const error = new Error("Monthly price must be a valid non-negative number.");
    error.statusCode = 400;
    return next(error);
  }

  next();
}

function validateUpdatePlan(req, res, next) {
  const body = req.body || {};
  if (body.name !== undefined && typeof body.name !== "string") {
    const error = new Error("Plan name must be a string.");
    error.statusCode = 400;
    return next(error);
  }

  if (body.monthlyPrice !== undefined) {
    const price = Number(body.monthlyPrice);
    if (isNaN(price) || price < 0) {
      const error = new Error("Monthly price must be a valid non-negative number.");
      error.statusCode = 400;
      return next(error);
    }
  }

  next();
}

module.exports = {
  validateCreatePlan,
  validateUpdatePlan,
};

