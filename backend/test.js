require("dotenv").config();

const { Pool } = require("pg");
const { performance } = require("perf_hooks");

// ==========================================
// BENCHMARK CONFIGURATION
// ==========================================

const TOTAL_REQUESTS = 100;
const CONCURRENCY = 100;

// Maximum connections opened by this Node.js process.
// Start with 20-50, then increase gradually.
const MAX_POOL_CONNECTIONS = Number(process.env.MAX_POOL_CONNECTIONS || 50);

const CONNECTION_TIMEOUT = 15000;

// ==========================================
// POSTGRESQL CONNECTION POOL
// ==========================================

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing in .env");
  process.exit(1);
}

if (
  !Number.isInteger(TOTAL_REQUESTS) ||
  TOTAL_REQUESTS < 1 ||
  !Number.isInteger(CONCURRENCY) ||
  CONCURRENCY < 1 ||
  !Number.isInteger(MAX_POOL_CONNECTIONS) ||
  MAX_POOL_CONNECTIONS < 1
) {
  console.error("Invalid benchmark configuration.");
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,

  max: MAX_POOL_CONNECTIONS,

  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: CONNECTION_TIMEOUT,

  keepAlive: true,
  keepAliveInitialDelayMillis: 10000,
});

pool.on("error", (error) => {
  console.error("\nUnexpected pool error:", error);
});

// ==========================================
// BENCHMARK STATISTICS
// ==========================================

const results = [];

let completed = 0;
let successful = 0;
let failed = 0;

const backendPIDs = new Set();

function percentile(values, percent) {
  if (values.length === 0) return 0;

  const sorted = [...values].sort((a, b) => a - b);

  const index = Math.ceil((percent / 100) * sorted.length) - 1;

  return sorted[Math.max(0, index)];
}

function average(values) {
  if (values.length === 0) return 0;

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function format(value) {
  return Number(value).toFixed(2);
}

// ==========================================
// INDIVIDUAL DATABASE REQUEST
// ==========================================

async function testConnection(id) {
  const start = performance.now();

  try {
    const result = await pool.query(`
      SELECT
        pg_backend_pid() AS backend_pid,
        NOW() AS connected_at
    `);

    const latency = performance.now() - start;

    successful++;

    const pid = result.rows[0].backend_pid;

    backendPIDs.add(pid);

    results.push({
      id,
      status: "SUCCESS",
      latency,
      pid,
    });

    completed++;

    console.log(
      `Request ${id} | SUCCESS | PID: ${pid} | ${format(latency)} ms`,
    );
  } catch (error) {
    const latency = performance.now() - start;

    failed++;

    results.push({
      id,
      status: "FAILED",
      latency,
      error: error.message || error.code || "Unknown error",
    });

    completed++;

    console.log(
      `Request ${id} | FAILED | ${format(latency)} ms | ${error.code || error.message || "Unknown error"}`,
    );
  }
}

// ==========================================
// PROGRESS REPORT
// ==========================================

function showProgress() {
  const percentage = (completed / TOTAL_REQUESTS) * 100;

  process.stdout.write(
    `\rProgress: ${completed}/${TOTAL_REQUESTS} (${format(percentage)}%) | Success: ${successful} | Failed: ${failed}`,
  );
}

// ==========================================
// MAIN BENCHMARK
// ==========================================

async function main() {
  console.log("\n==========================================");
  console.log("     NEON POSTGRESQL BENCHMARK");
  console.log("==========================================");

  console.log(`Total Requests       : ${TOTAL_REQUESTS}`);
  console.log(`Concurrent Requests  : ${CONCURRENCY}`);
  console.log(`Node Pool Max        : ${MAX_POOL_CONNECTIONS}`);

  console.log("------------------------------------------");

  // Verify database connectivity first.
  console.log("\nChecking Neon connection...\n");

  try {
    const check = await pool.query(`
      SELECT
        NOW() AS connected_at,
        version() AS postgres_version
    `);

    console.log("Database connected successfully!");
    console.log("Connected at:", check.rows[0].connected_at);
    console.log("PostgreSQL:", check.rows[0].postgres_version);
  } catch (error) {
    console.error("\nDatabase connection failed!");
    console.error("Error code:", error.code);
    console.error("Error:", error.message);

    await pool.end();
    process.exitCode = 1;
    return;
  }

  console.log("\nStarting benchmark...\n");

  const benchmarkStart = performance.now();

  // Bounded worker pool: creates only CONCURRENCY workers.
  let nextRequest = 0;

  const workerCount = Math.min(CONCURRENCY, TOTAL_REQUESTS);

  const workers = Array.from({ length: workerCount }, async () => {
    while (true) {
      const id = nextRequest++;

      if (id >= TOTAL_REQUESTS) break;

      await testConnection(id + 1);

      showProgress();
    }
  });

  await Promise.all(workers);

  const totalTime = performance.now() - benchmarkStart;

  console.log("\n\n==========================================");
  console.log("             TEST SUMMARY");
  console.log("==========================================");

  const latencies = results.map((r) => r.latency);

  const successfulLatencies = results
    .filter((r) => r.status === "SUCCESS")
    .map((r) => r.latency);

  const failedLatencies = results
    .filter((r) => r.status === "FAILED")
    .map((r) => r.latency);

  const successRate = (successful / TOTAL_REQUESTS) * 100;
  const failureRate = (failed / TOTAL_REQUESTS) * 100;

  const rps = totalTime > 0 ? completed / (totalTime / 1000) : 0;

  console.log(`Total Requests       : ${TOTAL_REQUESTS}`);
  console.log(`Completed            : ${completed}`);
  console.log(`Successful           : ${successful}`);
  console.log(`Failed               : ${failed}`);

  console.log("------------------------------------------");

  console.log(`Success Rate         : ${format(successRate)}%`);
  console.log(`Failure Rate         : ${format(failureRate)}%`);

  console.log("------------------------------------------");

  console.log("LATENCY METRICS");

  console.log(`Average Latency      : ${format(average(latencies))} ms`);
  console.log(`Minimum Latency      : ${format(Math.min(...latencies))} ms`);
  console.log(`Maximum Latency      : ${format(Math.max(...latencies))} ms`);

  console.log(`P50 Latency          : ${format(percentile(latencies, 50))} ms`);
  console.log(`P95 Latency          : ${format(percentile(latencies, 95))} ms`);
  console.log(`P99 Latency          : ${format(percentile(latencies, 99))} ms`);

  console.log("------------------------------------------");

  console.log("PERFORMANCE METRICS");

  console.log(`Total Execution Time : ${format(totalTime / 1000)} seconds`);
  console.log(`Throughput           : ${format(rps)} requests/sec`);

  console.log("------------------------------------------");

  console.log("CONNECTION METRICS");

  console.log(`Unique Backend PIDs  : ${backendPIDs.size}`);
  console.log(`Pool Total           : ${pool.totalCount}`);
  console.log(`Pool Idle            : ${pool.idleCount}`);
  console.log(`Pool Waiting         : ${pool.waitingCount}`);

  console.log("------------------------------------------");

  console.log(
    `Successful Avg       : ${format(average(successfulLatencies))} ms`,
  );
  console.log(`Failed Avg           : ${format(average(failedLatencies))} ms`);

  console.log("==========================================\n");

  if (failed > 0) {
    console.log("Failure breakdown:");

    const errors = {};

    for (const result of results) {
      if (result.status === "FAILED") {
        const key = result.error || "Unknown error";
        errors[key] = (errors[key] || 0) + 1;
      }
    }

    console.table(
      Object.entries(errors).map(([error, count]) => ({
        error,
        count,
      })),
    );
  }

  // ========================================
  // SHUTDOWN
  // ========================================

  console.log("Closing PostgreSQL connection pool...");

  await pool.end();

  console.log("Benchmark completed successfully.\n");
}

main().catch(async (error) => {
  console.error("Benchmark error:", error);

  await pool.end().catch(() => {});

  process.exitCode = 1;
});
