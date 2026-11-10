function validateUpdateSubscription(req, res, next) {
  const body = req.body || {};
  if (body.amount !== undefined) {
    const amt = Number(body.amount);
    if (isNaN(amt) || amt < 0) {
      const error = new Error("Subscription amount must be a non-negative number.");
      error.statusCode = 400;
      return next(error);
    }
  }
  next();
}

function validateChangePlan(req, res, next) {
  const body = req.body || {};
  const plan = typeof body.plan === "string" ? body.plan.trim() : (typeof body.planName === "string" ? body.planName.trim() : "");
  if (!plan && !body.planId) {
    const error = new Error("Target plan name or planId is required.");
    error.statusCode = 400;
    return next(error);
  }
  next();
}

function validateCancelSubscription(req, res, next) {
  next();
}

function validateRenewSubscription(req, res, next) {
  next();
}

module.exports = {
  validateUpdateSubscription,
  validateChangePlan,
  validateCancelSubscription,
  validateRenewSubscription,
};

