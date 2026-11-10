function validateCreateInvoice(req, res, next) {
  const { tenantName, businessId, plan, billingCycle, amount } = req.body || {};
  if (!tenantName && !businessId) {
    return res.status(400).json({ error: "Tenant name or business ID is required" });
  }
  if (!plan) {
    return res.status(400).json({ error: "Plan is required" });
  }
  if (amount === undefined || amount === null || isNaN(Number(amount)) || Number(amount) < 0) {
    return res.status(400).json({ error: "Valid non-negative amount is required" });
  }
  if (billingCycle && !["Monthly", "Annual", "MONTHLY", "YEARLY"].includes(billingCycle)) {
    return res.status(400).json({ error: "Billing cycle must be Monthly or Annual" });
  }
  next();
}

function validateMarkPaid(req, res, next) {
  next();
}

function validateUpdateStatus(req, res, next) {
  const { status } = req.body || {};
  const validStatuses = ["PAID", "PENDING", "FAILED", "REFUNDED", "Paid", "Pending Payment"];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: "Invalid payment status" });
  }
  next();
}

module.exports = {
  validateCreateInvoice,
  validateMarkPaid,
  validateUpdateStatus
};

