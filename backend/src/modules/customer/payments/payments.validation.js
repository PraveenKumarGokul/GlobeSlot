function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function validatePaymentHistoryQuery(query = {}) {
  const status = typeof query.status === "string" ? query.status.trim() : "All Transactions";
  const category = typeof query.category === "string" ? query.category.trim() : "All Categories";
  const paymentMethod = typeof query.paymentMethod === "string" ? query.paymentMethod.trim() : "All Methods";
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const startDate = typeof query.startDate === "string" ? query.startDate.trim() : "";
  const endDate = typeof query.endDate === "string" ? query.endDate.trim() : "";
  const sortBy = typeof query.sortBy === "string" ? query.sortBy.trim() : "date-desc";

  const parsedPage = parseInt(query.page, 10);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const parsedLimit = parseInt(query.limit || query.pageSize, 10);
  const limit = Number.isInteger(parsedLimit) && parsedLimit > 0 && parsedLimit <= 100 ? parsedLimit : 50;

  return {
    status,
    category,
    paymentMethod,
    search,
    startDate,
    endDate,
    sortBy,
    page,
    limit,
  };
}

function validatePaymentDetailParams(params = {}) {
  const id = typeof params.id === "string" ? params.id.trim() : "";
  if (!id) {
    throw badRequest("Transaction identifier is required.");
  }
  return { id };
}

function validatePaymentRetry(body = {}) {
  const paymentId = typeof body.paymentId === "string" ? body.paymentId.trim() : (typeof body.transactionId === "string" ? body.transactionId.trim() : "");
  const appointmentId = typeof body.appointmentId === "string" ? body.appointmentId.trim() : "";
  const paymentMethod = typeof body.paymentMethod === "string" ? body.paymentMethod.trim() : "CARD";

  return {
    paymentId,
    appointmentId,
    paymentMethod,
  };
}

module.exports = {
  validatePaymentHistoryQuery,
  validatePaymentDetailParams,
  validatePaymentRetry,
};

