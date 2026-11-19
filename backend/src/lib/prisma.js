const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");
const { PrismaClient } = require("../generated/prisma");
const { databaseUrl } = require("../config/env");

const globalForPrisma = globalThis;

let pool = globalForPrisma.pgPool;
if (!pool) {
  const isNeonServerless = databaseUrl.includes("neon.tech") || databaseUrl.includes("-pooler.");
  pool = new Pool({
    connectionString: databaseUrl,
    max: isNeonServerless ? 10 : 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
    ssl: isNeonServerless || databaseUrl.includes("sslmode=require") || databaseUrl.includes("sslmode=verify-full")
      ? { rejectUnauthorized: false }
      : undefined,
  });
  pool.on("error", (err) => {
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
