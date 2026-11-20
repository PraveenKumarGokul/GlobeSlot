# GlobeSlot SaaS — Unit Testing Strategy & Verification Suite

This document outlines the unit testing architecture, test isolation patterns, execution commands, coverage metrics, and the complete test catalog for the GlobeSlot multi-tenant appointment scheduling platform. The suite covers both frontend and backend systems using Vitest.

---

## 1. Architecture & Testing Principles

Defines the testing framework standards, execution environments, and offline isolation boundaries across the application stack.
Ensures deterministic test execution without reliance on external services, active databases, or live cloud networks.

| Layer | Framework & Tools | Scope |
| :--- | :--- | :--- |
| Frontend | React 18, React Router v7, Vitest v3, Testing Library | Component rendering, route guards, state management, interceptors, UI events |
| Backend | Node.js, Express 5, Vitest v5, V8 Coverage Provider | Middlewares, role validation, tenant isolation, plan capacity, payment verification |

### Test Isolation Contracts
- Zero Network/Database Dependency: Unit tests run offline without connecting to live Firebase, Neon PostgreSQL, or external payment gateways.
- Database Interception: Backend database operations are stubbed by mocking global database client references, preventing connection pool creation against PostgreSQL.
- Identity Mocking: Firebase authentication tokens and claims are stubbed with deterministic mock identities.
- Cryptographic Validation: Payment gateway signatures are tested with local cryptographic HMAC-SHA256 digests.

---

## 2. Test Execution Commands

Provides standardized commands for running unit test suites and generating code coverage reports.
Enables rapid developer feedback locally and supports continuous integration pipelines.

### Prerequisites
- Node.js 18+ (tested on Node.js v24.22.1)
- npm 9+ (tested on npm 11.19.1)

### Execution Matrix

| Target | Command | Purpose |
| :--- | :--- | :--- |
| Frontend Tests | `npm test --prefix frontend` | Run all 67 frontend unit tests |
| Frontend Coverage | `npm run test --prefix frontend -- --coverage` | Generate V8 coverage report for frontend components |
| Backend Tests | `npm test --prefix backend` | Run all 40 backend unit tests |
| Backend Coverage | `npm test --prefix backend -- --coverage` | Generate V8 coverage report for backend services |
| Complete Suite | `npm test --prefix frontend; npm test --prefix backend` | Execute all 107 unit tests across both environments |

---

## 3. Role-Based Access Control (RBAC) Matrix

Maps platform user roles to their respective route guards, authentication middlewares, and authorization boundaries.
Ensures strict multi-tenant isolation and prevents cross-role privilege escalation across the system.

| Platform Role | Guard / Middleware | Authorized Scope | Restricted Boundaries |
| :--- | :--- | :--- | :--- |
| SUPER_ADMIN | Super Admin Guard & Role Middlewares | Global platform configuration, all tenants, system telemetry, subscription tiers | None |
| ADMIN | Operator Guard & Permission Guards | Assigned operational tenant management, system monitoring, announcements | Super Admin root controls; ungranted administrative permissions |
| BUSINESS | Tenant Admin Guard & Tenant Context Middleware | Workspace configuration, staff roster, service catalog, billing settings | Other tenant data, platform admin panels |
| STAFF | Staff Guard & Tenant Context Middleware | Assigned schedules, appointments agenda, customer check-ins | Workspace billing, other staff private data, admin portals |
| CUSTOMER | Customer Guard & Customer Routes | Public service browsing, personal appointment booking, booking history | Staff queues, tenant settings, administrative portals |

---

## 4. Code Coverage Metrics

Summarizes statement, branch, function, and line coverage percentages produced by the V8 coverage provider.
Demonstrates thorough test execution across critical business logic, security layers, and user interface modules.

### Backend Services & Middlewares

| Module / Component | % Statements | % Branch | % Functions | % Lines | Status |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Subscription Plan Capacity Engine | 96.29% | 81.48% | 100.00% | 97.82% | Pass |
| Workspace & Tenant Context Middleware | 88.88% | 84.61% | 100.00% | 88.57% | Pass |
| Database Client Connection Manager | 78.94% | 61.90% | 100.00% | 78.94% | Pass |
| Firebase Authentication Middleware | 72.18% | 55.94% | 80.00% | 72.72% | Pass |
| Payment Gateway Integration Service | 47.05% | 45.45% | 25.00% | 48.48% | Pass |
| Tenant Administration Service | 44.05% | 31.27% | 68.42% | 43.06% | Pass |

### Frontend Components & Utilities

| Module / Component | % Statements | % Branch | % Functions | % Lines | Status |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Data Table Pagination Component | 96.66% | 86.66% | 100.00% | 96.66% | Pass |
| Metric KPI Stat Card Component | 96.55% | 80.00% | 100.00% | 96.55% | Pass |
| Theme Selection Dropdown Component | 84.28% | 80.95% | 73.33% | 85.07% | Pass |
| Customer Route Guard Navigation | 83.33% | 100.00% | 50.00% | 83.33% | Pass |
| HTTP Client & Interceptor Pipeline | 78.75% | 43.75% | 100.00% | 78.75% | Pass |
| Tenant Admin Status Badge Component | 78.18% | 20.00% | 50.00% | 78.18% | Pass |
| Admin Route Guard Navigation | 75.00% | 50.00% | 75.00% | 75.00% | Pass |
| Tenant Admin Route Guard Navigation | 69.23% | 55.55% | 50.00% | 69.23% | Pass |
| Super Admin Route Guard Navigation | 67.24% | 63.63% | 40.00% | 67.24% | Pass |

---

## 5. Complete Implemented Test Catalog (107 Tests)

Catalogues all 107 executed unit tests segregated into structured categories by functional domain and role.
Each category outlines its operational purpose followed by aligned, structured test declarations and descriptions.

---

### Category A: Shared UI Primitives & Design System (15 Tests)

Validates reusable presentation components, user interaction flows, data pagination, and metric KPI displays.
Guards accessibility standards, keyboard navigation contracts, theme variants, and boundary state rendering.

| Test Case Name | Functional Purpose Description |
| :--- | :--- |
| `test('renders select button with placeholder or initial value')` | Verifies ThemedSelect renders with the initial selected option label or fallback placeholder. |
| `test('opens dropdown menu on trigger button click')` | Verifies clicking the select trigger toggles open the options list. |
| `test('selects an option and calls onChange callback')` | Verifies selecting an option triggers onChange with the option value and updates display. |
| `test('closes dropdown when clicking outside')` | Verifies clicking outside the open dropdown component automatically dismisses the menu. |
| `test('supports keyboard navigation with arrow keys and Enter')` | Verifies navigating options using ArrowDown/ArrowUp and selecting via Enter key. |
| `test('closes dropdown on Escape key press')` | Verifies pressing Escape key closes an active dropdown. |
| `test('disables interaction when disabled prop is true')` | Verifies disabled state prevents button clicks and dropdown menu expansion. |
| `test('renders label and formatted metric value')` | Verifies StatCard renders KPI metric label, formatted value, and contextual description. |
| `test('renders positive trend indicator with correct style')` | Verifies positive percentage trend displays with emerald styling. |
| `test('renders negative trend indicator with rose color style')` | Verifies negative percentage trend displays with rose styling. |
| `test('renders nothing when totalPages is 1 and totalItems is 0')` | Verifies empty pagination returns null when single page and zero items exist. |
| `test('renders current page information and item count')` | Verifies pagination displays slice range, total items count, and entity label. |
| `test('triggers onPageChange when page button is clicked')` | Verifies clicking Next page and numeric page buttons calls onPageChange with target page number. |
| `test('disables previous and first buttons on first page')` | Verifies boundary check disabling First and Previous navigation buttons when on page 1. |
| `test('disables next and last buttons on last page')` | Verifies boundary check disabling Next and Last navigation buttons when on final page. |

---

### Category B: Client Network Services & Theme State Management (15 Tests)

Covers client-side HTTP request and response interceptors, credential injection, and global appearance theme lifecycle.
Ensures persistent user preferences, fallback handling during network failures, and dynamic DOM attribute synchronization.

| Test Case Name | Functional Purpose Description |
| :--- | :--- |
| `test('attaches Bearer token from localStorage to outgoing requests')` | Verifies Axios request interceptor injects stored JWT authentication token into Authorization header. |
| `test('cleans up Content-Type header when request body is FormData')` | Verifies request interceptor deletes explicit Content-Type for FormData to enable browser multipart boundary generation. |
| `test('returns response unchanged when request succeeds')` | Verifies Axios response interceptor passes successful responses through without mutation. |
| `test('initializes with dark theme by default')` | Verifies ThemeProvider initializes default dark theme mode. |
| `test('allows toggling between dark and light themes')` | Verifies toggleTheme function switches theme between dark and light modes. |
| `test('persists theme preference to localStorage')` | Verifies user theme selection is persisted to browser localStorage under user-scoped key. |
| `test('loads persisted theme from localStorage on initial render')` | Verifies ThemeProvider reads and applies previously stored theme on mount. |
| `test('applies theme class to document element')` | Verifies DOM documentElement reflects active theme class name. |
| `test('fetches user theme preference from backend API when authenticated')` | Verifies authenticated user theme is synchronized from user profile API. |
| `test('updates backend API when theme is changed by authenticated user')` | Verifies changing theme triggers an API PUT request to persist preference on server. |
| `test('handles backend API errors gracefully by using user-scoped local fallback')` | Verifies fallback to localStorage when backend theme synchronization fails. |
| `test('switches theme to match user account when authentication state changes')` | Verifies theme dynamically switches to match the newly logged-in user profile. |
| `test('cleans up theme listeners and storage on unmount')` | Verifies event listeners and timers are cleanly removed when ThemeProvider unmounts. |
| `test('renders theme switcher in Header with appropriate icon and toggles theme on click')` | Verifies Header theme toggle button renders sun/moon icon and switches theme on click. |
| `test('supports system theme detection when preference is set to system')` | Verifies system color scheme media query is respected when theme mode is system. |

---

### Category C: Frontend Role Guards & Routing Authorization (16 Tests)

Verifies declarative client route protection guarding Super Admin, Operator Admin, Tenant Workspace, Staff, and Customer panels.
Guarantees unauthenticated visitor redirects and validates granular permissions for platform operations.

| Test Case Name | Functional Purpose Description |
| :--- | :--- |
| `test('redirects unauthenticated user to login in SuperAdminGuard')` | Verifies SuperAdminGuard redirects anonymous user to /login. |
| `test('redirects non-super-admin user to their respective dashboard in SuperAdminGuard')` | Verifies SuperAdminGuard routes non-super-admin to their authorized role dashboard. |
| `test('allows access to authenticated SUPER_ADMIN user in SuperAdminGuard')` | Verifies SuperAdminGuard permits access to users with SUPER_ADMIN role. |
| `test('redirects unauthenticated user to login in OperatorGuard')` | Verifies OperatorGuard redirects unauthenticated visitors to login page. |
| `test('redirects suspended admin to login in OperatorGuard')` | Verifies OperatorGuard blocks suspended admin accounts and redirects to login. |
| `test('allows active ADMIN user in OperatorGuard')` | Verifies OperatorGuard grants access to active platform administrators. |
| `test('blocks admin without required permission in PermissionGuard')` | Verifies PermissionGuard denies access when admin lacks specific capability. |
| `test('allows admin with required permission in PermissionGuard')` | Verifies PermissionGuard grants access when admin possesses required permission. |
| `test('redirects unauthenticated user to login in TenantAdminGuard')` | Verifies TenantAdminGuard prevents unauthenticated access to workspace management. |
| `test('allows user with TENANT_ADMIN role in TenantAdminGuard')` | Verifies TenantAdminGuard allows access for TENANT_ADMIN role. |
| `test('allows user with BUSINESS role in TenantAdminGuard')` | Verifies TenantAdminGuard allows access for BUSINESS workspace owner role. |
| `test('redirects CUSTOMER trying to access tenant admin in TenantAdminGuard')` | Verifies TenantAdminGuard blocks customer from accessing tenant admin panel. |
| `test('allows STAFF user to access protected staff content in StaffGuard')` | Verifies StaffGuard allows authenticated staff members to access staff dashboard. |
| `test('redirects non-staff user to their destination in StaffGuard')` | Verifies StaffGuard redirects unauthorized roles to their respective dashboards. |
| `test('allows CUSTOMER user to access customer content in CustomerGuard')` | Verifies CustomerGuard permits access to authenticated customers. |
| `test('redirects non-customer user to their destination in CustomerGuard')` | Verifies CustomerGuard redirects staff/admin users trying to access customer routes. |

---

### Category D: Role-Specific User Workflows & Dashboard Views (21 Tests)

Validates end-to-end interactive page components across Customer, Staff, Tenant Admin, Platform Admin, and Super Admin modules.
Tests data presentation, tab filtering, creation modals, error banners, and customer booking management.

| Test Case Name | Functional Purpose Description |
| :--- | :--- |
| `test('renders admin welcome header and summary controls')` | Verifies DashboardPage renders platform operator welcome heading and role banner. |
| `test('syncs live dashboard data when sync data is triggered')` | Verifies DashboardPage queries /admin/dashboard-overview API for operational metrics. |
| `test('displays error banner when sync fails')` | Verifies DashboardPage displays error alert banner and Retry Sync button on API failure. |
| `test('renders users table and search filter')` | Verifies UsersPage displays platform user directory and search input field. |
| `test('opens add user modal dialog when clicking add user button')` | Verifies clicking Add User opens modal dialog with form fields. |
| `test('renders help & support page with ticket statistics')` | Verifies HelpSupportPage renders open tickets, resolution time, and satisfaction metrics. |
| `test('filters support tickets based on search query')` | Verifies support ticket list filters dynamically on subject and tenant keyword search. |
| `test('opens create ticket modal and submits a new support ticket')` | Verifies ticket creation modal validates input and submits new support ticket via API. |
| `test('renders appointments list with customer names and services')` | Verifies AppointmentsPage renders scheduled customer visits, services, and specialist info. |
| `test('displays empty state when no appointments are scheduled')` | Verifies AppointmentsPage renders CustomerEmptyState when schedule is clear. |
| `test('filters appointments by status tab')` | Verifies appointment list filters according to active status tab. |
| `test('renders staff roster management view')` | Verifies StaffManagementPage renders staff list with roles and active status badges. |
| `test('renders service branches and search filter')` | Verifies ServicesPage renders provider directory and search input. |
| `test('filters branches based on search keyword')` | Verifies provider directory updates in response to customer keyword query. |
| `test('renders customer appointment bookings')` | Verifies BookingsPage renders upcoming appointments with service and clinician details. |
| `test('filters bookings when switching tabs')` | Verifies BookingsPage tab navigation filters bookings by status. |
| `test('renders customer dashboard with user greeting')` | Verifies Customer DashboardPage renders personalized user welcome greeting. |
| `test('renders staff welcome banner and appointments agenda')` | Verifies staff DashboardPage renders greeting banner and scheduled patient agenda. |
| `test('filters agenda when switching appointment filter tabs')` | Verifies staff DashboardPage filters agenda when switching to Completed tab. |
| `test('renders staff appointments management list')` | Verifies staff AppointmentsPage displays appointments with customer details and status badges. |
| `test('filters appointments by status in staff appointments page')` | Verifies staff AppointmentsPage filters appointments by status criteria. |

---

### Category E: Backend Authentication & Authorization Middlewares (21 Tests)

Verifies server-side request verification, Bearer token parsing, TTL identity caching, and tenant context resolution.
Guarantees workspace boundary enforcement, inactive user exclusion, and multi-tenant isolation.

| Test Case Name | Functional Purpose Description |
| :--- | :--- |
| `test('rejects request missing authorization header with 401')` | Verifies firebaseAuthMiddleware rejects requests lacking Authorization header with HTTP 401. |
| `test('rejects request with non-Bearer token format with 401')` | Verifies firebaseAuthMiddleware rejects Basic or malformed authorization schemes with HTTP 401. |
| `test('rejects request with empty Bearer token with 401')` | Verifies firebaseAuthMiddleware rejects whitespace-only Bearer tokens with HTTP 401. |
| `test('verifies valid ID token and attaches decoded identity to req.user')` | Verifies firebaseAuthMiddleware validates token with Firebase Admin and populates req.user. |
| `test('rejects request when Firebase token is expired or invalid')` | Verifies firebaseAuthMiddleware returns HTTP 401 when token verification rejects. |
| `test('allows request when user has authorized role')` | Verifies requireRoles passes execution when user role is in the whitelist. |
| `test('allows request when user role case differs')` | Verifies requireRoles handles role comparison case-insensitively. |
| `test('rejects request with 403 when user role is not in allowed list')` | Verifies requireRoles returns HTTP 403 forbidden when user role is unauthorized. |
| `test('rejects request with 403 when req.user is undefined')` | Verifies requireRoles returns HTTP 403 when authentication user context is missing. |
| `test('allows SUPER_ADMIN unconditionally without checking specific permissions')` | Verifies requirePermissions grants immediate access to SUPER_ADMIN without permission lookup. |
| `test('allows ADMIN when required permission is present in user permissions')` | Verifies requirePermissions passes execution when Admin has matching permission. |
| `test('rejects ADMIN with 403 when required permission is missing')` | Verifies requirePermissions returns HTTP 403 when Admin lacks requested capability. |
| `test('rejects non-ADMIN role with 403')` | Verifies requirePermissions denies non-admin roles access to permission-guarded routes. |
| `test('rejects unverified auth identity with 401')` | Verifies tenantContextMiddleware requires verified authIdentityVerified flag. |
| `test('rejects request with missing user ID with 401')` | Verifies tenantContextMiddleware returns HTTP 401 when user identifier is absent. |
| `test('rejects user when account isActive is false with 403')` | Verifies tenantContextMiddleware denies access to deactivated user accounts. |
| `test('rejects when workspace status is SUSPENDED with 403')` | Verifies tenantContextMiddleware blocks access to suspended business workspaces. |
| `test('allows active BUSINESS tenant owner and populates req.tenant')` | Verifies tenantContextMiddleware validates workspace ownership and binds tenant context. |
| `test('rejects BUSINESS user who is not OWNER with 403')` | Verifies tenantContextMiddleware blocks business members who lack OWNER status. |
| `test('allows active STAFF user assigned to active workspace and populates req.tenant')` | Verifies tenantContextMiddleware attaches active staffProfile and business context. |
| `test('rejects STAFF user without active staffProfile or business with 403')` | Verifies tenantContextMiddleware denies staff members without active workspace assignment. |

---

### Category F: Backend Business Logic, Plan Quotas & Payment Security (19 Tests)

Tests core domain operations including tenant lifecycle management, tier capacity limits, and cryptographic checkout security.
Validates concurrency retry behavior under serializable transaction conflicts and guards against payment tampering.

| Test Case Name | Functional Purpose Description |
| :--- | :--- |
| `test('allows SUPER_ADMIN to query all tenants globally')` | Verifies getTenants returns complete tenant catalog with calculated statistics for Super Admin. |
| `test('rejects user without admin role with 403')` | Verifies getTenants throws HTTP 403 when called by non-admin roles. |
| `test('rejects ADMIN without tenant permission with 403')` | Verifies getTenants enforces granular tenant management permission check. |
| `test('allows ADMIN with tenant permission')` | Verifies getTenants permits Admin users possessing explicit tenant management privileges. |
| `test('throws 404 when tenant is not found in getTenantById')` | Verifies getTenantById throws HTTP 404 when querying non-existent tenant ID. |
| `test('returns start and end dates encompassing a month')` | Verifies tenantMonthRange computes month calendar boundaries across timezones. |
| `test('throws 409 PLAN_LIMIT_REACHED when staff limit is reached')` | Verifies assertTenantPlanCapacity enforces maximum staff allocation per subscription tier. |
| `test('throws 409 PLAN_LIMIT_REACHED when branches limit is reached')` | Verifies assertTenantPlanCapacity blocks branch expansion exceeding tier limits. |
| `test('throws 409 PLAN_LIMIT_REACHED when monthly bookings limit is reached')` | Verifies assertTenantPlanCapacity blocks booking creation once monthly capacity is exhausted. |
| `test('allows operation when usage is below limit')` | Verifies assertTenantPlanCapacity resolves cleanly when quota remains available. |
| `test('returns without error when no subscription plan is found')` | Verifies assertTenantPlanCapacity gracefully permits operations for unsubscribed entities. |
| `test('returns without error when resource limit is null or unrestricted')` | Verifies assertTenantPlanCapacity bypasses checks for unlimited tier quotas. |
| `test('executes operation inside transaction successfully')` | Verifies withSerializablePlanTransaction runs operations within isolation transaction. |
| `test('retries on P2034 serializable conflict and throws after exhausting attempts')` | Verifies withSerializablePlanTransaction retries on race conditions up to 3 attempts. |
| `test('returns keyId and keySecret when environment variables are set')` | Verifies getCredentials reads configured Razorpay credentials. |
| `test('throws 503 error when credentials are not configured')` | Verifies getCredentials throws HTTP 503 service unavailable when API keys are absent. |
| `test('returns true when HMAC SHA256 signature matches expected digest')` | Verifies verifyCheckoutSignature cryptographically validates payment authorization signatures. |
| `test('returns false when signature does not match')` | Verifies verifyCheckoutSignature rejects tampered or fraudulent payment signatures. |
| `test('returns false when signature format is invalid')` | Verifies verifyCheckoutSignature guards against malformed or non-hex input values. |

---

## 6. Engineering Recommendations

Identifies strategic hardening items to maintain long-term test maintainability and deployment reliability.
Guides future test suite expansion and automated regression prevention across environments.

1. Centralized Prisma Test Client: Package a deep-mocked Prisma fixture using standard Vitest proxy handlers to streamline future service tests.
2. Clock and Timezone Mocking: For calendar-critical assertions, standardize on fake timer utilities to prevent timezone offsets between local development environments and CI systems.
3. CI Integration: Configure automated continuous integration workflows to run both test suites on all pull requests, requiring a 100% pass rate before merging.
