const { Router } = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const tenantContextMiddleware = require("../../../middlewares/tenant-context.middleware");
const profileController = require("./profile.controller");
const profileValidation = require("./profile.validation");
const profileImageController = require("./profile-image.controller");
const { multipartProfileImageMiddleware } = require("./profile-image.validation");

const router = Router();

router.use(
  firebaseAuthMiddleware,
  firebaseAuthMiddleware.requireRoles("STAFF", "BUSINESS", "ADMIN", "SUPER_ADMIN"),
  tenantContextMiddleware
);

router.get("/", profileController.getProfile);
router.put("/", profileValidation.validateUpdateProfile, profileController.updateProfile);
router.patch("/", profileValidation.validateUpdateProfile, profileController.updateProfile);

// Profile Image Endpoints (S3 Object Storage + Postgres metadata)
router.post("/image", multipartProfileImageMiddleware, profileImageController.uploadProfileImage);
router.get("/image/url", profileImageController.getProfileImageUrl);
router.get("/image/stream", profileImageController.streamProfileImage);
router.delete("/image", profileImageController.deleteProfileImage);
router.post("/image/cleanup", profileImageController.triggerOrphanCleanup);

// Parametric routes for profile ID access by admins/managers
router.get("/:profileId/image/url", profileImageController.getProfileImageUrl);
router.get("/:profileId/image/stream", profileImageController.streamProfileImage);
router.post("/:profileId/image", multipartProfileImageMiddleware, profileImageController.uploadProfileImage);
router.delete("/:profileId/image", profileImageController.deleteProfileImage);

module.exports = router;
