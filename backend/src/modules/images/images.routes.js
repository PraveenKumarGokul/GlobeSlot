const { Router } = require("express");
const imagesController = require("./images.controller");
const { multipartImageMiddleware, validateImageUploadBody, validateImageUpdateBody } = require("./images.validation");
const firebaseAuthMiddleware = require("../../middlewares/firebase-auth.middleware");

const router = Router();

router.get("/:id/raw", imagesController.getRawImageById);

router.use(firebaseAuthMiddleware);

router.post("/", multipartImageMiddleware, validateImageUploadBody, imagesController.uploadImage);
router.get("/", imagesController.listImages);
router.get("/:id/url", imagesController.getImageUrl);
router.get("/:id/content", imagesController.getImageContent);
router.get("/:id", imagesController.getImageById);
router.get("/entity/:entityType/:entityId", imagesController.getImagesByEntity);
router.put("/:id", multipartImageMiddleware, validateImageUpdateBody, imagesController.updateImage);
router.delete("/:id", imagesController.deleteImage);

module.exports = router;
