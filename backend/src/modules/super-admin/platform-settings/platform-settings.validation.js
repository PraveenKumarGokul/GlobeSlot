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
    const { platformName, supportEmail, contactNumber } = body.general;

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

    const contactDigits = typeof contactNumber === "string" ? contactNumber.replace(/\D/g, "") : "";
    const contactCharactersValid = typeof contactNumber === "string" && /^\+?[\d\s()./-]+$/.test(contactNumber.trim());
    if (contactNumber !== undefined && contactNumber !== "" && (typeof contactNumber !== "string" || !contactCharactersValid || contactDigits.length < 7 || contactDigits.length > 15)) {
      const error = new Error("Contact number must contain 7 to 15 digits.");
      error.statusCode = 400;
      return next(error);
    }

  }

  if (body.branding !== undefined) {
    if (typeof body.branding !== "object" || body.branding === null || Array.isArray(body.branding)) {
      const error = new Error("Branding settings must be an object.");
      error.statusCode = 400;
      return next(error);
    }

    const { logoUrl, faviconUrl, themeMode, tagline } = body.branding;
    for (const [label, value] of [["Logo", logoUrl], ["Favicon", faviconUrl]]) {
      if (value === undefined) continue;
      const validReference = typeof value === "string" && value.length <= 2048 && (
        value === "" ||
        (value.startsWith("/") && !value.startsWith("//")) ||
        (() => {
          try {
            return ["http:", "https:"].includes(new URL(value).protocol);
          } catch {
            return false;
          }
        })()
      );
      if (!validReference) {
        const error = new Error(`${label} must be an HTTP(S) URL or a same-site asset path.`);
        error.statusCode = 400;
        return next(error);
      }
    }

    if (themeMode !== undefined && !["light", "dark", "system"].includes(themeMode)) {
      const error = new Error("Interface theme must be light, dark, or system.");
      error.statusCode = 400;
      return next(error);
    }

    if (tagline !== undefined && (typeof tagline !== "string" || tagline.length > 180)) {
      const error = new Error("Platform tagline must be 180 characters or fewer.");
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

