const { Router } = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const dashboardController = require("./dashboard.controller");

const router = Router();

router.get("/", firebaseAuthMiddleware, dashboardController.getDashboardOverview);
router.get("/overview", firebaseAuthMiddleware, dashboardController.getDashboardOverview);
router.get("/stats", firebaseAuthMiddleware, dashboardController.getDashboardStats);
router.get("/upcoming", firebaseAuthMiddleware, dashboardController.getUpcomingAppointments);
router.get("/payments", firebaseAuthMiddleware, dashboardController.getPaymentSummary);

module.exports = router;

