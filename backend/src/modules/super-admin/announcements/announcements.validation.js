const validPriorities = new Set(["HIGH", "NORMAL", "LOW", "CRITICAL"]);
const validStatuses = new Set(["PUBLISHED", "DRAFT", "SCHEDULED", "ARCHIVED"]);
const validRecipientRoles = new Set(["ADMIN", "BUSINESS", "STAFF", "CUSTOMER"]);

function validationError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function validateSharedFields(body) {
  const { priority, status, scheduledAt, expiresAt, recipientRoles, selectedTenantIds, target } = body;
  if (target !== undefined && (typeof target !== "string" || !target.trim() || target.trim().length > 100)) {
    throw validationError("Target audience must be a valid workspace group.");
  }
  if (priority !== undefined && !validPriorities.has(String(priority).toUpperCase())) {
    throw validationError("Priority must be High, Normal, Low, or Critical.");
  }
  if (status !== undefined && !validStatuses.has(String(status).toUpperCase())) {
    throw validationError("Status must be Published, Draft, Scheduled, or Archived.");
  }
  if (scheduledAt && Number.isNaN(Date.parse(scheduledAt))) {
    throw validationError("Scheduled date and time must be a valid date.");
  }
  if (expiresAt && Number.isNaN(Date.parse(expiresAt))) {
    throw validationError("Expiry date and time must be a valid date.");
  }
  if (recipientRoles !== undefined && (!Array.isArray(recipientRoles) || recipientRoles.some((role) => !validRecipientRoles.has(role)))) {
    throw validationError("Recipient roles must be ADMIN, BUSINESS, STAFF, or CUSTOMER.");
  }
  if (selectedTenantIds !== undefined && (!Array.isArray(selectedTenantIds) || selectedTenantIds.some((id) => typeof id !== "string" || !id.trim()))) {
    throw validationError("Selected workspace identifiers must be valid values.");
  }
}

function validateCreateAnnouncement(req, res, next) {
  const { title, content } = req.body || {};

  if (!title || typeof title !== "string" || !title.trim()) {
    return next(validationError("Announcement headline is required and cannot be empty."));
  }

  if (title.trim().length > 255) {
    return next(validationError("Announcement headline cannot exceed 255 characters."));
  }

  if (!content || typeof content !== "string" || !content.trim()) {
    return next(validationError("Announcement body content is required and cannot be empty."));
  }

  try {
    validateSharedFields(req.body || {});
    req.body.title = title.trim();
    req.body.content = content.trim();
  } catch (error) {
    return next(error);
  }

  return next();
}

function validateUpdateAnnouncement(req, res, next) {
  const { title, content } = req.body || {};

  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      return next(validationError("Announcement headline cannot be empty."));
    }
    if (title.trim().length > 255) {
      return next(validationError("Announcement headline cannot exceed 255 characters."));
    }
    req.body.title = title.trim();
  }

  if (content !== undefined) {
    if (typeof content !== "string" || !content.trim()) {
      return next(validationError("Announcement body content cannot be empty."));
    }
    req.body.content = content.trim();
  }

  try {
    validateSharedFields(req.body || {});
  } catch (error) {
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

