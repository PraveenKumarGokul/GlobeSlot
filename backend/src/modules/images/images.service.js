const prisma = require("../../lib/prisma");
const { validateAndProcessImage } = require("../../lib/image-storage.utils");

function sanitizeImageRecord(image, options = {}) {
  if (!image) return null;
  const includeBase64 = options.includeBase64 !== false;

  const dataUri = `data:${image.mimeType};base64,${image.base64Data}`;
  const response = {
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
    url: `/api/images/${image.id}/raw`,
  };

  if (includeBase64) {
    response.base64Data = image.base64Data;
    response.dataUri = dataUri;
  }

  return response;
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
    image,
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
    image,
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

  if (replaceExisting && entityType && entityId) {
    const existing = await prisma.storedImage.findFirst({
      where: {
        entityType,
        entityId: String(entityId),
        category,
        ...(effectiveTenantId ? { tenantId: effectiveTenantId } : {}),
      },
    });

    if (existing) {
      assertImageModification(existing, user);
      const updated = await prisma.storedImage.update({
        where: { id: existing.id },
        data: {
          originalFilename: processed.originalFilename,
          mimeType: processed.mimeType,
          base64Data: processed.base64Data,
          fileSize: processed.fileSize,
          checksum: processed.checksum,
          updatedAt: new Date(),
        },
      });
      return sanitizeImageRecord(updated);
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

  const created = await prisma.storedImage.create({
    data: {
      originalFilename: processed.originalFilename,
      mimeType: processed.mimeType,
      base64Data: processed.base64Data,
      fileSize: processed.fileSize,
      category: String(category).toLowerCase(),
      entityType: entityType ? String(entityType).toUpperCase() : null,
      entityId: entityId ? String(entityId) : null,
      uploadedUserId: user.id,
      tenantId: effectiveTenantId,
      checksum: processed.checksum,
    },
  });

  return sanitizeImageRecord(created);
}

async function getImageById(id, user, options = {}) {
  const image = await prisma.storedImage.findUnique({
    where: { id },
  });

  if (!image) {
    const error = new Error("Image not found.");
    error.statusCode = 404;
    throw error;
  }

  assertImageAccess(image, user);
  return sanitizeImageRecord(image, options);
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
    !(image.entityType === "PLATFORM" && image.entityId === "global") &&
    !(image.entityType === "STAFF_PROFILE" && image.category === "avatar")
  ) {
    assertImageAccess(image, null);
  }

  const buffer = Buffer.from(image.base64Data, "base64");
  return {
    buffer,
    mimeType: image.mimeType,
    filename: image.originalFilename,
  };
}

async function getImagesByEntity({ entityType, entityId, category, user, options = {} }) {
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
    .map((img) => sanitizeImageRecord(img, options));
}

async function listImages({ user, query = {}, options = {} }) {
  const role = resolveUserRole(user);
  const userTenantId = resolveUserTenantId(user);
  const { category, entityType, tenantId, page = 1, limit = 20, includeBase64 = false } = query;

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
    images: items.map((img) => sanitizeImageRecord(img, { includeBase64 })),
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
  if (payload.image || payload.buffer) {
    const processed = validateAndProcessImage({
      image: payload.image,
      buffer: payload.buffer,
      originalFilename: payload.originalFilename || existing.originalFilename,
      mimeType: payload.mimeType || null,
    });
    updateData.originalFilename = processed.originalFilename;
    updateData.mimeType = processed.mimeType;
    updateData.base64Data = processed.base64Data;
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

  const updated = await prisma.storedImage.update({
    where: { id },
    data: updateData,
  });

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
  getRawImageById,
  getImagesByEntity,
  listImages,
  updateImage,
  deleteImage,
};
