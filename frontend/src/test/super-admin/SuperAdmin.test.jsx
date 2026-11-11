import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import HelpSupportPage from '../../features/super-admin/pages/HelpSupportPage.jsx'
import SystemMonitoringPage from '../../features/super-admin/pages/SystemMonitoringPage.jsx'
import AuditLogsPage from '../../features/super-admin/pages/AuditLogsPage.jsx'
import tenantService from '../../services/tenantService.js'

describe('Super Admin Module', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  describe('HelpSupportPage', () => {
    const mockTickets = [
      {
        id: 'TICK-901',
        realId: 'TICK-901',
        subject: 'Database connection timeout',
        tenant: 'Atlas Consulting',
        priority: 'High',
        status: 'Open',
        time: '10m ago',
        category: 'Technical',
        requester: 'Julian Drake',
        requesterEmail: 'julian@atlas.com',
        assignedAgent: 'David Chen (Technical Lead)',
        message: 'The Postgres cluster timed out during query spikes.',
        responses: [],
      },
      {
        id: 'TICK-902',
        realId: 'TICK-902',
        subject: 'Invoice PDF generation error',
        tenant: 'Wellness Clinic',
        priority: 'Medium',
        status: 'Resolved',
        time: '1h ago',
        category: 'Billing',
        requester: 'Dr. Evelyn Reed',
        requesterEmail: 'evelyn@wellness.com',
        assignedAgent: 'Elena Rostova (Billing Operations)',
        message: 'PDF export failed with code 500.',
        responses: [],
      },
    ]

    const mockOperators = [
      { value: 'David Chen (Technical Lead)', label: 'David Chen (Technical Lead)', role: 'ADMIN' },
      { value: 'Elena Rostova (Billing Operations)', label: 'Elena Rostova (Billing Operations)', role: 'ADMIN' },
    ]

    beforeEach(() => {
      vi.spyOn(tenantService, 'getSuperAdminSupportTickets').mockResolvedValue({
        data: {
          tickets: mockTickets,
          total: 2,
          stats: {
            open: 1,
            inProgress: 0,
            resolvedToday: 1,
            avgResolutionHours: 1.8,
          },
          tenantOptions: [{ value: 'ALL', label: 'All Tenants' }],
          operatorOptions: mockOperators,
        },
      })
      vi.spyOn(tenantService, 'getSuperAdminSupportOperators').mockResolvedValue({
        data: {
          data: mockOperators,
        },
      })
      vi.spyOn(tenantService, 'createSuperAdminSupportTicket').mockResolvedValue({
        data: {
          id: 'TICK-903',
          realId: 'TICK-903',
          subject: 'New Security Report',
          tenant: 'Health Hub',
          priority: 'High',
          status: 'Open',
          category: 'Technical',
          requester: 'Super Admin',
          assignedAgent: 'David Chen (Technical Lead)',
          message: 'Review pending security alerts',
          responses: [],
        },
      })
      vi.spyOn(tenantService, 'updateSuperAdminSupportTicketStatus').mockResolvedValue({
        success: true,
      })
      vi.spyOn(tenantService, 'respondToSuperAdminSupportTicket').mockResolvedValue({
        success: true,
      })
    })

    it('renders ticket table with mock tickets and metrics', async () => {
      render(
        <MemoryRouter>
          <HelpSupportPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByText('Database connection timeout')).toBeInTheDocument()
        expect(screen.getByText('Invoice PDF generation error')).toBeInTheDocument()
      })
      expect(screen.getByText('Atlas Consulting')).toBeInTheDocument()
      expect(screen.getByText('Wellness Clinic')).toBeInTheDocument()
    })

    it('opens create ticket modal and submits a new support ticket', async () => {
      render(
        <MemoryRouter>
          <HelpSupportPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByText('Database connection timeout')).toBeInTheDocument()
      })

      const newTicketBtn = screen.getByRole('button', { name: /New Support Ticket/i })
      fireEvent.click(newTicketBtn)

      expect(screen.getByText('Register Support Ticket')).toBeInTheDocument()

      const subjectInput = screen.getByPlaceholderText('e.g. Apex DNS verification pending')
      fireEvent.change(subjectInput, { target: { value: 'New Security Report' } })

      const descriptionInput = screen.getByPlaceholderText(/Provide comprehensive details/i)
      fireEvent.change(descriptionInput, { target: { value: 'Review pending security alerts' } })

      const submitBtn = screen.getByRole('button', { name: /Create Ticket/i })
      fireEvent.click(submitBtn)

      await waitFor(() => {
        expect(tenantService.createSuperAdminSupportTicket).toHaveBeenCalled()
      })
    })

    it('opens manage ticket modal and allows status updates', async () => {
      render(
        <MemoryRouter>
          <HelpSupportPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByText('Database connection timeout')).toBeInTheDocument()
      })

      const manageButtons = screen.getAllByRole('button', { name: 'Manage' })
      fireEvent.click(manageButtons[0])

      expect(screen.getByText(/Original Inquiry/i)).toBeInTheDocument()
      expect(screen.getByText('The Postgres cluster timed out during query spikes.')).toBeInTheDocument()

      const inProgressBtn = screen.getByRole('button', { name: /Mark In Progress/i })
      fireEvent.click(inProgressBtn)

      await waitFor(() => {
        expect(tenantService.updateSuperAdminSupportTicketStatus).toHaveBeenCalledWith('TICK-901', 'In Progress')
      })
    })
  })

  describe('SystemMonitoringPage', () => {
    const mockTelemetry = {
      systemHealth: 'HEALTHY',
      uptime: '99.98%',
      apiLatency: 42,
      databaseStatus: 'CONNECTED',
      errorRate: '0.04%',
      services: [
        { name: 'Auth Gateway', status: 'HEALTHY', latency: 28 },
        { name: 'PostgreSQL Main Cluster', status: 'HEALTHY', latency: 15 },
        { name: 'Audit Log Ingest', status: 'HEALTHY', latency: 34 },
      ],
      recentAlerts: [],
    }

    const mockAppointments = {
      totalMonitored: 342,
      activeToday: 48,
      completedToday: 42,
      cancelledToday: 6,
    }

    beforeEach(() => {
      vi.spyOn(tenantService, 'getSuperAdminMonitoringTelemetry').mockResolvedValue({
        success: true,
        data: mockTelemetry,
      })
      vi.spyOn(tenantService, 'getSuperAdminMonitoringAppointments').mockResolvedValue({
        success: true,
        data: mockAppointments,
      })
    })

    it('renders system health metrics and telemetry', async () => {
      render(
        <MemoryRouter>
          <SystemMonitoringPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByText('System Monitoring')).toBeInTheDocument()
      })
      expect(tenantService.getSuperAdminMonitoringTelemetry).toHaveBeenCalled()
    })
  })

  describe('AuditLogsPage', () => {
    const mockLogs = [
      {
        activityId: 'ACT-101',
        actionPerformed: 'Tenant Provisioned',
        activityType: 'CREATE',
        module: 'Tenants',
        userName: 'Alex Morgan',
        userRole: 'SUPER_ADMIN',
        tenant: 'Studio North',
        dateTime: '2026-11-10 12:00 PM',
        ipAddress: '192.168.1.1',
        description: 'Provisioned enterprise tenant configuration',
        status: 'SUCCESS',
      },
      {
        activityId: 'ACT-102',
        actionPerformed: 'Password Reset',
        activityType: 'UPDATE',
        module: 'Auth',
        userName: 'Julian Drake',
        userRole: 'STAFF',
        tenant: 'Atlas Consulting',
        dateTime: '2026-11-10 01:30 PM',
        ipAddress: '192.168.1.2',
        description: 'Self-service credential recovery',
        status: 'SUCCESS',
      },
    ]

    beforeEach(() => {
      vi.spyOn(tenantService, 'getSuperAdminAuditLogs').mockResolvedValue({
        data: {
          data: {
            logs: mockLogs,
            total: 2,
            totalPages: 1,
            stats: {
              totalEvents: 2,
              securityEvents: 1,
              systemOps: 1,
              authEvents: 0,
            },
          },
        },
      })
    })

    it('renders audit logs list and supports viewing log details', async () => {
      render(
        <MemoryRouter>
          <AuditLogsPage />
        </MemoryRouter>
      )

      await waitFor(() => {
        expect(screen.getByText('Alex Morgan')).toBeInTheDocument()
        expect(screen.getByText('Julian Drake')).toBeInTheDocument()
      })
      expect(screen.getByText('Tenant Provisioned')).toBeInTheDocument()
      expect(screen.getByText('Password Reset')).toBeInTheDocument()
    })
  })
})
