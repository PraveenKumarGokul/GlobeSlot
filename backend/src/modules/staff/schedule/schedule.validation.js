function validateUpdateSchedule(req, res, next) {
  const { schedules } = req.body || {};

  if (!Array.isArray(schedules) || schedules.length === 0) {
    const error = new Error("Working schedules must be provided as a non-empty array.");
    error.statusCode = 400;
    return next(error);
  }

  const validDayKeys = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

  for (const item of schedules) {
    if (!validDayKeys.includes(item.dayKey)) {
      const error = new Error(`Invalid day key: ${item.dayKey}. Must be one of Mon-Sun.`);
      error.statusCode = 400;
      return next(error);
    }

    if (item.enabled) {
      if (!item.start || !TIME_PATTERN.test(item.start) || !item.end || !TIME_PATTERN.test(item.end)) {
        const error = new Error(`Invalid time format for ${item.dayName || item.dayKey}. Times must be in HH:mm format.`);
        error.statusCode = 400;
        return next(error);
      }

      if (item.start >= item.end) {
        const error = new Error(`Invalid shift time on ${item.dayName || item.dayKey}: Start time (${item.start}) must be earlier than End time (${item.end}).`);
        error.statusCode = 400;
        return next(error);
      }

      if (Array.isArray(item.breaks)) {
        for (const brk of item.breaks) {
          if (!brk.start || !TIME_PATTERN.test(brk.start) || !brk.end || !TIME_PATTERN.test(brk.end)) {
            const error = new Error(`Invalid break time format on ${item.dayName || item.dayKey}.`);
            error.statusCode = 400;
            return next(error);
          }

          if (brk.start >= brk.end) {
            const error = new Error(`Invalid break time (${brk.name || "Break"}) on ${item.dayName || item.dayKey}: Break start must be earlier than Break end.`);
            error.statusCode = 400;
            return next(error);
          }

          if (brk.start < item.start || brk.end > item.end) {
            const error = new Error(`Break (${brk.name || "Break"}) on ${item.dayName || item.dayKey} must fall inside shift hours (${item.start} - ${item.end}).`);
            error.statusCode = 400;
            return next(error);
          }
        }
      }
    }
  }

  return next();
}

function validateBlockTime(req, res, next) {
  const { date, start, end, reason } = req.body || {};
  const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
  const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

  if (!date || !DATE_PATTERN.test(date)) {
    const error = new Error("Valid date in YYYY-MM-DD format is required.");
    error.statusCode = 400;
    return next(error);
  }

  if (!start || !TIME_PATTERN.test(start) || !end || !TIME_PATTERN.test(end)) {
    const error = new Error("Start and End time must be in HH:mm format.");
    error.statusCode = 400;
    return next(error);
  }

  if (start >= end) {
    const error = new Error(`Invalid block time range: Start (${start}) must be earlier than End (${end}).`);
    error.statusCode = 400;
    return next(error);
  }

  if (reason && typeof reason !== "string") {
    const error = new Error("Block reason must be text.");
    error.statusCode = 400;
    return next(error);
  }

  return next();
}

function validateAddSlot(req, res, next) {
  const { date, start, end, title } = req.body || {};
  const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
  const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

  if (!date || !DATE_PATTERN.test(date)) {
    const error = new Error("Valid date in YYYY-MM-DD format is required.");
    error.statusCode = 400;
    return next(error);
  }

  if (!start || !TIME_PATTERN.test(start) || !end || !TIME_PATTERN.test(end)) {
    const error = new Error("Start and End time must be in HH:mm format.");
    error.statusCode = 400;
    return next(error);
  }

  if (start >= end) {
    const error = new Error(`Invalid slot time range: Start (${start}) must be earlier than End (${end}).`);
    error.statusCode = 400;
    return next(error);
  }

  if (title && typeof title !== "string") {
    const error = new Error("Slot title must be text.");
    error.statusCode = 400;
    return next(error);
  }

  return next();
}

module.exports = {
  validateUpdateSchedule,
  validateBlockTime,
  validateAddSlot,
};

