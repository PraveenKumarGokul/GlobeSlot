function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function validateCategoriesQuery(query = {}) {
  const search = typeof query.search === "string" ? query.search.trim() : "";
  return { search };
}

function validateProvidersQuery(query = {}) {
  const category = typeof query.category === "string" ? query.category.trim() : "All Categories";
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const location = typeof query.location === "string" ? query.location.trim() : "All";
  const minRating = typeof query.minRating === "string" ? query.minRating.trim() : "All";
  const maxDistance = typeof query.maxDistance === "string" ? query.maxDistance.trim() : "All";
  const parsedPage = parseInt(query.page, 10);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const parsedLimit = parseInt(query.limit || query.pageSize, 10);
  const limit = Number.isInteger(parsedLimit) && parsedLimit > 0 && parsedLimit <= 100 ? parsedLimit : 50;

  return {
    category,
    search,
    location,
    minRating,
    maxDistance,
    page,
    limit,
  };
}

function validateServicesQuery(query = {}) {
  const category = typeof query.category === "string" ? query.category.trim() : "All Categories";
  const businessId = typeof query.businessId === "string" ? query.businessId.trim() : "";
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const locationMode = typeof query.locationMode === "string" ? query.locationMode.trim() : "All";
  const availability = typeof query.availability === "string" ? query.availability.trim() : "All";
  const priceRange = typeof query.priceRange === "string" ? query.priceRange.trim() : "All";
  const minRating = typeof query.minRating === "string" ? query.minRating.trim() : "All";
  const parsedPage = parseInt(query.page, 10);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const parsedLimit = parseInt(query.limit || query.pageSize, 10);
  const limit = Number.isInteger(parsedLimit) && parsedLimit > 0 && parsedLimit <= 100 ? parsedLimit : 50;

  return {
    category,
    businessId,
    search,
    locationMode,
    availability,
    priceRange,
    minRating,
    page,
    limit,
  };
}

function validateStaffQuery(query = {}) {
  const category = typeof query.category === "string" ? query.category.trim() : "All Categories";
  const businessId = typeof query.businessId === "string" ? query.businessId.trim() : "";
  const serviceId = typeof query.serviceId === "string" ? query.serviceId.trim() : "";
  const search = typeof query.search === "string" ? query.search.trim() : "";

  return {
    category,
    businessId,
    serviceId,
    search,
  };
}

function validateAvailabilityDatesQuery(query = {}) {
  const businessId = typeof query.businessId === "string" ? query.businessId.trim() : "";
  const branchId = typeof query.branchId === "string" ? query.branchId.trim() : "";
  const staffId = typeof query.staffId === "string" ? query.staffId.trim() : "";
  const parsedMonth = parseInt(query.month, 10);
  const parsedYear = parseInt(query.year, 10);

  if (!branchId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(branchId)) {
    throw badRequest("Choose a branch to check its available dates.");
  }

  const now = new Date();
  const month = Number.isInteger(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12
    ? parsedMonth
    : now.getMonth() + 1;
  const year = Number.isInteger(parsedYear) && parsedYear >= 2024 && parsedYear <= 2035
    ? parsedYear
    : now.getFullYear();

  return {
    businessId,
    branchId,
    staffId,
    month,
    year,
  };
}

function validateAvailabilitySlotsQuery(query = {}) {
  const date = typeof query.date === "string" ? query.date.trim() : "";
  const businessId = typeof query.businessId === "string" ? query.businessId.trim() : "";
  const branchId = typeof query.branchId === "string" ? query.branchId.trim() : "";
  const staffId = typeof query.staffId === "string" ? query.staffId.trim() : "";
  const serviceId = typeof query.serviceId === "string" ? query.serviceId.trim() : "";

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw badRequest("A valid date parameter (YYYY-MM-DD) is required.");
  }
  if (!branchId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(branchId)) {
    throw badRequest("Choose a branch to check its available times.");
  }

  return {
    date,
    businessId,
    branchId,
    staffId,
    serviceId,
  };
}

function validateBookingCreation(body = {}) {
  const customerName = typeof body.customerName === "string" ? body.customerName.trim() : "";
  const customerEmail = typeof body.customerEmail === "string" ? body.customerEmail.trim().toLowerCase() : "";
  const customerPhone = typeof body.customerPhone === "string" ? body.customerPhone.trim() : "";
  const serviceId = typeof body.serviceId === "string" ? body.serviceId.trim() : "";
  const businessId = typeof body.businessId === "string" ? body.businessId.trim() : "";
  const branchId = typeof body.branchId === "string" ? body.branchId.trim() : "";
  const staffId = typeof body.staffId === "string" ? body.staffId.trim() : "";
  const date = typeof body.date === "string" ? body.date.trim() : (typeof body.dateRaw === "string" ? body.dateRaw.trim() : "");
  const time = typeof body.time === "string" ? body.time.trim() : "";
  const mode = typeof body.mode === "string" ? body.mode.trim() : "In-Person";
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 1000) : "";
  const paymentOption = typeof body.paymentOption === "string" ? body.paymentOption.trim() : "clinic";
  const category = typeof body.category === "string" ? body.category.trim() : "Clinics";
  const serviceName = typeof body.service === "string" ? body.service.trim() : "Appointment";

  if (!branchId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(branchId)) {
    throw badRequest("Choose a valid provider branch.");
  }

  if (!customerName) {
    throw badRequest("Customer name is required for booking.");
  }
  if (!customerEmail || !customerEmail.includes("@")) {
    throw badRequest("A valid customer email address is required.");
  }
  if (!customerPhone || customerPhone.length < 7) {
    throw badRequest("A valid contact phone number is required.");
  }
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw badRequest("A valid appointment date (YYYY-MM-DD) is required.");
  }
  if (!time) {
    throw badRequest("An appointment time slot is required.");
  }

  return {
    customerName,
    customerEmail,
    customerPhone,
    serviceId,
    serviceName,
    businessId,
    branchId,
    staffId,
    date,
    time,
    mode,
    notes,
    paymentOption,
    providerOrderId: typeof body.providerOrderId === "string" ? body.providerOrderId.trim() : "",
    providerPaymentId: typeof body.providerPaymentId === "string" ? body.providerPaymentId.trim() : "",
    providerPaymentSignature: typeof body.providerPaymentSignature === "string" ? body.providerPaymentSignature.trim() : "",
    category,
    price: body.price || "₹50",
    priceNumber: typeof body.priceNumber === "number" ? body.priceNumber : 50,
  };
}

function validateAppointmentListingQuery(query = {}) {
  const status = typeof query.status === "string" ? query.status.trim() : "All";
  const category = typeof query.category === "string" ? query.category.trim() : "All Categories";
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const date = typeof query.date === "string" ? query.date.trim() : "";
  const sortBy = typeof query.sortBy === "string" ? query.sortBy.trim() : "date-desc";
  const parsedPage = parseInt(query.page, 10);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const parsedLimit = parseInt(query.limit || query.pageSize, 10);
  const limit = Number.isInteger(parsedLimit) && parsedLimit > 0 && parsedLimit <= 100 ? parsedLimit : 50;

  return {
    status,
    category,
    search,
    date,
    sortBy,
    page,
    limit,
  };
}

function validateRescheduleAppointment(body = {}) {
  const date = typeof body.date === "string" ? body.date.trim() : "";
  const time = typeof body.time === "string" ? body.time.trim() : "";
  const startTime = typeof body.startTime === "string" ? body.startTime.trim() : "";
  const endTime = typeof body.endTime === "string" ? body.endTime.trim() : "";
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";

  if (!startTime && (!date || !time)) {
    throw badRequest("A valid new date and time are required to reschedule the appointment.");
  }

  return {
    date,
    time,
    startTime,
    endTime,
    reason,
  };
}

function validateCancelAppointment(body = {}) {
  const reason = typeof body.reason === "string"
    ? body.reason.trim().slice(0, 500)
    : (typeof body.cancelReason === "string" ? body.cancelReason.trim().slice(0, 500) : "Cancelled by customer");

  return {
    reason,
  };
}

function validateAppointmentReview(body = {}) {
  const ratingNum = Number(body.rating);
  if (!Number.isFinite(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    throw badRequest("Rating must be a number between 1 and 5.");
  }
  const comment = typeof body.comment === "string" ? body.comment.trim().slice(0, 1000) : "";

  return {
    rating: Math.round(ratingNum),
    comment,
  };
}

module.exports = {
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
  validateAppointmentReview,
};
