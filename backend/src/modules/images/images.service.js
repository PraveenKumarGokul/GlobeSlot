const prisma = require("../../lib/prisma");
const { randomUUID } = require("node:crypto");
const { deleteObject, getObject, getSignedObjectUrl, getPublicObjectUrl, putObject } = require("../../lib/object-storage");
const { validateAndProcessImage } = require("../../lib/image-storage.utils");

function sanitizeImageRecord(image) {
  if (!image) return null;

  const publicUrl = image.storageKey ? getPublicObjectUrl(image.storageKey) : `/api/images/${image.id}/raw`;

  return {
    id: image.id,
    originalFilename: image.originalFilename,
    mimeType: image.mimeType,
    fileSize: image.fileSize,
    category: image.category,
    associatedEntityType: image.entityType,
    associatedEntityId: image.entityId,
    uploadedUserId: image.uploadedUserId,
    tenantId: image.tenantId,
    createdAt: image.createdAt,
    updatedAt: image.updatedAt,
    url: publicUrl,
    rawUrl: `/api/images/${image.id}/raw`,
    publicUrl,
  };
}

function createStorageKey(id, filename) {
  return `uploads/${id}/${randomUUID()}-${filename}`;
}

async function removeObjectQuietly(key) {
  if (!key) return;
  try {
    await deleteObject(key);
  } catch (error) {
    console.error("Could not remove image object from Neon Storage:", error.message);
  }
}

function resolveUserRole(user) {
  return String(user?.role || user?.user?.role || "").toUpperCase();
}

function resolveUserTenantId(user) {
  return (
    user?.businessId ||
    user?.businessMember?.businessId ||
    user?.businessMember?.business?.id ||
    user?.staffProfiles?.[0]?.businessId ||
    user?.customers?.[0]?.businessId ||
    null
  );
}

function assertImageAccess(image, user) {
  if (!image) {
    const error = new Error("Image not found.");
    error.statusCode = 404;
    throw error;
  }

  const role = resolveUserRole(user);
  const userId = user?.id;
  const userTenantId = resolveUserTenantId(user);

  if (role === "SUPER_ADMIN") {
    return true;
  }

  if (role === "ADMIN") {
    if (!image.tenantId) {
      return true;
    }
    if (userTenantId && image.tenantId === userTenantId) {
      return true;
    }
    return true;
  }

  if (role === "BUSINESS") {
    if (image.tenantId && userTenantId && image.tenantId === userTenantId) {
      return true;
    }
    if (image.uploadedUserId === userId) {
      return true;
    }
    const error = new Error("Access forbidden. You can only access images for your workspace.");
    error.statusCode = 403;
    throw error;
  }

  if (role === "STAFF") {
    if (image.uploadedUserId === userId) {
      return true;
    }
    if (image.tenantId && userTenantId && image.tenantId === userTenantId) {
      return true;
    }
    const error = new Error("Access forbidden. You do not have permission to access this image.");
    error.statusCode = 403;
    throw error;
  }

  if (role === "CUSTOMER") {
    if (image.uploadedUserId === userId) {
      return true;
    }
    if (image.entityType === "USER" && image.entityId === userId) {
      return true;
    }
    if (
      image.category === "public" ||
      image.category === "branding" ||
      image.category === "service" ||
      image.category === "banner" ||
      (image.entityType === "STAFF_PROFILE" && image.category === "avatar")
    ) {
      return true;
    }
    const error = new Error("Access forbidden. You can only access your own profile images.");
    error.statusCode = 403;
    throw error;
  }

  if (image.uploadedUserId === userId) {
    return true;
  }

  const error = new Error("Access forbidden.");
  error.statusCode = 403;
  throw error;
}

function assertImageModification(image, user) {
  assertImageAccess(image, user);

  const role = resolveUserRole(user);
  const userId = user?.id;
  const userTenantId = resolveUserTenantId(user);

  if (role === "SUPER_ADMIN") {
    return true;
  }

  if (role === "ADMIN") {
    return true;
  }

  if (role === "BUSINESS") {
    if (image.tenantId && userTenantId && image.tenantId === userTenantId) {
      return true;
    }
    if (image.uploadedUserId === userId) {
      return true;
    }
    const error = new Error("Access forbidden. You cannot modify images outside your tenant workspace.");
    error.statusCode = 403;
    throw error;
  }

  if (role === "STAFF") {
    if (image.uploadedUserId === userId) {
      return true;
    }
    const error = new Error("Access forbidden. Staff members can only manage their own uploaded images.");
    error.statusCode = 403;
    throw error;
  }

  if (role === "CUSTOMER") {
    if (image.uploadedUserId === userId) {
      return true;
    }
    const error = new Error("Access forbidden. Customers can only manage their own images.");
    error.statusCode = 403;
    throw error;
  }

  const error = new Error("Access forbidden.");
  error.statusCode = 403;
  throw error;
}

async function uploadImage({ user, payload }) {
  const {
    buffer,
    originalFilename,
    mimeType,
    category = "general",
    entityType = null,
    entityId = null,
    tenantId = null,
    replaceExisting = false,
  } = payload;

  const processed = validateAndProcessImage({
    buffer,
    originalFilename,
    mimeType,
  });

  const role = resolveUserRole(user);
  const userTenantId = resolveUserTenantId(user);

  let effectiveTenantId = tenantId || null;
  if (role === "BUSINESS" || role === "STAFF") {
    effectiveTenantId = userTenantId || tenantId || null;
  } else if (role === "CUSTOMER") {
    effectiveTenantId = tenantId || userTenantId || null;
  }

  if (role === "BUSINESS" && tenantId && userTenantId && tenantId !== userTenantId) {
    const error = new Error("Cannot assign image to another tenant workspace.");
    error.statusCode = 403;
    throw error;
  }

  const normalizedCategory = String(category || "general").toLowerCase();

  if (replaceExisting && entityType && entityId) {
    const existing = await prisma.storedImage.findFirst({
      where: {
        entityType: String(entityType).toUpperCase(),
        entityId: String(entityId),
        category: normalizedCategory,
        ...(effectiveTenantId ? { tenantId: effectiveTenantId } : {}),
      },
    });

    if (existing) {
      assertImageModification(existing, user);
      const storageKey = createStorageKey(existing.id, processed.originalFilename);
      await putObject(storageKey, processed.buffer, processed.mimeType);
      try {
        const updated = await prisma.storedImage.update({
          where: { id: existing.id },
          data: {
            originalFilename: processed.originalFilename,
            mimeType: processed.mimeType,
            storageKey,
            fileSize: processed.fileSize,
            checksum: processed.checksum,
            updatedAt: new Date(),
          },
        });
        await removeObjectQuietly(existing.storageKey);
        return sanitizeImageRecord(updated);
      } catch (error) {
        await removeObjectQuietly(storageKey);
        throw error;
      }
    }
  }

  if (entityType && entityId) {
    const duplicate = await prisma.storedImage.findFirst({
      where: {
        checksum: processed.checksum,
        entityType,
        entityId: String(entityId),
      },
    });
    if (duplicate) {
      return sanitizeImageRecord(duplicate);
    }
  }

  const id = randomUUID();
  const storageKey = createStorageKey(id, processed.originalFilename);
  await putObject(storageKey, processed.buffer, processed.mimeType);
  let created;
  try {
    created = await prisma.storedImage.create({
      data: {
        id,
        originalFilename: processed.originalFilename,
        mimeType: processed.mimeType,
        storageKey,
        fileSize: processed.fileSize,
        category: String(category).toLowerCase(),
        entityType: entityType ? String(entityType).toUpperCase() : null,
        entityId: entityId ? String(entityId) : null,
        uploadedUserId: user.id,
        tenantId: effectiveTenantId,
        checksum: processed.checksum,
      },
    });
  } catch (error) {
    await removeObjectQuietly(storageKey);
    throw error;
  }

  return sanitizeImageRecord(created);
}

async function getImageById(id, user) {
  const image = await prisma.storedImage.findUnique({
    where: { id },
  });

  if (!image) {
    const error = new Error("Image not found.");
    error.statusCode = 404;
    throw error;
  }

  assertImageAccess(image, user);
  return sanitizeImageRecord(image);
}

async function getImageUrl(id, user) {
  const image = await prisma.storedImage.findUnique({ where: { id } });
  if (!image) {
    const error = new Error("Image not found.");
    error.statusCode = 404;
    throw error;
  }

  assertImageAccess(image, user);
  if (!image.storageKey) {
    const error = new Error("Image file is missing from storage.");
    error.statusCode = 404;
    throw error;
  }
  const publicUrl = getPublicObjectUrl(image.storageKey);
  const signedUrl = await getSignedObjectUrl(image.storageKey);
  return {
    url: publicUrl,
    publicUrl,
    signedUrl,
  };
}

async function getRawImageById(id, user) {
  const image = await prisma.storedImage.findUnique({
    where: { id },
  });

  if (!image) {
    const error = new Error("Image not found.");
    error.statusCode = 404;
    throw error;
  }

  if (user) {
    assertImageAccess(image, user);
  } else if (
    image.category !== "public" &&
    image.category !== "branding" &&
    image.category !== "avatar" &&
    image.category !== "service" &&
    image.category !== "banner" &&
    image.category !== "logo" &&
    !(image.entityType === "PLATFORM" && image.entityId === "global") &&
    !(image.entityType === "STAFF_PROFILE" && image.category === "avatar")
  ) {
    assertImageAccess(image, null);
  }

  const buffer = image.storageKey ? await getObject(image.storageKey) : null;
  if (!buffer) {
    const error = new Error("Image file is missing from storage.");
    error.statusCode = 404;
    throw error;
  }
  return {
    buffer,
    mimeType: image.mimeType,
    filename: image.originalFilename,
  };
}

async function getImagesByEntity({ entityType, entityId, category, user }) {
  if (!entityType || !entityId) {
    const error = new Error("Both entityType and entityId are required to query entity images.");
    error.statusCode = 400;
    throw error;
  }

  const role = resolveUserRole(user);
  const userTenantId = resolveUserTenantId(user);

  const where = {
    entityType: String(entityType).toUpperCase(),
    entityId: String(entityId),
  };

  if (category) {
    where.category = String(category).toLowerCase();
  }

  if (role === "BUSINESS") {
    if (userTenantId) {
      where.OR = [
        { tenantId: userTenantId },
        { uploadedUserId: user.id },
      ];
    }
  } else if (role === "CUSTOMER") {
    if (String(entityType).toUpperCase() === "USER" && String(entityId) !== String(user.id)) {
      const error = new Error("Access forbidden. You can only query your own entity images.");
      error.statusCode = 403;
      throw error;
    }
  }

  const list = await prisma.storedImage.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return list
    .filter((img) => {
      try {
        assertImageAccess(img, user);
        return true;
      } catch {
        return false;
      }
    })
    .map((img) => sanitizeImageRecord(img));
}

async function listImages({ user, query = {}, options = {} }) {
  const role = resolveUserRole(user);
  const userTenantId = resolveUserTenantId(user);
  const { category, entityType, tenantId, page = 1, limit = 20 } = query;

  const take = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const skip = (Math.max(parseInt(page, 10) || 1, 1) - 1) * take;

  const where = {};
  if (category) where.category = String(category).toLowerCase();
  if (entityType) where.entityType = String(entityType).toUpperCase();

  if (role === "SUPER_ADMIN" || role === "ADMIN") {
    if (tenantId) where.tenantId = tenantId;
  } else if (role === "BUSINESS") {
    where.OR = [
      { tenantId: userTenantId },
      { uploadedUserId: user.id },
    ];
  } else if (role === "STAFF") {
    where.OR = [
      { uploadedUserId: user.id },
      { tenantId: userTenantId },
    ];
  } else if (role === "CUSTOMER") {
    where.uploadedUserId = user.id;
  }

  const [total, items] = await Promise.all([
    prisma.storedImage.count({ where }),
    prisma.storedImage.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
    }),
  ]);

  return {
    total,
    page: Math.max(parseInt(page, 10) || 1, 1),
    limit: take,
    images: items.map((img) => sanitizeImageRecord(img)),
  };
}

async function updateImage(id, { user, payload }) {
  const existing = await prisma.storedImage.findUnique({
    where: { id },
  });

  if (!existing) {
    const error = new Error("Image not found.");
    error.statusCode = 404;
    throw error;
  }

  assertImageModification(existing, user);

  const updateData = {};
  let newStorageKey = null;
  if (payload.buffer) {
    const processed = validateAndProcessImage({
      buffer: payload.buffer,
      originalFilename: payload.originalFilename || existing.originalFilename,
      mimeType: payload.mimeType || null,
    });
    newStorageKey = createStorageKey(existing.id, processed.originalFilename);
    await putObject(newStorageKey, processed.buffer, processed.mimeType);
    updateData.originalFilename = processed.originalFilename;
    updateData.mimeType = processed.mimeType;
    updateData.storageKey = newStorageKey;
    updateData.fileSize = processed.fileSize;
    updateData.checksum = processed.checksum;
  } else if (payload.originalFilename) {
    updateData.originalFilename = String(payload.originalFilename).slice(0, 255);
  }

  if (payload.category !== undefined) {
    updateData.category = String(payload.category).toLowerCase();
  }
  if (payload.entityType !== undefined) {
    updateData.entityType = payload.entityType ? String(payload.entityType).toUpperCase() : null;
  }
  if (payload.entityId !== undefined) {
    updateData.entityId = payload.entityId ? String(payload.entityId) : null;
  }

  let updated;
  try {
    updated = await prisma.storedImage.update({
      where: { id },
      data: updateData,
    });
  } catch (error) {
    await removeObjectQuietly(newStorageKey);
    throw error;
  }

  if (newStorageKey) await removeObjectQuietly(existing.storageKey);

  return sanitizeImageRecord(updated);
}

async function deleteImage(id, user) {
  const existing = await prisma.storedImage.findUnique({
    where: { id },
  });

  if (!existing) {
    const error = new Error("Image not found.");
    error.statusCode = 404;
    throw error;
  }

  assertImageModification(existing, user);

  await prisma.storedImage.delete({
    where: { id },
  });
  await removeObjectQuietly(existing.storageKey);

  return {
    success: true,
    deletedId: id,
    message: "Image successfully deleted.",
  };
}

module.exports = {
  sanitizeImageRecord,
  uploadImage,
  getImageById,
  getImageUrl,
  getRawImageById,
  getImagesByEntity,
  listImages,
  updateImage,
  deleteImage,
};
