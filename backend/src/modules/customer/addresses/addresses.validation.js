function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function validateAddressPayload(body = {}) {
  const recipientName = typeof body.recipientName === "string" ? body.recipientName.trim() : (typeof body.name === "string" ? body.name.trim() : "");
  const phone = typeof body.phone === "string" ? body.phone.trim() : (typeof body.phoneNumber === "string" ? body.phoneNumber.trim() : "");
  const addressLine = typeof body.addressLine === "string" ? body.addressLine.trim() : (typeof body.street === "string" ? body.street.trim() : "");
  const landmark = typeof body.landmark === "string" ? body.landmark.trim() : (typeof body.area === "string" ? body.area.trim() : "");
  const city = typeof body.city === "string" ? body.city.trim() : "";
  const state = typeof body.state === "string" ? body.state.trim() : (typeof body.province === "string" ? body.province.trim() : "");
  const postalCode = typeof body.postalCode === "string" ? body.postalCode.trim() : (typeof body.pin === "string" ? body.pin.trim() : (typeof body.zipCode === "string" ? body.zipCode.trim() : ""));
  const addressType = typeof body.addressType === "string" ? body.addressType.trim() : (typeof body.label === "string" ? body.label.trim() : "Home");
  const isDefault = Boolean(body.isDefault);

  if (!recipientName || recipientName.length < 2) {
    throw badRequest("Please enter a recipient name with at least 2 characters.");
  }
  if (!phone || !/^[\d\s+\-()]{7,20}$/.test(phone)) {
    throw badRequest("Please enter a valid contact phone number (at least 7 digits).");
  }
  if (!addressLine || addressLine.length < 3) {
    throw badRequest("Please enter a valid street address or house/flat number.");
  }
  if (!city || city.length < 2) {
    throw badRequest("Please enter a valid city name.");
  }
  if (!state || state.length < 2) {
    throw badRequest("Please enter a valid state or province.");
  }
  if (!postalCode || !/^[\w\d\s-]{3,10}$/.test(postalCode)) {
    throw badRequest("Please enter a valid postal code or PIN (3-10 characters).");
  }

  const normalizedType = ["Home", "Work", "Other"].includes(addressType) ? addressType : "Home";

  return {
    recipientName,
    phone,
    addressLine,
    landmark: landmark || null,
    city,
    state,
    postalCode,
    addressType,
    isDefault
  } = data;

  const normalized = {};

  if (!isUpdate || recipientName !== undefined) {
    if (!recipientName || typeof recipientName !== "string" || recipientName.trim().length < 2) {
      throw badRequest("Recipient name must be at least 2 characters.");
    }
    normalized.recipientName = recipientName.trim();
  }

  if (!isUpdate || phone !== undefined) {
    if (!phone || typeof phone !== "string" || !/^[\d\s+\-()]{7,20}$/.test(phone.trim())) {
      throw badRequest("A valid contact phone number with at least 7 digits is required.");
    }
    normalized.phone = phone.trim();
  }

  if (!isUpdate || addressLine !== undefined) {
    if (!addressLine || typeof addressLine !== "string" || addressLine.trim().length < 3) {
      throw badRequest("Address line must be at least 3 characters.");
    }
    normalized.addressLine = addressLine.trim();
  }

  if (landmark !== undefined) {
    normalized.landmark = landmark ? String(landmark).trim() : null;
  } else if (!isUpdate) {
    normalized.landmark = null;
  }

  if (!isUpdate || city !== undefined) {
    if (!city || typeof city !== "string" || city.trim().length < 2) {
      throw badRequest("City must be at least 2 characters.");
    }
    normalized.city = city.trim();
  }

  if (!isUpdate || state !== undefined) {
    if (!state || typeof state !== "string" || state.trim().length < 2) {
      throw badRequest("State must be at least 2 characters.");
    }
    normalized.state = state.trim();
  }

  if (!isUpdate || postalCode !== undefined) {
    if (!postalCode || typeof postalCode !== "string" || !/^[\w\d\s-]{3,10}$/.test(postalCode.trim())) {
      throw badRequest("Postal code must be 3-10 characters.");
    }
    normalized.postalCode = postalCode.trim();
  }

  if (addressType !== undefined) {
    const rawType = String(addressType).trim();
    normalized.addressType = ["Home", "Work", "Other"].includes(rawType) ? rawType : (rawType || "Home");
  } else if (!isUpdate) {
    normalized.addressType = "Home";
  }

  if (isDefault !== undefined) {
    normalized.isDefault = Boolean(isDefault);
  } else if (!isUpdate) {
    normalized.isDefault = false;
  }

  return normalized;
}

function validateAddressIdParam(params) {
  const id = params?.id;
  if (!id || typeof id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    throw badRequest("A valid address ID is required.");
  }
  return id;
}

module.exports = {
  validateAddressPayload,
  validateAddressId,
};
