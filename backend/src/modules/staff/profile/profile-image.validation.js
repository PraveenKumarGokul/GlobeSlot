const Busboy = require("@fastify/busboy");
const { MAX_IMAGE_SIZE_BYTES } = require("../../../lib/image-storage.utils");

const MAX_MULTIPART_OVERHEAD_BYTES = 64 * 1024;

function requestError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function multipartProfileImageMiddleware(req, res, next) {
  const contentType = req.headers["content-type"] || "";
  if (!contentType.toLowerCase().includes("multipart/form-data")) {
    return next(requestError("Profile image must be submitted as multipart/form-data with a 'file' field."));
  }

  const contentLength = Number(req.headers["content-length"]);
  if (Number.isFinite(contentLength) && contentLength > MAX_IMAGE_SIZE_BYTES + MAX_MULTIPART_OVERHEAD_BYTES) {
    return next(requestError("Profile image uploads must be 2 MB or smaller."));
  }

  let parser;
  try {
    parser = new Busboy({
      headers: req.headers,
      limits: {
        fileSize: MAX_IMAGE_SIZE_BYTES,
        files: 1,
        fields: 8,
      },
    });
  } catch (error) {
    return next(requestError(error.message));
  }

  req.body = req.body || {};
  let uploadError = null;
  let fileCount = 0;

  parser.on("file", (fieldName, stream, filename, encoding, mimeType) => {
    fileCount += 1;
    if (fileCount > 1 || (fieldName !== "file" && fieldName !== "image")) {
      uploadError = requestError("Upload exactly one file using the 'file' or 'image' field.");
      stream.resume();
      return;
    }

    const chunks = [];
    let receivedBytes = 0;

    stream.on("data", (chunk) => {
      receivedBytes += chunk.length;
      if (receivedBytes > MAX_IMAGE_SIZE_BYTES) {
        uploadError = requestError("Profile image exceeds the maximum allowed size of 2 MB.");
        stream.resume();
        return;
      }
      chunks.push(chunk);
    });

    stream.on("error", (err) => {
      uploadError = requestError(err.message);
    });

    stream.on("limit", () => {
      uploadError = requestError("Profile image exceeds the maximum allowed size of 2 MB.");
    });

    stream.on("end", () => {
      req.file = {
        buffer: Buffer.concat(chunks),
        originalFilename: filename?.filename || filename || "avatar.png",
        mimeType: mimeType || "application/octet-stream",
        size: receivedBytes,
      };
    });
  });

  parser.on("error", (err) => {
    next(requestError(err.message));
  });

  parser.on("finish", () => {
    if (uploadError) return next(uploadError);
    if (!req.file || !req.file.buffer || req.file.buffer.length === 0) {
      return next(requestError("An image file is required in the 'file' field."));
    }
    return next();
  });

  req.pipe(parser);
}

module.exports = {
  multipartProfileImageMiddleware,
};
