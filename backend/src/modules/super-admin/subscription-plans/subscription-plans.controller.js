const planService = require("./subscription-plans.service");

async function getPlans(req, res, next) {
  try {
    const result = await planService.getPlans(req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getPlanById(req, res, next) {
  try {
    const result = await planService.getPlanById(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function createPlan(req, res, next) {
  try {
    const result = await planService.createPlan(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

async function updatePlan(req, res, next) {
  try {
    const result = await planService.updatePlan(req.params.id, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function deletePlan(req, res, next) {
  try {
    const result = await planService.deletePlan(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function togglePlanStatus(req, res, next) {
  try {
    const status = req.body?.status || "Active";
    const result = await planService.togglePlanStatus(req.params.id, status);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getPlans,
  getPlanById,
  createPlan,
  updatePlan,
  deletePlan,
  togglePlanStatus,
};

