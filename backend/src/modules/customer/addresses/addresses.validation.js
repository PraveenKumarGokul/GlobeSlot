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
    addressType: normalizedType,
    isDefault,
  };
}

function validateAddressId(params = {}) {
  const id = typeof params.id === "string" ? params.id.trim() : "";
  if (!id) {
    throw badRequest("Address ID is required.");
  }
  return id;
}

module.exports = {
  validateAddressPayload,
  validateAddressId,
};
