const crypto = require("crypto");

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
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
  /<embed[\s>]/i,
  /<object[\s>]/i,
  /xlink:href\s*=\s*["']\s*javascript:/i,
  /href\s*=\s*["']\s*javascript:/i,
  /<!ENTITY/i,
  /SYSTEM\s+["']/i,
];

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

function parseBase64Payload(input) {
  if (typeof input !== "string" || !input.trim()) {
    const error = new Error("Image content must be a non-empty Base64 string.");
    error.statusCode = 400;
    throw error;
  }

  const trimmed = input.trim();
  const dataUriMatch = trimmed.match(/^data:([^;]+);base64,(.+)$/s);

  let declaredMime = null;
  let rawBase64 = trimmed;

  if (dataUriMatch) {
    declaredMime = dataUriMatch[1].toLowerCase().trim();
    rawBase64 = dataUriMatch[2].replace(/\s+/g, "");
  } else {
    rawBase64 = trimmed.replace(/\s+/g, "");
  }

  const base64Regex = /^[A-Za-z0-9+/=]+$/;
  if (!base64Regex.test(rawBase64) || rawBase64.length % 4 !== 0) {
    const error = new Error("Invalid Base64 image encoding.");
    error.statusCode = 400;
    throw error;
  }

  const buffer = Buffer.from(rawBase64, "base64");
  if (!buffer || buffer.length === 0) {
    const error = new Error("Decoded image content is empty.");
    error.statusCode = 400;
    throw error;
  }

  return {
    declaredMime,
    rawBase64,
    buffer,
    size: buffer.length,
  };
}

function detectMimeType(buffer) {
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

function validateAndProcessImage({ image, buffer, originalFilename, mimeType, maxSizeBytes = MAX_IMAGE_SIZE_BYTES }) {
  let parsed;
  if (Buffer.isBuffer(buffer)) {
    parsed = {
      declaredMime: mimeType || null,
      rawBase64: buffer.toString("base64"),
      buffer,
      size: buffer.length,
    };
  } else {
    parsed = parseBase64Payload(image);
  }

  if (parsed.size > maxSizeBytes) {
    const error = new Error(`Image size exceeds the maximum allowed limit of ${Math.round(maxSizeBytes / (1024 * 1024))} MB.`);
    error.statusCode = 400;
    throw error;
  }

  const detected = detectMimeType(parsed.buffer);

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

  const declared = parsed.declaredMime || mimeType;
  if (declared && declared !== detected && !(detected === "image/jpeg" && (declared === "image/jpg" || declared === "image/pjpeg"))) {
    const error = new Error("Image MIME type does not match actual binary file content.");
    error.statusCode = 400;
    throw error;
  }

  if (detected === "image/svg+xml") {
    sanitizeSvg(parsed.buffer);
  }

  const extMap = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/svg+xml": "svg",
  };
  const filename = sanitizeFilename(originalFilename, extMap[detected] || "png");
  const checksum = computeChecksum(parsed.buffer);
  const dataUri = `data:${detected};base64,${parsed.rawBase64}`;

  return {
    buffer: parsed.buffer,
    base64Data: parsed.rawBase64,
    dataUri,
    mimeType: detected,
    fileSize: parsed.size,
    originalFilename: filename,
    checksum,
  };
}

module.exports = {
  ALLOWED_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  parseBase64Payload,
  detectMimeType,
  sanitizeSvg,
  computeChecksum,
  sanitizeFilename,
  validateAndProcessImage,
};
