const tenantManagementService = require("./tenant-management.service");
const { validateCreateTenant, validateUpdateTenant } = require("./tenant-management.validation");

async function getTenants(req, res, next) {
  try {
    res.set("Cache-Control", "no-store");
    const result = await tenantManagementService.getTenants(req.query);
    res.json({
      success: true,
      tenants: result.tenants,
      summary: result.summary,
    });
  } catch (err) {
    next(err);
  }
}

async function getTenantById(req, res, next) {
  try {
    const tenant = await tenantManagementService.getTenantById(req.params.id);
    res.json({
      success: true,
      tenant,
    });
  } catch (err) {
    next(err);
  }
}

async function createTenant(req, res, next) {
  try {
    const validation = validateCreateTenant(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0] || "Invalid tenant data.",
        errors: validation.errors,
      });
    }
    const tenant = await tenantManagementService.createTenant(req.body, req.user);
    res.status(201).json({
      success: true,
      tenant,
      business: tenant,
    });
  } catch (err) {
    next(err);
  }
}

async function updateTenant(req, res, next) {
  try {
    const validation = validateUpdateTenant(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0] || "Invalid tenant data.",
        errors: validation.errors,
      });
    }
    const tenant = await tenantManagementService.updateTenant(req.params.id, req.body, req.user);
    res.json({
      success: true,
      tenant,
      business: tenant,
    });
  } catch (err) {
    next(err);
  }
}

async function deleteTenant(req, res, next) {
  try {
    const result = await tenantManagementService.deleteTenant(req.params.id, req.user);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTenants,
  getTenantById,
  createTenant,
  updateTenant,
  deleteTenant,
};

