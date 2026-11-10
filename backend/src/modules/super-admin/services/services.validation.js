function validateCreateService(req, res, next) {
  const { name, businessId, tenantName, durationMinutes, price, pricePaise } = req.body;

  if (!name || typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "Service name is required" });
  }

  if (!businessId && !tenantName) {
    return res.status(400).json({ error: "Tenant workspace (businessId or tenantName) is required" });
  }

  const duration = parseInt(durationMinutes, 10);
  if (isNaN(duration) || duration <= 0) {
    return res.status(400).json({ error: "Duration must be a positive number of minutes" });
  }

  const parsedPaise = pricePaise !== undefined ? parseInt(pricePaise, 10) : (parseFloat(price) || 0) * 100;
  if (isNaN(parsedPaise) || parsedPaise < 0) {
    return res.status(400).json({ error: "Valid price is required" });
  }

  req.body.durationMinutes = duration;
  req.body.pricePaise = Math.round(parsedPaise);
  next();
}

function validateUpdateService(req, res, next) {
  const { name, durationMinutes, price, pricePaise } = req.body;

  if (name !== undefined && (typeof name !== "string" || !name.trim())) {
    return res.status(400).json({ error: "Service name must be a non-empty string" });
  }

  if (durationMinutes !== undefined) {
    const duration = parseInt(durationMinutes, 10);
    if (isNaN(duration) || duration <= 0) {
      return res.status(400).json({ error: "Duration must be a positive number of minutes" });
    }
    req.body.durationMinutes = duration;
  }

  if (pricePaise !== undefined || price !== undefined) {
    const parsedPaise = pricePaise !== undefined ? parseInt(pricePaise, 10) : (parseFloat(price) || 0) * 100;
    if (isNaN(parsedPaise) || parsedPaise < 0) {
      return res.status(400).json({ error: "Valid price is required" });
    }
    req.body.pricePaise = Math.round(parsedPaise);
  }

  next();
}

module.exports = {
  validateCreateService,
  validateUpdateService
};

