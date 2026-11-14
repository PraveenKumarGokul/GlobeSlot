const supportService = require("./support.service");

async function listTickets(req, res, next) {
  try {
    const data = await supportService.getSupportTickets(req.user, req.query);
    res.json({
      success: true,
      data,
      tickets: data.tickets,
      total: data.total,
      stats: data.stats,
      operatorOptions: data.operatorOptions,
      tenantOptions: data.tenantOptions,
      categoryOptions: data.categoryOptions,
      page: data.page,
      pageSize: data.pageSize,
      totalPages: data.totalPages,
    });
  } catch (err) {
    next(err);
  }
}

async function getTicketById(req, res, next) {
  try {
    const data = await supportService.getSupportTicketById(req.user, req.params.id);
    res.json({
      success: true,
      data,
      ticket: data,
    });
  } catch (err) {
    next(err);
  }
}

async function createTicket(req, res, next) {
  try {
    const data = await supportService.createSupportTicket(req.user, req.body);
    res.status(201).json({
      success: true,
      message: "Support ticket registered successfully.",
      data,
      ticket: data,
    });
  } catch (err) {
    next(err);
  }
}

async function updateTicket(req, res, next) {
  try {
    const data = await supportService.updateTicketDetails(
      req.user,
      req.params.id,
      req.body
    );
    res.json({
      success: true,
      message: "Ticket updated successfully.",
      data,
      ticket: data,
    });
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const data = await supportService.updateTicketStatus(
      req.user,
      req.params.id,
      req.body.status
    );
    res.json({
      success: true,
      message: "Ticket status updated successfully.",
      data,
      ticket: data,
    });
  } catch (err) {
    next(err);
  }
}

async function addResponse(req, res, next) {
  try {
    const data = await supportService.addTicketResponse(
      req.user,
      req.params.id,
      req.body
    );
    res.json({
      success: true,
      message: "Response appended to ticket conversation.",
      data,
      ticket: data,
    });
  } catch (err) {
    next(err);
  }
}

async function escalateTicket(req, res, next) {
  try {
    const data = await supportService.escalateTicket(
      req.user,
      req.params.id,
      req.body
    );
    res.json({
      success: true,
      message: "Ticket escalated to senior administration.",
      data,
      ticket: data,
    });
  } catch (err) {
    next(err);
  }
}

async function listOperators(req, res, next) {
  try {
    const operators = await supportService.getAdminOperators(req.user);
    res.json({
      success: true,
      data: operators,
      operators,
    });
  } catch (err) {
    next(err);
  }
}

async function getStats(req, res, next) {
  try {
    const data = await supportService.getSupportTickets(req.user, { limit: 1 });
    res.json({
      success: true,
      data: data.stats,
      stats: data.stats,
    });
  } catch (err) {
    next(err);
  }
}

async function getTenants(req, res, next) {
  try {
    const { businesses } = await supportService.getAllowedBusinesses(req.user);
    res.json({
      success: true,
      data: businesses,
      tenants: businesses,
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
  escalateTicket,
  listOperators,
  getStats,
  getTenants,
};
