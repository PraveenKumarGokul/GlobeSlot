const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const controller = require("./support.controller");
const {
  validateTicketQuery,
  validateCreateTicket,
  validateUpdateTicketStatus,
  validateUpdateTicket,
  validateTicketResponse,
  validateEscalateTicket,
  validateTicketId,
} = require("./support.validation");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("ADMIN", "SUPER_ADMIN"));

router.get("/operators", controller.listOperators);
router.get("/stats", controller.getStats);
router.get("/tenants", controller.getTenants);

router.get("/tickets/:id", validateTicketId, controller.getTicketById);
router.patch("/tickets/:id/status", validateTicketId, validateUpdateTicketStatus, controller.updateStatus);
router.patch("/tickets/:id/escalate", validateTicketId, validateEscalateTicket, controller.escalateTicket);
router.post("/tickets/:id/escalate", validateTicketId, validateEscalateTicket, controller.escalateTicket);
router.patch("/tickets/:id", validateTicketId, validateUpdateTicket, controller.updateTicket);
router.put("/tickets/:id", validateTicketId, validateUpdateTicket, controller.updateTicket);
router.post("/tickets/:id/respond", validateTicketId, validateTicketResponse, controller.addResponse);
router.get("/tickets", validateTicketQuery, controller.listTickets);
router.post("/tickets", validateCreateTicket, controller.createTicket);

// Direct aliases
router.get("/:id", validateTicketId, controller.getTicketById);
router.patch("/:id/status", validateTicketId, validateUpdateTicketStatus, controller.updateStatus);
router.patch("/:id", validateTicketId, validateUpdateTicket, controller.updateTicket);
router.post("/:id/respond", validateTicketId, validateTicketResponse, controller.addResponse);
router.get("/", validateTicketQuery, controller.listTickets);
router.post("/", validateCreateTicket, controller.createTicket);

module.exports = router;
