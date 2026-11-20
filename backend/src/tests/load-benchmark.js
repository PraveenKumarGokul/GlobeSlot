const { performance } = require('node:perf_hooks')

const stages = [1, 10, 25, 50, 75, 100]

const accounts = {
  CUSTOMER: 'd26b59e0-5e60-4879-9640-fb851aa02e7b',
  STAFF: 'ca2c53df-e1ad-473e-aa1d-33e30ccf02a0',
  TENANT_ADMIN: '46ec68b4-ab04-4ce8-ba3b-3a8c3d32f2e6',
  ADMIN: 'f04cc75d-dffb-4116-b244-916a64f3cf55',
  SUPER_ADMIN: 'bc757174-0a8b-410d-bdf2-1d982c6d4ee5'
}

const requests = [
  { role: 'CUSTOMER', url: 'http://127.0.0.1:3000/api/customer/services', token: accounts.CUSTOMER },
  { role: 'CUSTOMER', url: 'http://127.0.0.1:3000/api/customer/appointments', token: accounts.CUSTOMER },
  { role: 'STAFF', url: 'http://127.0.0.1:3000/api/staff/profile', token: accounts.STAFF },
  { role: 'STAFF', url: 'http://127.0.0.1:3000/api/staff/appointments', token: accounts.STAFF },
  { role: 'TENANT_ADMIN', url: 'http://127.0.0.1:3000/api/staff', token: accounts.TENANT_ADMIN },
  { role: 'TENANT_ADMIN', url: 'http://127.0.0.1:3000/api/services', token: accounts.TENANT_ADMIN },
  { role: 'ADMIN', url: 'http://127.0.0.1:3000/api/admin/tenants', token: accounts.ADMIN },
  { role: 'ADMIN', url: 'http://127.0.0.1:3000/api/admin/subscriptions', token: accounts.ADMIN },
  { role: 'SUPER_ADMIN', url: 'http://127.0.0.1:3000/api/super-admin/dashboard', token: accounts.SUPER_ADMIN },
  { role: 'SUPER_ADMIN', url: 'http://127.0.0.1:3000/api/super-admin/tenants', token: accounts.SUPER_ADMIN }
]

async function runStage(concurrency, durationSec = 8) {
  let completed = 0
  let success = 0
  let failed = 0
  const latencies = []
  const endTime = Date.now() + durationSec * 1000

  async function worker(workerId) {
    while (Date.now() < endTime) {
      const target = requests[(workerId + completed) % requests.length]
      const start = performance.now()
      try {
        const res = await fetch(target.url, {
          headers: { Authorization: `Bearer ${target.token}` },
          signal: AbortSignal.timeout(15000)
        })
        latencies.push(performance.now() - start)
        if (res.ok) {
          success += 1
        } else {
          failed += 1
        }
      } catch {
        latencies.push(performance.now() - start)
        failed += 1
      }
      completed += 1
    }
  }

  const t0 = performance.now()
  await Promise.all(Array.from({ length: concurrency }, (_, i) => worker(i)))
  const duration = (performance.now() - t0) / 1000
  latencies.sort((a, b) => a - b)

  const p = (pct) => (latencies.length ? latencies[Math.floor(latencies.length * pct)].toFixed(1) : '0.0')
  const avg = latencies.length ? (latencies.reduce((a, b) => a + b, 0) / latencies.length).toFixed(1) : '0.0'

  console.log(
    `Stage ${concurrency.toString().padStart(3, ' ')} VU | Requests: ${completed.toString().padStart(4, ' ')} | RPS: ${(completed / duration).toFixed(1).padStart(5, ' ')} | Avg: ${avg.padStart(6, ' ')} ms | p50: ${p(0.5).padStart(6, ' ')} ms | p95: ${p(0.95).padStart(6, ' ')} ms | Errors: ${failed}`
  )
}

async function main() {
  console.log('Starting API concurrency benchmark across stages: ' + stages.join(', ') + ' VUs')
  for (const concurrency of stages) {
    await runStage(concurrency)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
