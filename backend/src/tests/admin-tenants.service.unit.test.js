import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockPrisma = {
  business: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
  },
  $transaction: vi.fn(),
}

globalThis.prisma = mockPrisma
globalThis.pgPool = { on: vi.fn() }

const { getTenants, getTenantById } = await import('../modules/admin/tenants/tenants.service.js')

describe('Admin Tenants Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('allows SUPER_ADMIN to query all tenants globally', async () => {
    const mockUser = {
      id: 'super-1',
      role: 'SUPER_ADMIN',
      permissions: [],
    }

    const mockBusinesses = [
      {
        id: 'biz-1',
        name: 'Alpha Dental Care',
        type: 'CLINIC',
        status: 'ACTIVE',
        email: 'alpha@example.com',
        phone: '+1 555-0100',
        createdAt: new Date('2026-01-10T00:00:00.000Z'),
        members: [{ role: 'OWNER', user: { fullName: 'Dr. Alpha', email: 'owner@alpha.com' } }],
        subscriptions: [{ plan: { name: 'Enterprise', pricePaise: 49900 } }],
        branches: [{ id: 'br-1', name: 'Alpha Main', status: 'ACTIVE' }],
        staffProfiles: [{ id: 'st-1', displayName: 'Staff 1', designation: 'Dentist' }],
        services: [{ id: 'srv-1', name: 'Dental Cleaning', pricePaise: 5000, durationMinutes: 30, isActive: true }],
      },
    ]

    mockPrisma.business.findMany.mockResolvedValue(mockBusinesses)

    const result = await getTenants(mockUser, {})

    expect(result.tenants).toHaveLength(1)
    expect(result.tenants[0].id).toBe('biz-1')
    expect(result.tenants[0].name).toBe('Alpha Dental Care')
    expect(result.tenants[0].plan).toBe('Enterprise')
    expect(result.tenants[0].status).toBe('Active')
    expect(result.summary.total).toBe(1)
    expect(result.summary.active).toBe(1)
  })

  it('rejects user without admin role with 403', async () => {
    const mockCustomer = {
      id: 'cust-1',
      role: 'CUSTOMER',
      permissions: [],
    }

    await expect(getTenants(mockCustomer, {})).rejects.toThrowError(
      /Access forbidden. Admin role required/i
    )
  })

  it('rejects ADMIN without tenant permission with 403', async () => {
    const mockAdmin = {
      id: 'admin-no-perm',
      role: 'ADMIN',
      permissions: ['Manage Billing'],
    }

    await expect(getTenants(mockAdmin, {})).rejects.toThrowError(
      /Access forbidden. You do not have permission to manage tenants/i
    )
  })

  it('allows ADMIN with tenant permission', async () => {
    const mockAdmin = {
      id: 'admin-with-perm',
      role: 'ADMIN',
      permissions: ['Manage Tenants', 'System Monitoring'],
    }

    mockPrisma.business.findMany.mockResolvedValue([])

    const result = await getTenants(mockAdmin, {})
    expect(result.tenants).toEqual([])
    expect(result.summary.total).toBe(0)
  })

  it('throws 404 when tenant is not found in getTenantById', async () => {
    const mockUser = {
      id: 'super-1',
      role: 'SUPER_ADMIN',
      permissions: [],
    }

    mockPrisma.business.findUnique.mockResolvedValue(null)

    await expect(getTenantById('00000000-0000-0000-0000-000000000000', mockUser)).rejects.toThrowError(
      /Tenant.*not found/i
    )
  })
})
