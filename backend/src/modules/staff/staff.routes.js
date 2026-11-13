const { Router } = require("express");
const dashboardRoutes = require("./dashboard/dashboard.routes");
const appointmentsRoutes = require("./appointments/appointments.routes");
const scheduleRoutes = require("./schedule/schedule.routes");
const availabilityRoutes = require("./availability/availability.routes");
const notificationsRoutes = require("./notifications/notifications.routes");
const leaveRequestsRoutes = require("./leave-requests/leave-requests.routes");
const assignedServicesRoutes = require("./assigned-services/assigned-services.routes");
const performanceRoutes = require("./performance/performance.routes");
const profileRoutes = require("./profile/profile.routes");

const router = Router();

router.use("/dashboard", dashboardRoutes);
router.use("/appointments", appointmentsRoutes);
router.use("/schedule", scheduleRoutes);
router.use("/availability", availabilityRoutes);
router.use("/notifications", notificationsRoutes);
router.use("/leave-requests", leaveRequestsRoutes);
router.use("/assigned-services", assignedServicesRoutes);
router.use("/performance", performanceRoutes);
router.use("/profile", profileRoutes);

module.exports = router;
