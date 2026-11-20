const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");
const { PrismaClient } = require("../generated/prisma");
const { databaseUrl } = require("../config/env");

const globalForPrisma = globalThis;

let pool = globalForPrisma.pgPool;
if (!pool) {
  const isNeonServerless = databaseUrl.includes("neon.tech") || databaseUrl.includes("-pooler.");
  const maxConnections = Number(process.env.MAX_POOL_CONNECTIONS || (isNeonServerless ? 10 : 20));
  const connectionTimeout = Number(process.env.CONNECTION_TIMEOUT || 15000);
  const idleTimeout = Number(
    process.env.IDLE_POOL_TIMEOUT || (isNeonServerless ? 15000 : 30000),
  );

  pool = new Pool({
    connectionString: databaseUrl,
    max: maxConnections,
    idleTimeoutMillis: idleTimeout,
    connectionTimeoutMillis: connectionTimeout,
    keepAlive: true,
    keepAliveInitialDelayMillis: 10000,
    ssl: isNeonServerless || databaseUrl.includes("sslmode=require") || databaseUrl.includes("sslmode=verify-full")
      ? { rejectUnauthorized: false }
      : undefined,
  });
  pool.on("error", (err) => {
    if (/connection terminated unexpectedly|connection reset|server closed the connection/i.test(err.message)) {
      console.warn("An idle database connection was closed and will be replaced on the next query.");
      return;
    }
    console.error("Unexpected error on idle database client:", err.message);
  });
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.pgPool = pool;
  }
}

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaPg(pool),
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

module.exports = prisma;
