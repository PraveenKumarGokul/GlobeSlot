const crypto = require("crypto");
const sizeOf = require("image-size");

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

// Strict formats for profile images: only JPEG, PNG, and WebP
const ALLOWED_PROFILE_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MAGIC_SIGNATURES = [
  {
    mime: "image/jpeg",
    check: (buf) => buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff,
  },
  {
    mime: "image/png",
    check: (buf) =>
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a,
  },
  {
    mime: "image/webp",
    check: (buf) =>
      buf.length >= 12 &&
      buf.slice(0, 4).toString("ascii") === "RIFF" &&
      buf.slice(8, 12).toString("ascii") === "WEBP",
  },
];

const DISALLOWED_SVG_PATTERNS = [
  /<script[\s>]/i,
  /<\/script>/i,
  /javascript\s*:/i,
  /onload\s*=/i,
  /onerror\s*=/i,
  /onclick\s*=/i,
  /onmouseover\s*=/i,
  /onfocus\s*=/i,
  /onblur\s*=/i,
  /<iframe[\s>]/i,
  /xlink:href\s*=\s*["']\s*javascript:/i,
  /href\s*=\s*["']\s*javascript:/i,
  /<!ENTITY/i,
  /SYSTEM\s+["']/i,
];

const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

function detectMimeType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) return null;

  for (const sig of MAGIC_SIGNATURES) {
    if (sig.check(buffer)) {
      return sig.mime;
    }
  }

  const textHeader = buffer.slice(0, 1024).toString("utf8").trim();
  if (
    textHeader.startsWith("<?xml") ||
    textHeader.includes("<svg") ||
    textHeader.startsWith("<svg")
  ) {
    if (textHeader.includes("<svg") && textHeader.includes("http://www.w3.org/2000/svg")) {
      return "image/svg+xml";
    }
    if (textHeader.includes("<svg")) {
      return "image/svg+xml";
    }
  }

  return null;
}

function sanitizeSvg(buffer) {
  const content = buffer.toString("utf8");
  for (const pattern of DISALLOWED_SVG_PATTERNS) {
    if (pattern.test(content)) {
      const error = new Error("SVG image contains potentially dangerous executable or script tags.");
      error.statusCode = 400;
      throw error;
    }
  }
}

function computeChecksum(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function sanitizeFilename(name, fallbackExt = "png") {
  if (typeof name !== "string" || !name.trim()) {
    return `image_${Date.now()}.${fallbackExt}`;
  }
  const clean = name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 200);
  return clean || `image_${Date.now()}.${fallbackExt}`;
}

/**
 * Extracts dimensions (width, height) using image-size safely.
 */
function getImageDimensions(buffer) {
  try {
    const dimensions = sizeOf.imageSize(buffer);
    return {
      width: dimensions.width || null,
      height: dimensions.height || null,
    };
  } catch {
    return { width: null, height: null };
  }
}

/**
 * Validates and processes a profile image buffer according to strict constraints:
 * - Accepts only JPEG, PNG, and WebP.
 * - Enforces max size limit (default 2 MB).
 * - Verifies magic bytes rather than trusting the client-supplied content type.
 * - Extracts width, height, sha256 checksum, and file size.
 */
function validateProfileImage({ buffer, originalFilename, maxSizeBytes = MAX_IMAGE_SIZE_BYTES }) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    const error = new Error("Image file content is required.");
    error.statusCode = 400;
    throw error;
  }

  if (buffer.length > maxSizeBytes) {
    const error = new Error(
      `Image size exceeds the maximum allowed limit of ${Math.round(maxSizeBytes / (1024 * 1024))} MB.`,
    );
    error.statusCode = 400;
    throw error;
  }

  // Magic byte verification - ignore any user-supplied MIME type
  const detectedMime = detectMimeType(buffer);

  if (!detectedMime) {
    const error = new Error("Invalid or corrupted image data. The file content does not match any supported image format.");
    error.statusCode = 400;
    throw error;
  }

  if (!ALLOWED_PROFILE_IMAGE_MIME_TYPES.has(detectedMime)) {
    const error = new Error("Unsupported image format. Profile images only accept JPEG, PNG, and WebP.");
    error.statusCode = 400;
    throw error;
  }

  const dimensions = getImageDimensions(buffer);
  const extMap = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  const filename = sanitizeFilename(originalFilename, extMap[detectedMime] || "png");
  const checksum = computeChecksum(buffer);

  return {
    buffer,
    mimeType: detectedMime,
    fileSize: buffer.length,
    originalFilename: filename,
    checksum,
    width: dimensions.width,
    height: dimensions.height,
  };
}

function validateAndProcessImage({ buffer, originalFilename, mimeType, maxSizeBytes = MAX_IMAGE_SIZE_BYTES }) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    const error = new Error("Image file content is required.");
    error.statusCode = 400;
    throw error;
  }

  if (buffer.length > maxSizeBytes) {
    const error = new Error(
      `Image size exceeds the maximum allowed limit of ${Math.round(maxSizeBytes / (1024 * 1024))} MB.`,
    );
    error.statusCode = 400;
    throw error;
  }

  const detected = detectMimeType(buffer);

  if (!detected) {
    const error = new Error("Invalid or corrupted image data. The file content does not match any supported image format.");
    error.statusCode = 400;
    throw error;
  }

  if (!ALLOWED_MIME_TYPES.has(detected)) {
    const error = new Error("Unsupported image format. Allowed formats are JPEG, PNG, WebP, and secure SVG.");
    error.statusCode = 400;
    throw error;
  }

  if (detected === "image/svg+xml") {
    sanitizeSvg(buffer);
  }

  const dimensions = getImageDimensions(buffer);
  const extMap = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/svg+xml": "svg",
  };
  const filename = sanitizeFilename(originalFilename, extMap[detected] || "png");
  const checksum = computeChecksum(buffer);

  return {
    buffer,
    mimeType: detected,
    fileSize: buffer.length,
    originalFilename: filename,
    checksum,
    width: dimensions.width,
    height: dimensions.height,
  };
}

module.exports = {
  ALLOWED_MIME_TYPES,
  ALLOWED_PROFILE_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  detectMimeType,
  sanitizeSvg,
  computeChecksum,
  sanitizeFilename,
  getImageDimensions,
  validateProfileImage,
  validateAndProcessImage,
};
