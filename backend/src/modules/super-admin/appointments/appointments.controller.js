const appointmentsService = require("./appointments.service");

async function getAppointments(req, res, next) {
  try {
    const data = await appointmentsService.getAppointments(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
}

async function getStats(req, res, next) {
  try {
    const stats = await appointmentsService.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
}

async function getAppointmentById(req, res, next) {
  try {
    const appointment = await appointmentsService.getAppointmentById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ error: "Appointment not found" });
    }
    res.json({ appointment });
  } catch (error) {
    next(error);
  }
}

async function updateStatus(req, res, next) {
  try {
    const updated = await appointmentsService.updateAppointmentStatus(req.params.id, {
      status: req.body.status,
      reason: req.body.reason,
      changedBy: req.user?.id
    });
    res.json({
      appointment: updated,
      message: `Appointment status updated to ${updated.status}`
    });
  } catch (error) {
    next(error);
  }
}

async function cancelAppointment(req, res, next) {
  try {
    const cancelled = await appointmentsService.cancelAppointment(req.params.id, {
      reason: req.body.reason,
      changedBy: req.user?.id
    });
    res.json({
      appointment: cancelled,
      message: `Appointment ${cancelled.id} has been cancelled`
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAppointments,
  getStats,
  getAppointmentById,
  updateStatus,
  cancelAppointment
};

