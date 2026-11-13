const { Router } = require("express");
const appointmentsRoutes = require("./appointments/appointments.routes");
const dashboardRoutes = require("./dashboard/dashboard.routes");
const browseServicesRoutes = require("./browse-services/browse-services.routes");
const customerPaymentsRoutes = require("./payments/payments.routes");
const customerNotificationsRoutes = require("./notifications/notifications.routes");
const providersRoutes = require("./providers/providers.routes");
const savedProvidersRoutes = require("./saved-providers/saved-providers.routes");
const addressesRoutes = require("./addresses/addresses.routes");
const settingsRoutes = require("./settings/settings.routes");
const supportRoutes = require("./support/support.routes");
const browseServicesController = require("./browse-services/browse-services.controller");
const appointmentsController = require("./appointments/appointments.controller");

const router = Router();

router.use("/dashboard", dashboardRoutes);
router.use("/appointments", appointmentsRoutes);
router.use("/browse-services", browseServicesRoutes);
router.use("/payments", customerPaymentsRoutes);
router.use("/notifications", customerNotificationsRoutes);
router.use("/saved-providers", savedProvidersRoutes);
router.use("/providers", providersRoutes);
router.use("/addresses", addressesRoutes);
router.use("/settings", settingsRoutes);
router.use("/support", supportRoutes);
router.use("/tickets", supportRoutes);

router.get("/categories", browseServicesController.getCategories);
router.get("/providers", appointmentsController.getProviders);
router.get("/branches", browseServicesController.getBranches);
router.get("/branches/:id", browseServicesController.getBranchById);
router.get("/businesses", appointmentsController.getProviders);
router.get("/services", browseServicesController.getServices);
router.get("/services/:id", browseServicesController.getServiceById);
router.get("/staff", appointmentsController.getStaff);
router.get("/availability/dates", appointmentsController.getAvailableDates);
router.get("/available-dates", appointmentsController.getAvailableDates);
router.get("/availability/slots", appointmentsController.getAvailableTimeSlots);
router.get("/available-slots", appointmentsController.getAvailableTimeSlots);

module.exports = router;
