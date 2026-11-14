const rolesPermissionsService = require("./roles-permissions.service");

async function getOverview(req, res, next) {
  try {
    const result = await rolesPermissionsService.getOverview(req.user, req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getRoleDetails(req, res, next) {
  try {
    const result = await rolesPermissionsService.getRoleDetails(req.params.id, req.user);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getModules(req, res, next) {
  try {
    const result = await rolesPermissionsService.getPermissionModules(req.user);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getOverview,
  getRoleDetails,
  getModules,
};
