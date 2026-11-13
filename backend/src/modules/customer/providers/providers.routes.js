const { Router } = require("express");
const providersController = require("./providers.controller");

const router = Router();

router.get("/", providersController.getProviders);
router.get("/:id", providersController.getProviderById);

module.exports = router;
