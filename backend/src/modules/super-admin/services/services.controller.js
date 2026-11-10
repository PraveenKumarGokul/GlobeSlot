const servicesService = require("./services.service");

async function getServices(req, res, next) {
  try {
    const data = await servicesService.getServices(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
}

async function getServiceById(req, res, next) {
  try {
    const service = await servicesService.getServiceById(req.params.id);
    if (!service) {
      return res.status(404).json({ error: "Service not found" });
    }
    res.json({ service });
  } catch (error) {
    next(error);
  }
}

async function createService(req, res, next) {
  try {
    const service = await servicesService.createService(req.body);
    res.status(201).json({
      service,
      message: `Service "${service.name}" created successfully`
    });
  } catch (error) {
    next(error);
  }
}

async function updateService(req, res, next) {
  try {
    const updated = await servicesService.updateService(req.params.id, req.body);
    res.json({
      service: updated,
      message: `Service "${updated.name}" updated successfully`
    });
  } catch (error) {
    next(error);
  }
}

async function updateStatus(req, res, next) {
  try {
    const updated = await servicesService.updateStatus(req.params.id, req.body);
    res.json({
      service: updated,
      message: `Service "${updated.name}" status updated to ${updated.status}`
    });
  } catch (error) {
    next(error);
  }
}

async function deleteService(req, res, next) {
  try {
    const result = await servicesService.deleteService(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getStats(req, res, next) {
  try {
    const stats = await servicesService.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getServices,
  getServiceById,
  createService,
  updateService,
  updateStatus,
  deleteService,
  getStats
};

