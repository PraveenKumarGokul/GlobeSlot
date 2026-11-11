import { LoadTestMetricsCollector } from './metrics.js'

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function randomThinkTime(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

async function setSessionAuth(page, userObj) {
  await page.addInitScript((user) => {
    try {
      localStorage.setItem('globeslot_user', JSON.stringify(user))
      localStorage.setItem('globeslot_token', user.token || 'mock-token')
    } catch (e) {
      void e
    }
  }, userObj)
}

async function navigateTo(page, url, stepName, role, userIndex, metrics, config) {
  const t0 = Date.now()
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: config.navigationTimeoutMs })
  await page.waitForTimeout(50)
  const elapsed = Date.now() - t0
  const m = await LoadTestMetricsCollector.extractPageMetrics(page, stepName, elapsed)
  metrics.recordNavigation({ ...m, role, userIndex })
}

export async function runCustomerScenario(page, context, userIndex, metrics, config) {
  const role = 'CUSTOMER'
  const think = () => sleep(randomThinkTime(config.thinkTimeMinMs, config.thinkTimeMaxMs))

  try {
    await navigateTo(page, `${config.baseUrl}/`, 'Landing Page Load', role, userIndex, metrics, config)
    await think()

    await navigateTo(page, `${config.baseUrl}/pricing`, 'Pricing Navigation', role, userIndex, metrics, config)
    await think()

    await setSessionAuth(page, config.mockAuthUsers.customer)

    await navigateTo(page, `${config.baseUrl}/customer/services`, 'Customer Services Catalog', role, userIndex, metrics, config)

    const searchInput = page.locator('main input[type="text"], input[placeholder*="Search"]').first()
    if (await searchInput.isVisible().catch(() => false)) {
      await searchInput.fill('Wellness', { timeout: 1000 }).catch(() => {})
      await think()
    }

    await navigateTo(page, `${config.baseUrl}/customer/bookings`, 'Customer Bookings View', role, userIndex, metrics, config)

    const pendingTab = page.locator('button[role="tab"]:has-text("Pending"), button:has-text("Pending")').first()
    if (await pendingTab.isVisible().catch(() => false)) {
      await pendingTab.click({ timeout: 1000 }).catch(() => {})
      await think()
    }

    await navigateTo(page, `${config.baseUrl}/customer`, 'Customer Dashboard Overview', role, userIndex, metrics, config)
    await think()
  } catch (error) {
    metrics.recordError({ role, userIndex, error: error.message })
  }
}

export async function runStaffScenario(page, context, userIndex, metrics, config) {
  const role = 'STAFF'
  const think = () => sleep(randomThinkTime(config.thinkTimeMinMs, config.thinkTimeMaxMs))

  try {
    await setSessionAuth(page, config.mockAuthUsers.staff)

    await navigateTo(page, `${config.baseUrl}/staff`, 'Staff Dashboard Load', role, userIndex, metrics, config)
    await think()

    const completedTab = page.locator('button:has-text("Completed")').first()
    if (await completedTab.isVisible().catch(() => false)) {
      await completedTab.click({ timeout: 1000 }).catch(() => {})
      await think()
    }

    await navigateTo(page, `${config.baseUrl}/staff/schedule`, 'Staff Schedule View', role, userIndex, metrics, config)
    await think()

    await navigateTo(page, `${config.baseUrl}/staff/appointments`, 'Staff Appointments Roster', role, userIndex, metrics, config)

    const searchBox = page.locator('main input[type="text"], input[placeholder*="Search"]').first()
    if (await searchBox.isVisible().catch(() => false)) {
      await searchBox.fill('Marcus', { timeout: 1000 }).catch(() => {})
      await think()
    }
  } catch (error) {
    metrics.recordError({ role, userIndex, error: error.message })
  }
}

export async function runTenantAdminScenario(page, context, userIndex, metrics, config) {
  const role = 'TENANT_ADMIN'
  const think = () => sleep(randomThinkTime(config.thinkTimeMinMs, config.thinkTimeMaxMs))

  try {
    await setSessionAuth(page, config.mockAuthUsers.tenantAdmin)

    await navigateTo(page, `${config.baseUrl}/tenant-admin`, 'Tenant Admin Dashboard', role, userIndex, metrics, config)
    await think()

    await navigateTo(page, `${config.baseUrl}/tenant-admin/appointments`, 'Tenant Appointments Calendar', role, userIndex, metrics, config)
    await think()

    await navigateTo(page, `${config.baseUrl}/tenant-admin/staff`, 'Tenant Staff Directory', role, userIndex, metrics, config)

    const staffSearch = page.locator('main input[type="text"], input[placeholder*="Search"]').first()
    if (await staffSearch.isVisible().catch(() => false)) {
      await staffSearch.fill('Dr.', { timeout: 1000 }).catch(() => {})
      await think()
    }

    await navigateTo(page, `${config.baseUrl}/tenant-admin/services`, 'Tenant Services Management', role, userIndex, metrics, config)
    await think()
  } catch (error) {
    metrics.recordError({ role, userIndex, error: error.message })
  }
}

export async function runAdminScenario(page, context, userIndex, metrics, config) {
  const role = 'ADMIN'
  const think = () => sleep(randomThinkTime(config.thinkTimeMinMs, config.thinkTimeMaxMs))

  try {
    await setSessionAuth(page, config.mockAuthUsers.admin)

    await navigateTo(page, `${config.baseUrl}/admin`, 'Admin Overview Dashboard', role, userIndex, metrics, config)
    await think()

    const syncBtn = page.locator('button:has-text("Sync Data")').first()
    if (await syncBtn.isVisible().catch(() => false)) {
      await syncBtn.click({ timeout: 1000 }).catch(() => {})
      await think()
    }

    await navigateTo(page, `${config.baseUrl}/admin/users`, 'Admin User Management', role, userIndex, metrics, config)

    const userSearch = page.locator('main input[type="text"], input[placeholder*="Search"]').first()
    if (await userSearch.isVisible().catch(() => false)) {
      await userSearch.fill('Alex', { timeout: 1000 }).catch(() => {})
      await think()
    }

    await navigateTo(page, `${config.baseUrl}/admin/tenants`, 'Admin Tenants Directory', role, userIndex, metrics, config)
    await think()
  } catch (error) {
    metrics.recordError({ role, userIndex, error: error.message })
  }
}

export async function runSuperAdminScenario(page, context, userIndex, metrics, config) {
  const role = 'SUPER_ADMIN'
  const think = () => sleep(randomThinkTime(config.thinkTimeMinMs, config.thinkTimeMaxMs))

  try {
    await setSessionAuth(page, config.mockAuthUsers.superAdmin)

    await navigateTo(page, `${config.baseUrl}/super-admin`, 'Super Admin Dashboard', role, userIndex, metrics, config)
    await think()

    await navigateTo(page, `${config.baseUrl}/super-admin/monitoring`, 'Super Admin System Monitoring', role, userIndex, metrics, config)
    await think()

    await navigateTo(page, `${config.baseUrl}/super-admin/audit-logs`, 'Super Admin Audit Logs Ingest', role, userIndex, metrics, config)
    await think()

    await navigateTo(page, `${config.baseUrl}/super-admin/support`, 'Super Admin Help & Support Desk', role, userIndex, metrics, config)
    await think()
  } catch (error) {
    metrics.recordError({ role, userIndex, error: error.message })
  }
}
