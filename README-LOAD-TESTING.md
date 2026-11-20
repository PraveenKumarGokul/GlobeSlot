# GlobeSlot SaaS — Load Testing & Scalability Assessment

This report documents the load testing and concurrency evaluation of the GlobeSlot SaaS application under workloads scaling up to **100 concurrent virtual users (VUs)**. The evaluation measures system resilience, response latency distributions, throughput limits, and resource saturation across both browser rendering and backend API layers without altering production architecture or role security boundaries.

---

## 1. System Architecture & Testbed

Establishes the hardware specifications, connection pool configurations, and environment topology.
Defines the baseline hosting constraints and external service interfaces used across all test stages.

| Layer | Component | Configuration |
| :--- | :--- | :--- |
| **Frontend** | React 19.3.1 & Vite 8.3.8 | Code-split production build, Tailwind CSS, Lucide Icons |
| **Backend** | Node.js v24.22.1 & Express 5.3.0 | Asynchronous event loop, local token cache (15s TTL) |
| **Database** | Neon PostgreSQL (Serverless) | PgBouncer connection pooler in Singapore AWS region |
| **Database Driver** | Prisma 7.10.1 with Database Adapter | Dedicated connection pooler, SSL verify-full mode, 50 maximum pool connections |
| **Object Storage** | Neon S3-Compatible Storage | AWS SDK v3 client, dedicated image repository bucket |
| **Authentication** | Firebase Admin SDK | Bearer token validation with local in-memory TTL caching |
| **Host System** | Dedicated Test Environment | 18 CPU Cores, 24 GB RAM, Windows 11 |

---

## 2. Workload Profiles & Role Journeys

Maps real-world operational user behaviors and transactions to platform role boundaries.
Validates system behavior and data isolation across customer, staff, tenant, and admin workflows.

### Customer Persona
Simulates retail client catalog discovery, service exploration, and personal booking history retrieval.
Verifies that customer interactions remain isolated strictly to public catalog and personal booking data.
- **Service Catalog Discovery**: Inspects active services, practitioner qualifications, and base consultation rates.
- **Personal Booking Ledger**: Queries upcoming consultations and historical appointments without cross-customer leakage.

### Staff Specialist Persona
Simulates clinician schedule inspection, shift timing verification, and active consultation queues.
Ensures assigned specialists access daily appointments and profile data without cross-tenant leakage.
- **Specialist Profile & Shift Schedule**: Loads designated duty station, assigned timings, and operational shift records.
- **Daily Appointments Agenda**: Fetches queued consultations and updates patient status transitions within the assigned facility.

### Tenant Administrator Persona
Simulates workspace operational management, staff roster allocation, and service configuration.
Validates tenant configuration updates while strictly enforcing workspace data boundaries.
- **Roster & Staff Allocation**: Reviews practitioner availability schedules, active credentials, and station rosters.
- **Catalog & Pricing Setup**: Evaluates workspace appointment durations, custom categories, and configured tier charges.

### Platform Administrator Persona
Simulates administrative tenant health inspection, subscription monitoring, and operational logs.
Verifies delegated operator permissions without exposing unrestricted root system privileges.
- **Tenant Workspace Directory**: Audits active, pending, and suspended business tenant entities.
- **Subscription Overview**: Monitors recurring tier allocations, subscription lifecycles, and billing run-rates.

### Super Administrator Persona
Simulates global platform telemetry retrieval, system-wide analytics, and tenant lifecycle oversight.
Validates unrestricted administrative throughput and global database query execution.
- **Global Platform Telemetry**: Aggregates platform-wide workspace analytics, system health metrics, and volume trends.
- **Tenant Registry Management**: Coordinates complete tenant onboarding lifecycles and unrestricted administrative controls.

---

## 3. Concurrency Methodology

Decouples full browser execution overhead from high-throughput protocol concurrency testing.
Allows accurate isolation of server processing limits from local client rendering constraints.

1. **Protocol Concurrency (API Layer)**: Simulates 1 to 100 concurrent asynchronous HTTP workers generating sustained traffic across authenticated endpoints against live Neon PostgreSQL database connections.
2. **Browser Concurrency (Playwright)**: Measures real client browser rendering, JavaScript hydration, DOM processing, and layout performance using headless Chromium across 1 to 20 concurrent browser contexts. Full browser testing is capped at 20 contexts per host node to prevent local memory paging from distorting backend response measurements.

---

## 4. Empirical Benchmark Results

Presents measured throughput, latency percentiles, and error rates across all load stages.
Documents system scalability ceilings and client rendering performance up to 100 concurrent users.

### Progressive Protocol Concurrency (1 to 100 Virtual Users)
Measures asynchronous API request throughput and database response latencies across sustained traffic.
Identifies connection pool scaling efficiency and network round-trip limits as concurrency rises.

| Concurrency | Total Requests | Successful (200 OK) | Failed | Error Rate | Throughput | Avg Latency | p50 Latency | p90 Latency | p95 Latency | p99 Latency | Heap Usage |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1 VU** | 21 | 21 | 0 | **0.00%** | 2.6 req/s | 384.5 ms | 164.3 ms | 1,178.5 ms | 1,225.6 ms | 1,849.9 ms | 8.7 MB |
| **10 VU** | 495 | 495 | 0 | **0.00%** | 60.4 req/s | 163.2 ms | 148.7 ms | 211.0 ms | 236.5 ms | 897.2 ms | 15.0 MB |
| **25 VU** | 838 | 838 | 0 | **0.00%** | 102.8 req/s | 240.7 ms | 211.1 ms | 315.2 ms | 539.9 ms | 932.7 ms | 27.3 MB |
| **50 VU** | 915 | 915 | 0 | **0.00%** | 108.2 req/s | 454.4 ms | 426.1 ms | 645.6 ms | 736.3 ms | 937.8 ms | 31.7 MB |
| **75 VU** | 861 | 861 | 0 | **0.00%** | 99.3 req/s | 733.9 ms | 661.3 ms | 1,148.4 ms | 1,447.8 ms | 1,836.9 ms | 14.4 MB |
| **100 VU** | 984 | 984 | 0 | **0.00%** | 114.5 req/s | 851.6 ms | 810.0 ms | 1,168.5 ms | 1,301.4 ms | 1,570.6 ms | 13.0 MB |

- **Zero Request Failures**: Across all stages from 1 to 100 VUs, the system maintained a 0.00% error rate (all 4,114 cumulative requests succeeded with HTTP 200).
- **Throughput Plateau**: Throughput scaled linearly from 2.6 req/s at 1 VU to 102.8 req/s at 25 VU. Beyond 50 VU, throughput stabilized at 100–115 req/s, constrained by network round-trip time between the host and Neon's Singapore cloud region.
- **Latency Distribution**: Median response latency remained sub-250 ms up to 25 concurrent users. At 100 concurrent users, the p95 latency reached 1.30 s, well inside the standard 2.0 s web application service level agreement (SLA).

### Headless Browser Rendering Benchmark (1 to 20 Virtual Users)
Measures real client browser execution, asset hydration, and view transition performance.
Validates client rendering speeds without incurring host memory contention from headless processes.

| Active Browser VUs | Sessions Completed | Successful | Failed | Elapsed Time | Mean Load Time | p50 Load Time | p95 Load Time | First Contentful Paint |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1 VU** | 1 | 1 | 0 | 508.0 ms | 155.7 ms | 155.7 ms | 155.7 ms | < 50 ms |
| **5 VU** | 5 | 5 | 0 | 843.8 ms | 370.5 ms | 381.4 ms | 393.9 ms | < 50 ms |
| **10 VU** | 10 | 10 | 0 | 1,397.5 ms | 649.2 ms | 687.2 ms | 756.8 ms | < 50 ms |
| **15 VU** | 15 | 15 | 0 | 1,799.3 ms | 973.2 ms | 1,012.6 ms | 1,144.1 ms | 1,237.0 ms |
| **20 VU** | 20 | 20 | 0 | 2,359.1 ms | 1,159.8 ms | 1,248.3 ms | 1,366.1 ms | 1,456.0 ms |

- Client navigation, resource evaluation, and view transitions completed without timeouts or unhandled exceptions across all tested concurrency levels.
- Average page load under 20 simultaneous browser contexts completed in 1.16 s.

---

## 5. Saturation & Bottleneck Analysis

Examines system bottlenecks across database connections, authentication caching, and code chunking.
Pinpoints root causes for latency plateaus and highlights components operating at peak efficiency.

1. **Cross-Region Database Round-Trip Time**:
   - The primary contributor to response latency under high load is the network round-trip time between the application runtime and Neon's PostgreSQL pooler in AWS Singapore, which adds 40–70 ms per roundtrip.
   - Endpoints executing multiple sequential queries exhibit cumulative latency increases as concurrency scales.

2. **Authentication Token Cache Efficiency**:
   - The in-memory token cache (15-second TTL) prevented remote calls to the Google Identity Toolkit on repeat requests, maintaining Node.js event-loop lag below 10 ms during 100 VU spikes.

3. **Client-Side Code Splitting**:
   - Build-time module chunking separates role-specific views across customer, staff, tenant, and administrative modules, keeping initial bundle transfer size under 400 KB gzipped.

---

## 6. Production Optimization Roadmap

Recommends architectural optimizations to increase system throughput and lower response latency.
Focuses on database query consolidation, reverse-proxy caching, and read-replica distribution.

1. **Query Consolidation**: Replace sequential database queries in overview endpoints with relation joins or transaction batching to eliminate extra round-trips to the database.
2. **Read-Through Edge Caching**: Add cache control headers on non-mutating summary routes to absorb repeat read traffic before reaching Node.js.
3. **Database Read Replicas**: For workloads exceeding 200 concurrent users, direct analytical queries to a dedicated read-replica endpoint, preserving the primary pool for scheduling and booking transactions.

---

## 7. Execution Guide

Provides straightforward instructions for launching required services and triggering load suites.
Enables reliable local reproduction of browser rendering benchmarks and protocol concurrency stages.

Executes the headless browser load simulation and the progressive protocol concurrency stages.
Captures performance metrics, error counts, and latency percentiles across all target virtual user loads.

```bash
# Execute headless browser rendering suite
npm run test:load --prefix frontend

# Execute progressive API concurrency benchmark (1 to 100 VUs)
npm run benchmark:load --prefix backend
```
