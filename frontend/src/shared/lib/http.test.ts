
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ApiError,
  SESSION_EXPIRED_EVENT,
  apiRequest,
  setAccessToken,
} from './http'

const refreshedSession = {
  accessToken: 'refreshed-access-token',
  tokenType: 'Bearer',
  expiresIn: 900,
  usuario: {
    id: 'user-id',
    nombre: 'Luis',
    email: 'luis@example.com',
    rol: 'usuario',
    nivel: 'nuevo-explorador',
  },
}

describe('HTTP client', () => {
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>

  beforeEach(() => {
    setAccessToken(null)
    fetchMock = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    setAccessToken(null)
  })

  it('refreshes once after a 401 and retries with the new access token', async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify(refreshedSession), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: 'ok' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )

    await expect(apiRequest<{ data: string }>('/api/planes')).resolves.toEqual({
      data: 'ok',
    })

    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(fetchMock.mock.calls[1][0]).toBe('/api/auth/refresh')

    expect(
      new Headers(fetchMock.mock.calls[2][1]?.headers).get('Authorization'),
    ).toBe('Bearer refreshed-access-token')
  })

  it('overwrites an old Authorization header with the refreshed token', async () => {
    setAccessToken('old-access-token')

    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify(refreshedSession), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: 'ok' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )

    await apiRequest('/api/planes', {
      headers: {
        Authorization: 'Bearer stale-custom-token',
        'X-Request-ID': 'request-123',
      },
    })

    const originalHeaders = new Headers(fetchMock.mock.calls[0][1]?.headers)
    const retryHeaders = new Headers(fetchMock.mock.calls[2][1]?.headers)

    expect(originalHeaders.get('Authorization')).toBe(
      'Bearer old-access-token',
    )

    expect(retryHeaders.get('Authorization')).toBe(
      'Bearer refreshed-access-token',
    )

    expect(retryHeaders.get('X-Request-ID')).toBe('request-123')
  })

  it('shares one refresh request between concurrent API requests', async () => {
    const requestCounts = new Map<string, number>()

    fetchMock.mockImplementation(async (input) => {
      const path = String(input)

      if (path === '/api/auth/refresh') {
        return new Response(JSON.stringify(refreshedSession), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }

      const count = (requestCounts.get(path) ?? 0) + 1
      requestCounts.set(path, count)

      if (count === 1) {
        return new Response(null, { status: 401 })
      }

      return new Response(JSON.stringify({ data: 'ok' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    })

    const [first, second] = await Promise.all([
      apiRequest('/api/planes/1'),
      apiRequest('/api/planes/2'),
    ])

    expect(first).toEqual({ data: 'ok' })
    expect(second).toEqual({ data: 'ok' })

    const refreshCalls = fetchMock.mock.calls.filter(
      ([input]) => String(input) === '/api/auth/refresh',
    )

    expect(refreshCalls).toHaveLength(1)
    expect(fetchMock).toHaveBeenCalledTimes(5)
  })

  it('dispatches the session expired event when refresh returns 401', async () => {
    const expiredListener = vi.fn()

    window.addEventListener(SESSION_EXPIRED_EVENT, expiredListener)

    try {
      fetchMock
        .mockResolvedValueOnce(new Response(null, { status: 401 }))
        .mockResolvedValueOnce(new Response(null, { status: 401 }))

      await expect(apiRequest('/api/planes')).rejects.toBeInstanceOf(ApiError)

      expect(expiredListener).toHaveBeenCalledTimes(1)
      expect(fetchMock).toHaveBeenCalledTimes(2)
    } finally {
      window.removeEventListener(SESSION_EXPIRED_EVENT, expiredListener)
    }
  })

  it('does not retry the original request more than once', async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify(refreshedSession), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Unauthorized.' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
      )

    await expect(apiRequest('/api/planes')).rejects.toBeInstanceOf(ApiError)

    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('rejects absolute URLs so API calls stay under the relative /api path', async () => {
    await expect(
      apiRequest('https://example.com/api/planes'),
    ).rejects.toThrow('API requests must use a relative /api/ path.')

    expect(fetchMock).not.toHaveBeenCalled()
  })
})
