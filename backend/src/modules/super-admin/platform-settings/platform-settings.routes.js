const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const platformSettingsController = require("./platform-settings.controller");
const platformSettingsValidation = require("./platform-settings.validation");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"));

router.get("/", platformSettingsController.getSettings);
router.put(
  "/",
  platformSettingsValidation.validateUpdatePlatformSettings,
  platformSettingsController.updateSettings
);
router.patch(
  "/",
  platformSettingsValidation.validateUpdatePlatformSettings,
  platformSettingsController.updateSettings
);
router.post("/reset", platformSettingsController.resetSettings);
router.post("/purge-cache", platformSettingsController.purgeCache);

module.exports = router;

