function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function validateBrowseServicesQuery(query = {}) {
  const category = typeof query.category === "string" ? query.category.trim() : "All";
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const location = typeof query.location === "string" ? query.location.trim() : (typeof query.city === "string" ? query.city.trim() : "All");
  const businessId = typeof query.businessId === "string" ? query.businessId.trim() : "";
  const branchId = typeof query.branchId === "string" ? query.branchId.trim() : "";
  const availability = typeof query.availability === "string" ? query.availability.trim() : "All";
  const priceRange = typeof query.priceRange === "string" ? query.priceRange.trim() : "All";
  const minRating = typeof query.minRating === "string" ? query.minRating.trim() : "All";
  const maxDistance = typeof query.maxDistance === "string" ? query.maxDistance.trim() : "All";
  const sortBy = typeof query.sortBy === "string" ? query.sortBy.trim() : (typeof query.sort === "string" ? query.sort.trim() : "relevance");

  const parsedPage = parseInt(query.page, 10);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const parsedLimit = parseInt(query.limit || query.pageSize, 10);
  const limit = Number.isInteger(parsedLimit) && parsedLimit > 0 && parsedLimit <= 100 ? parsedLimit : 50;

  return {
    category,
    search,
    location,
    businessId,
    branchId,
    availability,
    priceRange,
    minRating,
    maxDistance,
    sortBy,
    page,
    limit,
  };
}

function validateServiceDetailParams(params = {}) {
  const id = typeof params.id === "string" ? params.id.trim() : "";
  if (!id) {
    throw badRequest("Service identifier is required.");
  }
  return { id };
}

function validateBranchesQuery(query = {}) {
  const category = typeof query.category === "string" ? query.category.trim() : "All";
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const location = typeof query.location === "string" ? query.location.trim() : (typeof query.city === "string" ? query.city.trim() : "All");
  const minRating = typeof query.minRating === "string" ? query.minRating.trim() : "All";
  const maxDistance = typeof query.maxDistance === "string" ? query.maxDistance.trim() : "All";
  const availability = typeof query.availability === "string" ? query.availability.trim() : "All";
  const priceRange = typeof query.priceRange === "string" ? query.priceRange.trim() : "All";
  const businessId = typeof query.businessId === "string" ? query.businessId.trim() : "";
  const sortBy = typeof query.sortBy === "string" ? query.sortBy.trim() : (typeof query.sort === "string" ? query.sort.trim() : "relevance");

  const parsedPage = parseInt(query.page, 10);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const parsedLimit = parseInt(query.limit || query.pageSize, 10);
  const limit = Number.isInteger(parsedLimit) && parsedLimit > 0 && parsedLimit <= 100 ? parsedLimit : 50;

  return {
    category,
    search,
    location,
    minRating,
    maxDistance,
    availability,
    priceRange,
    businessId,
    sortBy,
    page,
    limit,
  };
}

module.exports = {
  validateBrowseServicesQuery,
  validateServiceDetailParams,
  validateBranchesQuery,
};

