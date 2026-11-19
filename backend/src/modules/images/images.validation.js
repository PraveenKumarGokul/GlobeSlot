const Busboy = require("@fastify/busboy");
const { MAX_IMAGE_SIZE_BYTES } = require("../../lib/image-storage.utils");

const MAX_MULTIPART_OVERHEAD_BYTES = 64 * 1024;

function requestError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function multipartImageMiddleware(req, res, next) {
  const contentType = req.headers["content-type"] || "";
  if (!contentType.toLowerCase().includes("multipart/form-data")) {
    return next(requestError("Image upload requires multipart/form-data payload with an image file."));
  }

  const contentLength = Number(req.headers["content-length"]);
  if (Number.isFinite(contentLength) && contentLength > MAX_IMAGE_SIZE_BYTES + MAX_MULTIPART_OVERHEAD_BYTES) {
    return next(requestError("Image uploads must be 2 MB or smaller."));
  }

  let parser;
  try {
    parser = new Busboy({
      headers: req.headers,
      limits: {
        fileSize: MAX_IMAGE_SIZE_BYTES,
        files: 1,
        fields: 16,
        fieldSize: 8 * 1024,
      },
    });
  } catch (error) {
    return next(requestError(error.message));
  }

  req.body = req.body || {};
  let uploadError = null;
  let fileCount = 0;

  parser.on("field", (name, value) => {
    req.body[name] = value;
  });

  parser.on("file", (fieldName, stream, filename, encoding, mimeType) => {
    fileCount += 1;
    if (fileCount > 1 || (fieldName !== "file" && fieldName !== "image")) {
      uploadError = requestError("Upload exactly one file using the 'file' or 'image' field.");
      stream.resume();
      return;
    }

    const cleanFilename = typeof filename === "object" && filename ? filename.filename || "image.png" : (filename || "image.png");
    const cleanMimeType = typeof filename === "object" && filename?.mimeType ? filename.mimeType : (mimeType || "application/octet-stream");

    const chunks = [];
    let size = 0;
    stream.on("data", (chunk) => {
      size += chunk.length;
      chunks.push(chunk);
    });
    stream.on("limit", () => {
      uploadError = requestError("Image uploads must be 2 MB or smaller.");
    });
    stream.on("end", () => {
      if (!uploadError) {
        req.file = {
          buffer: Buffer.concat(chunks, size),
          originalname: cleanFilename,
          mimetype: cleanMimeType,
          size,
        };
        req.body.buffer = req.file.buffer;
        req.body.originalFilename = cleanFilename;
        req.body.mimeType = cleanMimeType;
      }
    });
  });

  parser.on("filesLimit", () => {
    uploadError = requestError("Upload exactly one image file.");
  });
  parser.on("fieldsLimit", () => {
    uploadError = requestError("Too many image upload fields.");
  });
  parser.on("partsLimit", () => {
    uploadError = requestError("Too many image upload fields.");
  });
  parser.on("error", (error) => next(error));
  parser.on("finish", () => {
    if (uploadError) return next(uploadError);
    return next();
  });

  req.pipe(parser);
}

function validateImageUploadBody(req, res, next) {
  if (!Buffer.isBuffer(req.body?.buffer) || req.body.buffer.length === 0) {
    return next(requestError("Choose an image file to upload."));
  }
  if (req.body.buffer.length > MAX_IMAGE_SIZE_BYTES) {
    return next(requestError("Image uploads must be 2 MB or smaller."));
  }
  if (req.body.image !== undefined) {
    return next(requestError("Payload format is no longer supported. Send the image as a multipart file upload."));
  }
  return next();
}

function validateImageUpdateBody(req, res, next) {
  const { image, buffer, originalFilename, category, entityType, entityId } = req.body || {};
  if (!buffer && !originalFilename && category === undefined && entityType === undefined && entityId === undefined) {
    return next(requestError("At least one field to update must be provided."));
  }
  if (image !== undefined) {
    return next(requestError("Payload format is no longer supported. Send the image as a multipart file upload."));
  }
  if (buffer && (!Buffer.isBuffer(buffer) || buffer.length > MAX_IMAGE_SIZE_BYTES)) {
    return next(requestError("Image uploads must be 2 MB or smaller."));
  }
  return next();
}

module.exports = { multipartImageMiddleware, validateImageUploadBody, validateImageUpdateBody };
