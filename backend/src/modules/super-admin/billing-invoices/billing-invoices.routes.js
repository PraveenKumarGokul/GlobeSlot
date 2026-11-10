const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const controller = require("./billing-invoices.controller");
const validation = require("./billing-invoices.validation");

const router = express.Router();

router.use(firebaseAuthMiddleware);

router.get("/history", controller.getPaymentHistory);
router.get("/payments/history", controller.getPaymentHistory);
router.get("/outstanding", controller.getOutstandingBalances);
router.get("/overdue", controller.getOverdueInvoices);

router.get("/", controller.getInvoices);
router.get("/:id", controller.getInvoiceById);
router.get("/:id/download", controller.downloadInvoice);

router.post(
  "/",
  firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"),
  validation.validateCreateInvoice,
  controller.createInvoice
);

router.patch(
  "/:id/paid",
  firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"),
  validation.validateMarkPaid,
  controller.markAsPaid
);

router.patch(
  "/:id/status",
  firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"),
  validation.validateUpdateStatus,
  controller.updateInvoiceStatus
);

router.post(
  "/:id/pay",
  firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"),
  validation.validateMarkPaid,
  controller.markAsPaid
);

router.post(
  "/:id/send-receipt",
  firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"),
  controller.sendReceipt
);

module.exports = router;

