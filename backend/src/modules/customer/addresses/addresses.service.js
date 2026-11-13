const prisma = require("../../../lib/prisma");

function formatAddress(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    recipientName: row.recipient_name,
    phone: row.phone,
    addressLine: row.address_line,
    street: row.address_line,
    landmark: row.landmark || "",
    area: row.landmark || "",
    city: row.city,
    state: row.state,
    postalCode: row.postal_code,
    addressType: row.address_type,
    label: row.address_type,
    isDefault: Boolean(row.is_default),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function resolveCustomerUserId(user) {
  if (!user) {
    const error = new Error("Authenticated user context is required.");
    error.statusCode = 401;
    throw error;
  }

  if (user.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user.id)) {
    const existing = await prisma.user.findUnique({ where: { id: user.id } });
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
      }
    });
    if (found) return found.id;
  }

  const error = new Error("Authenticated user profile could not be resolved.");
  error.statusCode = 401;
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
  const rows = await prisma.$queryRawUnsafe(
    "SELECT * FROM customer_addresses WHERE user_id = $1::uuid ORDER BY is_default DESC, created_at DESC",
    userId
  );
  return {
    addresses: (rows || []).map(formatAddress)
  };
}

async function getAddressById(user, addressId) {
  const userId = await resolveCustomerUserId(user);
  const rows = await prisma.$queryRawUnsafe(
    "SELECT * FROM customer_addresses WHERE id = $1::uuid AND user_id = $2::uuid LIMIT 1",
    addressId,
    userId
  );

  if (!rows || rows.length === 0) {
    const error = new Error("Address not found or unauthorized.");
    error.statusCode = 404;
    throw error;
  }

  return {
    address: formatAddress(rows[0])
  };
}

async function createAddress(user, data) {
  const userId = await resolveCustomerUserId(user);

  const countRows = await prisma.$queryRawUnsafe(
    "SELECT COUNT(*)::int AS total FROM customer_addresses WHERE user_id = $1::uuid",
    userId
  );
  const total = countRows?.[0]?.total || 0;
  const shouldBeDefault = total === 0 || Boolean(data.isDefault);

  if (shouldBeDefault) {
    await prisma.$executeRawUnsafe(
      "UPDATE customer_addresses SET is_default = false, updated_at = NOW() WHERE user_id = $1::uuid",
      userId
    );
  }

  const inserted = await prisma.$queryRawUnsafe(
    `INSERT INTO customer_addresses (
      user_id,
      recipient_name,
      phone,
      address_line,
      landmark,
      city,
      state,
      postal_code,
      address_type,
      is_default,
      created_at,
      updated_at
    ) VALUES (
      $1::uuid,
      $2,
      $3,
      $4,
      $5,
      $6,
      $7,
      $8,
      $9,
      $10,
      NOW(),
      NOW()
    ) RETURNING *`,
    userId,
    data.recipientName,
    data.phone,
    data.addressLine,
    data.landmark || null,
    data.city,
    data.state,
    data.postalCode,
    data.addressType || "Home",
    shouldBeDefault
  );

  const updatedList = await prisma.$queryRawUnsafe(
    "SELECT * FROM customer_addresses WHERE user_id = $1::uuid ORDER BY is_default DESC, created_at DESC",
    userId
  );

  return {
    address: formatAddress(inserted[0]),
    addresses: (updatedList || []).map(formatAddress),
    message: "Address saved successfully."
  };
}

async function updateAddress(user, addressId, data) {
  const userId = await resolveCustomerUserId(user);

  const existingRows = await prisma.$queryRawUnsafe(
    "SELECT * FROM customer_addresses WHERE id = $1::uuid AND user_id = $2::uuid LIMIT 1",
    addressId,
    userId
  );

  if (!existingRows || existingRows.length === 0) {
    const error = new Error("Address not found or unauthorized.");
    error.statusCode = 404;
    throw error;
  }

  const current = existingRows[0];
  const nextRecipientName = data.recipientName !== undefined ? data.recipientName : current.recipient_name;
  const nextPhone = data.phone !== undefined ? data.phone : current.phone;
  const nextAddressLine = data.addressLine !== undefined ? data.addressLine : current.address_line;
  const nextLandmark = data.landmark !== undefined ? (data.landmark || null) : current.landmark;
  const nextCity = data.city !== undefined ? data.city : current.city;
  const nextState = data.state !== undefined ? data.state : current.state;
  const nextPostalCode = data.postalCode !== undefined ? data.postalCode : current.postal_code;
  const nextAddressType = data.addressType !== undefined ? data.addressType : current.address_type;
  const nextIsDefault = data.isDefault !== undefined ? Boolean(data.isDefault) : current.is_default;

  if (nextIsDefault) {
    await prisma.$executeRawUnsafe(
      "UPDATE customer_addresses SET is_default = false, updated_at = NOW() WHERE user_id = $1::uuid",
      userId
    );
  }

  const updatedRows = await prisma.$queryRawUnsafe(
    `UPDATE customer_addresses SET
      recipient_name = $1,
      phone = $2,
      address_line = $3,
      landmark = $4,
      city = $5,
      state = $6,
      postal_code = $7,
      address_type = $8,
      is_default = $9,
      updated_at = NOW()
    WHERE id = $10::uuid AND user_id = $11::uuid
    RETURNING *`,
    nextRecipientName,
    nextPhone,
    nextAddressLine,
    nextLandmark,
    nextCity,
    nextState,
    nextPostalCode,
    nextAddressType,
    nextIsDefault,
    addressId,
    userId
  );

  const updatedList = await prisma.$queryRawUnsafe(
    "SELECT * FROM customer_addresses WHERE user_id = $1::uuid ORDER BY is_default DESC, created_at DESC",
    userId
  );

  return {
    address: formatAddress(updatedRows[0]),
    addresses: (updatedList || []).map(formatAddress),
    message: "Address updated successfully."
  };
}

async function setDefaultAddress(user, addressId) {
  const userId = await resolveCustomerUserId(user);

  const existingRows = await prisma.$queryRawUnsafe(
    "SELECT * FROM customer_addresses WHERE id = $1::uuid AND user_id = $2::uuid LIMIT 1",
    addressId,
    userId
  );

  if (!existingRows || existingRows.length === 0) {
    const error = new Error("Address not found or unauthorized.");
    error.statusCode = 404;
    throw error;
  }

  await prisma.$executeRawUnsafe(
    "UPDATE customer_addresses SET is_default = false, updated_at = NOW() WHERE user_id = $1::uuid",
    userId
  );

  const updatedRows = await prisma.$queryRawUnsafe(
    "UPDATE customer_addresses SET is_default = true, updated_at = NOW() WHERE id = $1::uuid AND user_id = $2::uuid RETURNING *",
    addressId,
    userId
  );

  const updatedList = await prisma.$queryRawUnsafe(
    "SELECT * FROM customer_addresses WHERE user_id = $1::uuid ORDER BY is_default DESC, created_at DESC",
    userId
  );

  return {
    address: formatAddress(updatedRows[0]),
    addresses: (updatedList || []).map(formatAddress),
    message: "Default address updated."
  };
}

async function deleteAddress(user, addressId) {
  const userId = await resolveCustomerUserId(user);

  const existingRows = await prisma.$queryRawUnsafe(
    "SELECT * FROM customer_addresses WHERE id = $1::uuid AND user_id = $2::uuid LIMIT 1",
    addressId,
    userId
  );

  if (!existingRows || existingRows.length === 0) {
    const error = new Error("Address not found or unauthorized.");
    error.statusCode = 404;
    throw error;
  }

  const wasDefault = Boolean(existingRows[0].is_default);

  await prisma.$executeRawUnsafe(
    "DELETE FROM customer_addresses WHERE id = $1::uuid AND user_id = $2::uuid",
    addressId,
    userId
  );

  let remaining = await prisma.$queryRawUnsafe(
    "SELECT * FROM customer_addresses WHERE user_id = $1::uuid ORDER BY is_default DESC, created_at DESC",
    userId
  );

  if (wasDefault && remaining && remaining.length > 0) {
    const firstRemainingId = remaining[0].id;
    await prisma.$executeRawUnsafe(
      "UPDATE customer_addresses SET is_default = true, updated_at = NOW() WHERE id = $1::uuid",
      firstRemainingId
    );
    remaining = await prisma.$queryRawUnsafe(
      "SELECT * FROM customer_addresses WHERE user_id = $1::uuid ORDER BY is_default DESC, created_at DESC",
      userId
    );
  }

  return {
    success: true,
    addresses: (remaining || []).map(formatAddress),
    message: "Address deleted."
  };
}

module.exports = {
  getAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  setDefaultAddress,
  deleteAddress,
};
