# GlobeSlot Frontend Unit Testing Suite

Comprehensive unit testing documentation for the GlobeSlot React application, covering all five system roles (Super Admin, Admin, Tenant Admin, Staff, Customer), authentication guards, and shared UI components.

---

## Service Endpoints & Mock Architecture

### Frontend Navigation Routes Tested
- **Public & Authentication**: `/`, `/login`, `/signup`, `/forgot-password`, `/reset-password`
- **Customer Pages**: `/customer/dashboard`, `/customer/services`, `/customer/bookings`, `/customer/history`, `/customer/profile`, `/customer/settings`
- **Staff Pages**: `/staff/dashboard`, `/staff/appointments`, `/staff/schedule`, `/staff/leave-requests`, `/staff/profile`
- **Tenant Admin Pages**: `/tenant-admin/dashboard`, `/tenant-admin/appointments`, `/tenant-admin/staff`, `/tenant-admin/services`, `/tenant-admin/billing`, `/tenant-admin/branches`
- **Admin Pages**: `/admin/dashboard`, `/admin/users`, `/admin/tenants`, `/admin/services`, `/admin/subscriptions`, `/admin/roles-permissions`
- **Super Admin Pages**: `/super-admin/dashboard`, `/super-admin/users`, `/super-admin/tenants`, `/super-admin/help-support`, `/super-admin/appointment-monitoring`, `/super-admin/settings`

### Backend API Contract Endpoints Covered Under Mocks
- **Authentication & User Profile**: `GET /api/auth/me`, `POST /api/auth/sync`, `GET /api/profile/theme`, `PUT /api/profile/theme`
- **Customer Operations**: `GET /api/customer/appointments`, `POST /api/customer/appointments`, `GET /api/customer/browse-services`, `GET /api/customer/saved-providers`
- **Staff Operations**: `GET /api/staff/dashboard`, `GET /api/staff/appointments`, `GET /api/staff/schedule`, `GET /api/staff/profile`
- **Tenant Operations**: `GET /api/tenant/appointments`, `GET /api/tenant/staff`, `GET /api/tenant/services`, `GET /api/tenant/availability`
- **Admin Operations**: `GET /api/admin/users`, `POST /api/admin/users`, `GET /api/admin/tenants`, `GET /api/admin/dashboard-overview`, `GET /api/admin/roles-permissions/overview`
- **Super Admin Operations**: `GET /api/super-admin/dashboard/stats`, `GET /api/super-admin/tenants`, `GET /api/super-admin/users`, `GET /api/super-admin/support`, `GET /api/super-admin/platform-settings`

---

## Testing Stack

- **Test Runner**: Vitest 3.2.7
- **DOM Environment**: jsdom 31.0.0
- **Testing Utilities**: @testing-library/react 16.3.3, @testing-library/jest-dom 7.0.1
- **Router Mocking**: MemoryRouter (`react-router-dom` v7)
- **API Mocking**: Isolated Vitest mocks for API services without live network calls.

## Final Test Execution Summary

| Module / Test File | Tests | Passed | Failed | Skipped | Status |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Shared UI Components (`ThemedSelect.test.jsx`) | 7 | 7 | 0 | 0 | Passed |
| Role Guards & Auth (`RoleBasedAccess.test.jsx`) | 16 | 16 | 0 | 0 | Passed |
| Super Admin Module (`SuperAdmin.test.jsx`) | 5 | 5 | 0 | 0 | Passed |
| Admin Module (`Admin.test.jsx`) | 5 | 5 | 0 | 0 | Passed |
| Tenant Admin Module (`TenantAdmin.test.jsx`) | 4 | 4 | 0 | 0 | Passed |
| Staff Module (`Staff.test.jsx`) | 4 | 4 | 0 | 0 | Passed |
| Customer Module (`Customer.test.jsx`) | 5 | 5 | 0 | 0 | Passed |
| **Total** | **46** | **46** | **0** | **0** | **100% Passed** |

## Role-Wise Test Case Breakdown

### 1. Shared UI Components (`ThemedSelect.test.jsx`)
- Placeholder rendering when no value is provided.
- Selected option label display based on active value.
- Dropdown menu trigger opening on click.
- Option selection dispatching onChange and closing menu.
- Disabled state preventing menu interaction.
- Custom width handling omitting w-max conflicts.
- Right-alignment class application.

### 2. Role Guards & Route Protection (`RoleBasedAccess.test.jsx`)
- SuperAdminGuard: Unauthenticated redirect to login.
- SuperAdminGuard: Non-super-admin redirect to assigned dashboard.
- SuperAdminGuard: Authorized SUPER_ADMIN rendering child outlet.
- AdminGuard: Unauthenticated redirect to login.
- AdminGuard: Suspended admin session termination and redirect.
- AdminGuard: Active ADMIN allowed access.
- AdminPermissionGuard: Blocked access when missing granular permissions.
- AdminPermissionGuard: Granted access when required permission is present.
- TenantAdminGuard: Unauthenticated redirect to login.
- TenantAdminGuard: Authorized access for both TENANT_ADMIN and BUSINESS roles.
- TenantAdminGuard: Cross-role protection blocking unauthorized customer access.
- StaffGuard: Unauthenticated redirect to login.
- StaffGuard: Authorized access for STAFF.
- StaffGuard: Cross-role redirection for non-staff roles.
- CustomerGuard: Unauthenticated redirect to login.
- CustomerGuard: Authorized access for CUSTOMER.
- CustomerGuard: Redirection for non-customer roles.

### 3. Super Admin Module (`SuperAdmin.test.jsx`)
- HelpSupportPage: Ticket table rendering with priority badges, SLA metrics, and requester info.
- HelpSupportPage: Support ticket creation modal opening, form data entry, and API submission.
- HelpSupportPage: Manage ticket modal inspection and status updating (Mark In Progress).
- SystemMonitoringPage: Telemetry retrieval displaying platform health, API latency, database status, and uptime.
- AuditLogsPage: Platform-wide audit logs retrieval, module tagging, and log inspection.

### 4. Admin Module (`Admin.test.jsx`)
- AdminDashboardPage: Operator greeting header, KPI summary cards, and live telemetry controls.
- AdminDashboardPage: On-demand live synchronization via dashboard overview API.
- AdminDashboardPage: Graceful error boundary display when backend synchronization fails.
- AdminUsersPage: User directory table rendering with search filter.
- AdminUsersPage: Add User modal opening and form control initialization.

### 5. Tenant Admin Module (`TenantAdmin.test.jsx`)
- AppointmentsPage: Calendar agenda rendering with customer names, services, and appointment times.
- AppointmentsPage: Empty state rendering when no appointments match selected criteria.
- StaffManagementPage: Staff team directory rendering with practitioner names and assigned roles.
- StaffManagementPage: Real-time staff list search filtering by practitioner name.

### 6. Staff Module (`Staff.test.jsx`)
- StaffDashboardPage: Staff greeting banner, shift information, and upcoming agenda rendering.
- StaffDashboardPage: Agenda tab filtering across appointment statuses.
- AppointmentsPage: Queue listing of assigned appointments via staff appointment service.
- AppointmentsPage: Empty queue display when no appointments are scheduled.

### 7. Customer Module (`Customer.test.jsx`)
- ServicesPage: Service branches and catalog display with search inputs.
- ServicesPage: Real-time branch filtering based on user search keywords.
- BookingsPage: Customer bookings retrieval and card rendering with provider names and prices.
- BookingsPage: Tab-based status filtering across pending and confirmed bookings.
- CustomerDashboardPage: Personalized customer dashboard greeting banner.

## Resolved Defects & Adaptations During Testing

1. **ThemedSelect Width Flexibility**:
   - Resolved hardcoded w-max conflicts by dynamically detecting explicit width classes, ensuring menus match parent element bounds inside modals without horizontal clipping.
2. **Duplicate Attribute Cleanup**:
   - Removed duplicate className definitions in StaffManagementPage.jsx and ActivityHistoryPage.jsx to eliminate Vite/esbuild compilation warnings.
3. **Route Guard Exporting**:
   - Exported route guard components (SuperAdminGuard, TenantAdminGuard, StaffGuard, CustomerGuard) for isolated unit testing with MemoryRouter.
4. **Mock Contract Synchronization**:
   - Aligned API service mock response shapes with the actual contracts expected by page components.

## Build and Code Quality Verification

- **Vitest Unit Test Suite**: 46 / 46 passed across 7 test suites.
- **ESLint**: Passed with 0 errors and 0 warnings.
- **Vite Production Build**: Compiled successfully in 1.33s.
