const savedProvidersService = require("./saved-providers.service");
const { validateProviderIdParam, validateSyncPayload } = require("./saved-providers.validation");

function getUserId(req) {
  return req.user?.uid || req.user?.id || req.user?.email || "";
}

async function getSaved(req, res, next) {
  try {
    const userId = getUserId(req);
    const result = await savedProvidersService.getSavedProviders(userId);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function addSaved(req, res, next) {
  try {
    const userId = getUserId(req);
    const { providerId } = validateProviderIdParam(req.params);
    const updated = savedProvidersService.addSavedProvider(userId, providerId);
    return res.json({
      success: true,
      message: "Provider added to saved providers.",
      savedProviderIds: updated,
    });
  } catch (error) {
    return next(error);
  }
}

async function removeSaved(req, res, next) {
  try {
    const userId = getUserId(req);
    const { providerId } = validateProviderIdParam(req.params);
    const updated = savedProvidersService.removeSavedProvider(userId, providerId);
    return res.json({
      success: true,
      message: "Provider removed from saved providers.",
      savedProviderIds: updated,
    });
  } catch (error) {
    return next(error);
  }
}

async function syncSaved(req, res, next) {
  try {
    const userId = getUserId(req);
    const { providerIds } = validateSyncPayload(req.body);
    const updated = savedProvidersService.syncSavedProviders(userId, providerIds);
    return res.json({
      success: true,
      message: "Saved providers updated.",
      savedProviderIds: updated,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getSaved,
  addSaved,
  removeSaved,
  syncSaved,
};
