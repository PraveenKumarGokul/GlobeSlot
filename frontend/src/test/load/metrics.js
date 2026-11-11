export class LoadTestMetricsCollector {
  constructor() {
    this.records = []
    this.errors = []
    this.startTime = Date.now()
    this.endTime = null
  }

  recordNavigation(data) {
    this.records.push({
      timestamp: Date.now(),
      ...data,
    })
  }

  recordError(errorData) {
    this.errors.push({
      timestamp: Date.now(),
      ...errorData,
    })
  }

  finish() {
    this.endTime = Date.now()
  }

  static async extractPageMetrics(page, stepName, elapsedMs = 0) {
    const browserMetrics = await page.evaluate((step) => {
      const navEntries = performance.getEntriesByType('navigation')
      const nav = navEntries && navEntries.length > 0 ? navEntries[0] : null

      const paintEntries = performance.getEntriesByType('paint')
      const fcpEntry = paintEntries.find((entry) => entry.name === 'first-contentful-paint')
      const fcp = fcpEntry ? fcpEntry.startTime : null

      let lcp = null
      try {
        const lcpEntries = performance.getEntriesByType('largest-contentful-paint')
        if (lcpEntries && lcpEntries.length > 0) {
          lcp = lcpEntries[lcpEntries.length - 1].startTime
        }
      } catch (e) {
        void e
      }

      let cls = 0
      try {
        const layoutShiftEntries = performance.getEntriesByType('layout-shift')
        if (layoutShiftEntries) {
          for (const entry of layoutShiftEntries) {
            if (!entry.hadRecentInput) {
              cls += entry.value
            }
          }
        }
      } catch (e) {
        void e
      }

      const memory = performance.memory ? performance.memory.usedJSHeapSize : null
      const domContentLoaded = nav && nav.domContentLoadedEventEnd > 0 ? nav.domContentLoadedEventEnd - nav.startTime : null

      return {
        step,
        url: window.location.pathname,
        domContentLoaded,
        fcp,
        lcp,
        cls: Number(cls.toFixed(4)),
        memoryBytes: memory,
      }
    }, stepName)

    return {
      ...browserMetrics,
      pageLoadDuration: elapsedMs,
      responseTime: elapsedMs,
    }
  }

  getSummary() {
    const totalRequests = this.records.length
    const totalErrors = this.errors.length
    const durationSec = Math.max(0.1, ((this.endTime || Date.now()) - this.startTime) / 1000)
    const throughput = Number((totalRequests / durationSec).toFixed(2))

    const loadTimes = this.records
      .map((r) => r.pageLoadDuration)
      .filter((v) => typeof v === 'number' && v > 0)
      .sort((a, b) => a - b)

    const responseTimes = this.records
      .map((r) => r.responseTime)
      .filter((v) => typeof v === 'number' && v > 0)
      .sort((a, b) => a - b)

    const domTimes = this.records
      .map((r) => r.domContentLoaded)
      .filter((v) => typeof v === 'number' && v > 0)
      .sort((a, b) => a - b)

    const fcpTimes = this.records
      .map((r) => r.fcp)
      .filter((v) => typeof v === 'number' && v > 0)
      .sort((a, b) => a - b)

    const lcpTimes = this.records
      .map((r) => r.lcp)
      .filter((v) => typeof v === 'number' && v > 0)
      .sort((a, b) => a - b)

    const clsValues = this.records
      .map((r) => r.cls)
      .filter((v) => typeof v === 'number')

    const memoryValues = this.records
      .map((r) => r.memoryBytes)
      .filter((v) => typeof v === 'number' && v > 0)

    const calcPercentile = (arr, p) => {
      if (!arr || arr.length === 0) return 0
      const idx = Math.min(arr.length - 1, Math.floor((p / 100) * arr.length))
      return Number(arr[idx].toFixed(2))
    }

    const calcAvg = (arr) => {
      if (!arr || arr.length === 0) return 0
      const sum = arr.reduce((acc, val) => acc + val, 0)
      return Number((sum / arr.length).toFixed(2))
    }

    const roleBreakdown = {}
    for (const record of this.records) {
      const role = record.role || 'unknown'
      if (!roleBreakdown[role]) {
        roleBreakdown[role] = { count: 0, loadTimes: [], errors: 0 }
      }
      roleBreakdown[role].count += 1
      if (record.pageLoadDuration) {
        roleBreakdown[role].loadTimes.push(record.pageLoadDuration)
      }
    }

    for (const err of this.errors) {
      const role = err.role || 'unknown'
      if (!roleBreakdown[role]) {
        roleBreakdown[role] = { count: 0, loadTimes: [], errors: 0 }
      }
      roleBreakdown[role].errors += 1
    }

    return {
      durationSec: Number(durationSec.toFixed(2)),
      totalActions: totalRequests,
      totalErrors,
      errorRate: Number(((totalErrors / Math.max(1, totalRequests + totalErrors)) * 100).toFixed(2)),
      throughputRps: throughput,
      errorDetails: this.errors.slice(0, 5),
      pageLoad: {
        avg: calcAvg(loadTimes),
        p50: calcPercentile(loadTimes, 50),
        p90: calcPercentile(loadTimes, 90),
        p95: calcPercentile(loadTimes, 95),
        p99: calcPercentile(loadTimes, 99),
        min: loadTimes.length > 0 ? Number(loadTimes[0].toFixed(2)) : 0,
        max: loadTimes.length > 0 ? Number(loadTimes[loadTimes.length - 1].toFixed(2)) : 0,
      },
      responseTime: {
        avg: calcAvg(responseTimes),
        p50: calcPercentile(responseTimes, 50),
        p90: calcPercentile(responseTimes, 90),
        p95: calcPercentile(responseTimes, 95),
      },
      domContentLoaded: {
        avg: calcAvg(domTimes),
        p50: calcPercentile(domTimes, 50),
        p95: calcPercentile(domTimes, 95),
      },
      coreWebVitals: {
        fcpAvg: calcAvg(fcpTimes),
        lcpAvg: calcAvg(lcpTimes),
        clsAvg: calcAvg(clsValues),
      },
      memory: {
        avgMb: Number((calcAvg(memoryValues) / (1024 * 1024)).toFixed(2)),
        maxMb: memoryValues.length > 0 ? Number((Math.max(...memoryValues) / (1024 * 1024)).toFixed(2)) : 0,
      },
      roleBreakdown,
    }
  }
}

