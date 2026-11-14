function validateCreateAnnouncement(req, res, next) {
  const {
    title,
    description,
    content,
    priority,
    status,
    publishDate,
    scheduledAt,
    expiryDate,
    expiresAt,
  } = req.body || {};

  if (!title || typeof title !== "string" || !title.trim()) {
    const error = new Error("Announcement title is required.");
    error.statusCode = 400;
    return next(error);
  }

  if (title.trim().length > 255) {
    const error = new Error("Announcement title cannot exceed 255 characters.");
    error.statusCode = 400;
    return next(error);
  }

  const desc = (description || content || "").trim();
  if (!desc) {
    const error = new Error("Announcement description is required.");
    error.statusCode = 400;
    return next(error);
  }

  const validPriorities = ["Urgent", "High", "Normal", "Low", "Critical"];
  if (priority && !validPriorities.some((p) => p.toLowerCase() === String(priority).toLowerCase())) {
    const error = new Error("Priority must be one of: Urgent, High, Normal, Low.");
    error.statusCode = 400;
    return next(error);
  }

  const validStatuses = ["Published", "Draft", "Scheduled", "Archived"];
  if (status && !validStatuses.some((s) => s.toLowerCase() === String(status).toLowerCase())) {
    const error = new Error("Status must be one of: Published, Draft, Scheduled, Archived.");
    error.statusCode = 400;
    return next(error);
  }

  const sched = scheduledAt || publishDate;
  if (sched && isNaN(Date.parse(sched))) {
    const error = new Error("Scheduled or publish date must be a valid date.");
    error.statusCode = 400;
    return next(error);
  }

  const exp = expiresAt || expiryDate;
  if (exp && isNaN(Date.parse(exp))) {
    const error = new Error("Expiry date must be a valid date.");
    error.statusCode = 400;
    return next(error);
  }

  req.body.title = title.trim();
  req.body.description = desc;
  req.body.content = desc;

  return next();
}

function validateUpdateAnnouncement(req, res, next) {
  const {
    title,
    description,
    content,
    priority,
    status,
    publishDate,
    scheduledAt,
    expiryDate,
    expiresAt,
  } = req.body || {};

  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      const error = new Error("Announcement title cannot be empty.");
      error.statusCode = 400;
      return next(error);
    }
    if (title.trim().length > 255) {
      const error = new Error("Announcement title cannot exceed 255 characters.");
      error.statusCode = 400;
      return next(error);
    }
    req.body.title = title.trim();
  }

  if (description !== undefined || content !== undefined) {
    const desc = (description || content || "").trim();
    if (!desc) {
      const error = new Error("Announcement description cannot be empty.");
      error.statusCode = 400;
      return next(error);
    }
    req.body.description = desc;
    req.body.content = desc;
  }

  const validPriorities = ["Urgent", "High", "Normal", "Low", "Critical"];
  if (priority && !validPriorities.some((p) => p.toLowerCase() === String(priority).toLowerCase())) {
    const error = new Error("Priority must be one of: Urgent, High, Normal, Low.");
    error.statusCode = 400;
    return next(error);
  }

  const validStatuses = ["Published", "Draft", "Scheduled", "Archived"];
  if (status && !validStatuses.some((s) => s.toLowerCase() === String(status).toLowerCase())) {
    const error = new Error("Status must be one of: Published, Draft, Scheduled, Archived.");
    error.statusCode = 400;
    return next(error);
  }

  const sched = scheduledAt || publishDate;
  if (sched && isNaN(Date.parse(sched))) {
    const error = new Error("Scheduled or publish date must be a valid date.");
    error.statusCode = 400;
    return next(error);
  }

  const exp = expiresAt || expiryDate;
  if (exp && isNaN(Date.parse(exp))) {
    const error = new Error("Expiry date must be a valid date.");
    error.statusCode = 400;
    return next(error);
  }

  return next();
}

function validateAnnouncementId(req, res, next) {
  const { id } = req.params;
  if (!id || typeof id !== "string" || !id.trim()) {
    const error = new Error("Announcement identifier is required.");
    error.statusCode = 400;
    return next(error);
  }
  req.params.id = id.trim();
  return next();
}

module.exports = {
  validateCreateAnnouncement,
  validateUpdateAnnouncement,
  validateAnnouncementId,
};
