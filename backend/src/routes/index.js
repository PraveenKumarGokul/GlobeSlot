const { Router } = require("express");
const prisma = require("../lib/prisma");
const authRoutes = require("../modules/auth/auth.routes");
const tenantRoutes = require("../modules/tenant/tenant.routes");
const authController = require("../modules/auth/auth.controller");
const firebaseAuthMiddleware = require("../middlewares/firebase-auth.middleware");

const router = Router();

router.get("/health", async (req, res, next) => {
  try {
    await prisma.user.count();
    res.json({ status: "ok", database: "ok" });
  } catch (error) {
    next(error);
  }
});

router.use("/auth", authRoutes);
router.get("/user/me", firebaseAuthMiddleware, authController.me);
router.get("/users/me", firebaseAuthMiddleware, authController.me);
router.get("/profile", firebaseAuthMiddleware, authController.me);
router.use(tenantRoutes);

module.exports = router;
