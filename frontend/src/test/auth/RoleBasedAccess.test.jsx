import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { SuperAdminGuard } from '../../pages/super-admin/routes.jsx'
import { Guard as OperatorGuard, PermissionGuard as OperatorPermissionGuard } from '../../pages/admin/routes.jsx'
import { TenantAdminGuard } from '../../pages/tenant-admin/routes.jsx'
import StaffGuard from '../../pages/staff/components/Guard.jsx'
import { CustomerGuard } from '../../pages/customer/routes.jsx'
import * as useAuthHook from '../../hooks/useAuth.js'

describe('Role-Based Route Guards', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  function renderWithRouter(GuardComponent, initialEntries = ['/protected'], extraProps = {}) {
    return render(
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route path="/super-admin" element={<div>Super Admin Dashboard</div>} />
          <Route path="/admin" element={<div>Admin Dashboard</div>} />
          <Route path="/tenant-admin" element={<div>Tenant Admin Dashboard</div>} />
          <Route path="/staff" element={<div>Staff Dashboard</div>} />
          <Route path="/customer" element={<div>Customer Dashboard</div>} />
          <Route element={<GuardComponent {...extraProps} />}>
            <Route path="/protected" element={<div>Protected Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    )
  }

  describe('SuperAdminGuard', () => {
    it('redirects unauthenticated user to login', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: null,
        loading: false,
        isAuthenticated: false,
      })
      renderWithRouter(SuperAdminGuard)
      expect(screen.getByText('Login Page')).toBeInTheDocument()
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    })

    it('redirects non-super-admin user to their respective dashboard', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: { role: 'ADMIN', email: 'admin@test.com' },
        loading: false,
        isAuthenticated: true,
      })
      renderWithRouter(SuperAdminGuard)
      expect(screen.getByText('Admin Dashboard')).toBeInTheDocument()
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    })

    it('allows access to authenticated SUPER_ADMIN user', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: { role: 'SUPER_ADMIN', email: 'super@test.com' },
        loading: false,
        isAuthenticated: true,
      })
      renderWithRouter(SuperAdminGuard)
      expect(screen.getByText('Protected Content')).toBeInTheDocument()
    })
  })

  describe('Operator and permission guards', () => {
    it('redirects unauthenticated user to login', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: null,
        loading: false,
        isAuthenticated: false,
      })
      renderWithRouter(OperatorGuard)
      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })

    it('redirects suspended admin to login', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: { role: 'ADMIN', status: 'SUSPENDED' },
        loading: false,
        isAuthenticated: true,
      })
      renderWithRouter(OperatorGuard)
      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })

    it('allows active ADMIN user', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: { role: 'ADMIN', status: 'ACTIVE', isActive: true },
        loading: false,
        isAuthenticated: true,
      })
      renderWithRouter(OperatorGuard)
      expect(screen.getByText('Protected Content')).toBeInTheDocument()
    })

    it('blocks admin without required permission in PermissionGuard', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: { role: 'ADMIN', permissions: ['Manage Tenants'] },
        loading: false,
        isAuthenticated: true,
      })
      renderWithRouter(OperatorPermissionGuard, ['/protected'], { requiredPermission: 'System Monitoring' })
      expect(screen.getByText('Admin Dashboard')).toBeInTheDocument()
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    })

    it('allows admin with required permission in PermissionGuard', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: { role: 'ADMIN', permissions: ['System Monitoring'] },
        loading: false,
        isAuthenticated: true,
      })
      renderWithRouter(OperatorPermissionGuard, ['/protected'], { requiredPermission: 'System Monitoring' })
      expect(screen.getByText('Protected Content')).toBeInTheDocument()
    })
  })

  describe('TenantAdminGuard', () => {
    it('redirects unauthenticated user to login', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: null,
        loading: false,
        isAuthenticated: false,
      })
      renderWithRouter(TenantAdminGuard)
      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })

    it('allows user with TENANT_ADMIN role', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: { role: 'TENANT_ADMIN', email: 'tenant@test.com' },
        loading: false,
        isAuthenticated: true,
      })
      renderWithRouter(TenantAdminGuard)
      expect(screen.getByText('Protected Content')).toBeInTheDocument()
    })

    it('allows user with BUSINESS role', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: { role: 'BUSINESS', email: 'biz@test.com' },
        loading: false,
        isAuthenticated: true,
      })
      renderWithRouter(TenantAdminGuard)
      expect(screen.getByText('Protected Content')).toBeInTheDocument()
    })

    it('redirects CUSTOMER trying to access tenant admin', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: { role: 'CUSTOMER', email: 'cust@test.com' },
        loading: false,
        isAuthenticated: true,
      })
      renderWithRouter(TenantAdminGuard)
      expect(screen.getByText('Customer Dashboard')).toBeInTheDocument()
    })
  })

  describe('Staff guard', () => {
    it('allows STAFF user to access protected staff content', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: { role: 'STAFF', email: 'staff@test.com' },
        loading: false,
        isAuthenticated: true,
      })
      renderWithRouter(StaffGuard)
      expect(screen.getByText('Protected Content')).toBeInTheDocument()
    })

    it('redirects non-staff user to their destination', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: { role: 'CUSTOMER', email: 'cust@test.com' },
        loading: false,
        isAuthenticated: true,
      })
      renderWithRouter(StaffGuard)
      expect(screen.getByText('Customer Dashboard')).toBeInTheDocument()
    })
  })

  describe('CustomerGuard', () => {
    it('allows CUSTOMER user to access customer content', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: { role: 'CUSTOMER', email: 'cust@test.com' },
        loading: false,
        isAuthenticated: true,
      })
      renderWithRouter(CustomerGuard)
      expect(screen.getByText('Protected Content')).toBeInTheDocument()
    })

    it('redirects non-customer user to their destination', () => {
      vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
        user: { role: 'STAFF', email: 'staff@test.com' },
        loading: false,
        isAuthenticated: true,
      })
      renderWithRouter(CustomerGuard)
      expect(screen.getByText('Staff Dashboard')).toBeInTheDocument()
    })
  })
})
