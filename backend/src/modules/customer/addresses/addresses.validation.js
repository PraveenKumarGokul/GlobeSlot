function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function firstDefined(data, keys) {
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(data, key)) return data[key];
  }
  return undefined;
}

function validateAddressPayload(data, isUpdate = false) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw badRequest("Address payload is required.");
  }

  const normalized = {};
  const fields = [
    {
      target: "recipientName",
      aliases: ["recipientName", "name"],
      min: 2,
      max: 120,
      message: "Recipient name must be between 2 and 120 characters."
    },
    {
      target: "phone",
      aliases: ["phone", "phoneNumber"],
      message: "A valid contact phone number with at least 7 digits is required."
    },
    {
      target: "addressLine",
      aliases: ["addressLine", "street"],
      min: 3,
      max: 255,
      message: "Address line must be between 3 and 255 characters."
    },
    {
      target: "city",
      aliases: ["city"],
      min: 2,
      max: 100,
      message: "City must be between 2 and 100 characters."
    },
    {
      target: "state",
      aliases: ["state", "province"],
      min: 2,
      max: 100,
      message: "State must be between 2 and 100 characters."
    },
    {
      target: "postalCode",
      aliases: ["postalCode", "pin", "zipCode"],
      message: "Postal code must be 3-10 characters."
    }
  ];

  for (const field of fields) {
    const value = firstDefined(data, field.aliases);
    if (value === undefined && isUpdate) continue;
    if (typeof value !== "string") throw badRequest(field.message);
    const trimmed = value.trim();

    if (field.target === "phone") {
      if (!/^[\d\s+\-()]{7,20}$/.test(trimmed)) throw badRequest(field.message);
    } else if (field.target === "postalCode") {
      if (!/^[\w\d\s-]{3,10}$/.test(trimmed)) throw badRequest(field.message);
    } else if (trimmed.length < field.min || trimmed.length > field.max) {
      throw badRequest(field.message);
    }

    normalized[field.target] = trimmed;
  }

  const landmark = firstDefined(data, ["landmark", "area"]);
  if (landmark !== undefined || !isUpdate) {
    const normalizedLandmark = landmark == null ? "" : String(landmark).trim();
    if (normalizedLandmark.length > 255) throw badRequest("Landmark must not exceed 255 characters.");
    normalized.landmark = normalizedLandmark || null;
  }

  const addressType = firstDefined(data, ["addressType", "label"]);
  if (addressType !== undefined || !isUpdate) {
    const value = addressType === undefined ? "Home" : String(addressType).trim();
    if (!["Home", "Work", "Other"].includes(value)) {
      throw badRequest("Address type must be Home, Work, or Other.");
    }
    normalized.addressType = value;
  }

  if (Object.prototype.hasOwnProperty.call(data, "isDefault") || !isUpdate) {
    normalized.isDefault = Boolean(data.isDefault);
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
