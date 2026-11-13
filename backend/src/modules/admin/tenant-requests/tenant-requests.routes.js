const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const tenantRequestsController = require("./tenant-requests.controller");

const router = express.Router();

router.use(firebaseAuthMiddleware);

router.get("/", tenantRequestsController.getRequests);
router.get("/:id", tenantRequestsController.getRequestById);
router.post("/:id/approve", tenantRequestsController.approveRequest);
router.post("/:id/reject", tenantRequestsController.rejectRequest);

module.exports = router;

