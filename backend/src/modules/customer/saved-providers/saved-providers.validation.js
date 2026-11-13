function validateProviderIdParam(params = {}) {
  const providerId = typeof params.providerId === "string" ? params.providerId.trim() : "";
  if (!providerId) {
    const error = new Error("Provider identifier is required.");
    error.statusCode = 400;
    throw error;
  }
  return { providerId };
}

function validateSyncPayload(body = {}) {
  const providerIds = Array.isArray(body.providerIds)
    ? body.providerIds
    : (Array.isArray(body.savedProviderIds) ? body.savedProviderIds : null);

  if (!providerIds) {
    const error = new Error("An array of providerIds is required.");
    error.statusCode = 400;
    throw error;
  }
  return { providerIds };
}

module.exports = {
  validateProviderIdParam,
  validateSyncPayload,
};
