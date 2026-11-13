const browseServicesService = require("../browse-services/browse-services.service");

async function getProviders(params = {}) {
  const result = await browseServicesService.getBrowseBranches(params);
  return {
    providers: result.branches,
    data: result.branches,
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  };
}

async function getProviderById(id) {
  const result = await browseServicesService.getBrowseBranchById(id);
  return {
    provider: result.branch,
    data: result.branch,
  };
}

module.exports = {
  getProviders,
  getProviderById,
};
