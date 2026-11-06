const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const adminsController = require("./admins.controller");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"));

router.get("/", adminsController.getAdmins);
router.post("/", adminsController.createAdmin);
router.get("/:id", adminsController.getAdminById);
router.put("/:id", adminsController.updateAdmin);
router.patch("/:id/status", adminsController.updateAdminStatus);
router.put("/:id/status", adminsController.updateAdminStatus);
router.put("/:id/tenants", adminsController.reassignTenants);
router.put("/:id/permissions", adminsController.updatePermissions);
router.post("/:id/reset-password", adminsController.resetPassword);
router.delete("/:id", adminsController.deleteAdmin);

module.exports = router;

