const { Router } = require("express");
const settingsController = require("./settings.controller");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");

const router = Router();

router.use(firebaseAuthMiddleware);

router.get("/", settingsController.getSettings);
router.put("/", settingsController.updateSettings);
router.post("/change-password", settingsController.changePassword);
router.post("/deactivate", settingsController.deactivateAccount);
router.post("/delete-account", settingsController.deleteAccount);

module.exports = router;

