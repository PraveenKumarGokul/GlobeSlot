const app = require("./app");
const prisma = require("./lib/prisma");
const { port } = require("./config/env");
const { publishDueAnnouncements } = require("./modules/super-admin/announcements/announcements.service");

async function startServer() {
  try {
    await prisma.$connect();
  } catch (error) {
    console.error("Prisma initial connection error:", error.message);
  }

  const server = app.listen(port, () => {
    console.log(`Server listening on port ${port}.`);
  });
  const announcementScheduler = setInterval(() => {
    publishDueAnnouncements().catch((error) => {
      console.error("Announcement schedule processing failed:", error);
    });
  }, 30000);
  publishDueAnnouncements().catch((error) => {
    console.error("Announcement schedule processing failed:", error);
  });

  let shuttingDown = false;

  async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received; shutting down.`);
    clearInterval(announcementScheduler);

    server.close(async (error) => {
      if (error) {
        console.error("Error while closing the HTTP server:", error);
        process.exitCode = 1;
      }

      try {
        await prisma.$disconnect();
      } catch (disconnectError) {
        console.error("Error while disconnecting Prisma:", disconnectError);
        process.exitCode = 1;
      }
    });
  }

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));

  process.on("unhandledRejection", (reason) => {
    console.error("Unhandled promise rejection:", reason);
  });

  process.on("uncaughtException", (error) => {
    console.error("Uncaught exception:", error);
    shutdown("uncaughtException");
  });
}

startServer().catch(async (error) => {
  console.error("Failed to start the server:", error);
  process.exitCode = 1;

  try {
    await prisma.$disconnect();
  } catch (disconnectError) {
    console.error("Error while disconnecting Prisma:", disconnectError);
  }
});
