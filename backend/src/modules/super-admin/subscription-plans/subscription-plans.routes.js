const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const planController = require("./subscription-plans.controller");
const planValidation = require("./subscription-plans.validation");

const router = express.Router();

router.use(firebaseAuthMiddleware);

router.get("/", planController.getPlans);
router.get("/:id", planController.getPlanById);

router.post(
  "/",
  firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"),
  planValidation.validateCreatePlan,
  planController.createPlan
);

router.put(
  "/:id",
  firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"),
  planValidation.validateUpdatePlan,
  planController.updatePlan
);

router.patch(
  "/:id/status",
  firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"),
  planController.togglePlanStatus
);

router.delete(
  "/:id",
  firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"),
  planController.deletePlan
);

module.exports = router;

