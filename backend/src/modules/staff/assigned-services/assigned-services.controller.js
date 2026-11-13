const assignedServicesService = require("./assigned-services.service");

async function getAssignedServices(req, res, next) {
  try {
    const data = await assignedServicesService.getAssignedServices(req, req.query);
    return res.json({
      success: true,
      ...data,
      data,
    });
  } catch (err) {
    return next(err);
  }
}

async function getAssignedServiceById(req, res, next) {
  try {
    const data = await assignedServicesService.getAssignedServiceById(req, req.params.id);
    return res.json({
      success: true,
      data,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAssignedServices,
  getAssignedServiceById,
};

