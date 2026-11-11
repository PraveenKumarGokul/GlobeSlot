const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const announcementsController = require("./announcements.controller");
const announcementsValidation = require("./announcements.validation");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("SUPER_ADMIN"));

router.get("/", announcementsController.getAnnouncements);
router.get("/stats", announcementsController.getAnnouncementStats);
router.get("/tenants", announcementsController.getAvailableTenants);
router.get("/:id", announcementsValidation.validateAnnouncementId, announcementsController.getAnnouncementById);
router.post("/", announcementsValidation.validateCreateAnnouncement, announcementsController.createAnnouncement);
router.put("/:id", announcementsValidation.validateAnnouncementId, announcementsValidation.validateUpdateAnnouncement, announcementsController.updateAnnouncement);
router.patch("/:id", announcementsValidation.validateAnnouncementId, announcementsValidation.validateUpdateAnnouncement, announcementsController.updateAnnouncement);
router.patch("/:id/publish", announcementsValidation.validateAnnouncementId, announcementsController.publishAnnouncement);
router.patch("/:id/deactivate", announcementsValidation.validateAnnouncementId, announcementsController.deactivateAnnouncement);
router.delete("/:id", announcementsValidation.validateAnnouncementId, announcementsController.deleteAnnouncement);

module.exports = router;
