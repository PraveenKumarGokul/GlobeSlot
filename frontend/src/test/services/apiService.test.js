import { describe, it, expect, vi, beforeEach } from 'vitest'
import api from '../../services/api.js'

describe('API Client & Interceptors', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('attaches Bearer token from localStorage to outgoing requests', async () => {
    localStorage.setItem('globeslot_token', 'test-jwt-token-alpha')

    const requestInterceptor = api.interceptors.request.handlers[0]
    const config = { headers: {} }

    const modifiedConfig = await requestInterceptor.fulfilled(config)
    expect(modifiedConfig.headers.Authorization).toBe('Bearer test-jwt-token-alpha')
  })

  it('cleans up Content-Type header when request body is FormData', async () => {
    const formData = new FormData()
    formData.append('profile', 'file')

    const requestInterceptor = api.interceptors.request.handlers[0]
    const config = {
      headers: { 'Content-Type': 'multipart/form-data' },
      data: formData,
    }

    const modifiedConfig = await requestInterceptor.fulfilled(config)
    expect(modifiedConfig.headers['Content-Type']).toBeUndefined()
  })

  it('returns response unchanged when request succeeds', async () => {
    const responseInterceptor = api.interceptors.response.handlers[0]
    const mockResponse = { data: { success: true }, config: { method: 'get' } }

    const result = responseInterceptor.fulfilled(mockResponse)
    expect(result).toBe(mockResponse)
  })
})
