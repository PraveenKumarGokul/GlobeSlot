const { Router } = require("express");
const browseServicesController = require("./browse-services.controller");

const router = Router();

router.get("/categories", browseServicesController.getCategories);
router.get("/branches", browseServicesController.getBranches);
router.get("/branches/:id", browseServicesController.getBranchById);
router.get("/services", browseServicesController.getServices);
router.get("/services/:id", browseServicesController.getServiceById);

router.get("/", browseServicesController.getServices);
router.get("/:id", browseServicesController.getServiceById);

module.exports = router;

