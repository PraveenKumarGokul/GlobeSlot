const express = require("express");
const tenantsRoutes = require("./tenants/tenants.routes");
const notificationsRoutes = require("./notifications/notifications.routes");
const tenantRequestsRoutes = require("./tenant-requests/tenant-requests.routes");
const usersRoutes = require("./users/users.routes");

const router = express.Router();

router.use("/tenants", tenantsRoutes);
router.use("/notifications", notificationsRoutes);
router.use("/tenant-requests", tenantRequestsRoutes);
router.use("/users", usersRoutes);

module.exports = router;
