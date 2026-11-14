const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const controller = require("./announcements.controller");
const {
  validateCreateAnnouncement,
  validateUpdateAnnouncement,
  validateAnnouncementId,
} = require("./announcements.validation");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("ADMIN", "SUPER_ADMIN"));

router.get("/stats", controller.getAnnouncementStats);
router.get("/summary", controller.getAnnouncementStats);
router.get("/tenants", controller.getAvailableTenants);
router.get("/:id", validateAnnouncementId, controller.getAnnouncementById);
router.get("/", controller.getAnnouncements);

router.post("/", validateCreateAnnouncement, controller.createAnnouncement);
router.put("/:id", validateAnnouncementId, validateUpdateAnnouncement, controller.updateAnnouncement);
router.patch("/:id", validateAnnouncementId, validateUpdateAnnouncement, controller.updateAnnouncement);
router.patch("/:id/toggle-archive", validateAnnouncementId, controller.toggleArchiveAnnouncement);
router.patch("/:id/archive", validateAnnouncementId, controller.toggleArchiveAnnouncement);
router.patch("/:id/publish", validateAnnouncementId, controller.publishAnnouncement);
router.delete("/:id", validateAnnouncementId, controller.deleteAnnouncement);

module.exports = router;
