const subService = require("./subscription-management.service");

async function getSubscriptions(req, res, next) {
  try {
    const result = await subService.getSubscriptions(req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getSubscriptionById(req, res, next) {
  try {
    const result = await subService.getSubscriptionById(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function updateSubscription(req, res, next) {
  try {
    const result = await subService.updateSubscription(req.params.id, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function changePlan(req, res, next) {
  try {
    const result = await subService.changePlan(req.params.id, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function renewSubscription(req, res, next) {
  try {
    const result = await subService.renewSubscription(req.params.id, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function cancelSubscription(req, res, next) {
  try {
    const result = await subService.cancelSubscription(req.params.id, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function toggleAutoRenew(req, res, next) {
  try {
    const autoRenew = req.body?.autoRenew;
    const result = await subService.toggleAutoRenew(req.params.id, autoRenew);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getSubscriptions,
  getSubscriptionById,
  updateSubscription,
  changePlan,
  renewSubscription,
  cancelSubscription,
  toggleAutoRenew,
};

