const { Router } = require("express");
const addressesController = require("./addresses.controller");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");

const router = Router();

router.use(firebaseAuthMiddleware);

router.use((req, res, next) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "USER" && role !== "" && role !== "SUPER_ADMIN") {
    const error = new Error("Customer authorization required.");
    error.statusCode = 403;
    return next(error);
  }
  return next();
});

router.get("/", addressesController.getAddresses);
router.post("/", addressesController.createAddress);
router.get("/:id", addressesController.getAddressById);
router.put("/:id", addressesController.updateAddress);
router.patch("/:id/default", addressesController.setDefaultAddress);
router.delete("/:id", addressesController.deleteAddress);

module.exports = router;
