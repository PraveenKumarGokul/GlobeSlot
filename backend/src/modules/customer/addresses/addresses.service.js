const prisma = require("../../../lib/prisma");

function formatAddress(row) {
  if (!row) return null;
  return {
    ...row,
    street: row.addressLine,
    landmark: row.landmark || "",
    area: row.landmark || "",
    label: row.addressType,
    isDefault: Boolean(row.isDefault)
  };
}

async function resolveCustomerUserId(user) {
  if (!user) {
    const error = new Error("Authenticated user context is required.");
    error.statusCode = 401;
    throw error;
  }

  if (user.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user.id)) {
    const existing = await prisma.user.findUnique({ where: { id: user.id }, select: { id: true } });
    if (existing) return existing.id;
  }

  const email = user.email ? String(user.email).trim() : null;
  const uid = user.uid || user.firebaseUuid;
  if (email || uid) {
    const found = await prisma.user.findFirst({
      where: {
        OR: [
          ...(email ? [{ email: { equals: email, mode: "insensitive" } }] : []),
          ...(uid ? [{ firebaseUuid: uid }] : [])
        ]
      },
      select: { id: true }
    });
    if (found) return found.id;
  }

  const error = new Error("Authenticated customer not found in database.");
  error.statusCode = 404;
  throw error;
}

async function lockCustomerAddressRows(tx, userId) {
  await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId}::uuid FOR UPDATE`;
}

async function listAddresses(db, userId) {
  const rows = await db.customerAddress.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }]
  });
  return rows.map(formatAddress);
}

function notFoundError() {
  const error = new Error("Address not found or unauthorized.");
  error.statusCode = 404;
  return error;
}

async function getAddresses(user) {
  const userId = await resolveCustomerUserId(user);
  return { addresses: await listAddresses(prisma, userId) };
}

async function getAddressById(user, addressId) {
  const userId = await resolveCustomerUserId(user);
  const row = await prisma.customerAddress.findFirst({ where: { id: addressId, userId } });
  if (!row) throw notFoundError();
  return { address: formatAddress(row) };
}

async function createAddress(user, data) {
  const userId = await resolveCustomerUserId(user);
  return prisma.$transaction(async (tx) => {
    await lockCustomerAddressRows(tx, userId);
    const existingCount = await tx.customerAddress.count({ where: { userId } });
    const currentDefault = await tx.customerAddress.findFirst({ where: { userId, isDefault: true }, select: { id: true } });
    const isDefault = existingCount === 0 || Boolean(data.isDefault) || !currentDefault;

    if (isDefault) {
      await tx.customerAddress.updateMany({ where: { userId }, data: { isDefault: false } });
    }

    const row = await tx.customerAddress.create({ data: { ...data, userId, isDefault } });
    return {
      address: formatAddress(row),
      addresses: await listAddresses(tx, userId),
      message: "Address saved successfully."
    };
  });
}

async function updateAddress(user, addressId, data) {
  const userId = await resolveCustomerUserId(user);
  return prisma.$transaction(async (tx) => {
    await lockCustomerAddressRows(tx, userId);
    const current = await tx.customerAddress.findFirst({ where: { id: addressId, userId } });
    if (!current) throw notFoundError();

    const isDefault = data.isDefault === undefined ? current.isDefault : Boolean(data.isDefault);
    if (isDefault) {
      await tx.customerAddress.updateMany({ where: { userId }, data: { isDefault: false } });
    }

    let row = await tx.customerAddress.update({
      where: { id: addressId },
      data: { ...data, isDefault }
    });

    let addresses = await listAddresses(tx, userId);
    if (current.isDefault && !isDefault && addresses.length > 0) {
      const replacementDefault = addresses.find((address) => address.id !== addressId) || addresses[0];
      await tx.customerAddress.update({ where: { id: replacementDefault.id }, data: { isDefault: true } });
      addresses = await listAddresses(tx, userId);
      row = await tx.customerAddress.findUnique({ where: { id: addressId } });
    }

    return {
      address: formatAddress(row),
      addresses,
      message: "Address updated successfully."
    };
  });
}

async function setDefaultAddress(user, addressId) {
  const userId = await resolveCustomerUserId(user);
  return prisma.$transaction(async (tx) => {
    await lockCustomerAddressRows(tx, userId);
    const current = await tx.customerAddress.findFirst({ where: { id: addressId, userId } });
    if (!current) throw notFoundError();

    await tx.customerAddress.updateMany({ where: { userId }, data: { isDefault: false } });
    const row = await tx.customerAddress.update({ where: { id: addressId }, data: { isDefault: true } });
    return {
      address: formatAddress(row),
      addresses: await listAddresses(tx, userId),
      message: "Default address updated."
    };
  });
}

async function deleteAddress(user, addressId) {
  const userId = await resolveCustomerUserId(user);
  return prisma.$transaction(async (tx) => {
    await lockCustomerAddressRows(tx, userId);
    const current = await tx.customerAddress.findFirst({ where: { id: addressId, userId } });
    if (!current) throw notFoundError();

    await tx.customerAddress.delete({ where: { id: addressId } });
    let addresses = await listAddresses(tx, userId);
    if (current.isDefault && addresses.length > 0) {
      await tx.customerAddress.update({ where: { id: addresses[0].id }, data: { isDefault: true } });
      addresses = await listAddresses(tx, userId);
    }

    return { success: true, addresses, message: "Address deleted." };
  });
}

module.exports = {
  formatAddress,
  resolveCustomerUserId,
  getAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  setDefaultAddress,
  deleteAddress
};
