const customerService = require("./customer-appointment.service");
const {
  validateCategoriesQuery,
  validateProvidersQuery,
  validateServicesQuery,
  validateStaffQuery,
  validateAvailabilityDatesQuery,
  validateAvailabilitySlotsQuery,
  validateBookingCreation,
} = require("./customer.validation");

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
    const result = await customerService.getCustomerAppointments(req);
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
};
