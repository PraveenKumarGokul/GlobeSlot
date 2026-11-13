const { Router } = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const tenantContextMiddleware = require("../../../middlewares/tenant-context.middleware");
const profileController = require("./profile.controller");
const profileValidation = require("./profile.validation");

const router = Router();

router.use(
  firebaseAuthMiddleware,
  firebaseAuthMiddleware.requireRoles("STAFF", "BUSINESS", "ADMIN", "SUPER_ADMIN"),
  tenantContextMiddleware
);

router.get("/", profileController.getProfile);
router.put("/", profileValidation.validateUpdateProfile, profileController.updateProfile);
router.patch("/", profileValidation.validateUpdateProfile, profileController.updateProfile);

module.exports = router;

