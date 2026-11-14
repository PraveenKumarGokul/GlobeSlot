const appointmentsService = require("./appointments.service");

async function getAppointments(req, res, next) {
  try {
    const result = await appointmentsService.getAppointments(req.user, req.query);
    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
}

async function getStats(req, res, next) {
  try {
    const result = await appointmentsService.getMonitoringSummary(req.user);
    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
}

async function getAppointmentById(req, res, next) {
  try {
    const data = await appointmentsService.getAppointmentById(req.user, req.params.id);
    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAppointments,
  getStats,
  getAppointmentById
};
