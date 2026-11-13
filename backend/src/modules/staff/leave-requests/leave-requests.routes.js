const { Router } = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const tenantContextMiddleware = require("../../../middlewares/tenant-context.middleware");
const leaveRequestsController = require("./leave-requests.controller");
const leaveRequestsValidation = require("./leave-requests.validation");

const router = Router();

router.use(
  firebaseAuthMiddleware,
  firebaseAuthMiddleware.requireRoles("STAFF", "BUSINESS", "ADMIN", "SUPER_ADMIN"),
  tenantContextMiddleware
);

router.get("/", leaveRequestsController.getLeaveRequests);
router.get("/:id", leaveRequestsController.getLeaveRequestById);
router.post("/", leaveRequestsValidation.validateCreateLeaveRequest, leaveRequestsController.applyLeave);
router.post("/:id/withdraw", leaveRequestsController.withdrawLeave);
router.delete("/:id", leaveRequestsController.withdrawLeave);

module.exports = router;

