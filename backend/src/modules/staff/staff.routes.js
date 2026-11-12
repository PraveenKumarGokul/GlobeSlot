const { Router } = require("express");
const appointmentsRoutes = require("./appointments/appointments.routes");
const scheduleRoutes = require("./schedule/schedule.routes");

const router = Router();

router.use("/appointments", appointmentsRoutes);
router.use("/schedule", scheduleRoutes);
router.use("/availability", scheduleRoutes);

module.exports = router;
