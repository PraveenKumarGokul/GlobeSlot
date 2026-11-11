function validateCreateAnnouncement(req, res, next) {
  const { title, content, priority, status, target, announcementType, scheduledAt, expiresAt, recipientRoles, selectedTenantIds, tenantTargeting } = req.body || {};

  if (!title || typeof title !== "string" || !title.trim()) {
    const error = new Error("Announcement headline is required and cannot be empty.");
    error.statusCode = 400;
    return next(error);
  }

  if (title.trim().length > 255) {
    const error = new Error("Announcement headline cannot exceed 255 characters.");
    error.statusCode = 400;
    return next(error);
  }

  if (!content || typeof content !== "string" || !content.trim()) {
    const error = new Error("Announcement body content is required and cannot be empty.");
    error.statusCode = 400;
    return next(error);
  }

  const validPriorities = ["High", "Normal", "Low", "Critical", "high", "normal", "low", "critical"];
  if (priority && !validPriorities.includes(priority)) {
    const error = new Error("Priority must be one of: High, Normal, Low.");
    error.statusCode = 400;
    return next(error);
  }

  const validStatuses = ["Published", "Draft", "Scheduled", "Archived", "Inactive", "published", "draft", "scheduled", "archived", "inactive"];
  if (status && !validStatuses.includes(status)) {
    const error = new Error("Status must be one of: Published, Draft, Scheduled, Archived.");
    error.statusCode = 400;
    return next(error);
  }

  if (scheduledAt && isNaN(Date.parse(scheduledAt))) {
    const error = new Error("Scheduled date and time must be a valid date.");
    error.statusCode = 400;
    return next(error);
  }

  if (expiresAt && isNaN(Date.parse(expiresAt))) {
    const error = new Error("Expiry date and time must be a valid date.");
    error.statusCode = 400;
    return next(error);
  }

  req.body.title = title.trim();
  req.body.content = content.trim();

  return next();
}

function validateUpdateAnnouncement(req, res, next) {
  const { title, content, priority, status, scheduledAt, expiresAt } = req.body || {};

  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      const error = new Error("Announcement headline cannot be empty.");
      error.statusCode = 400;
      return next(error);
    }
    if (title.trim().length > 255) {
      const error = new Error("Announcement headline cannot exceed 255 characters.");
      error.statusCode = 400;
      return next(error);
    }
    req.body.title = title.trim();
  }

  if (content !== undefined) {
    if (typeof content !== "string" || !content.trim()) {
      const error = new Error("Announcement body content cannot be empty.");
      error.statusCode = 400;
      return next(error);
    }
    req.body.content = content.trim();
  }

  const validPriorities = ["High", "Normal", "Low", "Critical", "high", "normal", "low", "critical"];
  if (priority && !validPriorities.includes(priority)) {
    const error = new Error("Priority must be one of: High, Normal, Low.");
    error.statusCode = 400;
    return next(error);
  }

  const validStatuses = ["Published", "Draft", "Scheduled", "Archived", "Inactive", "published", "draft", "scheduled", "archived", "inactive"];
  if (status && !validStatuses.includes(status)) {
    const error = new Error("Status must be one of: Published, Draft, Scheduled, Archived.");
    error.statusCode = 400;
    return next(error);
  }

  if (scheduledAt && isNaN(Date.parse(scheduledAt))) {
    const error = new Error("Scheduled date and time must be a valid date.");
    error.statusCode = 400;
    return next(error);
  }

  if (expiresAt && isNaN(Date.parse(expiresAt))) {
    const error = new Error("Expiry date and time must be a valid date.");
    error.statusCode = 400;
    return next(error);
  }

  return next();
}

function validateAnnouncementId(req, res, next) {
  const id = req.params.id;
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

