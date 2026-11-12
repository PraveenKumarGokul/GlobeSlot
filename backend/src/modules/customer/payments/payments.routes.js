const { Router } = require("express");
const paymentsController = require("./payments.controller");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");

const router = Router();

router.use(firebaseAuthMiddleware);

router.get("/history", paymentsController.getPaymentHistory);
router.get("/:id", paymentsController.getPaymentById);
router.post("/retry", paymentsController.retryPayment);
router.post("/checkout", paymentsController.retryPayment);

module.exports = router;

