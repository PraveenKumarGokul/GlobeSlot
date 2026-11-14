const { Router } = require("express");
const controller = require("./notifications.controller");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");

const router = Router();

router.use(firebaseAuthMiddleware);

router.get("/", controller.listNotifications);
router.get("/stream", controller.streamNotifications);
router.post("/admin-activity", controller.createAdminActivityNotification);
router.put("/read", controller.markAllNotificationsAsRead);
router.patch("/:id/read", controller.markNotificationAsRead);
router.delete("/:id", controller.deleteNotification);

module.exports = router;
