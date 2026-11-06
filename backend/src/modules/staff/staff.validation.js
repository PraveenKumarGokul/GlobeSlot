function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function validateGetAppointmentsQuery(query = {}) {
  const parsedPage = parseInt(query.page, 10);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const parsedLimit = parseInt(query.limit || query.pageSize, 10);
  const limit = Number.isInteger(parsedLimit) && parsedLimit > 0 && parsedLimit <= 100 ? parsedLimit : 10;

  const search = typeof query.search === "string" ? query.search.trim() : "";
  const status = typeof query.status === "string" ? query.status.trim() : "";
  const service = typeof query.service === "string" ? query.service.trim() : "";
  const mode = typeof query.mode === "string" ? query.mode.trim() : "";
  const date = typeof query.date === "string" ? query.date.trim() : "";
  const startDate = typeof query.startDate === "string" ? query.startDate.trim() : "";
  const endDate = typeof query.endDate === "string" ? query.endDate.trim() : "";
  const staffProfileId = typeof query.staffProfileId === "string" ? query.staffProfileId.trim() : "";
  const staffId = typeof query.staffId === "string" ? query.staffId.trim() : "";

  const allowedSortBy = ["startTime", "status", "createdAt", "date"];
  const sortBy = allowedSortBy.includes(query.sortBy) ? query.sortBy : "startTime";
  const sortOrder = String(query.sortOrder || "asc").toLowerCase() === "desc" ? "desc" : "asc";

  return {
    page,
    limit,
    search,
    status,
    service,
    mode,
    date,
    startDate,
    endDate,
    staffProfileId,
    staffId,
    sortBy,
    sortOrder,
  };
}

function validateAppointmentId(id) {
  if (!id || typeof id !== "string" || id.trim().length === 0) {
    throw badRequest("A valid appointment ID is required.");
  }
  return id.trim();
}

function validateStatusUpdate(body = {}) {
  const rawStatus = body.status;
  if (!rawStatus || typeof rawStatus !== "string") {
    throw badRequest("A valid appointment status must be provided.");
  }

  const normalized = rawStatus.trim().toUpperCase();
  const allowed = [
    "PENDING",
    "CONFIRMED",
    "IN PROGRESS",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
    "RESCHEDULED",
  ];

  if (!allowed.includes(normalized)) {
    throw badRequest(`Status must be one of: ${allowed.join(", ")}`);
  }

  const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 1000) : "";

  return {
    status: normalized,
    reason,
    notes,
  };
}

function validateReschedule(body = {}) {
  const date = typeof body.date === "string" ? body.date.trim() : "";
  const time = typeof body.time === "string" ? body.time.trim() : "";
  const timeRange = typeof body.timeRange === "string" ? body.timeRange.trim() : "";
  const newStartTime = typeof body.newStartTime === "string" || typeof body.startTime === "string"
    ? (body.newStartTime || body.startTime).trim()
    : "";
  const newEndTime = typeof body.newEndTime === "string" || typeof body.endTime === "string"
    ? (body.newEndTime || body.endTime).trim()
    : "";
  const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";

  if (!date && !newStartTime) {
    throw badRequest("A reschedule date or start time is required.");
  }

  return {
    date,
    time: time || timeRange,
    startTime: newStartTime,
    endTime: newEndTime,
    reason,
  };
}

function validateCancellation(body = {}) {
  const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "Cancelled by staff";
  return { reason };
}

module.exports = {
  validateGetAppointmentsQuery,
  validateAppointmentId,
  validateStatusUpdate,
  validateReschedule,
  validateCancellation,
};
