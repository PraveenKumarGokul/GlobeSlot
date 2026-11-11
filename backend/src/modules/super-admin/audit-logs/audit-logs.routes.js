const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const { validateAuditQuery } = require("./audit-logs.validation");
const auditController = require("./audit-logs.controller");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("SUPER_ADMIN", "ADMIN"));

router.get("/stats", auditController.getAuditStats);
router.get("/export", validateAuditQuery, auditController.exportAuditLogs);
router.get("/:id", auditController.getAuditLogById);
router.get("/", validateAuditQuery, auditController.listAuditLogs);

module.exports = router;
