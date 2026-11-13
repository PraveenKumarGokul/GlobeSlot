function validateUpdateProfile(req, res, next) {
  const { fullName, name, email, phone, dateOfBirth, gender, postalCode } = req.body || {};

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

