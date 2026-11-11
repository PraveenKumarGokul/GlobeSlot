const express = require("express");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");
const {
  validateTicketQuery,
  validateCreateTicket,
  validateUpdateTicketStatus,
  validateUpdateTicket,
  validateTicketResponse,
} = require("./notifications.validation");
const notificationsController = require("./notifications.controller");

const router = express.Router();

router.use(firebaseAuthMiddleware);
router.use(firebaseAuthMiddleware.requireRoles("SUPER_ADMIN", "ADMIN"));

router.get("/operators", notificationsController.listOperators);
router.get("/tickets/:id", notificationsController.getTicketById);
router.patch("/tickets/:id/status", validateUpdateTicketStatus, notificationsController.updateStatus);
router.patch("/tickets/:id", validateUpdateTicket, notificationsController.updateTicket);
router.put("/tickets/:id", validateUpdateTicket, notificationsController.updateTicket);
router.post("/tickets/:id/respond", validateTicketResponse, notificationsController.addResponse);
router.get("/tickets", validateTicketQuery, notificationsController.listTickets);
router.post("/tickets", validateCreateTicket, notificationsController.createTicket);

router.get("/operational", notificationsController.listNotifications);
router.get("/", notificationsController.listNotifications);

module.exports = router;
