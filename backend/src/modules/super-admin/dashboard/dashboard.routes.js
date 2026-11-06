const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const dashboardController = require("./dashboard.controller");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"));

router.get("/", dashboardController.getDashboard);
router.patch("/tenants/:id/status", dashboardController.updateTenantStatus);
router.post("/tenants/:id/approve", dashboardController.approveTenant);
router.post("/tenants/:id/reject", dashboardController.rejectTenant);

module.exports = router;
