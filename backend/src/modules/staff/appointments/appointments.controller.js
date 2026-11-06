const staffAppointmentService = require("./appointments.service");
const {
  validateGetAppointmentsQuery,
  validateAppointmentId,
  validateStatusUpdate,
  validateReschedule,
  validateCancellation,
} = require("./appointments.validation");

async function getAppointments(req, res, next) {
  try {
    const validatedQuery = validateGetAppointmentsQuery(req.query);
    const result = await staffAppointmentService.getStaffAppointments(req, validatedQuery);
    return res.json({
      appointments: result.appointments,
      data: result.data,
      summary: result.summary,
      pagination: result.pagination,
    });
  } catch (error) {
    return next(error);
  }
}

async function getAppointmentById(req, res, next) {
  try {
    const appointmentId = validateAppointmentId(req.params.id);
    const appointment = await staffAppointmentService.getStaffAppointmentById(req, appointmentId);
    return res.json({
      appointment,
      data: appointment,
    });
  } catch (error) {
    return next(error);
  }
}

async function updateAppointment(req, res, next) {
  try {
    const appointmentId = validateAppointmentId(req.params.id);
    const appointment = await staffAppointmentService.updateStaffAppointment(req, appointmentId, req.body || {});
    return res.json({
      appointment,
      data: appointment,
      message: "Appointment updated successfully.",
    });
  } catch (error) {
    return next(error);
  }
}

async function updateAppointmentStatus(req, res, next) {
  try {
    const appointmentId = validateAppointmentId(req.params.id);
    const validatedBody = validateStatusUpdate(req.body);
    const appointment = await staffAppointmentService.updateStaffAppointmentStatus(req, appointmentId, validatedBody);
    return res.json({
      appointment,
      data: appointment,
      message: "Appointment status updated successfully.",
    });
  } catch (error) {
    return next(error);
  }
}

async function rescheduleAppointment(req, res, next) {
  try {
    const appointmentId = validateAppointmentId(req.params.id);
    const validatedBody = validateReschedule(req.body);
    const appointment = await staffAppointmentService.rescheduleStaffAppointment(req, appointmentId, validatedBody);
    return res.json({
      appointment,
      data: appointment,
      message: "Appointment rescheduled successfully.",
    });
  } catch (error) {
    return next(error);
  }
}

async function cancelAppointment(req, res, next) {
  try {
    const appointmentId = validateAppointmentId(req.params.id);
    const validatedBody = validateCancellation(req.body);
    const appointment = await staffAppointmentService.cancelStaffAppointment(req, appointmentId, validatedBody);
    return res.json({
      appointment,
      data: appointment,
      message: "Appointment cancelled successfully.",
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAppointments,
  getAppointmentById,
  updateAppointment,
  updateAppointmentStatus,
  rescheduleAppointment,
  cancelAppointment,
};
