const express = require("express");
const tenantsRoutes = require("./tenants/tenants.routes");
const notificationsRoutes = require("./notifications/notifications.routes");
const tenantRequestsRoutes = require("./tenant-requests/tenant-requests.routes");
const usersRoutes = require("./users/users.routes");
const rolesPermissionsRoutes = require("./roles-permissions/roles-permissions.routes");
const appointmentsRoutes = require("./appointments/appointments.routes");
const subscriptionsRoutes = require("./subscriptions/subscriptions.routes");
const reportsRoutes = require("./reports/reports.routes");
const announcementsRoutes = require("./announcements/announcements.routes");
const supportRoutes = require("./support/support.routes");

const router = express.Router();

router.use("/tenants", tenantsRoutes);
router.use("/notifications", notificationsRoutes);
router.use("/tenant-requests", tenantRequestsRoutes);
router.use("/users", usersRoutes);
router.use("/roles-permissions", rolesPermissionsRoutes);
router.use("/appointments", appointmentsRoutes);
router.use("/subscriptions", subscriptionsRoutes);
router.use("/reports", reportsRoutes);
router.use("/analytics", reportsRoutes);
router.use("/announcements", announcementsRoutes);
router.use("/support", supportRoutes);
router.use("/help-support", supportRoutes);

module.exports = router;
