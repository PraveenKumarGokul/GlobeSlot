import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  assertTenantPlanCapacity,
  tenantMonthRange,
  withSerializablePlanTransaction,
} from '../modules/tenant/plan-limits.js'

describe('Tenant Plan Limits & Capacity', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('tenantMonthRange', () => {
    it('returns start and end dates encompassing a month', () => {
      const date = new Date('2026-05-15T12:00:00.000Z')
      const range = tenantMonthRange(date, 'UTC')
      expect(range.start).toBeInstanceOf(Date)
      expect(range.end).toBeInstanceOf(Date)
      expect(range.end.getTime()).toBeGreaterThan(range.start.getTime())
    })
  })

  describe('assertTenantPlanCapacity', () => {
    it('throws 409 PLAN_LIMIT_REACHED when staff limit is reached', async () => {
      const mockDatabase = {
        subscription: {
          findFirst: vi.fn().mockResolvedValue({
            plan: { staffLimit: 5, branchLimit: 2, monthlyBookingLimit: 100 },
          }),
        },
        staffProfile: {
          count: vi.fn().mockResolvedValue(5),
        },
      }

      await expect(
        assertTenantPlanCapacity(mockDatabase, 'biz-1', 'staff')
      ).rejects.toMatchObject({
        statusCode: 409,
        code: 'PLAN_LIMIT_REACHED',
      })
    })

    it('throws 409 PLAN_LIMIT_REACHED when branches limit is reached', async () => {
      const mockDatabase = {
        subscription: {
          findFirst: vi.fn().mockResolvedValue({
            plan: { staffLimit: 10, branchLimit: 3, monthlyBookingLimit: 500 },
          }),
        },
        branch: {
          count: vi.fn().mockResolvedValue(3),
        },
      }

      await expect(
        assertTenantPlanCapacity(mockDatabase, 'biz-1', 'branches')
      ).rejects.toMatchObject({
        statusCode: 409,
        code: 'PLAN_LIMIT_REACHED',
      })
    })

    it('throws 409 PLAN_LIMIT_REACHED when monthly bookings limit is reached', async () => {
      const mockDatabase = {
        subscription: {
          findFirst: vi.fn().mockResolvedValue({
            plan: { staffLimit: 10, branchLimit: 3, monthlyBookingLimit: 50 },
          }),
        },
        appointment: {
          count: vi.fn().mockResolvedValue(50),
        },
      }

      await expect(
        assertTenantPlanCapacity(mockDatabase, 'biz-1', 'bookings')
      ).rejects.toMatchObject({
        statusCode: 409,
        code: 'PLAN_LIMIT_REACHED',
      })
    })

    it('allows operation when usage is below limit', async () => {
      const mockDatabase = {
        subscription: {
          findFirst: vi.fn().mockResolvedValue({
            plan: { staffLimit: 10, branchLimit: 3, monthlyBookingLimit: 500 },
          }),
        },
        staffProfile: {
          count: vi.fn().mockResolvedValue(4),
        },
      }

      await expect(
        assertTenantPlanCapacity(mockDatabase, 'biz-1', 'staff')
      ).resolves.toBeUndefined()
    })

    it('returns without error when no subscription plan is found', async () => {
      const mockDatabase = {
        subscription: {
          findFirst: vi.fn().mockResolvedValue(null),
        },
      }

      await expect(
        assertTenantPlanCapacity(mockDatabase, 'biz-unsubscribed', 'staff')
      ).resolves.toBeUndefined()
    })

    it('returns without error when resource limit is null or unrestricted', async () => {
      const mockDatabase = {
        subscription: {
          findFirst: vi.fn().mockResolvedValue({
            plan: { staffLimit: null, branchLimit: null },
          }),
        },
      }

      await expect(
        assertTenantPlanCapacity(mockDatabase, 'biz-enterprise', 'staff')
      ).resolves.toBeUndefined()
    })
  })

  describe('withSerializablePlanTransaction', () => {
    it('executes operation inside transaction successfully', async () => {
      const mockDatabase = {
        $transaction: vi.fn().mockImplementation((fn) => fn(mockDatabase)),
      }

      const operation = vi.fn().mockResolvedValue('transaction-result')
      const result = await withSerializablePlanTransaction(mockDatabase, operation)

      expect(result).toBe('transaction-result')
      expect(mockDatabase.$transaction).toHaveBeenCalledTimes(1)
    })

    it('retries on P2034 serializable conflict and throws after exhausting attempts', async () => {
      const conflictError = new Error('Serialization failure')
      conflictError.code = 'P2034'

      const mockDatabase = {
        $transaction: vi.fn().mockRejectedValue(conflictError),
      }

      const operation = vi.fn()
      await expect(
        withSerializablePlanTransaction(mockDatabase, operation)
      ).rejects.toMatchObject({
        statusCode: 409,
        message: expect.stringMatching(/Another workspace update was being saved/i),
      })

      expect(mockDatabase.$transaction).toHaveBeenCalledTimes(3)
    })
  })
})
