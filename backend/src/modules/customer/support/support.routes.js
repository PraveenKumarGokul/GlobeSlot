const { Router } = require("express");
const controller = require("./support.controller");
const firebaseAuthMiddleware = require("../../../middlewares/firebase-auth.middleware");

const router = Router();

router.use(firebaseAuthMiddleware);

router.get("/tickets", controller.getTickets);
router.get("/tickets/:id", controller.getTicketById);
router.post("/tickets", controller.createTicket);
router.post("/tickets/:id/reply", controller.replyTicket);
router.patch("/tickets/:id/status", controller.updateStatus);

router.get("/", controller.getTickets);
router.get("/:id", controller.getTicketById);
router.post("/", controller.createTicket);
router.post("/:id/reply", controller.replyTicket);
router.patch("/:id/status", controller.updateStatus);

module.exports = router;

