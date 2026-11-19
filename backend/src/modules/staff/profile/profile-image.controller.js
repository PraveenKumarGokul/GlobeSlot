const profileImageService = require("./profile-image.service");
const prisma = require("../../../lib/prisma");

function resolveStaffProfileId(req) {
  return (
    req.params?.profileId ||
    req.tenant?.staffProfile?.id ||
    req.staffProfile?.id ||
    req.user?.staffProfiles?.[0]?.id ||
    null
  );
}

async function uploadProfileImage(req, res, next) {
  try {
    const profileId = resolveStaffProfileId(req);
    if (!profileId) {
      const error = new Error("Staff profile not found for authenticated user.");
      error.statusCode = 404;
      throw error;
    }

    const { buffer, originalFilename } = req.file || {};
    if (!buffer) {
      const error = new Error("Profile image file is required.");
      error.statusCode = 400;
      throw error;
    }

    const result = await profileImageService.uploadProfileImage(profileId, buffer, originalFilename);

    // Sync avatarUrl on staff_profile_details to the streaming endpoint for backwards compatibility
    const streamUrl = `/api/staff/profile/image/stream`;
    await prisma.staffProfileDetails.upsert({
      where: { staffProfileId: profileId },
      create: {
        staffProfileId: profileId,
        avatarUrl: streamUrl,
      },
      update: {
        avatarUrl: streamUrl,
      },
    }).catch((err) => {
      console.warn("Could not update staffProfileDetails avatarUrl:", err.message);
    });

    return res.status(201).json({
      success: true,
      data: {
        id: result.id,
        profileId: result.profileId,
        mimeType: result.mimeType,
        sizeBytes: result.sizeBytes,
        sha256: result.sha256,
        width: result.width,
        height: result.height,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
        streamUrl,
      },
      message: "Profile image uploaded and stored successfully.",
    });
  } catch (error) {
    return next(error);
  }
}

async function getProfileImageUrl(req, res, next) {
  try {
    const profileId = resolveStaffProfileId(req);
    if (!profileId) {
      const error = new Error("Staff profile not found.");
      error.statusCode = 404;
      throw error;
    }

    const expiresIn = Number(req.query?.expiresIn) || 900;
    const signedData = await profileImageService.getProfileImageSignedUrl(profileId, expiresIn);

    return res.json({
      success: true,
      data: signedData,
    });
  } catch (error) {
    return next(error);
  }
}

async function streamProfileImage(req, res, next) {
  try {
    const profileId = resolveStaffProfileId(req);
    if (!profileId) {
      const error = new Error("Staff profile not found.");
      error.statusCode = 404;
      throw error;
    }

    const { buffer, mimeType, sizeBytes, sha256 } = await profileImageService.getProfileImageBinary(profileId);

    res.setHeader("Content-Type", mimeType);
    res.setHeader("Content-Length", sizeBytes);
    res.setHeader("ETag", `"${sha256}"`);
    res.setHeader("Cache-Control", "private, max-age=86400");
    return res.end(buffer);
  } catch (error) {
    return next(error);
  }
}

async function deleteProfileImage(req, res, next) {
  try {
    const profileId = resolveStaffProfileId(req);
    if (!profileId) {
      const error = new Error("Staff profile not found.");
      error.statusCode = 404;
      throw error;
    }

    const result = await profileImageService.deleteProfileImage(profileId);

    // Clear avatarUrl from details if it was referencing the stream
    await prisma.staffProfileDetails.updateMany({
      where: {
        staffProfileId: profileId,
        avatarUrl: "/api/staff/profile/image/stream",
      },
      data: { avatarUrl: null },
    }).catch(() => null);

    return res.json({
      success: true,
      data: result,
      message: "Profile image deleted successfully.",
    });
  } catch (error) {
    return next(error);
  }
}

async function triggerOrphanCleanup(req, res, next) {
  try {
    const role = (req.user?.role || "").toUpperCase();
    if (role !== "SUPER_ADMIN" && role !== "ADMIN") {
      const error = new Error("Only administrators can trigger storage cleanup jobs.");
      error.statusCode = 403;
      throw error;
    }

    const result = await profileImageService.cleanupOrphanedProfileObjects();
    return res.json({
      success: true,
      data: result,
      message: "Orphaned objects cleanup completed.",
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  uploadProfileImage,
  getProfileImageUrl,
  streamProfileImage,
  deleteProfileImage,
  triggerOrphanCleanup,
};
