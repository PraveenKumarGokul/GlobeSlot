const notificationsService = require("./notifications.service");

async function listTickets(req, res, next) {
  try {
    const data = await notificationsService.getSupportTickets(req.query);
    res.json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
}

async function getTicketById(req, res, next) {
  try {
    const data = await notificationsService.getSupportTicketById(req.params.id);
    res.json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
}

async function createTicket(req, res, next) {
  try {
    const data = await notificationsService.createSupportTicket(req.body, req.user);
    res.status(201).json({
      success: true,
      message: "Support ticket registered successfully.",
      data,
    });
  } catch (err) {
    next(err);
  }
}

async function updateTicket(req, res, next) {
  try {
    const data = await notificationsService.updateTicketDetails(
      req.params.id,
      req.body,
      req.user
    );
    res.json({
      success: true,
      message: "Ticket updated successfully.",
      data,
    });
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const data = await notificationsService.updateTicketStatus(
      req.params.id,
      req.body.status,
      req.user
    );
    res.json({
      success: true,
      message: "Ticket status updated successfully.",
      data,
    });
  } catch (err) {
    next(err);
  }
}

async function addResponse(req, res, next) {
  try {
    const data = await notificationsService.addTicketResponse(
      req.params.id,
      req.body,
      req.user
    );
    res.json({
      success: true,
      message: "Response appended to ticket conversation.",
      data,
    });
  } catch (err) {
    next(err);
  }
}

async function listNotifications(req, res, next) {
  try {
    const data = await notificationsService.getOperationalNotifications();
    res.json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
}

async function listOperators(req, res, next) {
  try {
    const data = await notificationsService.getAdminOperators();
    res.json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listTickets,
  getTicketById,
  createTicket,
  updateTicket,
  updateStatus,
  addResponse,
  listNotifications,
  listOperators,
};
