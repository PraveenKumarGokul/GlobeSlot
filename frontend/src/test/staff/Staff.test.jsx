import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import StaffDashboardPage from '../../features/staff/pages/StaffDashboardPage.jsx'
import AppointmentsPage from '../../features/staff/pages/AppointmentsPage.jsx'
import appointmentService from '../../services/appointmentService.js'
import * as useAuthHook from '../../hooks/useAuth.js'

describe('Staff Module', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
    vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
      user: {
        id: 'staff-101',
        name: 'Sophie Martin',
        fullName: 'Sophie Martin',
        email: 'sophie.martin@globeslot.com',
        role: 'STAFF',
        designation: 'Clinical Specialist',
      },
      loading: false,
      isAuthenticated: true,
    })
  })

  describe('StaffDashboardPage', () => {
    it('renders staff welcome banner and appointments agenda', () => {
      render(
        <MemoryRouter>
          <StaffDashboardPage />
        </MemoryRouter>
      )

      expect(screen.getByRole('heading', { name: /Sophie/i })).toBeInTheDocument()
      expect(screen.getAllByText('Sarah Jenkins').length).toBeGreaterThan(0)
    })

    it('filters agenda when switching appointment filter tabs', () => {
      render(
        <MemoryRouter>
          <StaffDashboardPage />
        </MemoryRouter>
      )

      const completedTab = screen.getByRole('button', { name: /Completed/i })
      fireEvent.click(completedTab)

      expect(screen.getAllByText(/Completed/i).length).toBeGreaterThan(0)
    })
  })

  describe('AppointmentsPage', () => {
    const mockStaffAppointments = [
      {
        id: 'APP-501',
        customer: {
          name: 'Marcus Vance',
          email: 'marcus@example.com',
          initials: 'MV',
        },
        service: 'Deep Tissue Therapy',
        date: '2026-11-12',
        time: '02:00 PM',
        status: 'Confirmed',
        mode: 'In-Person',
      },
      {
        id: 'APP-502',
        customer: {
          name: 'Julian Drake',
          email: 'julian@example.com',
          initials: 'JD',
        },
        service: 'Acupuncture Session',
        date: '2026-11-12',
        time: '03:30 PM',
        status: 'In Progress',
        mode: 'In-Person',
      },
    ]

    beforeEach(() => {
      vi.spyOn(appointmentService, 'getStaffAppointments').mockResolvedValue({
        data: {
          appointments: mockStaffAppointments,
          summary: {
            totalCount: 2,
            upcomingCount: 1,
            inProgressCount: 1,
            completedCount: 0,
            cancelledCount: 0,
          },
          pagination: {
            total: 2,
            page: 1,
            pageSize: 10,
            totalPages: 1,
          },
        },
      })
      vi.spyOn(appointmentService, 'updateStaffAppointmentStatus').mockResolvedValue({
        data: { success: true },
      })
    })

    it('renders list of assigned appointments for staff', async () => {
      render(
        <MemoryRouter>
          <AppointmentsPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByText('Marcus Vance')).toBeInTheDocument()
        expect(screen.getByText('Julian Drake')).toBeInTheDocument()
      })
      expect(screen.getByText('Deep Tissue Therapy')).toBeInTheDocument()
    })

    it('displays empty state view when no appointments match criteria', async () => {
      vi.spyOn(appointmentService, 'getStaffAppointments').mockResolvedValue({
        data: {
          appointments: [],
          summary: {
            totalCount: 0,
            upcomingCount: 0,
            inProgressCount: 0,
            completedCount: 0,
            cancelledCount: 0,
          },
        },
      })

      render(
        <MemoryRouter>
          <AppointmentsPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByText(/No appointments found/i)).toBeInTheDocument()
      })
    })
  })
})
