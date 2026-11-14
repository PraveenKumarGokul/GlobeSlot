const profileService = require("./profile.service");

async function getProfile(req, res, next) {
  try {
    const profile = await profileService.getSuperAdminProfile(req.user);
    res.json({
      success: true,
      profile,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const profile = await profileService.updateSuperAdminProfile(req.user, req.body);
    res.json({
      success: true,
      profile,
      data: profile,
      message: "Super Admin profile updated successfully.",
    });
  } catch (error) {
    next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const result = await profileService.changePassword(req.user, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function endAdministrativeSession(req, res, next) {
  try {
    const result = await profileService.endAdministrativeSession(req.user, req.params.sessionId);
    res.json({ success: true, session: result, message: "Administrative session ended." });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  endAdministrativeSession,
};

