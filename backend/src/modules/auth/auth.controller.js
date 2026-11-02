const authService = require("./auth.service");
const { firebaseClientConfig } = require("../../config/firebase");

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

function getConfig(req, res) {
  res.json(firebaseClientConfig);
}

module.exports = { register, login, syncUser, me, getConfig };
