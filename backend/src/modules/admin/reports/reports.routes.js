const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const controller = require("./reports.controller");
const { validateReportsQuery } = require("./reports.validation");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("ADMIN", "SUPER_ADMIN"));

router.get("/analytics", validateReportsQuery, controller.getAnalytics);
router.get("/export", validateReportsQuery, controller.exportAnalytics);
router.get("/summary", controller.getSummary);
router.get("/", validateReportsQuery, controller.getAnalytics);

module.exports = router;
