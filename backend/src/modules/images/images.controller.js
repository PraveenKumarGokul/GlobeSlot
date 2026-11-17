const imagesService = require("./images.service");

async function uploadImage(req, res, next) {
  try {
    const result = await imagesService.uploadImage({
      user: req.user,
      payload: req.body,
    });
    return res.status(201).json({
      success: true,
      data: result,
      message: "Image uploaded and stored successfully.",
    });
  } catch (error) {
    return next(error);
  }
}

async function getImageById(req, res, next) {
  try {
    const { id } = req.params;
    const includeBase64 = req.query.includeBase64 !== "false";
    const result = await imagesService.getImageById(id, req.user, { includeBase64 });
    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

async function getRawImageById(req, res, next) {
  try {
    const { id } = req.params;
    const { buffer, mimeType, filename } = await imagesService.getRawImageById(id, req.user);
    res.setHeader("Content-Type", mimeType);
    res.setHeader("Content-Length", buffer.length);
    res.setHeader("Content-Disposition", `inline; filename="${filename}"`);
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.end(buffer);
  } catch (error) {
    return next(error);
  }
}

async function getImagesByEntity(req, res, next) {
  try {
    const { entityType, entityId } = req.params;
    const { category, includeBase64 = "false" } = req.query;
    const result = await imagesService.getImagesByEntity({
      entityType,
      entityId,
      category,
      user: req.user,
      options: { includeBase64: includeBase64 === "true" },
    });
    return res.json({
      success: true,
      data: result,
      total: result.length,
    });
  } catch (error) {
    return next(error);
  }
}

async function listImages(req, res, next) {
  try {
    const result = await imagesService.listImages({
      user: req.user,
      query: req.query,
      options: { includeBase64: req.query.includeBase64 === "true" },
    });
    return res.json({
      success: true,
      data: result.images,
      total: result.total,
      page: result.page,
      limit: result.limit,
    });
  } catch (error) {
    return next(error);
  }
}

async function updateImage(req, res, next) {
  try {
    const { id } = req.params;
    const result = await imagesService.updateImage(id, {
      user: req.user,
      payload: req.body,
    });
    return res.json({
      success: true,
      data: result,
      message: "Image updated successfully.",
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteImage(req, res, next) {
  try {
    const { id } = req.params;
    const result = await imagesService.deleteImage(id, req.user);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  uploadImage,
  getImageById,
  getRawImageById,
  getImagesByEntity,
  listImages,
  updateImage,
  deleteImage,
};
