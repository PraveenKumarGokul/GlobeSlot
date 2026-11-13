const performanceService = require("./performance.service");

async function getPerformance(req, res, next) {
  try {
    const data = await performanceService.getStaffPerformance(req, req.query);
    return res.json({
      success: true,
      ...data,
      data,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getPerformance,
};

