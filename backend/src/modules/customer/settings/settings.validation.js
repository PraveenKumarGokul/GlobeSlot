function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

const ALLOWED_SETTING_KEYS = [
  "emailNotifications",
  "smsAlerts",
  "appointmentReminders",
  "promotionalEmails",
  "scheduleUpdates",
  "autoInvoiceDownload",
  "twoFactorAuth",
  "preferredLanguage",
  "notificationWindow",
  "shareHealthNotes",
  "loyaltySharing",
  "publicReviews",
  "darkMode",
];

const VALID_LANGUAGES = ["English", "Hindi", "Kannada", "Tamil", "Telugu"];
const VALID_WINDOWS = ["Anytime", "Morning", "Afternoon", "Evening"];

function validateUpdateSettingsPayload(body = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw badRequest("Settings payload must be a JSON object.");
  }

  const keys = Object.keys(body);
  if (keys.length === 0) {
    throw badRequest("Settings payload cannot be empty.");
  }

  const hasInvalidKey = keys.some((k) => !ALLOWED_SETTING_KEYS.includes(k));
  if (hasInvalidKey) {
    throw badRequest("Settings payload contains invalid or unsupported configuration keys.");
  }

  if (body.preferredLanguage !== undefined) {
    if (typeof body.preferredLanguage !== "string" || !VALID_LANGUAGES.includes(body.preferredLanguage.trim())) {
      throw badRequest("Invalid preferred language selected.");
    }
  }

  if (body.notificationWindow !== undefined) {
    if (typeof body.notificationWindow !== "string" || !VALID_WINDOWS.includes(body.notificationWindow.trim())) {
      throw badRequest("Invalid notification window selected.");
    }
  }

  const booleanFields = [
    "emailNotifications",
    "smsAlerts",
    "appointmentReminders",
    "promotionalEmails",
    "scheduleUpdates",
    "autoInvoiceDownload",
    "twoFactorAuth",
    "shareHealthNotes",
    "loyaltySharing",
    "publicReviews",
    "darkMode",
  ];

  const sanitized = {};
  for (const k of keys) {
    if (booleanFields.includes(k)) {
      sanitized[k] = Boolean(body[k]);
    } else if (k === "preferredLanguage") {
      sanitized.preferredLanguage = body.preferredLanguage.trim();
    } else if (k === "notificationWindow") {
      sanitized.notificationWindow = body.notificationWindow.trim();
    }
  }

  return sanitized;
}

function validateChangePasswordPayload(body = {}) {
  const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

  if (!currentPassword) {
    throw badRequest("Current account password is required.");
  }
  if (!newPassword || newPassword.length < 8) {
    throw badRequest("New password must be at least 8 characters long.");
  }
  if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
    throw badRequest("New password must contain both letters and at least one number.");
  }
  if (currentPassword === newPassword) {
    throw badRequest("New password cannot be the same as your current password.");
  }

  return {
    currentPassword,
    newPassword,
  };
}

function validateDeactivatePayload(body = {}) {
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (!reason) {
    throw badRequest("A reason must be provided to deactivate your account.");
  }
  return { reason };
}

function validateDeleteAccountPayload(body = {}) {
  const confirmation = typeof body.confirmation === "string" ? body.confirmation.trim() : "";
  if (confirmation.toUpperCase() !== "DELETE") {
    throw badRequest("Confirmation keyword 'DELETE' must be provided.");
  }
  return { confirmation: "DELETE" };
}

module.exports = {
  ALLOWED_SETTING_KEYS,
  validateUpdateSettingsPayload,
  validateChangePasswordPayload,
  validateDeactivatePayload,
  validateDeleteAccountPayload,
};

