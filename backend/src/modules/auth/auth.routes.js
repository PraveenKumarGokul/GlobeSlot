const { Router } = require("express");
const authController = require("./auth.controller");
const firebaseAuthMiddleware = require("../../middlewares/firebase-auth.middleware");

const router = Router();

router.get("/config", authController.getConfig);
router.get("/signup-options", authController.getSignupOptions);
router.get("/branding", authController.getPlatformBranding);
router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/sync", firebaseAuthMiddleware, authController.syncUser);
router.post("/firebase", firebaseAuthMiddleware, authController.syncUser);
router.get("/me", firebaseAuthMiddleware, authController.me);
router.get("/user", firebaseAuthMiddleware, authController.me);
router.get("/profile", firebaseAuthMiddleware, authController.me);
router.put("/profile", firebaseAuthMiddleware, authController.updateProfile);
router.get("/admins", firebaseAuthMiddleware, authController.getAdmins);
router.post("/admin", firebaseAuthMiddleware, authController.createAdmin);
router.patch("/admin/:id/status", firebaseAuthMiddleware, authController.updateAdminStatus);
router.put("/admin/:id/status", firebaseAuthMiddleware, authController.updateAdminStatus);
router.delete("/admin/:id", firebaseAuthMiddleware, authController.deleteAdmin);

module.exports = router;
