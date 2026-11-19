function validateUpdateProfile(req, res, next) {
  const { fullName, name, email, phone, dateOfBirth, gender, postalCode } = req.body || {};
  const body = req.body || {};

  const maxLengths = {
    phone: 30,
    gender: 40,
    nationality: 80,
    bloodGroup: 20,
    address: 255,
    city: 100,
    state: 100,
    postalCode: 20,
    department: 120,
    reportingManager: 160,
    primaryStation: 120,
    licenseNumber: 80,
  };
  for (const [field, maxLength] of Object.entries(maxLengths)) {
    if (body[field] !== undefined && body[field] !== null && String(body[field]).length > maxLength) {
      const error = new Error(`${field} must be ${maxLength} characters or fewer.`);
      error.statusCode = 400;
      return next(error);
    }
  }

  if (body.avatarUrl !== undefined && body.avatarUrl !== null) {
    if (typeof body.avatarUrl !== "string" || body.avatarUrl.length > 4096) {
      const error = new Error("Profile photo reference is invalid or too long.");
      error.statusCode = 400;
      return next(error);
    }
    const validUrl = /^https?:\/\//i.test(body.avatarUrl);
    const validStoredImage = /^\/api\/images\/[0-9a-f-]{36}\/raw$/i.test(body.avatarUrl);
    const validStaffStream = /^\/api\/staff\/profile\/(?:[0-9a-f-]{36}\/)?image\/stream$/i.test(body.avatarUrl);
    if (!validUrl && !validStoredImage && !validStaffStream) {
      const error = new Error("Profile photo must use a secure image URL or stored image reference.");
      error.statusCode = 400;
      return next(error);
    }
  }

  const resolvedName = (fullName || name || "").trim();
  if (fullName !== undefined || name !== undefined) {
    if (!resolvedName) {
      const error = new Error("Full name cannot be empty.");
      error.statusCode = 400;
      return next(error);
    }
    if (resolvedName.length < 2) {
      const error = new Error("Full name must be at least 2 characters.");
      error.statusCode = 400;
      return next(error);
    }
  }

  if (email !== undefined) {
    const emailStr = String(email).trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailStr || !emailRegex.test(emailStr)) {
      const error = new Error("Please provide a valid email address.");
      error.statusCode = 400;
      return next(error);
    }
  }

  if (phone !== undefined && String(phone).trim() !== "") {
    const digits = String(phone).replace(/\D/g, "");
    if (digits.length < 10) {
      const error = new Error("Phone number must contain at least 10 digits.");
      error.statusCode = 400;
      return next(error);
    }
  }

  if (dateOfBirth !== undefined && String(dateOfBirth).trim() !== "") {
    const dob = new Date(dateOfBirth);
    if (isNaN(dob.getTime())) {
      const error = new Error("Invalid date of birth format.");
      error.statusCode = 400;
      return next(error);
    }
    if (dob >= new Date()) {
      const error = new Error("Date of birth must be in the past.");
      error.statusCode = 400;
      return next(error);
    }
  }

  if (postalCode !== undefined && String(postalCode).trim() !== "") {
    const postalRegex = /^[A-Za-z0-9\s-]{3,10}$/;
    if (!postalRegex.test(String(postalCode).trim())) {
      const error = new Error("Please enter a valid postal code (3 to 10 alphanumeric characters).");
      error.statusCode = 400;
      return next(error);
    }
  }

  return next();
}

module.exports = {
  validateUpdateProfile,
};

