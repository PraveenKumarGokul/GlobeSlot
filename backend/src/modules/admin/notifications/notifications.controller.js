const notificationService = require("./notifications.service");

async function listNotifications(req, res, next) {
  try {
    const { limit, offset, category, unreadOnly } = req.query;
    const result = await notificationService.getUserNotifications(req.user, {
      limit,
      offset,
      category,
      unreadOnly: unreadOnly === "true",
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function markNotificationAsRead(req, res, next) {
  try {
    const { id } = req.params;
    const result = await notificationService.markAsRead(id, req.user);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function markAllNotificationsAsRead(req, res, next) {
  try {
    const result = await notificationService.markAllAsRead(req.user);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function deleteNotification(req, res, next) {
  try {
    const { id } = req.params;
    const result = await notificationService.deleteNotification(id, req.user);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

function streamNotifications(req, res) {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  res.write("data: " + JSON.stringify({ type: "CONNECTED" }) + "\n\n");

  const onNotification = (notification) => {
    if (notificationService.canUserReceive(notification, req.user)) {
      res.write("data: " + JSON.stringify({ type: "NOTIFICATION", data: notification }) + "\n\n");
    }
  };

  notificationService.notificationBroker.on("notification", onNotification);

  const heartbeatInterval = setInterval(() => {
    res.write(": heartbeat\n\n");
  }, 25000);

  req.on("close", () => {
    clearInterval(heartbeatInterval);
    notificationService.notificationBroker.removeListener("notification", onNotification);
    res.end();
  });
}

module.exports = {
  listNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  streamNotifications,
};