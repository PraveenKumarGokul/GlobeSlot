import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AdminDashboardPage from '../../features/admin/pages/AdminDashboardPage.jsx'
import AdminUsersPage from '../../features/admin/pages/AdminUsersPage.jsx'
import api from '../../services/api.js'
import * as useAuthHook from '../../hooks/useAuth.js'

describe('Admin Module', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
    vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
      user: {
        id: 'admin-1',
        name: 'Sarah Connor',
        role: 'ADMIN',
        department: 'Platform Operations',
        permissions: [
          'Manage Tenants',
          'Platform Analytics',
          'System Monitoring',
          'Audit Logs Access',
          'Billing & Subscriptions',
          'Customer Support',
          'Manage Platform Users',
        ],
      },
      loading: false,
      isAuthenticated: true,
    })
  })

  describe('AdminDashboardPage', () => {
    it('renders admin welcome header and summary controls', () => {
      render(
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <AdminDashboardPage />
        </MemoryRouter>
      )

      expect(screen.getByRole('heading', { name: /Sarah Connor/i })).toBeInTheDocument()
      expect(screen.getByText('Sync Data')).toBeInTheDocument()
    })

    it('syncs live dashboard data when sync data button is clicked', async () => {
      vi.spyOn(api, 'get').mockResolvedValue({
        data: {
          data: {
            metrics: {
              totalTenants: 15,
            },
            tenants: [
              {
                id: 'sync-t1',
                name: 'Live Synced Health Clinic',
                subdomain: 'live-sync',
                plan: 'Enterprise',
                status: 'Active',
                userCount: 50,
              },
            ],
          },
        },
      })

      render(
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <AdminDashboardPage />
        </MemoryRouter>
      )

      const syncBtn = screen.getByRole('button', { name: /Sync Data/i })
      fireEvent.click(syncBtn)

      await waitFor(() => {
        expect(api.get).toHaveBeenCalledWith('/admin/dashboard-overview')
      })
    })

    it('displays error banner when sync fails', async () => {
      vi.spyOn(api, 'get').mockRejectedValue({
        response: { data: { message: 'Network gateway failure' } },
      })

      render(
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <AdminDashboardPage />
        </MemoryRouter>
      )

      const syncBtn = screen.getByRole('button', { name: /Sync Data/i })
      fireEvent.click(syncBtn)

      await waitFor(() => {
        expect(screen.getByText(/Network gateway failure/i)).toBeInTheDocument()
      })
    })
  })

  describe('AdminUsersPage', () => {
    it('renders users table and search filter', () => {
      render(
        <MemoryRouter>
          <AdminUsersPage />
        </MemoryRouter>
      )

      expect(screen.getByPlaceholderText(/Search name, email, phone/i)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Add User/i })).toBeInTheDocument()
    })

    it('opens add user modal dialog when clicking add user button', () => {
      render(
        <MemoryRouter>
          <AdminUsersPage />
        </MemoryRouter>
      )

      const addBtn = screen.getByRole('button', { name: /Add User/i })
      fireEvent.click(addBtn)

      const nameInputs = screen.getAllByRole('textbox')
      expect(nameInputs.length).toBeGreaterThan(0)
    })
  })
})
