const { Router } = require("express");
const appointmentsRoutes = require("./appointments/appointments.routes");
const scheduleRoutes = require("./schedule/schedule.routes");
const notificationsRoutes = require("./notifications/notifications.routes");

const router = Router();

router.use("/appointments", appointmentsRoutes);
router.use("/schedule", scheduleRoutes);
router.use("/availability", scheduleRoutes);
router.use("/notifications", notificationsRoutes);

module.exports = router;
