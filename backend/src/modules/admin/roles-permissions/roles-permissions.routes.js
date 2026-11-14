const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const rolesPermissionsController = require("./roles-permissions.controller");

const router = express.Router();

router.use(firebaseAuthMiddleware);

router.get("/overview", rolesPermissionsController.getOverview);
router.get("/modules", rolesPermissionsController.getModules);
router.get("/roles/:id", rolesPermissionsController.getRoleDetails);
router.get("/:id", rolesPermissionsController.getRoleDetails);
router.get("/", rolesPermissionsController.getOverview);

module.exports = router;
