const scheduleService = require("./schedule.service");

async function getSchedule(req, res, next) {
  try {
    const data = await scheduleService.getStaffSchedule(req, req.query);
    return res.json({
      success: true,
      ...data,
      data,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateSchedule(req, res, next) {
  try {
    const data = await scheduleService.updateStaffSchedule(req, req.body.schedules || []);
    return res.json({
      success: true,
      ...data,
      data,
      message: "Weekly working hours, shift times, and break periods saved successfully.",
    });
  } catch (err) {
    return next(err);
  }
}

async function blockTime(req, res, next) {
  try {
    const result = await scheduleService.blockTime(req, req.body);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getSchedule,
  updateSchedule,
  blockTime,
};

