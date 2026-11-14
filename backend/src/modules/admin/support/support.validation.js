function validateTicketQuery(req, res, next) {
  const { priority, status, category, page, pageSize, limit } = req.query || {};

  const validPriorities = ["ALL", "High", "Medium", "Low", "high", "medium", "low", "urgent", "Urgent"];
  if (priority && !validPriorities.includes(priority)) {
    const error = new Error("Priority must be one of: High, Medium, Low.");
    error.statusCode = 400;
    return next(error);
  }

  const validStatuses = ["ALL", "Open", "In Progress", "Resolved", "Closed", "open", "in progress", "resolved", "closed"];
  if (status && !validStatuses.includes(status)) {
    const error = new Error("Status must be one of: Open, In Progress, Resolved, Closed.");
    error.statusCode = 400;
    return next(error);
  }

  const p = page || 1;
  if (isNaN(Number(p)) || Number(p) < 1) {
    const error = new Error("Page must be a positive integer.");
    error.statusCode = 400;
    return next(error);
  }

  const ps = pageSize || limit || 10;
  if (isNaN(Number(ps)) || Number(ps) < 1 || Number(ps) > 100) {
    const error = new Error("PageSize must be between 1 and 100.");
    error.statusCode = 400;
    return next(error);
  }

  next();
}

function validateCreateTicket(req, res, next) {
  const { subject, message, priority, category } = req.body || {};

  if (!subject || typeof subject !== "string" || !subject.trim()) {
    const error = new Error("Ticket subject is required and cannot be empty.");
    error.statusCode = 400;
    return next(error);
  }

  if (subject.trim().length > 255) {
    const error = new Error("Ticket subject cannot exceed 255 characters.");
    error.statusCode = 400;
    return next(error);
  }

  if (!message || typeof message !== "string" || !message.trim()) {
    const error = new Error("Ticket inquiry description message is required.");
    error.statusCode = 400;
    return next(error);
  }

  const validPriorities = ["High", "Medium", "Low", "Urgent", "high", "medium", "low", "urgent"];
  if (priority && !validPriorities.includes(priority)) {
    const error = new Error("Priority must be one of: High, Medium, Low.");
    error.statusCode = 400;
    return next(error);
  }

  req.body.subject = subject.trim();
  req.body.message = message.trim();
  req.body.priority = priority ? priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase() : "Medium";
  req.body.category = category || "Technical";

  next();
}

function validateUpdateTicketStatus(req, res, next) {
  const { status } = req.body || {};

  const validStatuses = ["Open", "In Progress", "Resolved", "Closed", "open", "in progress", "resolved", "closed"];
  if (!status || !validStatuses.includes(status)) {
    const error = new Error("Status must be one of: Open, In Progress, Resolved, Closed.");
    error.statusCode = 400;
    return next(error);
  }

  const normalized = status.toLowerCase() === "in progress" ? "In Progress" : status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  req.body.status = normalized;
  next();
}

function validateUpdateTicket(req, res, next) {
  const { status, priority, subject, category } = req.body || {};

  const validStatuses = ["Open", "In Progress", "Resolved", "Closed", "open", "in progress", "resolved", "closed"];
  if (status && !validStatuses.includes(status)) {
    const error = new Error("Status must be one of: Open, In Progress, Resolved, Closed.");
    error.statusCode = 400;
    return next(error);
  }

  const validPriorities = ["High", "Medium", "Low", "Urgent", "high", "medium", "low", "urgent"];
  if (priority && !validPriorities.includes(priority)) {
    const error = new Error("Priority must be one of: High, Medium, Low.");
    error.statusCode = 400;
    return next(error);
  }

  if (subject !== undefined) {
    if (typeof subject !== "string" || !subject.trim()) {
      const error = new Error("Subject cannot be empty.");
      error.statusCode = 400;
      return next(error);
    }
    req.body.subject = subject.trim();
  }

  if (status) {
    req.body.status = status.toLowerCase() === "in progress" ? "In Progress" : status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  }
  if (priority) {
    req.body.priority = priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase();
  }

  next();
}

function validateTicketResponse(req, res, next) {
  const { message } = req.body || {};

  if (!message || typeof message !== "string" || !message.trim()) {
    const error = new Error("Response message cannot be empty.");
    error.statusCode = 400;
    return next(error);
  }

  req.body.message = message.trim();
  next();
}

function validateEscalateTicket(req, res, next) {
  const { reason, priority } = req.body || {};

  if (!reason || typeof reason !== "string" || !reason.trim()) {
    const error = new Error("Escalation reason is required.");
    error.statusCode = 400;
    return next(error);
  }

  const validPriorities = ["High", "Medium", "Low", "Urgent", "high", "medium", "low", "urgent"];
  if (priority && !validPriorities.includes(priority)) {
    const error = new Error("Priority must be one of: High, Medium, Low, Urgent.");
    error.statusCode = 400;
    return next(error);
  }

  req.body.reason = reason.trim();
  if (priority) {
    req.body.priority = priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase();
  } else {
    req.body.priority = "High";
  }

  next();
}

function validateTicketId(req, res, next) {
  const { id } = req.params;
  if (!id || typeof id !== "string" || !id.trim()) {
    const error = new Error("Ticket identifier is required.");
    error.statusCode = 400;
    return next(error);
  }
  req.params.id = id.trim();
  next();
}

module.exports = {
  validateTicketQuery,
  validateCreateTicket,
  validateUpdateTicketStatus,
  validateUpdateTicket,
  validateTicketResponse,
  validateEscalateTicket,
  validateTicketId,
};
