const express = require("express");
const tenantsRoutes = require("./tenants/tenants.routes");

const router = express.Router();

router.use("/tenants", tenantsRoutes);

module.exports = router;

