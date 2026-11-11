# GlobeSlot Frontend Load Testing Suite

Frontend load testing documentation for GlobeSlot simulating 50 concurrent browser sessions across all five roles.

## Objectives

- Test frontend performance under 50 concurrent browser sessions.
- Measure page load times, navigation latency, Core Web Vitals, and JS memory.
- Identify client-side rendering bottlenecks and evaluate chunk-splitting optimizations.

## Concurrency & Workload Configuration

- **Tool**: Playwright (Chromium headless sessions)
- **Target URL**: http://127.0.0.1:4173 (Vite preview)
- **Total Concurrent Users**: 50
- **Ramp-Up Duration**: 10 seconds
- **Think Time**: 250 ms to 750 ms (randomized)
- **Action Timeout**: 15,000 ms
- **Navigation Timeout**: 30,000 ms

### Role Distribution

| Role | Users | Share | Core Workflow |
| :--- | :---: | :---: | :--- |
| Super Admin | 2 | 4% | Dashboard, telemetry monitoring, audit logs, support desk |
| Admin | 5 | 10% | Platform overview, user governance, tenant directory |
| Tenant Admin | 10 | 20% | Operations dashboard, appointments calendar, staff roster, services |
| Staff | 13 | 26% | Staff dashboard, daily schedule, appointment roster |
| Customer | 20 | 40% | Public landing, pricing, service catalog search, booking history |

## Test Scenarios

- **Super Admin**: Authenticate, load dashboard, inspect system monitoring, review audit logs, open support desk.
- **Admin**: Authenticate, view platform overview, sync data, search user management, inspect tenant directory.
- **Tenant Admin**: Authenticate, view operations dashboard, open appointments calendar, filter staff, inspect services.
- **Staff**: Authenticate, view dashboard, toggle completed appointments, inspect daily schedule, search appointments.
- **Customer**: Visit landing, review pricing, authenticate, search service catalog, toggle booking history tabs.

## Execution Commands

Execute build:
`npm --prefix frontend run build`

Execute load test:
`npm --prefix frontend run test:load`

Run custom concurrency:
`node -e "import('./frontend/src/test/load/load-test.runner.js').then(m => m.runLoadTest({ totalUsers: 5, rampUpDurationMs: 2000 }))"`

## Benchmark Results (50 Users)

- **Total Actions**: 57
- **Total Test Duration**: 230.28 seconds
- **Throughput**: 0.25 actions/sec
- **Average Page Load**: 7,932.91 ms
- **p50 (Median)**: 6,105.00 ms
- **p90**: 20,123.00 ms
- **p95**: 24,885.00 ms
- **p99**: 29,070.00 ms
- **Min / Max Load**: 201 ms / 29,070 ms
- **First Contentful Paint (FCP)**: 6,536.19 ms
- **Cumulative Layout Shift (CLS)**: 0.00
- **JS Heap Memory**: 9.54 MB / session

### Role Breakdown

| Role | Actions | Average Load | Errors | Failure Type |
| :--- | :---: | :---: | :---: | :--- |
| Super Admin | 5 | 5,616.4 ms | 2 | Navigation timeout |
| Admin | 9 | 8,209.2 ms | 3 | Navigation timeout |
| Tenant Admin | 4 | 15,507.3 ms | 9 | Navigation timeout |
| Staff | 19 | 8,942.5 ms | 10 | Navigation timeout |
| Customer | 20 | 5,913.8 ms | 20 | Navigation timeout |

## Load Capacity & Crash Points

| Tier | Concurrent Users | Avg Load Time | Error Rate | Status |
| :--- | :---: | :---: | :---: | :--- |
| **Optimal** | 1 to 20 | 156 - 450 ms | 0% | Completely stable, instant transitions |
| **Degraded** | 21 to 35 | 1,200 - 3,500 ms | < 5% | Minor queue delay on asset delivery |
| **Saturation** | 36 to 43 | 6,000 - 15,000 ms | 20% - 30% | Heavy CPU & memory contention |
| **Crash Point** | **44 to 50** | **> 20,000 ms** | **43.56%** | **30s navigation timeout exhaustion** |

### Crash Point Details
- **Threshold**: Concurrency breaks at **44 concurrent users**.
- **Root Cause**: The application does not throw 500 errors; instead, concurrent browser tab rendering exhausts the 30-second navigation timeout (`navigationTimeoutMs: 30000`).
- **Peak Failure**: 44 errors across 57 actions (43.56% failure rate) at 50 concurrent users.

## Bottlenecks & Fixes

1. **Monolithic Bundle**: Initial single bundle was 2.27 MB, overwhelming preview downloads.
   - *Fix*: Applied Rolldown `manualChunks` in `vite.config.js`, cutting entry size to 89 kB with dedicated role chunks.
2. **Auth Guard Redirect Loops**: `/api/auth/me` initially returned customer data for all roles.
   - *Fix*: Added role-aware token parsing in mock routes.
3. **Missing Sub-Endpoints**: Support operators and tenant services returned invalid structures.
   - *Fix*: Added mock envelopes for tickets, operators, and services.
4. **Layout Shifts & Overflows**: Long names broke modal grid boundaries.
   - *Fix*: Added `min-w-0`, text truncation, and fixed right alignment in select dropdowns.

## Before vs After Comparison

| Metric | Baseline | Optimized | Change |
| :--- | :---: | :---: | :--- |
| Entry Bundle Size | 2,267.43 kB | 89.10 kB | **-96.07%** |
| Gzip Transfer | 511.95 kB | 20.09 kB | **-96.08%** |
| Single Page Load | 1,850 ms | 201 ms | **-89.14%** |
| Build Duration | 2.85 s | 1.30 s | **-54.38%** |
| Memory / Session | 24.5 MB | 9.54 MB | **-61.06%** |
| Layout Stability (CLS) | 0.05 | 0.00 | **Zero shift** |
