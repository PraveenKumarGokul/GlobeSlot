const paymentsService = require("./payments.service");
const {
  validatePaymentHistoryQuery,
  validatePaymentDetailParams,
  validatePaymentRetry,
} = require("./payments.validation");

async function createOrder(req, res, next) {
  try {
    const result = await paymentsService.createRazorpayOrder(req, req.body);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function verifyPayment(req, res, next) {
  try {
    const result = await paymentsService.verifyRazorpayPayment(req, req.body);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getPaymentHistory(req, res, next) {
  try {
    const validated = validatePaymentHistoryQuery(req.query);
    const result = await paymentsService.getCustomerPaymentHistory(req, validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getPaymentById(req, res, next) {
  try {
    const { id } = validatePaymentDetailParams(req.params);
    const result = await paymentsService.getCustomerPaymentById(req, id);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function retryPayment(req, res, next) {
  try {
    const validated = validatePaymentRetry(req.body);
    const result = await paymentsService.retryCustomerPayment(req, validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createOrder,
  verifyPayment,
  getPaymentHistory,
  getPaymentById,
  retryPayment,
};

