const prisma = require("./lib/prisma");

async function main() {
  await prisma.$connect();
  console.log("Connected to Neon PostgreSQL.");
}

main()
  .catch((error) => {
    console.error("Could not connect to Neon PostgreSQL:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
