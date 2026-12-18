import { useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import { AuthContext, type LoginCredentials } from './auth-context'
import {
  ApiError,
  SESSION_EXPIRED_EVENT,
  apiRequest,
  apiRequestVoid,
  isAuthSession,
  refreshSession,
  setAccessToken,
  type AuthSession,
  type SessionUser,
} from '../../shared/lib/http'

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasSessionError, setHasSessionError] = useState(false)

  useEffect(() => {
    let active = true
    const handleExpiredSession = () => {
      if (active) {
        setUser(null)
      }
    }

    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpiredSession)

    refreshSession()
      .then((session) => {
        if (active) {
          setUser(session.usuario)
        }
      })
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 401) {
          return
        }
        if (active) {
          setHasSessionError(true)
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })

    return () => {
      active = false
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpiredSession)
    }
  }, [])

  const login = useCallback(async (credentials: LoginCredentials) => {
    const session = await apiRequest<AuthSession>('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    })

    if (!isAuthSession(session)) {
      throw new TypeError('The login response has an invalid shape.')
    }

    setAccessToken(session.accessToken)
    setUser(session.usuario)
    setHasSessionError(false)
  }, [])

  const logout = useCallback(async () => {
    try {
      await apiRequestVoid('/api/auth/logout', { method: 'POST' })
    } finally {
      setAccessToken(null)
      setUser(null)
    }
  }, [])

  const value = useMemo(
    () => ({ user, isLoading, hasSessionError, login, logout }),
    [user, isLoading, hasSessionError, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
