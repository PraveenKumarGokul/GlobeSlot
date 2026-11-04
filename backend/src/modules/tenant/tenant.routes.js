const { Router } = require("express");
const firebaseAuthMiddleware = require("../../middlewares/firebase-auth.middleware");
const tenantContextMiddleware = require("../../middlewares/tenant-context.middleware");
const tenantController = require("./tenant.controller");
const billingController = require("./billing.controller");
const availabilityController = require("./availability.controller");
const branchController = require("./branch.controller");
const activityController = require("./activity.controller");
const assignmentController = require("./assignment.controller");

const router = Router();
router.use(firebaseAuthMiddleware, tenantContextMiddleware);

router.get("/tenant", tenantController.getWorkspace);
router.get("/appointments", tenantController.getAppointments);
router.patch("/appointments/:id/status", tenantController.updateAppointmentStatus);
router.patch("/appointments/:id/staff", assignmentController.assignAppointmentStaff);
router.get("/services", tenantController.getServices);
router.patch("/services/:id/status", tenantController.updateServiceStatus);
router.get("/staff", tenantController.getStaff);
router.put("/staff/:id/services", assignmentController.updateStaffServices);
router.get("/branches", branchController.getBranches);
router.put("/branches/:id/hours", branchController.saveOperatingHours);
router.post("/branches/:id/closures", branchController.createClosure);
router.delete("/branches/:id/closures/:closureId", branchController.deleteClosure);
router.get("/activity", activityController.getActivity);
router.get("/availability", availabilityController.getAvailability);
router.put("/availability", availabilityController.saveAvailability);
router.get("/availability/time-off", availabilityController.getTimeOff);
router.post("/availability/time-off", availabilityController.createTimeOff);
router.post("/availability/time-off/:id/cancel", availabilityController.cancelTimeOff);
router.get("/billing/plans", billingController.getPlans);
router.post("/billing/checkout", billingController.createCheckout);
router.post("/billing/verify", billingController.verifyRazorpayCheckout);
router.get("/billing", tenantController.getBilling);
router.get("/payments/history", tenantController.getPaymentHistory);

module.exports = router;
