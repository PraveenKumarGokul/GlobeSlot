const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const usersController = require("./users.controller");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("SUPER_ADMIN", "ADMIN"));
router.param("id", (req, res, next, id) => {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return res.status(404).json({ success: false, message: "User not found." });
  }
  return next();
});

router.get("/", usersController.getUsers);
router.post("/", usersController.createUser);
router.get("/:id", usersController.getUserById);
router.put("/:id", usersController.updateUser);
router.patch("/:id", usersController.updateUser);
router.put("/:id/role", usersController.updateUserRole);
router.patch("/:id/role", usersController.updateUserRole);
router.put("/:id/tenant", usersController.updateUserTenant);
router.patch("/:id/tenant", usersController.updateUserTenant);
router.patch("/:id/status", usersController.updateUserStatus);
router.put("/:id/status", usersController.updateUserStatus);
router.delete("/:id", usersController.deleteUser);

module.exports = router;

