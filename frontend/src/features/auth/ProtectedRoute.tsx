import { Navigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ReactNode } from 'react'
import { useAuth } from './auth-context'

interface ProtectedRouteProps {
  children: ReactNode
  adminOnly?: boolean
}

function ProtectedRoute({ children, adminOnly = false }: ProtectedRouteProps) {
  const { t } = useTranslation()
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <p className="route-status" role="status">
        {t('auth.loadingSession')}
      </p>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (adminOnly && user.rol !== 'admin') {
    return (
      <section className="route-message" role="alert">
        <h1>{t('pages.forbidden')}</h1>
      </section>
    )
  }

  return children
}

export default ProtectedRoute
