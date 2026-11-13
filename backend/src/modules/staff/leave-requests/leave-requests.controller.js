const leaveRequestsService = require("./leave-requests.service");

async function getLeaveRequests(req, res, next) {
  try {
    const data = await leaveRequestsService.getStaffLeaveRequests(req, req.query);
    return res.json({
      success: true,
      ...data,
      data,
    });
  } catch (err) {
    return next(err);
  }
}

async function getLeaveRequestById(req, res, next) {
  try {
    const data = await leaveRequestsService.getStaffLeaveRequestById(req, req.params.id);
    return res.json({
      success: true,
      data,
    });
  } catch (err) {
    return next(err);
  }
}

async function applyLeave(req, res, next) {
  try {
    const data = await leaveRequestsService.applyStaffLeave(req, req.body);
    return res.status(201).json({
      success: true,
      message: "Leave request submitted successfully.",
      data,
    });
  } catch (err) {
    return next(err);
  }
}

async function withdrawLeave(req, res, next) {
  try {
    const data = await leaveRequestsService.withdrawStaffLeave(req, req.params.id);
    return res.json({
      success: true,
      message: "Leave request withdrawn successfully.",
      data,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getLeaveRequests,
  getLeaveRequestById,
  applyLeave,
  withdrawLeave,
};

