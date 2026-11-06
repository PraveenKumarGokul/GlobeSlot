const adminsService = require("./admins.service");
const { validateCreateAdmin, validateUpdateAdmin } = require("./admins.validation");

async function getAdmins(req, res, next) {
  try {
    const result = await adminsService.getAdmins(req.query);
    res.json({
      success: true,
      admins: result.admins,
      users: result.users,
      total: result.total,
    });
  } catch (err) {
    next(err);
  }
}

async function getAdminById(req, res, next) {
  try {
    const admin = await adminsService.getAdminById(req.params.id);
    res.json({
      success: true,
      admin,
    });
  } catch (err) {
    next(err);
  }
}

async function createAdmin(req, res, next) {
  try {
    const validation = validateCreateAdmin(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0] || "Invalid administrator data.",
        errors: validation.errors,
      });
    }

    const admin = await adminsService.createAdmin(req.body, req.user);
    res.status(201).json({
      success: true,
      admin,
      user: admin,
    });
  } catch (err) {
    next(err);
  }
}

async function updateAdmin(req, res, next) {
  try {
    const validation = validateUpdateAdmin(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0] || "Invalid administrator update data.",
        errors: validation.errors,
      });
    }

    const admin = await adminsService.updateAdmin(req.params.id, req.body);
    res.json({
      success: true,
      admin,
      user: admin,
    });
  } catch (err) {
    next(err);
  }
}

async function updateAdminStatus(req, res, next) {
  try {
    const admin = await adminsService.updateAdminStatus(req.params.id, req.body);
    res.json({
      success: true,
      admin,
      user: admin,
    });
  } catch (err) {
    next(err);
  }
}

async function reassignTenants(req, res, next) {
  try {
    const assignedTenants = Array.isArray(req.body.assignedTenants)
      ? req.body.assignedTenants
      : [];
    const admin = await adminsService.reassignTenants(req.params.id, assignedTenants);
    res.json({
      success: true,
      admin,
    });
  } catch (err) {
    next(err);
  }
}

async function updatePermissions(req, res, next) {
  try {
    const permissions = Array.isArray(req.body.permissions)
      ? req.body.permissions
      : [];
    const admin = await adminsService.updateAdminPermissions(req.params.id, permissions);
    res.json({
      success: true,
      admin,
    });
  } catch (err) {
    next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const password = req.body.password;
    if (!password || typeof password !== "string" || !password.trim()) {
      return res.status(400).json({
        success: false,
        message: "New password is required.",
      });
    }
    const admin = await adminsService.resetAdminPassword(req.params.id, password.trim());
    res.json({
      success: true,
      message: "Password reset successfully.",
      admin,
    });
  } catch (err) {
    next(err);
  }
}

async function deleteAdmin(req, res, next) {
  try {
    const result = await adminsService.deleteAdmin(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAdmins,
  getAdminById,
  createAdmin,
  updateAdmin,
  updateAdminStatus,
  reassignTenants,
  updatePermissions,
  resetPassword,
  deleteAdmin,
};

