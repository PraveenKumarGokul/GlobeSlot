const prisma = require("../../../lib/prisma");

async function resolveAuthenticatedUserId(req) {
  const userId = req.user?.id;
  const userEmail = (req.user?.email || "").toLowerCase();

  if (userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (user) return user.id;
  }

  if (userEmail) {
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
      select: { id: true },
    });
    if (user) return user.id;
  }

  const error = new Error("Authenticated user profile could not be resolved.");
  error.statusCode = 401;
  throw error;
}

function formatAddressResponse(addr) {
  return {
    id: addr.id,
    recipientName: addr.recipientName,
    name: addr.recipientName,
    phone: addr.phone,
    addressLine: addr.addressLine,
    street: addr.addressLine,
    landmark: addr.landmark || "",
    area: addr.landmark || "",
    city: addr.city,
    state: addr.state,
    postalCode: addr.postalCode,
    addressType: addr.addressType,
    label: addr.addressType,
    isDefault: Boolean(addr.isDefault),
    createdAt: addr.createdAt,
    updatedAt: addr.updatedAt,
  };
}

async function getAddresses(req) {
  const userId = await resolveAuthenticatedUserId(req);

  const list = await prisma.customerAddress.findMany({
    where: { userId },
    orderBy: [
      { isDefault: "desc" },
      { createdAt: "desc" },
    ],
  });

  const formatted = list.map(formatAddressResponse);

  return {
    success: true,
    addresses: formatted,
    data: {
      addresses: formatted,
      total: formatted.length,
      defaultAddress: formatted.find((a) => a.isDefault) || formatted[0] || null,
    },
  };
}

async function getAddressById(req, addressId) {
  const userId = await resolveAuthenticatedUserId(req);

  const address = await prisma.customerAddress.findFirst({
    where: {
      id: addressId,
      userId,
    },
  });

  if (!address) {
    const error = new Error("Saved address not found or unauthorized.");
    error.statusCode = 404;
    throw error;
  }

  return {
    success: true,
    address: formatAddressResponse(address),
  };
}

async function createAddress(req, payload) {
  const userId = await resolveAuthenticatedUserId(req);

  const existingCount = await prisma.customerAddress.count({
    where: { userId },
  });

  const shouldBeDefault = payload.isDefault || existingCount === 0;

  if (shouldBeDefault && existingCount > 0) {
    await prisma.customerAddress.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });
  }

  const created = await prisma.customerAddress.create({
    data: {
      userId,
      recipientName: payload.recipientName,
      phone: payload.phone,
      addressLine: payload.addressLine,
      landmark: payload.landmark,
      city: payload.city,
      state: payload.state,
      postalCode: payload.postalCode,
      addressType: payload.addressType,
      isDefault: shouldBeDefault,
    },
  });

  return getAddresses(req);
}

async function updateAddress(req, addressId, payload) {
  const userId = await resolveAuthenticatedUserId(req);

  const existing = await prisma.customerAddress.findFirst({
    where: { id: addressId, userId },
  });

  if (!existing) {
    const error = new Error("Saved address not found or unauthorized.");
    error.statusCode = 404;
    throw error;
  }

  const shouldBeDefault = Boolean(payload.isDefault);

  if (shouldBeDefault) {
    await prisma.customerAddress.updateMany({
      where: { userId, isDefault: true, id: { not: addressId } },
      data: { isDefault: false },
    });
  }

  await prisma.customerAddress.update({
    where: { id: addressId },
    data: {
      recipientName: payload.recipientName,
      phone: payload.phone,
      addressLine: payload.addressLine,
      landmark: payload.landmark,
      city: payload.city,
      state: payload.state,
      postalCode: payload.postalCode,
      addressType: payload.addressType,
      isDefault: shouldBeDefault,
    },
  });

  const remainingDefault = await prisma.customerAddress.findFirst({
    where: { userId, isDefault: true },
  });

  if (!remainingDefault) {
    const firstAddr = await prisma.customerAddress.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    if (firstAddr) {
      await prisma.customerAddress.update({
        where: { id: firstAddr.id },
        data: { isDefault: true },
      });
    }
  }

  return getAddresses(req);
}

async function setDefaultAddress(req, addressId) {
  const userId = await resolveAuthenticatedUserId(req);

  const existing = await prisma.customerAddress.findFirst({
    where: { id: addressId, userId },
  });

  if (!existing) {
    const error = new Error("Saved address not found or unauthorized.");
    error.statusCode = 404;
    throw error;
  }

  await prisma.customerAddress.updateMany({
    where: { userId, isDefault: true },
    data: { isDefault: false },
  });

  await prisma.customerAddress.update({
    where: { id: addressId },
    data: { isDefault: true },
  });

  return getAddresses(req);
}

async function deleteAddress(req, addressId) {
  const userId = await resolveAuthenticatedUserId(req);

  const existing = await prisma.customerAddress.findFirst({
    where: { id: addressId, userId },
  });

  if (!existing) {
    const error = new Error("Saved address not found or unauthorized.");
    error.statusCode = 404;
    throw error;
  }

  const wasDefault = existing.isDefault;

  await prisma.customerAddress.delete({
    where: { id: addressId },
  });

  if (wasDefault) {
    const firstRemaining = await prisma.customerAddress.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    if (firstRemaining) {
      await prisma.customerAddress.update({
        where: { id: firstRemaining.id },
        data: { isDefault: true },
      });
    }
  }

  return getAddresses(req);
}

module.exports = {
  getAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  setDefaultAddress,
  deleteAddress,
};
