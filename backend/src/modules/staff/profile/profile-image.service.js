const crypto = require("crypto");
const prisma = require("../../../lib/prisma");
const { defaultStorageAdapter } = require("../../../lib/storage-adapter");
const { validateProfileImage } = require("../../../lib/image-storage.utils");

/**
 * Service for managing profile images with an S3-compatible object store
 * and lightweight metadata in Postgres.
 */

/**
 * Generates an object key from a UUID, never trusting user input.
 */
function generateProfileObjectKey(profileId, ext = "jpg") {
  const uuid = crypto.randomUUID();
  const safeExt = String(ext).replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || "jpg";
  return `profiles/${profileId}/${uuid}.${safeExt}`;
}

/**
 * Upload a profile image for a given profileId:
 * - Accepts only JPEG, PNG, and WebP
 * - Enforces max size limit (2 MB)
 * - Verifies magic bytes rather than trusting client-supplied content type
 * - Generates object key from a UUID and never user input
 * - Writes object to storage before metadata row inside a transaction
 * - Deletes the object if the metadata commit fails
 * - Handles previous profile image replacement
 */
async function uploadProfileImage(profileId, buffer, originalFilename = "avatar.png") {
  if (!profileId) {
    const error = new Error("profileId is required for profile image upload.");
    error.statusCode = 400;
    throw error;
  }

  // 1. Validate image binary (magic bytes, allowed mime types, dimensions, checksum)
  const processed = validateProfileImage({
    buffer,
    originalFilename,
  });

  const extMap = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  const ext = extMap[processed.mimeType] || "jpg";

  // 2. Generate random UUID object key (never user input)
  const objectKey = generateProfileObjectKey(profileId, ext);

  // 3. Write object to S3-compatible store FIRST
  await defaultStorageAdapter.upload(objectKey, processed.buffer, processed.mimeType);

  let previousObjectKey = null;

  try {
    // 4. Save metadata row inside transaction
    const record = await prisma.$transaction(async (tx) => {
      // Find existing image record for this profile if any
      const existing = await tx.profileImage.findUnique({
        where: { profileId },
      });

      if (existing) {
        previousObjectKey = existing.objectKey;
      }

      // Upsert the profile_images row
      const saved = await tx.profileImage.upsert({
        where: { profileId },
        create: {
          profileId,
          objectKey,
          mimeType: processed.mimeType,
          sizeBytes: processed.fileSize,
          sha256: processed.checksum,
          width: processed.width,
          height: processed.height,
        },
        update: {
          objectKey,
          mimeType: processed.mimeType,
          sizeBytes: processed.fileSize,
          sha256: processed.checksum,
          width: processed.width,
          height: processed.height,
          updatedAt: new Date(),
        },
      });

      return saved;
    });

    // If replacement succeeded, clean up the previous object
    if (previousObjectKey && previousObjectKey !== objectKey) {
      try {
        await defaultStorageAdapter.delete(previousObjectKey);
      } catch (err) {
        console.error("Failed to delete superseded profile image object:", err.message);
      }
    }

    return record;
  } catch (error) {
    // If database transaction failed, delete the newly uploaded object to prevent orphaned storage
    try {
      await defaultStorageAdapter.delete(objectKey);
    } catch (cleanupErr) {
      console.error("Failed to clean up uploaded object after db error:", cleanupErr.message);
    }
    throw error;
  }
}

/**
 * Fetches profile image metadata by profileId.
 */
async function getProfileImageMetadata(profileId) {
  if (!profileId) return null;
  return prisma.profileImage.findUnique({
    where: { profileId },
  });
}

/**
 * Generates a short-lived signed URL for a profile image (default 15 minutes / 900s).
 */
async function getProfileImageSignedUrl(profileId, expiresIn = 900) {
  const meta = await getProfileImageMetadata(profileId);
  if (!meta) {
    const error = new Error("Profile image not found.");
    error.statusCode = 404;
    throw error;
  }
  const publicUrl = defaultStorageAdapter.getPublicUrl(meta.objectKey);
  const signedUrl = await defaultStorageAdapter.getSignedUrl(meta.objectKey, expiresIn);
  return {
    url: publicUrl,
    publicUrl,
    signedUrl,
    expiresIn,
    metadata: meta,
  };
}

/**
 * Fetches binary object stream/buffer for protected streaming endpoint.
 */
async function getProfileImageBinary(profileId) {
  const meta = await getProfileImageMetadata(profileId);
  if (meta && meta.objectKey) {
    try {
      const fetched = await defaultStorageAdapter.fetch(meta.objectKey);
      return {
        buffer: fetched.buffer,
        mimeType: meta.mimeType || fetched.mimeType,
        sizeBytes: meta.sizeBytes || fetched.contentLength,
        sha256: meta.sha256,
      };
    } catch (err) {
      // Fallback if the object is missing in S3
    }
  }

  const details = await prisma.staffProfileDetails.findUnique({
    where: { staffProfileId: profileId },
  });
  if (details?.avatarUrl) {
    const rawMatch = details.avatarUrl.match(/\/api\/images\/([0-9a-f-]{36})\/raw/i);
    const storedId = rawMatch ? rawMatch[1] : null;
    if (storedId) {
      const stored = await prisma.storedImage.findUnique({ where: { id: storedId } });
      if (stored?.storageKey) {
        const fetched = await defaultStorageAdapter.fetch(stored.storageKey);
        return {
          buffer: fetched.buffer,
          mimeType: stored.mimeType || fetched.mimeType,
          sizeBytes: stored.fileSize || fetched.contentLength,
          sha256: stored.checksum,
        };
      }
    }
  }

  const error = new Error("Profile image not found.");
  error.statusCode = 404;
  throw error;
}

/**
 * Deletes a profile image: removes metadata row FIRST, then the object from storage.
 */
async function deleteProfileImage(profileId) {
  if (!profileId) {
    const error = new Error("profileId is required.");
    error.statusCode = 400;
    throw error;
  }

  const existing = await prisma.profileImage.findUnique({
    where: { profileId },
  });

  if (!existing) {
    const error = new Error("Profile image not found.");
    error.statusCode = 404;
    throw error;
  }

  // 1. Remove metadata row FIRST
  await prisma.profileImage.delete({
    where: { profileId },
  });

  // 2. Remove object from storage
  try {
    await defaultStorageAdapter.delete(existing.objectKey);
  } catch (err) {
    console.error("Failed to delete object from storage adapter:", err.message);
  }

  return { success: true, deletedKey: existing.objectKey };
}

/**
 * Cleanup job for orphaned objects in the storage bucket.
 * Finds all objects under 'profiles/' prefix that do not have a corresponding
 * metadata row in Postgres, and removes them.
 */
async function cleanupOrphanedProfileObjects() {
  const objects = await defaultStorageAdapter.listObjects("profiles/");
  if (!objects || objects.length === 0) {
    return { scanned: 0, removed: 0, orphanedKeys: [] };
  }

  const allActiveImages = await prisma.profileImage.findMany({
    select: { objectKey: true },
  });
  const activeKeys = new Set(allActiveImages.map((img) => img.objectKey));

  const orphanedKeys = [];
  for (const obj of objects) {
    if (!activeKeys.has(obj.key)) {
      orphanedKeys.push(obj.key);
      try {
        await defaultStorageAdapter.delete(obj.key);
      } catch (err) {
        console.error(`Failed to delete orphaned object ${obj.key}:`, err.message);
      }
    }
  }

  return {
    scanned: objects.length,
    removed: orphanedKeys.length,
    orphanedKeys,
  };
}

module.exports = {
  uploadProfileImage,
  getProfileImageMetadata,
  getProfileImageSignedUrl,
  getProfileImageBinary,
  deleteProfileImage,
  cleanupOrphanedProfileObjects,
  generateProfileObjectKey,
};
