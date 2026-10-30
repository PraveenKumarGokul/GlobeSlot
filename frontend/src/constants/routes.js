export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  DASHBOARD: '/dashboard',
  SUPER_ADMIN: {
    ROOT: '/super-admin',
    DASHBOARD: '/super-admin',
    TENANTS: '/super-admin/tenants',
    USERS: '/super-admin/users',
    HEALTH: '/super-admin/health',
    SETTINGS: '/super-admin/settings'
  },
  TENANT_ADMIN: {
    ROOT: '/tenant-admin',
    DASHBOARD: '/tenant-admin',
    APPOINTMENTS: '/tenant-admin/appointments',
    STAFF: '/tenant-admin/staff',
    SERVICES: '/tenant-admin/services',
    BRANCHES: '/tenant-admin/branches',
    BILLING: '/tenant-admin/billing',
    SETTINGS: '/tenant-admin/settings'
  },
  STAFF: {
    ROOT: '/staff',
    DASHBOARD: '/staff',
    SCHEDULE: '/staff/schedule',
    APPOINTMENTS: '/staff/appointments',
    PROFILE: '/staff/profile'
  },
  CUSTOMER: {
    ROOT: '/customer',
    DASHBOARD: '/customer',
    BOOKINGS: '/customer/bookings',
    NEW_APPOINTMENT: '/customer/new-appointment',
    HISTORY: '/customer/history',
    PROFILE: '/customer/profile'
  }
}

export default ROUTES
