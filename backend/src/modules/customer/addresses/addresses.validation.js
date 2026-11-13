function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function validateAddressPayload(data, isUpdate = false) {
  if (!data || typeof data !== "object") {
    throw badRequest("Address payload is required.");
  }

  const {
    recipientName,
    phone,
    addressLine,
    landmark,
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
  validateAddressIdParam
};
