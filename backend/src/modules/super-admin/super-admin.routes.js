const express = require("express");
const dashboardRoutes = require("./dashboard/dashboard.routes");
const tenantManagementRoutes = require("./tenant-management/tenant-management.routes");
const adminsRoutes = require("./admins/admins.routes");
const usersRoutes = require("./users/users.routes");

const router = express.Router();

router.use("/dashboard", dashboardRoutes);
router.use("/admins", adminsRoutes);
router.use("/admin-management", adminsRoutes);
router.use("/users", usersRoutes);
router.use("/user-management", usersRoutes);
router.use("/roles", usersRoutes);
router.use("/roles-permissions", usersRoutes);
router.use("/tenants", tenantManagementRoutes);
router.use("/tenant-management", tenantManagementRoutes);

module.exports = router;
