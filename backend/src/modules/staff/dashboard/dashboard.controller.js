const dashboardService = require("./dashboard.service");
const { validateDashboardQuery } = require("./dashboard.validation");

async function getDashboardOverview(req, res, next) {
  try {
    const validation = validateDashboardQuery(req.query);
    if (!validation.isValid) {
      return res.status(400).json({
        error: {
          message: validation.errors[0],
          details: validation.errors,
        },
      });
    }

    const data = await dashboardService.getDashboardOverview(req, validation.data);
    res.json({
      success: true,
      ...data,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDashboardOverview,
};

