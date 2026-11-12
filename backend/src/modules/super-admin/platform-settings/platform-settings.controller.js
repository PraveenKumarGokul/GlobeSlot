const platformSettingsService = require("./platform-settings.service");

async function getSettings(req, res, next) {
  try {
    const settings = await platformSettingsService.getPlatformSettings();
    res.json({
      success: true,
      settings,
      data: settings,
    });
  } catch (error) {
    next(error);
  }
}

async function updateSettings(req, res, next) {
  try {
    const settings = await platformSettingsService.updatePlatformSettings(req.body);
    res.json({
      success: true,
      settings,
      data: settings,
      message: "Global platform settings updated successfully.",
    });
  } catch (error) {
    next(error);
  }
}

async function resetSettings(req, res, next) {
  try {
    const settings = await platformSettingsService.resetPlatformSettings();
    res.json({
      success: true,
      settings,
      data: settings,
      message: "Platform settings reverted to factory defaults.",
    });
  } catch (error) {
    next(error);
  }
}

async function purgeCache(req, res, next) {
  try {
    const result = await platformSettingsService.purgePlatformCache();
    res.json({
      success: true,
      ...result,
      message: "Distributed Redis & CDN cache invalidated across all regions.",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getSettings,
  updateSettings,
  resetSettings,
  purgeCache,
};

