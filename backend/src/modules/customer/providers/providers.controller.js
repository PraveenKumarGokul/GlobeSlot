const providersService = require("./providers.service");
const { validateProvidersQuery, validateProviderId } = require("./providers.validation");

async function getProviders(req, res, next) {
  try {
    const validated = validateProvidersQuery(req.query);
    const result = await providersService.getProviders(validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getProviderById(req, res, next) {
  try {
    const { id } = validateProviderId(req.params);
    const result = await providersService.getProviderById(id);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getProviders,
  getProviderById,
};
