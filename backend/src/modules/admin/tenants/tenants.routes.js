const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const tenantsController = require("./tenants.controller");

const router = express.Router();

router.use(firebaseAuthMiddleware);

router.get("/", tenantsController.getTenants);
router.post("/", tenantsController.createTenant);
router.get("/:id", tenantsController.getTenantById);
router.put("/:id", tenantsController.updateTenant);

module.exports = router;

