import { chromium } from '@playwright/test'
import { spawn, execSync } from 'child_process'
import http from 'http'
import fs from 'fs'
import path from 'path'
import process from 'process'
import { fileURLToPath } from 'url'
import { LOAD_TEST_CONFIG } from './config.js'
import { setupMockApiRoutes } from './mock-routes.js'
import { LoadTestMetricsCollector } from './metrics.js'
import {
  runCustomerScenario,
  runStaffScenario,
  runTenantAdminScenario,
  runAdminScenario,
  runSuperAdminScenario,
} from './scenarios.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const frontendRoot = path.resolve(__dirname, '../../..')

function cleanPort(port) {
  if (process.platform === 'win32') {
    try {
      const out = execSync(`netstat -ano | findstr :${port}`).toString()
      const lines = out.split('\n').filter((l) => l.includes('LISTENING'))
      for (const line of lines) {
        const parts = line.trim().split(/\s+/)
        const pid = parts[parts.length - 1]
        if (pid && pid !== '0') {
          execSync(`taskkill /pid ${pid} /T /F`)
        }
      }
    } catch (e) {
      void e
    }
  }
}

function checkServerReady(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      resolve(res.statusCode >= 200 && res.statusCode < 400)
    })
    req.on('error', () => resolve(false))
    req.setTimeout(1000, () => {
      req.destroy()
      resolve(false)
    })
  })
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    const ready = await checkServerReady(url)
    if (ready) return true
    await new Promise((r) => setTimeout(r, 500))
  }
  return false
}

async function executeUserSession(browser, userIndex, role, metrics, config) {
  let context = null
  let page = null
  try {
    context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      userAgent: `GlobeSlot-LoadTest-Agent/${userIndex} (${role})`,
    })

    await setupMockApiRoutes(context)
    page = await context.newPage()

    if (role === 'SUPER_ADMIN') {
      await runSuperAdminScenario(page, context, userIndex, metrics, config)
    } else if (role === 'ADMIN') {
      await runAdminScenario(page, context, userIndex, metrics, config)
    } else if (role === 'TENANT_ADMIN') {
      await runTenantAdminScenario(page, context, userIndex, metrics, config)
    } else if (role === 'STAFF') {
      await runStaffScenario(page, context, userIndex, metrics, config)
    } else {
      await runCustomerScenario(page, context, userIndex, metrics, config)
    }
  } catch (error) {
    metrics.recordError({ role, userIndex, error: error.message })
  } finally {
    if (page) {
      await page.close().catch(() => {})
    }
    if (context) {
      await context.close().catch(() => {})
    }
  }
}

export async function runLoadTest(options = {}) {
  const config = { ...LOAD_TEST_CONFIG, ...options }
  let serverProcess = null

  console.log('GlobeSlot Frontend 50 Concurrent Users Load Testing Suite')
  console.log(`Target URL: ${config.baseUrl}`)
  console.log(`Concurrency: ${config.totalUsers} browser sessions`)

  cleanPort(config.port)

  let isReady = await checkServerReady(config.baseUrl)
  if (!isReady) {
    console.log('Preview server not detected. Starting Vite preview on port 4173...')
    const isWindows = process.platform === 'win32'
    const cmd = isWindows ? 'npx.cmd' : 'npx'
    serverProcess = spawn(cmd, ['vite', 'preview', '--port', '4173', '--host', '127.0.0.1'], {
      cwd: frontendRoot,
      stdio: 'pipe',
      shell: true,
    })

    isReady = await waitForServer(config.baseUrl, 15000)
    if (!isReady) {
      if (serverProcess) serverProcess.kill()
      throw new Error(`Unable to reach frontend server at ${config.baseUrl}`)
    }
    console.log('Vite preview server is ready.')
  }

  const browser = await chromium.launch({
    headless: true,
    args: [
      '--disable-dev-shm-usage',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
    ],
  })

  const metrics = new LoadTestMetricsCollector()

  const userAssignments = []
  const dist = config.distribution

  for (let i = 0; i < dist.superAdmin; i++) userAssignments.push('SUPER_ADMIN')
  for (let i = 0; i < dist.admin; i++) userAssignments.push('ADMIN')
  for (let i = 0; i < dist.tenantAdmin; i++) userAssignments.push('TENANT_ADMIN')
  for (let i = 0; i < dist.staff; i++) userAssignments.push('STAFF')
  for (let i = 0; i < dist.customer; i++) userAssignments.push('CUSTOMER')

  console.log(`Starting execution of ${userAssignments.length} concurrent user journeys...`)
  const rampDelayPerUser = config.rampUpDurationMs / userAssignments.length

  const userPromises = userAssignments.map((role, idx) => {
    const userIndex = idx + 1
    const delay = idx * rampDelayPerUser
    return new Promise((resolve) => {
      setTimeout(async () => {
        try {
          await executeUserSession(browser, userIndex, role, metrics, config)
        } catch (err) {
          metrics.recordError({ role, userIndex, error: err.message })
        } finally {
          resolve()
        }
      }, delay)
    })
  })

  await Promise.all(userPromises)
  metrics.finish()

  await browser.close()
  if (serverProcess) {
    cleanPort(config.port)
  }

  const summary = metrics.getSummary()

  console.log('\n============================================================')
  console.log('              FRONTEND LOAD TEST EXECUTION RESULTS          ')
  console.log('============================================================')
  console.log(`Total Concurrent Sessions : ${config.totalUsers}`)
  console.log(`Total Frontend Actions    : ${summary.totalActions}`)
  console.log(`Total Errors              : ${summary.totalErrors}`)
  console.log(`Error Rate                : ${summary.errorRate}%`)
  console.log(`Total Test Duration       : ${summary.durationSec}s`)
  console.log(`Throughput                : ${summary.throughputRps} actions/sec`)
  console.log('------------------------------------------------------------')
  console.log('Page Load Times (ms):')
  console.log(`  Average                 : ${summary.pageLoad.avg} ms`)
  console.log(`  p50                     : ${summary.pageLoad.p50} ms`)
  console.log(`  p90                     : ${summary.pageLoad.p90} ms`)
  console.log(`  p95                     : ${summary.pageLoad.p95} ms`)
  console.log(`  p99                     : ${summary.pageLoad.p99} ms`)
  console.log(`  Min / Max               : ${summary.pageLoad.min} ms / ${summary.pageLoad.max} ms`)
  console.log('------------------------------------------------------------')
  console.log('Core Web Vitals & Rendering:')
  console.log(`  First Contentful Paint  : ${summary.coreWebVitals.fcpAvg} ms`)
  console.log(`  Largest Contentful Paint: ${summary.coreWebVitals.lcpAvg} ms`)
  console.log(`  Cumulative Layout Shift : ${summary.coreWebVitals.clsAvg}`)
  console.log(`  Average JS Heap Memory  : ${summary.memory.avgMb} MB (Max: ${summary.memory.maxMb} MB)`)
  console.log('------------------------------------------------------------')
  console.log('Role Breakdown:')
  for (const [role, data] of Object.entries(summary.roleBreakdown)) {
    const avg = data.loadTimes.length > 0 ? (data.loadTimes.reduce((a, b) => a + b, 0) / data.loadTimes.length).toFixed(1) : 0
    console.log(`  ${role.padEnd(14)} : ${data.count} actions, avg load ${avg} ms, ${data.errors} errors`)
  }
  console.log('============================================================\n')

  const reportPath = path.resolve(__dirname, 'load-test-report.json')
  fs.writeFileSync(reportPath, JSON.stringify(summary, null, 2))
  console.log(`Detailed report saved to: ${reportPath}`)

  return summary
}

if (process.argv[1] && process.argv[1].endsWith('load-test.runner.js')) {
  runLoadTest()
    .then(() => {
      process.exit(0)
    })
    .catch((err) => {
      console.error('Frontend Load Test failed:', err)
      process.exit(1)
    })
}
