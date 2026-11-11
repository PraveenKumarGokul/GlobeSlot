import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AppointmentsPage from '../../features/tenant-admin/pages/AppointmentsPage.jsx'
import StaffManagementPage from '../../features/tenant-admin/pages/StaffManagementPage.jsx'
import appointmentService from '../../services/appointmentService.js'
import staffService from '../../services/staffService.js'
import serviceService from '../../services/serviceService.js'

describe('Tenant Admin Module', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  describe('AppointmentsPage', () => {
    const today = new Date().toISOString()
    const mockAppointments = [
      {
        id: 'apt-101',
        customerName: 'Marcus Vance',
        customerEmail: 'marcus@example.com',
        serviceName: 'Comprehensive Health Checkup',
        serviceId: 'srv-1',
        staffName: 'Dr. Evelyn Reed',
        staffId: 'stf-1',
        startTime: today,
        endTime: today,
        status: 'CONFIRMED',
      },
      {
        id: 'apt-102',
        customerName: 'Julian Drake',
        customerEmail: 'julian@example.com',
        serviceName: 'Consultation Followup',
        serviceId: 'srv-2',
        staffName: 'Dr. Evelyn Reed',
        staffId: 'stf-1',
        startTime: today,
        endTime: today,
        status: 'PENDING',
      },
    ]

    const mockStaff = [
      { id: 'stf-1', name: 'Dr. Evelyn Reed', email: 'evelyn@clinic.com' },
    ]

    const mockServices = [
      { id: 'srv-1', name: 'Comprehensive Health Checkup', duration: 45, price: 150 },
      { id: 'srv-2', name: 'Consultation Followup', duration: 30, price: 90 },
    ]

    beforeEach(() => {
      vi.spyOn(appointmentService, 'getAll').mockResolvedValue({
        data: { appointments: mockAppointments },
      })
      vi.spyOn(staffService, 'getAll').mockResolvedValue({
        data: { staff: mockStaff },
      })
      vi.spyOn(serviceService, 'getAll').mockResolvedValue({
        data: { services: mockServices },
      })
      vi.spyOn(appointmentService, 'updateStatus').mockResolvedValue({
        data: { id: 'apt-102', status: 'CONFIRMED' },
      })
    })

    it('renders appointments list with customer names and services', async () => {
      render(
        <MemoryRouter>
          <AppointmentsPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByText('Marcus Vance')).toBeInTheDocument()
        expect(screen.getByText('Julian Drake')).toBeInTheDocument()
      })
      expect(screen.getByText('Comprehensive Health Checkup')).toBeInTheDocument()
    })

    it('displays empty state when no appointments are scheduled', async () => {
      vi.spyOn(appointmentService, 'getAll').mockResolvedValue({
        data: { appointments: [] },
      })

      render(
        <MemoryRouter>
          <AppointmentsPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByText(/No appointments/i)).toBeInTheDocument()
      })
    })
  })

  describe('StaffManagementPage', () => {
    const mockStaffRoster = [
      {
        id: 'staff-1',
        name: 'Dr. Evelyn Reed',
        fullName: 'Dr. Evelyn Reed',
        email: 'evelyn.reed@wellness.com',
        role: 'Senior Practitioner',
        services: [{ id: 'srv-1', name: 'Health Checkup' }],
        status: 'ACTIVE',
      },
      {
        id: 'staff-2',
        name: 'Marcus Vance',
        fullName: 'Marcus Vance',
        email: 'marcus.vance@wellness.com',
        role: 'Physical Therapist',
        services: [{ id: 'srv-2', name: 'Rehab Session' }],
        status: 'ACTIVE',
      },
    ]

    beforeEach(() => {
      vi.spyOn(staffService, 'getAll').mockResolvedValue({
        data: { staff: mockStaffRoster },
      })
      vi.spyOn(serviceService, 'getAll').mockResolvedValue({
        data: { services: [] },
      })
    })

    it('renders staff roster with staff names and roles', async () => {
      render(
        <MemoryRouter>
          <StaffManagementPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByText('Dr. Evelyn Reed')).toBeInTheDocument()
        expect(screen.getByText('Marcus Vance')).toBeInTheDocument()
      })
    })

    it('filters staff list when typing into search input', async () => {
      render(
        <MemoryRouter>
          <StaffManagementPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByText('Dr. Evelyn Reed')).toBeInTheDocument()
      })

      const searchInput = screen.getByPlaceholderText(/Search by name, email, or role/i)
      fireEvent.change(searchInput, { target: { value: 'Evelyn' } })

      expect(screen.getByText('Dr. Evelyn Reed')).toBeInTheDocument()
      expect(screen.queryByText('Marcus Vance')).not.toBeInTheDocument()
    })
  })
})
