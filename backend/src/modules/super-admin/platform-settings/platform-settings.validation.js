function validateUpdatePlatformSettings(req, res, next) {
  const body = req.body || {};

  if (typeof body !== "object" || Array.isArray(body)) {
    const error = new Error("Invalid payload: settings must be an object.");
    error.statusCode = 400;
    return next(error);
  }

  if (body.general !== undefined) {
    if (typeof body.general !== "object" || body.general === null) {
      const error = new Error("General settings must be an object.");
      error.statusCode = 400;
      return next(error);
    }
    const { platformName, supportEmail, contactNumber, platformUrl } = body.general;

    if (platformName !== undefined && (!platformName || typeof platformName !== "string" || !platformName.trim())) {
      const error = new Error("Platform name is required.");
      error.statusCode = 400;
      return next(error);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (supportEmail !== undefined && (typeof supportEmail !== "string" || !emailRegex.test(supportEmail.trim()))) {
      const error = new Error("Please provide a valid support email address.");
      error.statusCode = 400;
      return next(error);
    }

    const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]{6,15}$/;
    if (contactNumber !== undefined && contactNumber !== "" && (typeof contactNumber !== "string" || !phoneRegex.test(contactNumber.trim()))) {
      const error = new Error("Please provide a valid telephone number format.");
      error.statusCode = 400;
      return next(error);
    }

    if (platformUrl !== undefined && typeof platformUrl !== "string") {
      const error = new Error("Platform URL must be a valid string.");
      error.statusCode = 400;
      return next(error);
    }
  }

  if (body.notifications !== undefined) {
    if (typeof body.notifications !== "object" || body.notifications === null) {
      const error = new Error("Notification settings must be an object.");
      error.statusCode = 400;
      return next(error);
    }
    const { adminNotificationEmail } = body.notifications;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (adminNotificationEmail !== undefined && (typeof adminNotificationEmail !== "string" || !emailRegex.test(adminNotificationEmail.trim()))) {
      const error = new Error("Please provide a valid notification recipient email.");
      error.statusCode = 400;
      return next(error);
    }
  }

  if (body.security !== undefined) {
    if (typeof body.security !== "object" || body.security === null) {
      const error = new Error("Security settings must be an object.");
      error.statusCode = 400;
      return next(error);
    }
    const { minPasswordLength, mfaMethods } = body.security;
    if (minPasswordLength !== undefined && (typeof minPasswordLength !== "number" || minPasswordLength < 6 || minPasswordLength > 64)) {
      const error = new Error("Minimum password length must be a number between 6 and 64.");
      error.statusCode = 400;
      return next(error);
    }
    if (mfaMethods !== undefined && (!Array.isArray(mfaMethods) || mfaMethods.length === 0)) {
      const error = new Error("At least one MFA method must be enabled.");
      error.statusCode = 400;
      return next(error);
    }
  }

  if (body.maintenance !== undefined) {
    if (typeof body.maintenance !== "object" || body.maintenance === null) {
      const error = new Error("Maintenance settings must be an object.");
      error.statusCode = 400;
      return next(error);
    }
    const { platformAvailability } = body.maintenance;
    if (platformAvailability !== undefined && !["operational", "maintenance", "degraded"].includes(platformAvailability)) {
      const error = new Error("Platform availability must be 'operational', 'maintenance', or 'degraded'.");
      error.statusCode = 400;
      return next(error);
    }
  }

  return next();
}

module.exports = {
  validateUpdatePlatformSettings,
};

