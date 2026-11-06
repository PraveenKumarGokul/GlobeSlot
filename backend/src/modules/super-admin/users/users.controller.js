const usersService = require("./users.service");
const {
  validateCreateUser,
  validateUpdateUser,
  validateUpdateRole,
  validateUpdateStatus,
} = require("./users.validation");

async function getUsers(req, res, next) {
  try {
    const result = await usersService.getUsers(req.user, req.query);
    res.json({
      success: true,
      users: result.users,
      data: result.data,
      total: result.total,
      summary: result.summary,
    });
  } catch (err) {
    next(err);
  }
}

async function getUserById(req, res, next) {
  try {
    const user = await usersService.getUserById(req.params.id, req.user);
    res.json({
      success: true,
      user,
    });
  } catch (err) {
    next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const validation = validateCreateUser(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0] || "Invalid user data.",
        errors: validation.errors,
      });
    }
    const user = await usersService.createUser(req.body, req.user);
    res.status(201).json({
      success: true,
      user,
      data: user,
    });
  } catch (err) {
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const validation = validateUpdateUser(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0] || "Invalid user update data.",
        errors: validation.errors,
      });
    }
    const user = await usersService.updateUser(req.params.id, req.body, req.user);
    res.json({
      success: true,
      user,
      data: user,
    });
  } catch (err) {
    next(err);
  }
}

async function updateUserRole(req, res, next) {
  try {
    const validation = validateUpdateRole(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0] || "Invalid role data.",
        errors: validation.errors,
      });
    }
    const user = await usersService.updateUserRole(req.params.id, req.body.role, req.user);
    res.json({
      success: true,
      message: "User role updated successfully.",
      user,
    });
  } catch (err) {
    next(err);
  }
}

async function updateUserTenant(req, res, next) {
  try {
    const user = await usersService.updateUserTenant(req.params.id, req.body, req.user);
    res.json({
      success: true,
      message: "User tenant association updated successfully.",
      user,
    });
  } catch (err) {
    next(err);
  }
}

async function updateUserStatus(req, res, next) {
  try {
    const validation = validateUpdateStatus(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0] || "Invalid status data.",
        errors: validation.errors,
      });
    }
    const user = await usersService.updateUserStatus(req.params.id, req.body, req.user);
    res.json({
      success: true,
      message: "User status updated successfully.",
      user,
    });
  } catch (err) {
    next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    const result = await usersService.deleteUser(req.params.id, req.user);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getRolesAndPermissions(req, res, next) {
  try {
    const result = await usersService.getRolesAndPermissions();
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getRoles(req, res, next) {
  try {
    const result = await usersService.getRoles(req.user);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function createRole(req, res, next) {
  try {
    const result = await usersService.createRole(req.body, req.user);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function updateRole(req, res, next) {
  try {
    const result = await usersService.updateRole(req.params.id, req.body, req.user);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function deleteRole(req, res, next) {
  try {
    const result = await usersService.deleteRole(req.params.id, req.user);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserRole,
  updateUserTenant,
  updateUserStatus,
  deleteUser,
  getRolesAndPermissions,
  getRoles,
  createRole,
  updateRole,
  deleteRole,
};

