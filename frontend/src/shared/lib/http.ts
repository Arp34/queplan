
export type UserRole = 'usuario' | 'admin'

export interface SessionUser {
  id: string
  nombre: string
  email: string
  rol: UserRole
  nivel: string
}

export interface AuthSession {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  usuario: SessionUser
}

export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, body: unknown) {
    super(getErrorMessage(body, status))
    this.status = status
    this.body = body
    this.name = 'ApiError'
  }
}

export const SESSION_EXPIRED_EVENT = 'queplan:session-expired'

let accessToken: string | null = null
let refreshRequest: Promise<AuthSession> | null = null

const authEndpointsWithoutRetry = new Set([
  '/api/auth/login',
  '/api/auth/registro',
  '/api/auth/refresh',
  '/api/auth/logout',
])

export function setAccessToken(token: string | null): void {
  accessToken = token
}

export async function refreshSession(): Promise<AuthSession> {
  if (refreshRequest) {
    return refreshRequest
  }

  const pendingRequest = requestNewSession()
  refreshRequest = pendingRequest

  try {
    return await pendingRequest
  } finally {
    if (refreshRequest === pendingRequest) {
      refreshRequest = null
    }
  }
}

export async function apiFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  assertApiPath(path)

  const originalToken = accessToken

  const response = await sendRequest(path, init, originalToken)

  if (response.status !== 401 || authEndpointsWithoutRetry.has(path)) {
    return response
  }

  try {
    // Si otra petición ya renovó el token, reutilizamos el nuevo.
    const session =
      accessToken !== originalToken && accessToken
        ? { accessToken }
        : await refreshSession()

    // Reintentamos utilizando siempre el token actualizado.
    return await sendRequest(path, init, session.accessToken)
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return response
    }

    throw error
  }
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await apiFetch(path, init)

  if (!response.ok) {
    throw await createApiError(response)
  }

  return (await response.json()) as T
}

export async function apiRequestVoid(
  path: string,
  init: RequestInit = {},
): Promise<void> {
  const response = await apiFetch(path, init)

  if (!response.ok) {
    throw await createApiError(response)
  }
}

export function isAuthSession(value: unknown): value is AuthSession {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const session = value as Partial<AuthSession>
  const user = session.usuario

  return (
    typeof session.accessToken === 'string' &&
    session.accessToken.length > 0 &&
    session.tokenType === 'Bearer' &&
    typeof session.expiresIn === 'number' &&
    Number.isFinite(session.expiresIn) &&
    typeof user === 'object' &&
    user !== null &&
    typeof user.id === 'string' &&
    typeof user.nombre === 'string' &&
    typeof user.email === 'string' &&
    (user.rol === 'usuario' || user.rol === 'admin') &&
    typeof user.nivel === 'string'
  )
}

async function requestNewSession(): Promise<AuthSession> {
  const response = await fetch('/api/auth/refresh', {
    method: 'POST',
    credentials: 'include',
  })

  if (!response.ok) {
    if (response.status === 401) {
      setAccessToken(null)
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    }

    throw await createApiError(response)
  }

  const body: unknown = await response.json()

  if (!isAuthSession(body)) {
    setAccessToken(null)
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))

    throw new TypeError(
      'The session refresh response has an invalid shape.',
    )
  }

  setAccessToken(body.accessToken)

  return body
}

function sendRequest(
  path: string,
  init: RequestInit,
  token: string | null,
): Promise<Response> {
  const headers = new Headers(init.headers)

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  } else {
    headers.delete('Authorization')
  }

  return fetch(path, {
    ...init,
    headers,
    credentials: 'include',
  })
}

function assertApiPath(path: string): void {
  if (!path.startsWith('/api/')) {
    throw new TypeError(
      'API requests must use a relative /api/ path.',
    )
  }
}

async function createApiError(response: Response): Promise<ApiError> {
  const bodyText = await response.text()

  let body: unknown = bodyText

  if (bodyText.length > 0) {
    try {
      body = JSON.parse(bodyText) as unknown
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        throw error
      }
    }
  }

  return new ApiError(response.status, body)
}

function getErrorMessage(body: unknown, status: number): string {
  if (typeof body === 'object' && body !== null && 'message' in body) {
    const message = body.message

    if (typeof message === 'string') {
      return message
    }

    if (
      Array.isArray(message) &&
      message.every((item) => typeof item === 'string')
    ) {
      return message.join(', ')
    }
  }

  return `Request failed with status ${status}.`
}
