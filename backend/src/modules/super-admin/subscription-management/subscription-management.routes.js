const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const subController = require("./subscription-management.controller");
const subValidation = require("./subscription-management.validation");

const router = express.Router();

router.use(firebaseAuthMiddleware);

router.get("/", subController.getSubscriptions);
router.get("/:id", subController.getSubscriptionById);

router.put(
  "/:id",
  firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"),
  subValidation.validateUpdateSubscription,
  subController.updateSubscription
);

router.post(
  "/:id/change-plan",
  firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"),
  subValidation.validateChangePlan,
  subController.changePlan
);

router.post(
  "/:id/renew",
  firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"),
  subValidation.validateRenewSubscription,
  subController.renewSubscription
);

router.post(
  "/:id/cancel",
  firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"),
  subValidation.validateCancelSubscription,
  subController.cancelSubscription
);

router.patch(
  "/:id/auto-renew",
  firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"),
  subController.toggleAutoRenew
);

module.exports = router;

