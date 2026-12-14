import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ httpRequest: vi.fn() }))

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({ request: mocks.httpRequest })),
  },
}))

import { ApiClient, ApiError, apiClient } from '../services/apiClient'
import { sessionManager } from '../services/sessionManager'

describe('ApiClient', () => {
  beforeEach(() => {
    mocks.httpRequest.mockReset()
    sessionManager.clearSession()
  })

  afterEach(() => vi.restoreAllMocks())

  it('implements a singleton', () => {
    expect(ApiClient.getInstance()).toBe(apiClient)
    expect(() => new ApiClient()).toThrow('Ya existe una instancia')
  })

  it('sends request options and returns response data', async () => {
    vi.spyOn(sessionManager, 'getAuthHeaders').mockReturnValue({ Authorization: 'Bearer token' })
    mocks.httpRequest.mockResolvedValue({ data: { ok: true } })

    await expect(apiClient.request('/resource', {
      method: 'POST',
      body: { name: 'item' },
      params: { page: 1 },
      headers: { 'X-Test': 'yes' },
    })).resolves.toEqual({ ok: true })
    expect(mocks.httpRequest).toHaveBeenCalledWith({
      url: '/resource',
      method: 'POST',
      data: { name: 'item' },
      params: { page: 1 },
      headers: { 'X-Test': 'yes', Authorization: 'Bearer token' },
    })
  })

  it('supports public calls and null response bodies', async () => {
    const headers = vi.spyOn(sessionManager, 'getAuthHeaders')
    mocks.httpRequest.mockResolvedValue({})
    await expect(apiClient.request('/public', { auth: false })).resolves.toBeNull()
    expect(headers).not.toHaveBeenCalled()
  })

  it('clears the session on an unauthorized response', async () => {
    const clear = vi.spyOn(sessionManager, 'clearSession')
    mocks.httpRequest.mockRejectedValue({ response: { status: 401, data: { message: 'Expiró' } } })
    await expect(apiClient.request('/private')).rejects.toMatchObject({ name: 'ApiError', message: 'Expiró', status: 401, path: '/private' })
    expect(clear).toHaveBeenCalledOnce()
  })

  it('can preserve the session for an explicitly retryable unauthorized call', async () => {
    const clear = vi.spyOn(sessionManager, 'clearSession')
    mocks.httpRequest.mockRejectedValue({ response: { status: 401, data: 'No autorizado' } })
    await expect(apiClient.request('/private', { retryOnUnauthorized: true })).rejects.toThrow('No autorizado')
    expect(clear).not.toHaveBeenCalled()
  })

  it('converts timeout and connection failures into domain errors', async () => {
    mocks.httpRequest.mockRejectedValueOnce({ code: 'ECONNABORTED', response: { status: 504, data: 'slow' } })
    const timeout = await apiClient.request('/slow').catch(error => error)
    expect(timeout).toBeInstanceOf(ApiError)
    expect(timeout).toMatchObject({ status: 504, data: 'slow', path: '/slow' })
    expect(timeout.message).toContain('tardo demasiado')

    mocks.httpRequest.mockRejectedValueOnce({ message: 'socket closed' })
    await expect(apiClient.request('/offline')).rejects.toThrow('No pudimos conectar')
  })

  it('uses backend and client messages for ordinary HTTP errors', async () => {
    mocks.httpRequest.mockRejectedValueOnce({ response: { status: 400, data: { error: 'Dato inválido' } } })
    await expect(apiClient.request('/bad')).rejects.toThrow('Dato inválido')
    mocks.httpRequest.mockRejectedValueOnce({ response: { status: 500, data: {} }, message: 'Server failed' })
    await expect(apiClient.request('/failed')).rejects.toThrow('Server failed')
  })

  it('tries fallback paths only for 404 and 405 errors', async () => {
    const request = vi.spyOn(apiClient, 'request')
      .mockRejectedValueOnce(new ApiError('missing', { status: 404 }))
      .mockRejectedValueOnce(new ApiError('method', { status: 405 }))
      .mockResolvedValueOnce({ id: 1 })
    await expect(apiClient.requestFirst(['/one', '/two', '/three'])).resolves.toEqual({ id: 1 })
    expect(request).toHaveBeenCalledTimes(3)
  })

  it('stops on non-fallback errors and returns the last fallback error', async () => {
    const fatal = new ApiError('fatal', { status: 500 })
    vi.spyOn(apiClient, 'request').mockRejectedValueOnce(fatal)
    await expect(apiClient.requestFirst(['/one', '/two'])).rejects.toBe(fatal)

    const last = new ApiError('last', { status: 404 })
    apiClient.request.mockReset().mockRejectedValueOnce(new ApiError('first', { status: 404 })).mockRejectedValueOnce(last)
    await expect(apiClient.requestFirst(['/one', '/two'])).rejects.toBe(last)
  })
})
