const express = require("express");
const reportsController = require("./reports.controller");
const reportsValidation = require("./reports.validation");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"));

router.get(
  "/export",
  reportsValidation.validateReportsQuery,
  reportsController.exportAnalytics
);

router.get(
  "/analytics",
  reportsValidation.validateReportsQuery,
  reportsController.getAnalytics
);

router.get(
  "/",
  reportsValidation.validateReportsQuery,
  reportsController.getAnalytics
);

module.exports = router;
