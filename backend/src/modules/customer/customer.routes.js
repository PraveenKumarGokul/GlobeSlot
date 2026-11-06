const { Router } = require("express");
const appointmentsRoutes = require("./appointments/appointments.routes");
const dashboardRoutes = require("./dashboard/dashboard.routes");
const appointmentsController = require("./appointments/appointments.controller");
const firebaseAuthMiddleware = require("../../middlewares/firebase-auth.middleware");

const router = Router();

router.use("/dashboard", dashboardRoutes);
router.use("/appointments", appointmentsRoutes);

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

module.exports = router;
