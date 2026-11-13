const { Router } = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const tenantContextMiddleware = require("../../../middlewares/tenant-context.middleware");
const assignedServicesController = require("./assigned-services.controller");
const assignedServicesValidation = require("./assigned-services.validation");

const router = Router();

router.use(
  firebaseAuthMiddleware,
  firebaseAuthMiddleware.requireRoles("STAFF", "BUSINESS", "ADMIN", "SUPER_ADMIN"),
  tenantContextMiddleware
);

router.get("/", assignedServicesValidation.validateAssignedServicesQuery, assignedServicesController.getAssignedServices);
router.get("/:id", assignedServicesController.getAssignedServiceById);

module.exports = router;

