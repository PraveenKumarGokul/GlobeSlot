const systemMonitoringService = require("./system-monitoring.service");

async function getTelemetry(req, res, next) {
  try {
    const data = await systemMonitoringService.getSystemTelemetry();
    res.json(data);
  } catch (error) {
    next(error);
  }
}

async function getAppointments(req, res, next) {
  try {
    const data = await systemMonitoringService.getMonitoringAppointments(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getTelemetry,
  getAppointments,
};

