const express = require("express");
const tenantManagementRoutes = require("./tenant-management/tenant-management.routes");

const router = express.Router();

router.use("/tenants", tenantManagementRoutes);
router.use("/tenant-management", tenantManagementRoutes);

module.exports = router;

