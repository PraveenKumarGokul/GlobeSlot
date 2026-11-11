# GlobeSlot Frontend Unit Testing Suite

Comprehensive unit testing documentation for the GlobeSlot React application, covering all five system roles (Super Admin, Admin, Tenant Admin, Staff, Customer), authentication guards, and shared UI components.

## Testing Stack

- **Test Runner**: Vitest 3.2.7
- **DOM Environment**: jsdom 31.0.0
- **Testing Utilities**: @testing-library/react 16.3.3, @testing-library/jest-dom 7.0.1
- **Router Mocking**: MemoryRouter (`react-router-dom` v7)
- **API Mocking**: Isolated Vitest `vi.spyOn` mocks for `api`, `tenantService`, `appointmentService`, `staffService`, `serviceService`, and `branchService` without live network calls.

## Test Execution Commands

Execute commands from the `frontend/` directory (or use `--prefix frontend` from the root workspace):

```bash
# Run the complete test suite
npm run test

# Run individual role-based test files
npx vitest run src/test/super-admin/SuperAdmin.test.jsx
npx vitest run src/test/admin/Admin.test.jsx
npx vitest run src/test/tenant-admin/TenantAdmin.test.jsx
npx vitest run src/test/staff/Staff.test.jsx
npx vitest run src/test/customer/Customer.test.jsx

# Run authentication and route guards
npx vitest run src/test/auth/RoleBasedAccess.test.jsx

# Run shared components suite
npx vitest run src/test/common/ThemedSelect.test.jsx
```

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

### 1. Shared UI Components (`src/test/common/ThemedSelect.test.jsx`)
- Placeholder rendering when no value is provided.
- Selected option label display based on active value.
- Dropdown menu trigger opening on click.
- Option selection dispatching `onChange` and closing menu.
- Disabled state preventing menu interaction.
- Custom width handling (`menuClassName="w-full"`) omitting `w-max` conflicts.
- Right-alignment class application (`align="right"`).

### 2. Role Guards & Route Protection (`src/test/auth/RoleBasedAccess.test.jsx`)
- `SuperAdminGuard`: Unauthenticated redirect to `/login`.
- `SuperAdminGuard`: Non-super-admin redirect to assigned dashboard.
- `SuperAdminGuard`: Authorized `SUPER_ADMIN` rendering child outlet.
- `AdminGuard`: Unauthenticated redirect to `/login`.
- `AdminGuard`: Suspended admin session termination and redirect.
- `AdminGuard`: Active `ADMIN` allowed access.
- `AdminPermissionGuard`: Blocked access when missing granular permissions.
- `AdminPermissionGuard`: Granted access when required permission is present.
- `TenantAdminGuard`: Unauthenticated redirect to `/login`.
- `TenantAdminGuard`: Authorized access for both `TENANT_ADMIN` and `BUSINESS` roles.
- `TenantAdminGuard`: Cross-role protection blocking unauthorized customer access.
- `StaffGuard`: Unauthenticated redirect to `/login`.
- `StaffGuard`: Authorized access for `STAFF`.
- `StaffGuard`: Cross-role redirection for non-staff roles.
- `CustomerGuard`: Unauthenticated redirect to `/login`.
- `CustomerGuard`: Authorized access for `CUSTOMER`.
- `CustomerGuard`: Redirection for non-customer roles.

### 3. Super Admin Module (`src/test/super-admin/SuperAdmin.test.jsx`)
- `HelpSupportPage`: Ticket table rendering with priority badges, SLA metrics, and requester info.
- `HelpSupportPage`: Support ticket creation modal opening, form data entry, and API submission.
- `HelpSupportPage`: Manage ticket modal inspection and status updating (`Mark In Progress`).
- `SystemMonitoringPage`: Telemetry retrieval displaying platform health, API latency, database status, and uptime.
- `AuditLogsPage`: Platform-wide audit logs retrieval, module tagging, and log inspection.

### 4. Admin Module (`src/test/admin/Admin.test.jsx`)
- `AdminDashboardPage`: Operator greeting header, KPI summary cards, and live telemetry controls.
- `AdminDashboardPage`: On-demand live synchronization via `api.get('/admin/dashboard-overview')`.
- `AdminDashboardPage`: Graceful error boundary display when backend synchronization fails.
- `AdminUsersPage`: User directory table rendering with search filter.
- `AdminUsersPage`: Add User modal opening and form control initialization.

### 5. Tenant Admin Module (`src/test/tenant-admin/TenantAdmin.test.jsx`)
- `AppointmentsPage`: Calendar agenda rendering with customer names, services, and appointment times.
- `AppointmentsPage`: Empty state rendering when no appointments match selected criteria.
- `StaffManagementPage`: Staff team directory rendering with practitioner names and assigned roles.
- `StaffManagementPage`: Real-time staff list search filtering by practitioner name.

### 6. Staff Module (`src/test/staff/Staff.test.jsx`)
- `StaffDashboardPage`: Staff greeting banner, shift information, and upcoming agenda rendering.
- `StaffDashboardPage`: Agenda tab filtering across appointment statuses.
- `AppointmentsPage`: Queue listing of assigned appointments via `appointmentService.getStaffAppointments`.
- `AppointmentsPage`: Empty queue display when no appointments are scheduled.

### 7. Customer Module (`src/test/customer/Customer.test.jsx`)
- `ServicesPage`: Service branches and catalog display with search inputs.
- `ServicesPage`: Real-time branch filtering based on user search keywords.
- `BookingsPage`: Customer bookings retrieval and card rendering with provider names and prices.
- `BookingsPage`: Tab-based status filtering across pending and confirmed bookings.
- `CustomerDashboardPage`: Personalized customer dashboard greeting banner.

## Resolved Defects & Adaptations During Testing

1. **`ThemedSelect` Width Flexibility**:
   - Resolved hardcoded `w-max` conflicts by dynamically detecting explicit width classes (`w-full`), ensuring menus match parent element bounds inside modals without horizontal clipping.
2. **Duplicate Attribute Cleanup**:
   - Removed duplicate `className` definitions in `StaffManagementPage.jsx` and `ActivityHistoryPage.jsx` to eliminate Vite/esbuild compilation warnings.
3. **Route Guard Exporting**:
   - Exported route guard components (`SuperAdminGuard`, `TenantAdminGuard`, `StaffGuard`, `CustomerGuard`) for isolated unit testing with `MemoryRouter`.
4. **Mock Contract Synchronization**:
   - Aligned API service mock response shapes (`data.tickets`, `data.data.logs`, `customer.name`) with the actual contracts expected by page components.

## Build and Code Quality Verification

- **Vitest Unit Test Suite**: 46 / 46 passed across 7 test suites.
- **ESLint**: Passed with 0 errors and 0 warnings.
- **Vite Production Build**: Compiled successfully in 1.33s (`dist/index.html`).
