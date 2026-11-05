const { Router } = require("express");
const firebaseAuthMiddleware = require("../../middlewares/firebase-auth.middleware");
const tenantContextMiddleware = require("../../middlewares/tenant-context.middleware");
const staffController = require("./staff.controller");

const router = Router();

router.use(
  firebaseAuthMiddleware,
  firebaseAuthMiddleware.requireRoles("STAFF", "BUSINESS", "ADMIN", "SUPER_ADMIN"),
  tenantContextMiddleware
);

router.get("/appointments", staffController.getAppointments);
router.get("/appointments/:id", staffController.getAppointmentById);
router.put("/appointments/:id", staffController.updateAppointment);
router.patch("/appointments/:id", staffController.updateAppointment);
router.patch("/appointments/:id/status", staffController.updateAppointmentStatus);
router.post("/appointments/:id/reschedule", staffController.rescheduleAppointment);
router.post("/appointments/:id/cancel", staffController.cancelAppointment);
router.delete("/appointments/:id", staffController.cancelAppointment);

router.get("/:id", staffController.getAppointmentById);
router.put("/:id", staffController.updateAppointment);
router.patch("/:id", staffController.updateAppointment);
router.patch("/:id/status", staffController.updateAppointmentStatus);
router.post("/:id/reschedule", staffController.rescheduleAppointment);
router.post("/:id/cancel", staffController.cancelAppointment);
router.delete("/:id", staffController.cancelAppointment);
router.get("/", staffController.getAppointments);

module.exports = router;
