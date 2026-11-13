const { Router } = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const tenantContextMiddleware = require("../../../middlewares/tenant-context.middleware");
const scheduleController = require("../schedule/schedule.controller");
const scheduleValidation = require("../schedule/schedule.validation");

const router = Router();

router.use(
  firebaseAuthMiddleware,
  firebaseAuthMiddleware.requireRoles("STAFF", "BUSINESS", "ADMIN", "SUPER_ADMIN"),
  tenantContextMiddleware
);

router.get("/", scheduleController.getSchedule);
router.put("/", scheduleValidation.validateUpdateSchedule, scheduleController.updateSchedule);
router.post("/block", scheduleValidation.validateBlockTime, scheduleController.blockTime);

module.exports = router;

