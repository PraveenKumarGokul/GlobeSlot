const tenantRequestsService = require("./tenant-requests.service");

async function getRequests(req, res, next) {
  try {
    const result = await tenantRequestsService.getRequests(req.user, req.query);
    res.json({
      success: true,
      requests: result.requests,
      total: result.total,
      summary: result.summary
    });
  } catch (err) {
    next(err);
  }
}

async function getRequestById(req, res, next) {
  try {
    const request = await tenantRequestsService.getRequestById(req.params.id, req.user);
    res.json({
      success: true,
      request
    });
  } catch (err) {
    next(err);
  }
}

async function approveRequest(req, res, next) {
  try {
    const result = await tenantRequestsService.approveRequest(req.params.id, req.user);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function rejectRequest(req, res, next) {
  try {
    const result = await tenantRequestsService.rejectRequest(req.params.id, req.body, req.user);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getRequests,
  getRequestById,
  approveRequest,
  rejectRequest
};

