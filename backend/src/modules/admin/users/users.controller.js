const usersService = require("./users.service");

async function getUsers(req, res, next) {
  try {
    const result = await usersService.getUsers(req.user, req.query);
    res.json(result);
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
      data: user
    });
  } catch (err) {
    next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const user = await usersService.createUser(req.body, req.user);
    res.status(201).json({
      success: true,
      user,
      data: user
    });
  } catch (err) {
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const user = await usersService.updateUser(req.params.id, req.body, req.user);
    res.json({
      success: true,
      user,
      data: user
    });
  } catch (err) {
    next(err);
  }
}

async function updateUserStatus(req, res, next) {
  try {
    const user = await usersService.updateUserStatus(req.params.id, req.body, req.user);
    res.json({
      success: true,
      message: "User status updated successfully.",
      user,
      data: user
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

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserStatus,
  deleteUser
};

