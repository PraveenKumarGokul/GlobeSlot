const settingsService = require("./settings.service");
const {
  validateUpdateSettingsPayload,
  validateChangePasswordPayload,
  validateDeactivatePayload,
  validateDeleteAccountPayload,
} = require("./settings.validation");

async function getSettings(req, res, next) {
  try {
    const result = await settingsService.getCustomerSettings(req);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function updateSettings(req, res, next) {
  try {
    const validated = validateUpdateSettingsPayload(req.body);
    const result = await settingsService.updateCustomerSettings(req, validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const validated = validateChangePasswordPayload(req.body);
    const result = await settingsService.changeCustomerPassword(req, validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function deactivateAccount(req, res, next) {
  try {
    const validated = validateDeactivatePayload(req.body);
    const result = await settingsService.deactivateCustomerAccount(req, validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function deleteAccount(req, res, next) {
  try {
    validateDeleteAccountPayload(req.body);
    const result = await settingsService.deleteCustomerAccount(req);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getSettings,
  updateSettings,
  changePassword,
  deactivateAccount,
  deleteAccount,
};

