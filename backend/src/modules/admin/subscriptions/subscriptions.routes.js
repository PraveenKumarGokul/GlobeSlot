const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const controller = require("./subscriptions.controller");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("ADMIN", "SUPER_ADMIN"));

router.get("/summary", controller.getSummary);
router.get("/stats", controller.getSummary);
router.get("/", controller.getSubscriptions);
router.get("/:id", controller.getSubscriptionById);
router.post("/:id/request-plan-change", controller.requestPlanChange);

module.exports = router;
