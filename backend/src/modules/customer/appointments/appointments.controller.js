const customerService = require("./appointments.service");
const {
  validateCategoriesQuery,
  validateProvidersQuery,
  validateServicesQuery,
  validateStaffQuery,
  validateAvailabilityDatesQuery,
  validateAvailabilitySlotsQuery,
  validateBookingCreation,
  validateAppointmentListingQuery,
  validateRescheduleAppointment,
  validateCancelAppointment,
} = require("./appointments.validation");

async function getCategories(req, res, next) {
  try {
    const validated = validateCategoriesQuery(req.query);
    const result = await customerService.getCategories(validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getProviders(req, res, next) {
  try {
    const validated = validateProvidersQuery(req.query);
    const result = await customerService.getProviders(validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getServices(req, res, next) {
  try {
    const validated = validateServicesQuery(req.query);
    const result = await customerService.getServices(validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getStaff(req, res, next) {
  try {
    const validated = validateStaffQuery(req.query);
    const result = await customerService.getEligibleStaff(validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getAvailableDates(req, res, next) {
  try {
    const validated = validateAvailabilityDatesQuery(req.query);
    const result = await customerService.getAvailableDates(validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getAvailableTimeSlots(req, res, next) {
  try {
    const validated = validateAvailabilitySlotsQuery(req.query);
    const result = await customerService.getAvailableTimeSlots(validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getCustomerAppointments(req, res, next) {
  try {
    const query = validateAppointmentListingQuery(req.query);
    const result = await customerService.getCustomerAppointments(req, query);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getCustomerAppointmentById(req, res, next) {
  try {
    const result = await customerService.getCustomerAppointmentById(req, req.params.id);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function createAppointmentBooking(req, res, next) {
  try {
    const validated = validateBookingCreation(req.body);
    const result = await customerService.createAppointmentBooking(req, validated);
    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
}

async function rescheduleAppointment(req, res, next) {
  try {
    const validated = validateRescheduleAppointment(req.body);
    const result = await customerService.rescheduleCustomerAppointment(req, req.params.id, validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function cancelAppointment(req, res, next) {
  try {
    const validated = validateCancelAppointment(req.body);
    const result = await customerService.cancelCustomerAppointment(req, req.params.id, validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function updateAppointmentStatus(req, res, next) {
  try {
    const result = await customerService.updateCustomerAppointmentStatus(req, req.params.id, req.body);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getCategories,
  getProviders,
  getServices,
  getStaff,
  getAvailableDates,
  getAvailableTimeSlots,
  getCustomerAppointments,
  getCustomerAppointmentById,
  createAppointmentBooking,
  rescheduleAppointment,
  cancelAppointment,
  updateAppointmentStatus,
};
