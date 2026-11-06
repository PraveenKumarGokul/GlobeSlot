const { Router } = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const appointmentsController = require("./appointments.controller");

const router = Router();

router.get("/categories", appointmentsController.getCategories);
router.get("/providers", appointmentsController.getProviders);
router.get("/branches", appointmentsController.getProviders);
router.get("/businesses", appointmentsController.getProviders);
router.get("/services", appointmentsController.getServices);
router.get("/staff", appointmentsController.getStaff);
router.get("/availability/dates", appointmentsController.getAvailableDates);
router.get("/available-dates", appointmentsController.getAvailableDates);
router.get("/availability/slots", appointmentsController.getAvailableTimeSlots);
router.get("/available-slots", appointmentsController.getAvailableTimeSlots);

router.get("/", firebaseAuthMiddleware, appointmentsController.getCustomerAppointments);
router.get("/:id", firebaseAuthMiddleware, appointmentsController.getCustomerAppointmentById);
router.post("/", firebaseAuthMiddleware, appointmentsController.createAppointmentBooking);
router.put("/:id", firebaseAuthMiddleware, appointmentsController.rescheduleAppointment);
router.post("/:id/reschedule", firebaseAuthMiddleware, appointmentsController.rescheduleAppointment);
router.patch("/:id/status", firebaseAuthMiddleware, appointmentsController.updateAppointmentStatus);
router.post("/:id/cancel", firebaseAuthMiddleware, appointmentsController.cancelAppointment);
router.delete("/:id", firebaseAuthMiddleware, appointmentsController.cancelAppointment);

module.exports = router;

