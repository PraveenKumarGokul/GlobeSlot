const profileService = require("./profile.service");

async function getProfile(req, res, next) {
  try {
    const data = await profileService.getStaffProfile(req);
    return res.json({
      success: true,
      ...data,
      data,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const data = await profileService.updateStaffProfile(req, req.body);
    return res.json({
      success: true,
      message: "Staff profile updated successfully.",
      ...data,
      data,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
};

