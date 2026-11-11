const express = require("express");
const systemMonitoringController = require("./system-monitoring.controller");
const systemMonitoringValidation = require("./system-monitoring.validation");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("SUPER_ADMIN", "ADMIN"));

router.get("/telemetry", systemMonitoringController.getTelemetry);
router.get(
  "/appointments",
  systemMonitoringValidation.validateSystemMonitoringQuery,
  systemMonitoringController.getAppointments
);
router.get("/", systemMonitoringController.getTelemetry);

module.exports = router;

