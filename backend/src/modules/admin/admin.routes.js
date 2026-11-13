const express = require("express");
const tenantsRoutes = require("./tenants/tenants.routes");
const notificationsRoutes = require("./notifications/notifications.routes");

const router = express.Router();

router.use("/tenants", tenantsRoutes);
router.use("/notifications", notificationsRoutes);

module.exports = router;

