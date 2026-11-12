const { Router } = require("express");
const appointmentsRoutes = require("./appointments/appointments.routes");

const router = Router();

router.use("/appointments", appointmentsRoutes);

module.exports = router;
