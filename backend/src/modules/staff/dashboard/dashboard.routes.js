const { Router } = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const tenantContextMiddleware = require("../../../middlewares/tenant-context.middleware");
const dashboardController = require("./dashboard.controller");

const router = Router();

router.use(
  firebaseAuthMiddleware,
  firebaseAuthMiddleware.requireRoles("STAFF", "BUSINESS", "ADMIN", "SUPER_ADMIN"),
  tenantContextMiddleware
);

router.get("/overview", dashboardController.getDashboardOverview);
router.get("/", dashboardController.getDashboardOverview);

module.exports = router;

