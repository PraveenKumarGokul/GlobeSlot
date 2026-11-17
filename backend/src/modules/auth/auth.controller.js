const authService = require("./auth.service");
const { firebaseClientConfig } = require("../../config/firebase");
const platformSettingsService = require("../super-admin/platform-settings/platform-settings.service");

async function register(req, res) {
  const result = await authService.register(req.body);
  res.status(201).json({ user: result, ...result });
}

async function login(req, res) {
  const result = await authService.login(req.body);
  res.json({ user: result, ...result });
}

async function syncUser(req, res) {
  const result = await authService.syncUser(req.user, req.body);
  res.json({ user: result, ...result });
}

async function me(req, res) {
  const result = await authService.getCurrentUser(req.user);
  res.json({ user: result, ...result });
}

async function updateProfile(req, res) {
  const result = await authService.updateCurrentUserProfile(req.user, req.body);
  res.json({ user: result, ...result });
}

function getConfig(req, res) {
  res.json(firebaseClientConfig);
}

async function getSignupOptions(req, res) {
  const result = await authService.getSignupOptions();
  res.json(result);
}

async function getPlatformBranding(req, res) {
  const branding = await platformSettingsService.getPublicPlatformBranding();
  res.json(branding);
}

async function getAdmins(req, res) {
  const result = await authService.getAdmins(req.user);
  res.json({ users: result, data: result });
}

async function createAdmin(req, res) {
  const result = await authService.createAdmin(req.user, req.body);
  res.status(201).json({ user: result, ...result });
}

async function updateAdminStatus(req, res) {
  const result = await authService.updateAdminStatus(req.user, req.params.id, req.body);
  res.json({ user: result, ...result });
}

async function deleteAdmin(req, res) {
  const result = await authService.deleteAdmin(req.user, req.params.id);
  res.json(result);
}

module.exports = {
  register,
  login,
  syncUser,
  me,
  updateProfile,
  getConfig,
  getSignupOptions,
  getPlatformBranding,
  getAdmins,
  createAdmin,
  updateAdminStatus,
  deleteAdmin,
};
