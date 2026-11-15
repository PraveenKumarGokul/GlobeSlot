const crypto = require("node:crypto");

const RAZORPAY_API = "https://api.razorpay.com/v1";

function getCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    const error = new Error(
      "Razorpay Test Mode is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to the backend environment.",
    );
    error.statusCode = 503;
    throw error;
  }
  return { keyId, keySecret };
}

async function requestRazorpay(path, { method = "GET", body } = {}) {
  const { keyId, keySecret } = getCredentials();
  const authorization = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  let response;

  try {
    response = await fetch(`${RAZORPAY_API}${path}`, {
      method,
      headers: {
        Authorization: `Basic ${authorization}`,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    const error = new Error("Could not connect to Razorpay. Try again shortly.");
    error.statusCode = 502;
    throw error;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(
      response.status === 401
        ? "Razorpay rejected the configured API keys. Check that both keys are from Test Mode."
        : data.error?.description || "Razorpay could not complete the payment request.",
    );
    error.statusCode = response.status === 401 ? 503 : 502;
    throw error;
  }

  return data;
}

function createOrder(order) {
  return requestRazorpay("/orders", { method: "POST", body: order });
}

function fetchOrder(orderId) {
  return requestRazorpay(`/orders/${encodeURIComponent(orderId)}`);
}

function verifyCheckoutSignature(orderId, paymentId, signature) {
  const { keySecret } = getCredentials();
  if (typeof signature !== "string" || !/^[a-f0-9]{64}$/i.test(signature)) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest();
  const supplied = Buffer.from(signature, "hex");
  return supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);
}

function fetchPayment(paymentId) {
  return requestRazorpay(`/payments/${encodeURIComponent(paymentId)}`);
}

function fetchOrderPayments(orderId) {
  return requestRazorpay(`/orders/${encodeURIComponent(orderId)}/payments`);
}

module.exports = { createOrder, fetchOrder, fetchPayment, fetchOrderPayments, getCredentials, verifyCheckoutSignature };
