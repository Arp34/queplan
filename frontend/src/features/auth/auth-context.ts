import { createContext, useContext } from 'react'
import type { SessionUser } from '../../shared/lib/http'

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthContextValue {
  user: SessionUser | null
  isLoading: boolean
  hasSessionError: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.')
  }
  return context
}
