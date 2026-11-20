import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import DashboardPage from '../../pages/staff/pages/DashboardPage.jsx'
import AppointmentsPage from '../../pages/staff/pages/AppointmentsPage.jsx'
import appointmentService from '../../services/appointmentService.js'
import staffService from '../../services/staffService.js'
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
    vi.spyOn(staffService, 'getDashboardOverview').mockResolvedValue({
      data: {
        success: true,
        appointments: [
          {
            id: 'APP-1',
            customer: { name: 'Sarah Jenkins', email: 'sarah@example.com', initials: 'SJ' },
            service: 'Dental Cleaning',
            time: '10:00 AM',
            status: 'Confirmed',
            station: 'Room 3',
          },
          {
            id: 'APP-2',
            customer: { name: 'David Miller', email: 'david@example.com', initials: 'DM' },
            service: 'Checkup',
            time: '11:00 AM',
            status: 'Completed',
            station: 'Room 1',
          },
        ],
        nextAppointments: [
          {
            id: 'APP-1',
            customer: { name: 'Sarah Jenkins', email: 'sarah@example.com', initials: 'SJ' },
            service: 'Dental Cleaning',
            time: '10:00 AM',
            status: 'Confirmed',
            station: 'Room 3',
          },
        ],
        staff: { shiftHours: '9:00 AM - 5:00 PM' },
      },
    })
  })

  describe('DashboardPage', () => {
    it('renders staff welcome banner and appointments agenda', async () => {
      render(
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      )

      expect(screen.getByRole('heading', { name: /Sophie/i })).toBeInTheDocument()
      await waitFor(() => {
        expect(screen.getAllByText('Sarah Jenkins').length).toBeGreaterThan(0)
      })
    })

    it('filters agenda when switching appointment filter tabs', async () => {
      render(
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getAllByText('Sarah Jenkins').length).toBeGreaterThan(0)
      })

      const completedTab = screen.getByRole('button', { name: /Completed/i })
      fireEvent.click(completedTab)

      expect(screen.getAllByText('David Miller').length).toBeGreaterThan(0)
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
