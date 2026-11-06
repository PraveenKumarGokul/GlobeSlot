const { Router } = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const tenantContextMiddleware = require("../../../middlewares/tenant-context.middleware");
const appointmentsController = require("./appointments.controller");

const router = Router();

router.use(
  firebaseAuthMiddleware,
  firebaseAuthMiddleware.requireRoles("STAFF", "BUSINESS", "ADMIN", "SUPER_ADMIN"),
  tenantContextMiddleware
);

router.get("/", appointmentsController.getAppointments);
router.get("/:id", appointmentsController.getAppointmentById);
router.put("/:id", appointmentsController.updateAppointment);
router.patch("/:id", appointmentsController.updateAppointment);
router.patch("/:id/status", appointmentsController.updateAppointmentStatus);
router.post("/:id/reschedule", appointmentsController.rescheduleAppointment);
router.post("/:id/cancel", appointmentsController.cancelAppointment);
router.delete("/:id", appointmentsController.cancelAppointment);

module.exports = router;

