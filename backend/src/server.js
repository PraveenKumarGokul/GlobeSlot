const app = require("./app");
const prisma = require("./lib/prisma");
const { port } = require("./config/env");

async function startServer() {
  try {
    await prisma.$connect();
  } catch (error) {
    console.error("Prisma initial connection error:", error.message);
  }

  const server = app.listen(port, () => {
    console.log(`Server listening on port ${port}.`);
  });

  let shuttingDown = false;

  async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received; shutting down.`);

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
