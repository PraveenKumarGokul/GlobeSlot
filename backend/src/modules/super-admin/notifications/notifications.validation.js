function validateTicketQuery(req, res, next) {
  const { priority, status, page, pageSize } = req.query || {};

  const validPriorities = ["ALL", "High", "Medium", "Low", "high", "medium", "low"];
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

  if (page && (isNaN(Number(page)) || Number(page) < 1)) {
    const error = new Error("Page must be a positive integer.");
    error.statusCode = 400;
    return next(error);
  }

  if (pageSize && (isNaN(Number(pageSize)) || Number(pageSize) < 1 || Number(pageSize) > 100)) {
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

  if (!message || typeof message !== "string" || !message.trim()) {
    const error = new Error("Ticket inquiry description message is required.");
    error.statusCode = 400;
    return next(error);
  }

  const validPriorities = ["High", "Medium", "Low"];
  if (priority && !validPriorities.includes(priority)) {
    const error = new Error("Priority must be one of: High, Medium, Low.");
    error.statusCode = 400;
    return next(error);
  }

  req.body.subject = subject.trim();
  req.body.message = message.trim();
  req.body.priority = priority || "Medium";
  req.body.category = category || "Technical";

  next();
}

function validateUpdateTicketStatus(req, res, next) {
  const { status } = req.body || {};

  const validStatuses = ["Open", "In Progress", "Resolved", "Closed"];
  if (!status || !validStatuses.includes(status)) {
    const error = new Error("Status must be one of: Open, In Progress, Resolved, Closed.");
    error.statusCode = 400;
    return next(error);
  }

  next();
}

function validateUpdateTicket(req, res, next) {
  const { status, priority } = req.body || {};

  const validStatuses = ["Open", "In Progress", "Resolved", "Closed"];
  if (status && !validStatuses.includes(status)) {
    const error = new Error("Status must be one of: Open, In Progress, Resolved, Closed.");
    error.statusCode = 400;
    return next(error);
  }

  const validPriorities = ["High", "Medium", "Low"];
  if (priority && !validPriorities.includes(priority)) {
    const error = new Error("Priority must be one of: High, Medium, Low.");
    error.statusCode = 400;
    return next(error);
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

module.exports = {
  validateTicketQuery,
  validateCreateTicket,
  validateUpdateTicketStatus,
  validateUpdateTicket,
  validateTicketResponse,
};
