const { Router } = require("express");
const prisma = require("../lib/prisma");
const authRoutes = require("../modules/auth/auth.routes");
const tenantRoutes = require("../modules/tenant/tenant.routes");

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
router.use(tenantRoutes);

module.exports = router;
