const dashboardService = require("./dashboard.service");
const { validateDashboardQuery } = require("./dashboard.validation");

async function getDashboardOverview(req, res, next) {
  try {
    const validated = validateDashboardQuery(req.query);
    const result = await dashboardService.getDashboardOverview(req, validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getDashboardStats(req, res, next) {
  try {
    const validated = validateDashboardQuery(req.query);
    const result = await dashboardService.getDashboardStats(req, validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getUpcomingAppointments(req, res, next) {
  try {
    const validated = validateDashboardQuery(req.query);
    const result = await dashboardService.getUpcomingAppointments(req, validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getPaymentSummary(req, res, next) {
  try {
    const validated = validateDashboardQuery(req.query);
    const result = await dashboardService.getPaymentSummary(req, validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDashboardOverview,
  getDashboardStats,
  getUpcomingAppointments,
  getPaymentSummary,
};

