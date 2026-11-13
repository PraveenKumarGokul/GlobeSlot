const { Router } = require("express");
const savedProvidersController = require("./saved-providers.controller");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");

const router = Router();

router.use(firebaseAuthMiddleware);

router.use((req, res, next) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "USER" && role !== "") {
    const error = new Error("Customer authorization required.");
    error.statusCode = 403;
    return next(error);
  }
  return next();
});

router.get("/", savedProvidersController.getSaved);
router.put("/", savedProvidersController.syncSaved);
router.post("/:providerId", savedProvidersController.addSaved);
router.delete("/:providerId", savedProvidersController.removeSaved);

module.exports = router;
