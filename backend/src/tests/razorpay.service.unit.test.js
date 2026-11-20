import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import crypto from 'node:crypto'
import {
  getCredentials,
  verifyCheckoutSignature,
} from '../modules/tenant/razorpay.service.js'

describe('Razorpay Payment Gateway Service', () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  describe('getCredentials', () => {
    it('returns keyId and keySecret when environment variables are set', () => {
      process.env.RAZORPAY_KEY_ID = 'rzp_test_key123'
      process.env.RAZORPAY_KEY_SECRET = 'secret_test_456'

      const credentials = getCredentials()
      expect(credentials).toEqual({
        keyId: 'rzp_test_key123',
        keySecret: 'secret_test_456',
      })
    })

    it('throws 503 error when credentials are not configured', () => {
      delete process.env.RAZORPAY_KEY_ID
      delete process.env.RAZORPAY_KEY_SECRET

      expect(() => getCredentials()).toThrowError(/Razorpay Test Mode is not configured/i)
    })
  })

  describe('verifyCheckoutSignature', () => {
    const testSecret = 'mock_secret_key_789'

    beforeEach(() => {
      process.env.RAZORPAY_KEY_ID = 'rzp_test_key123'
      process.env.RAZORPAY_KEY_SECRET = testSecret
    })

    it('returns true when HMAC SHA256 signature matches expected digest', () => {
      const orderId = 'order_test_101'
      const paymentId = 'pay_test_202'
      const validSignature = crypto
        .createHmac('sha256', testSecret)
        .update(`${orderId}|${paymentId}`)
        .digest('hex')

      const isValid = verifyCheckoutSignature(orderId, paymentId, validSignature)
      expect(isValid).toBe(true)
    })

    it('returns false when signature does not match', () => {
      const orderId = 'order_test_101'
      const paymentId = 'pay_test_202'
      const invalidSignature = crypto
        .createHmac('sha256', 'wrong_secret')
        .update(`${orderId}|${paymentId}`)
        .digest('hex')

      const isValid = verifyCheckoutSignature(orderId, paymentId, invalidSignature)
      expect(isValid).toBe(false)
    })

    it('returns false when signature format is invalid', () => {
      const orderId = 'order_test_101'
      const paymentId = 'pay_test_202'

      expect(verifyCheckoutSignature(orderId, paymentId, 'invalid-non-hex-sig')).toBe(false)
      expect(verifyCheckoutSignature(orderId, paymentId, null)).toBe(false)
      expect(verifyCheckoutSignature(orderId, paymentId, 12345)).toBe(false)
    })
  })
})
