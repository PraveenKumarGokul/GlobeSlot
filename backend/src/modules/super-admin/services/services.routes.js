const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const controller = require("./services.controller");
const validation = require("./services.validation");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"));

router.get("/stats", controller.getStats);
router.get("/", controller.getServices);
router.get("/:id", controller.getServiceById);
router.post("/", validation.validateCreateService, controller.createService);
router.put("/:id", validation.validateUpdateService, controller.updateService);
router.patch("/:id", validation.validateUpdateService, controller.updateService);
router.patch("/:id/status", controller.updateStatus);
router.delete("/:id", controller.deleteService);

module.exports = router;

