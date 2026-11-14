const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const controller = require("./appointments.controller");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("ADMIN", "SUPER_ADMIN"));

router.get("/stats", controller.getStats);
router.get("/summary", controller.getStats);
router.get("/", controller.getAppointments);
router.get("/:id", controller.getAppointmentById);

module.exports = router;
