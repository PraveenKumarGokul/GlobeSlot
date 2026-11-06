const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const usersController = require("./users.controller");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("SUPER_ADMIN", "ADMIN"));

router.get("/meta", usersController.getRolesAndPermissions);
router.get("/roles-permissions", usersController.getRolesAndPermissions);
router.get("/roles", usersController.getRoles);
router.post("/roles", usersController.createRole);
router.put("/roles/:id", usersController.updateRole);
router.delete("/roles/:id", usersController.deleteRole);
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

