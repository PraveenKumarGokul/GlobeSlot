import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockPrisma = {
  user: { findUnique: vi.fn() },
  staffProfile: { findFirst: vi.fn().mockResolvedValue(null) },
}

globalThis.prisma = mockPrisma
globalThis.pgPool = { on: vi.fn() }

const tenantContextMiddleware = (await import('../middlewares/tenant-context.middleware.js')).default

describe('Tenant Context Middleware', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('rejects unverified auth identity with 401', async () => {
    const req = { authIdentityVerified: false, user: { id: 'usr-1' } }
    const res = {}
    const next = vi.fn()

    await tenantContextMiddleware(req, res, next)

    expect(next).toHaveBeenCalledTimes(1)
    const err = next.mock.calls[0][0]
    expect(err).toBeInstanceOf(Error)
    expect(err.statusCode).toBe(401)
    expect(err.message).toMatch(/verified Firebase sign-in is required/i)
  })

  it('rejects request with missing user ID with 401', async () => {
    const req = { authIdentityVerified: true, user: null }
    const res = {}
    const next = vi.fn()

    await tenantContextMiddleware(req, res, next)

    const err = next.mock.calls[0][0]
    expect(err.statusCode).toBe(401)
  })

  it('rejects user when account isActive is false with 403', async () => {
    const req = {
      authIdentityVerified: true,
      user: {
        id: 'usr-inactive',
        dbUser: {
          id: 'usr-inactive',
          isActive: false,
          role: 'BUSINESS',
        },
      },
    }
    const res = {}
    const next = vi.fn()

    await tenantContextMiddleware(req, res, next)

    const err = next.mock.calls[0][0]
    expect(err.statusCode).toBe(403)
    expect(err.message).toMatch(/account is inactive/i)
  })

  it('rejects when workspace status is SUSPENDED with 403', async () => {
    const req = {
      authIdentityVerified: true,
      user: {
        id: 'usr-owner',
        dbUser: {
          id: 'usr-owner',
          isActive: true,
          role: 'BUSINESS',
          businessMember: {
            role: 'OWNER',
            status: 'ACTIVE',
            business: {
              id: 'biz-suspended',
              name: 'Suspended Clinic',
              status: 'SUSPENDED',
            },
          },
        },
      },
    }
    const res = {}
    const next = vi.fn()

    await tenantContextMiddleware(req, res, next)

    const err = next.mock.calls[0][0]
    expect(err.statusCode).toBe(403)
    expect(err.message).toMatch(/workspace is suspended/i)
  })

  it('allows active BUSINESS tenant owner and populates req.tenant', async () => {
    const mockBusiness = {
      id: 'biz-active-1',
      name: 'Downtown Dental Studio',
      type: 'CLINIC',
      status: 'ACTIVE',
      timezone: 'America/New_York',
    }
    const req = {
      authIdentityVerified: true,
      user: {
        id: 'usr-owner-1',
        dbUser: {
          id: 'usr-owner-1',
          isActive: true,
          role: 'BUSINESS',
          businessMember: {
            role: 'OWNER',
            status: 'ACTIVE',
            business: mockBusiness,
          },
        },
      },
    }
    const res = {}
    const next = vi.fn()

    await tenantContextMiddleware(req, res, next)

    expect(next).toHaveBeenCalledWith()
    expect(req.tenant).toBeDefined()
    expect(req.tenant.business.id).toBe('biz-active-1')
    expect(req.tenant.business.name).toBe('Downtown Dental Studio')
  })

  it('rejects BUSINESS user who is not OWNER with 403', async () => {
    const req = {
      authIdentityVerified: true,
      user: {
        id: 'usr-member-1',
        dbUser: {
          id: 'usr-member-1',
          isActive: true,
          role: 'BUSINESS',
          businessMember: {
            role: 'STAFF',
            status: 'ACTIVE',
            business: {
              id: 'biz-1',
              status: 'ACTIVE',
            },
          },
        },
      },
    }
    const res = {}
    const next = vi.fn()

    await tenantContextMiddleware(req, res, next)

    const err = next.mock.calls[0][0]
    expect(err.statusCode).toBe(403)
    expect(err.message).toMatch(/not an active tenant owner/i)
  })

  it('allows active STAFF user assigned to active workspace and populates req.tenant', async () => {
    const mockBusiness = {
      id: 'biz-active-staff',
      name: 'Zenith Health',
      status: 'ACTIVE',
    }
    const mockStaffProfile = {
      id: 'staff-prof-1',
      isActive: true,
      business: mockBusiness,
    }
    const req = {
      authIdentityVerified: true,
      user: {
        id: 'usr-staff-1',
        dbUser: {
          id: 'usr-staff-1',
          isActive: true,
          role: 'STAFF',
          staffProfiles: [mockStaffProfile],
        },
      },
    }
    const res = {}
    const next = vi.fn()

    await tenantContextMiddleware(req, res, next)

    expect(next).toHaveBeenCalledWith()
    expect(req.tenant).toBeDefined()
    expect(req.tenant.business.id).toBe('biz-active-staff')
    expect(req.tenant.staffProfile.id).toBe('staff-prof-1')
  })

  it('rejects STAFF user without active staffProfile or business with 403', async () => {
    mockPrisma.staffProfile.findFirst.mockResolvedValue(null)
    const req = {
      authIdentityVerified: true,
      user: {
        id: 'usr-staff-unassigned',
        dbUser: {
          id: 'usr-staff-unassigned',
          isActive: true,
          role: 'STAFF',
          staffProfiles: [],
        },
      },
    }
    const res = {}
    const next = vi.fn()

    await tenantContextMiddleware(req, res, next)

    const err = next.mock.calls[0][0]
    expect(err).toBeInstanceOf(Error)
    expect(err.statusCode).toBe(403)
    expect(err.message).toMatch(/not assigned to an active workspace/i)
  })
})
