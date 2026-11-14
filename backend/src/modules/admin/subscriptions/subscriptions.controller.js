const subscriptionsService = require("./subscriptions.service");

async function getSubscriptions(req, res, next) {
  try {
    const result = await subscriptionsService.getSubscriptions(req.user, req.query);
    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
}

async function getSummary(req, res, next) {
  try {
    const summary = await subscriptionsService.getSubscriptionSummary(req.user);
    res.json({
      success: true,
      summary
    });
  } catch (error) {
    next(error);
  }
}

async function getSubscriptionById(req, res, next) {
  try {
    const data = await subscriptionsService.getSubscriptionById(req.user, req.params.id);
    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
}

async function requestPlanChange(req, res, next) {
  try {
    const result = await subscriptionsService.requestPlanChange(req.user, req.params.id, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getSubscriptions,
  getSummary,
  getSubscriptionById,
  requestPlanChange
};
