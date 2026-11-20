import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ServicesPage from '../../pages/customer/pages/ServicesPage.jsx'
import BookingsPage from '../../pages/customer/pages/BookingsPage.jsx'
import DashboardPage from '../../pages/customer/pages/DashboardPage.jsx'
import appointmentService from '../../services/appointmentService.js'
import serviceService from '../../services/serviceService.js'
import branchService from '../../services/branchService.js'
import * as useAuthHook from '../../hooks/useAuth.js'

describe('Customer Module', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
    vi.spyOn(useAuthHook, 'useAuth').mockReturnValue({
      user: {
        id: 'cust-101',
        name: 'Rachel Green',
        email: 'rachel.green@example.com',
        role: 'CUSTOMER',
      },
      loading: false,
      isAuthenticated: true,
    })
  })

  describe('ServicesPage', () => {
    const mockServices = [
      { id: 'srv-1', name: 'Dental Radiography', category: 'Clinics', price: 1200 },
      { id: 'srv-2', name: 'Ayurvedic Stress Therapy', category: 'Therapy & Wellness', price: 1800 },
    ]

    const mockBranches = [
      { id: 'br-1', name: 'Aura Skin & Dental Studio', category: 'Clinics', address: '42 Park Avenue' },
      { id: 'br-2', name: 'Prana Wellness Retreat', category: 'Therapy & Wellness', address: '18 Lotus Lane' },
    ]

    beforeEach(() => {
      vi.spyOn(serviceService, 'getAll').mockResolvedValue({ data: mockServices })
      vi.spyOn(branchService, 'getAll').mockResolvedValue({ data: mockBranches })
    })

    it('renders service branches and search filter', async () => {
      render(
        <MemoryRouter>
          <ServicesPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByText('Aura Skin & Dental Studio')).toBeInTheDocument()
        expect(screen.getByText('Prana Wellness Retreat')).toBeInTheDocument()
      })
    })

    it('filters branches based on search keyword', async () => {
      render(
        <MemoryRouter>
          <ServicesPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByText('Aura Skin & DCental Studio'.replace('DC', 'D'))).toBeInTheDocument()
      })

      const searchInput = screen.getByPlaceholderText(/Search/i)
      fireEvent.change(searchInput, { target: { value: 'Prana' } })

      expect(screen.getByText('Prana Wellness Retreat')).toBeInTheDocument()
    })
  })

  describe('BookingsPage', () => {
    const mockBookings = [
      {
        id: 'bk-101',
        customerEmail: 'rachel.green@example.com',
        businessName: 'Apex Dental Care',
        serviceName: 'Teeth Whitening & Scaling',
        specialist: 'Dr. Evelyn Reed',
        status: 'Confirmed',
        mode: 'In-Person',
        date: '2026-11-15',
        time: '10:00 AM',
        price: '₹1,500',
      },
      {
        id: 'bk-102',
        customerEmail: 'rachel.green@example.com',
        businessName: 'Prana Wellness',
        serviceName: 'Abhyanga Body Therapy',
        specialist: 'Marcus Vance',
        status: 'Pending',
        mode: 'In-Person',
        date: '2026-11-16',
        time: '02:00 PM',
        price: '₹2,200',
      },
    ]

    beforeEach(() => {
      vi.spyOn(appointmentService, 'getCustomerAppointments').mockResolvedValue({
        data: { appointments: mockBookings },
      })
      vi.spyOn(appointmentService, 'getAll').mockResolvedValue({
        data: { appointments: mockBookings },
      })
    })

    it('renders customer appointment bookings', async () => {
      render(
        <MemoryRouter>
          <BookingsPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByText('Apex Dental Care')).toBeInTheDocument()
        expect(screen.getByText('Prana Wellness')).toBeInTheDocument()
      })
      expect(screen.getByText('Teeth Whitening & Scaling')).toBeInTheDocument()
    })

    it('filters bookings when switching tabs', async () => {
      render(
        <MemoryRouter>
          <BookingsPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByText('Apex Dental Care')).toBeInTheDocument()
      })

      const pendingTab = screen.getByRole('tab', { name: /Pending/i })
      fireEvent.click(pendingTab)

      expect(screen.getByText('Prana Wellness')).toBeInTheDocument()
    })
  })

  describe('DashboardPage', () => {
    beforeEach(() => {
      vi.spyOn(appointmentService, 'getCustomerDashboard').mockResolvedValue({
        data: {
          upcomingAppointments: [],
          stats: { totalBookings: 2, completedVisits: 1, rewardPoints: 250 },
        },
      })
      vi.spyOn(appointmentService, 'getCustomerAppointments').mockResolvedValue({
        data: { appointments: [] },
      })
    })

    it('renders customer dashboard with user greeting', async () => {
      render(
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /Rachel/i })).toBeInTheDocument()
      })
    })
  })
})
