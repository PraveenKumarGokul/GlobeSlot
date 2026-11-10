const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const controller = require("./appointments.controller");
const validation = require("./appointments.validation");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"));

router.get("/stats", controller.getStats);
router.get("/", controller.getAppointments);
router.get("/:id", controller.getAppointmentById);
router.patch("/:id/status", validation.validateUpdateStatus, controller.updateStatus);
router.post("/:id/cancel", validation.validateCancel, controller.cancelAppointment);

module.exports = router;

