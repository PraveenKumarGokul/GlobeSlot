const supportService = require("./support.service");
const {
  validateCreateTicket,
  validateReplyTicket,
  validateTicketStatus,
} = require("./support.validation");

async function getTickets(req, res, next) {
  try {
    const result = await supportService.getCustomerTickets(req.user, req.query);
    res.json({
      success: true,
      tickets: result.tickets,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    });
  } catch (error) {
    next(error);
  }
}

async function getTicketById(req, res, next) {
  try {
    const ticket = await supportService.getCustomerTicketById(req.params.id, req.user);
    res.json({
      success: true,
      ticket,
    });
  } catch (error) {
    next(error);
  }
}

async function createTicket(req, res, next) {
  try {
    const validation = validateCreateTicket(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        error: {
          message: validation.errors[0],
          details: validation.errors,
        },
      });
    }

    const ticket = await supportService.createCustomerTicket(req.body, req.user);
    res.status(201).json({
      success: true,
      ticket,
      message: "Support ticket registered successfully.",
    });
  } catch (error) {
    next(error);
  }
}

async function replyTicket(req, res, next) {
  try {
    const validation = validateReplyTicket(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        error: {
          message: validation.errors[0],
          details: validation.errors,
        },
      });
    }

    const result = await supportService.replyCustomerTicket(req.params.id, req.body, req.user);
    res.json({
      success: true,
      ticket: result.ticket,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
}

async function updateStatus(req, res, next) {
  try {
    const validation = validateTicketStatus(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        error: {
          message: validation.errors[0],
          details: validation.errors,
        },
      });
    }

    const ticket = await supportService.updateCustomerTicketStatus(req.params.id, req.body.status, req.user);
    res.json({
      success: true,
      ticket,
      message: `Ticket status updated to ${req.body.status}.`,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getTickets,
  getTicketById,
  createTicket,
  replyTicket,
  updateStatus,
};

