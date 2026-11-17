async function multipartImageMiddleware(req, res, next) {
  const contentType = req.headers["content-type"] || "";
  if (!contentType.includes("multipart/form-data")) {
    return next();
  }

  try {
    const webReq = new Request("http://localhost" + req.url, {
      method: req.method,
      headers: req.headers,
      body: req,
      duplex: "half",
    });

    const fd = await webReq.formData();
    req.body = req.body || {};

    for (const [key, value] of fd.entries()) {
      if (typeof value === "object" && value && typeof value.arrayBuffer === "function") {
        const buf = Buffer.from(await value.arrayBuffer());
        req.file = {
          buffer: buf,
          originalname: value.name,
          mimetype: value.type || "application/octet-stream",
          size: buf.length,
        };
        req.body.buffer = buf;
        req.body.image = buf.toString("base64");
        req.body.originalFilename = value.name;
        req.body.mimeType = value.type;
      } else {
        req.body[key] = value;
      }
    }

    return next();
  } catch (error) {
    return next(error);
  }
}

function validateImageUploadBody(req, res, next) {
  const { image, buffer } = req.body || {};
  if (!image && !buffer) {
    const error = new Error("The 'image' field is required and must contain Base64 encoded image data or a file upload.");
    error.statusCode = 400;
    return next(error);
  }

  if (image && (typeof image !== "string" || image.trim().length === 0)) {
    const error = new Error("The 'image' field must be a non-empty string.");
    error.statusCode = 400;
    return next(error);
  }

  if (image && image.length > 15 * 1024 * 1024) {
    const error = new Error("Uploaded payload is too large. Image must be smaller than 5MB decoded.");
    error.statusCode = 400;
    return next(error);
  }

  return next();
}

function validateImageUpdateBody(req, res, next) {
  const { image, buffer, originalFilename, category, entityType, entityId } = req.body || {};
  if (!image && !buffer && !originalFilename && category === undefined && entityType === undefined && entityId === undefined) {
    const error = new Error("At least one field to update must be provided.");
    error.statusCode = 400;
    return next(error);
  }

  if (image && (typeof image !== "string" || image.trim().length === 0)) {
    const error = new Error("The 'image' field must be a valid Base64 string.");
    error.statusCode = 400;
    return next(error);
  }

  return next();
}

module.exports = {
  multipartImageMiddleware,
  validateImageUploadBody,
  validateImageUpdateBody,
};
