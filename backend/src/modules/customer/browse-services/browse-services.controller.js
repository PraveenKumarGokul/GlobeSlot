const browseServicesService = require("./browse-services.service");
const {
  validateBrowseServicesQuery,
  validateServiceDetailParams,
  validateBranchesQuery,
} = require("./browse-services.validation");

async function getServices(req, res, next) {
  try {
    const validated = validateBrowseServicesQuery(req.query);
    const result = await browseServicesService.getBrowseServices(validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getServiceById(req, res, next) {
  try {
    const { id } = validateServiceDetailParams(req.params);
    const result = await browseServicesService.getBrowseServiceById(id);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getBranches(req, res, next) {
  try {
    const validated = validateBranchesQuery(req.query);
    const result = await browseServicesService.getBrowseBranches(validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getBranchById(req, res, next) {
  try {
    const id = typeof req.params.id === "string" ? req.params.id.trim() : "";
    if (!id) {
      const error = new Error("Branch identifier is required.");
      error.statusCode = 400;
      throw error;
    }
    const result = await browseServicesService.getBrowseBranchById(id);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getCategories(req, res, next) {
  try {
    const result = await browseServicesService.getBrowseCategories();
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getServices,
  getServiceById,
  getBranches,
  getBranchById,
  getCategories,
};

