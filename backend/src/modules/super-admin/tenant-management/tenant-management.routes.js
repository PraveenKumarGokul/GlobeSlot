const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const tenantManagementController = require("./tenant-management.controller");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"));

router.get("/", tenantManagementController.getTenants);
router.post("/", tenantManagementController.createTenant);
router.get("/:id", tenantManagementController.getTenantById);
router.put("/:id", tenantManagementController.updateTenant);
router.delete("/:id", tenantManagementController.deleteTenant);

module.exports = router;

