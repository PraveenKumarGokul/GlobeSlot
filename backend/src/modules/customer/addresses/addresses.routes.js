const { Router } = require("express");
const addressesController = require("./addresses.controller");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");

const router = Router();

router.use(firebaseAuthMiddleware);

router.get("/", addressesController.getAddresses);
router.post("/", addressesController.createAddress);
router.get("/:id", addressesController.getAddressById);
router.put("/:id", addressesController.updateAddress);
router.patch("/:id/default", addressesController.setDefaultAddress);
router.delete("/:id", addressesController.deleteAddress);

module.exports = router;
