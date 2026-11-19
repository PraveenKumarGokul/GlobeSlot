function validateUpdateProfile(req, res, next) {
  const { fullName, phone, jobTitle, location, avatar } = req.body || {};

  if (fullName !== undefined) {
    if (typeof fullName !== "string" || !fullName.trim()) {
      const error = new Error("Full legal name is required and cannot be empty.");
      error.statusCode = 400;
      return next(error);
    }
    if (fullName.trim().length > 100) {
      const error = new Error("Full name cannot exceed 100 characters.");
      error.statusCode = 400;
      return next(error);
    }
  }

  if (phone !== undefined && phone !== null && phone !== "") {
    if (typeof phone !== "string" || phone.length > 50) {
      const error = new Error("Phone number must be a valid text string up to 50 characters.");
      error.statusCode = 400;
      return next(error);
    }
  }

  if (jobTitle !== undefined && jobTitle !== null && jobTitle !== "") {
    if (typeof jobTitle !== "string" || jobTitle.length > 100) {
      const error = new Error("Job title must be a valid text string up to 100 characters.");
      error.statusCode = 400;
      return next(error);
    }
  }

  if (location !== undefined && location !== null && location !== "") {
    if (typeof location !== "string" || location.length > 150) {
      const error = new Error("Location must be a valid text string up to 150 characters.");
      error.statusCode = 400;
      return next(error);
    }
  }

  if (avatar !== undefined && avatar !== null && avatar !== "") {
    const validUrl = typeof avatar === "string" && avatar.length <= 4096 && /^https:\/\//i.test(avatar);
    const validStoredImage = typeof avatar === "string" && /^\/api\/images\/[0-9a-f-]{36}\/raw$/i.test(avatar);
    if (!validUrl && !validStoredImage) {
      const error = new Error("Avatar must be a secure image URL or stored image reference.");
      error.statusCode = 400;
      return next(error);
    }
  }

  delete req.body.role;
  delete req.body.email;
  delete req.body.id;
  delete req.body.permissions;
  delete req.body.superAdminId;
  delete req.body.platformOwnership;

  return next();
}

function validateChangePassword(req, res, next) {
  const { newPassword } = req.body || {};

  if (!newPassword || typeof newPassword !== "string" || newPassword.length < 6) {
    const error = new Error("New password must be at least 6 characters long.");
    error.statusCode = 400;
    return next(error);
  }

  return next();
}

module.exports = {
  validateUpdateProfile,
  validateChangePassword,
};
