const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const profileController = require("./profile.controller");
const profileValidation = require("./profile.validation");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("SUPER_ADMIN", "ADMIN"));

router.get("/", profileController.getProfile);
router.put("/", profileValidation.validateUpdateProfile, profileController.updateProfile);
router.patch("/", profileValidation.validateUpdateProfile, profileController.updateProfile);
router.post("/change-password", profileValidation.validateChangePassword, profileController.changePassword);
router.delete("/sessions/:sessionId", profileController.endAdministrativeSession);

module.exports = router;

