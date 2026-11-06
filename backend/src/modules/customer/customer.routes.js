const { Router } = require("express");
const firebaseAuthMiddleware = require("../../middlewares/firebase-auth.middleware");
const customerController = require("./customer.controller");

const router = Router();

router.get("/categories", customerController.getCategories);
router.get("/providers", customerController.getProviders);
router.get("/branches", customerController.getProviders);
router.get("/businesses", customerController.getProviders);
router.get("/services", customerController.getServices);
router.get("/staff", customerController.getStaff);
router.get("/availability/dates", customerController.getAvailableDates);
router.get("/available-dates", customerController.getAvailableDates);
router.get("/availability/slots", customerController.getAvailableTimeSlots);
router.get("/available-slots", customerController.getAvailableTimeSlots);

router.get("/appointments", firebaseAuthMiddleware, customerController.getCustomerAppointments);
router.get("/appointments/:id", firebaseAuthMiddleware, customerController.getCustomerAppointmentById);
router.post("/appointments", firebaseAuthMiddleware, customerController.createAppointmentBooking);

module.exports = router;
