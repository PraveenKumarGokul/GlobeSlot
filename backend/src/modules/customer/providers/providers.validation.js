const { validateBranchesQuery } = require("../browse-services/browse-services.validation");

function validateProviderId(params = {}) {
  const id = typeof params.id === "string" ? params.id.trim() : "";
  if (!id) {
    const error = new Error("Provider identifier is required.");
    error.statusCode = 400;
    throw error;
  }
  return { id };
}

module.exports = {
  validateProvidersQuery: validateBranchesQuery,
  validateProviderId,
};
