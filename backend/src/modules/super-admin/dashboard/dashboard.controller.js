const dashboardService = require("./dashboard.service");
const { validateDashboardQuery } = require("./dashboard.validation");

async function getDashboard(req, res, next) {
  try {
    const validated = validateDashboardQuery(req.query);
    const result = await dashboardService.getDashboardData(validated);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function updateTenantStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const result = await dashboardService.updateTenantStatus(id, status, req.user);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function approveTenant(req, res, next) {
  try {
    const { id } = req.params;
    const result = await dashboardService.approveTenantRequest(id, req.user);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function rejectTenant(req, res, next) {
  try {
    const { id } = req.params;
    const { reason } = req.body || {};
    const result = await dashboardService.rejectTenantRequest(id, reason, req.user);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboard,
  updateTenantStatus,
  approveTenant,
  rejectTenant,
};
