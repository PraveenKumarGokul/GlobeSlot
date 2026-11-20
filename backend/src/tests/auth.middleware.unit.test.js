import { describe, it, expect, vi, beforeEach } from 'vitest'
import firebaseAuthMiddleware from '../middlewares/firebase-auth.middleware.js'

describe('Firebase Auth Middleware & Role Guards', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  describe('firebaseAuthMiddleware', () => {
    it('rejects request missing authorization header with 401', async () => {
      const req = { headers: {} }
      const res = {}
      const next = vi.fn()

      await firebaseAuthMiddleware(req, res, next)

      expect(next).toHaveBeenCalledTimes(1)
      const err = next.mock.calls[0][0]
      expect(err).toBeInstanceOf(Error)
      expect(err.statusCode).toBe(401)
      expect(err.message).toMatch(/Authorization header with Bearer token is required/i)
    })

    it('rejects request with non-Bearer token format with 401', async () => {
      const req = { headers: { authorization: 'Basic dXNlcjpwYXNz' } }
      const res = {}
      const next = vi.fn()

      await firebaseAuthMiddleware(req, res, next)

      const err = next.mock.calls[0][0]
      expect(err.statusCode).toBe(401)
    })

    it('rejects request with empty Bearer token with 401', async () => {
      const req = { headers: { authorization: 'Bearer   ' } }
      const res = {}
      const next = vi.fn()

      await firebaseAuthMiddleware(req, res, next)

      const err = next.mock.calls[0][0]
      expect(err.statusCode).toBe(401)
      expect(err.message).toMatch(/Bearer token must not be empty/i)
    })

    it('verifies valid ID token and attaches decoded identity to req.user', async () => {
      const mockVerifyIdToken = vi.fn().mockResolvedValue({
        uid: 'user-xyz-123',
        email: 'clinician@globeslot.com',
        role: 'STAFF',
      })
      const customAuthMiddleware = firebaseAuthMiddleware.createFirebaseAuthMiddleware(() => ({
        verifyIdToken: mockVerifyIdToken,
      }))

      const req = {
        headers: { authorization: 'Bearer valid-firebase-token-payload' },
      }
      const res = {}
      const next = vi.fn()

      await customAuthMiddleware(req, res, next)

      expect(next).toHaveBeenCalledWith()
      expect(req.user).toBeDefined()
      expect(req.user.uid).toBe('user-xyz-123')
      expect(req.user.email).toBe('clinician@globeslot.com')
    })

    it('rejects request when Firebase token is expired or invalid', async () => {
      const mockVerifyIdToken = vi.fn().mockRejectedValue(new Error('Firebase ID token has expired.'))
      const customAuthMiddleware = firebaseAuthMiddleware.createFirebaseAuthMiddleware(() => ({
        verifyIdToken: mockVerifyIdToken,
      }))

      const req = {
        headers: { authorization: 'Bearer expired-jwt-token' },
      }
      const res = {}
      const next = vi.fn()

      await customAuthMiddleware(req, res, next)

      const err = next.mock.calls[0][0]
      expect(err).toBeInstanceOf(Error)
      expect(err.statusCode).toBe(401)
    })
  })

  describe('requireRoles', () => {
    it('allows request when user has authorized role', () => {
      const middleware = firebaseAuthMiddleware.requireRoles('ADMIN', 'SUPER_ADMIN')
      const req = { user: { role: 'ADMIN' } }
      const res = {}
      const next = vi.fn()

      middleware(req, res, next)

      expect(next).toHaveBeenCalledWith()
    })

    it('allows request when user role case differs', () => {
      const middleware = firebaseAuthMiddleware.requireRoles('CUSTOMER')
      const req = { user: { role: 'customer' } }
      const res = {}
      const next = vi.fn()

      middleware(req, res, next)

      expect(next).toHaveBeenCalledWith()
    })

    it('rejects request with 403 when user role is not in allowed list', () => {
      const middleware = firebaseAuthMiddleware.requireRoles('ADMIN', 'SUPER_ADMIN')
      const req = { user: { role: 'CUSTOMER' } }
      const res = {}
      const next = vi.fn()

      middleware(req, res, next)

      const err = next.mock.calls[0][0]
      expect(err).toBeInstanceOf(Error)
      expect(err.statusCode).toBe(403)
      expect(err.message).toMatch(/Access forbidden/i)
    })

    it('rejects request with 403 when req.user is undefined', () => {
      const middleware = firebaseAuthMiddleware.requireRoles('STAFF')
      const req = {}
      const res = {}
      const next = vi.fn()

      middleware(req, res, next)

      const err = next.mock.calls[0][0]
      expect(err.statusCode).toBe(403)
    })
  })

  describe('requirePermissions', () => {
    it('allows SUPER_ADMIN unconditionally without checking specific permissions', () => {
      const middleware = firebaseAuthMiddleware.requirePermissions('Manage Billing')
      const req = { user: { role: 'SUPER_ADMIN', permissions: [] } }
      const res = {}
      const next = vi.fn()

      middleware(req, res, next)

      expect(next).toHaveBeenCalledWith()
    })

    it('allows ADMIN when required permission is present in user permissions', () => {
      const middleware = firebaseAuthMiddleware.requirePermissions('System Monitoring')
      const req = {
        user: {
          role: 'ADMIN',
          permissions: ['Manage Tenants', 'System Monitoring', 'Audit Logs Access'],
        },
      }
      const res = {}
      const next = vi.fn()

      middleware(req, res, next)

      expect(next).toHaveBeenCalledWith()
    })

    it('rejects ADMIN with 403 when required permission is missing', () => {
      const middleware = firebaseAuthMiddleware.requirePermissions('Manage Platform Users')
      const req = {
        user: {
          role: 'ADMIN',
          permissions: ['Manage Tenants', 'System Monitoring'],
        },
      }
      const res = {}
      const next = vi.fn()

      middleware(req, res, next)

      const err = next.mock.calls[0][0]
      expect(err).toBeInstanceOf(Error)
      expect(err.statusCode).toBe(403)
      expect(err.message).toMatch(/do not have the required permissions/i)
    })

    it('rejects non-ADMIN role with 403', () => {
      const middleware = firebaseAuthMiddleware.requirePermissions('Manage Tenants')
      const req = { user: { role: 'STAFF', permissions: ['Manage Tenants'] } }
      const res = {}
      const next = vi.fn()

      middleware(req, res, next)

      const err = next.mock.calls[0][0]
      expect(err.statusCode).toBe(403)
    })
  })
})
