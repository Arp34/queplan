import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '../../shared/lib/http'
import { useAuth } from '../../features/auth/auth-context'
import Button from '../../shared/components/ui/Button'

interface ReturnLocation {
  pathname?: string
  search?: string
  hash?: string
}

function LoginPage() {
  const { t } = useTranslation()
  const { user, login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const locationState = location.state as { from?: ReturnLocation } | null
  const returnLocation = locationState?.from
  const returnPath =
    returnLocation?.pathname?.startsWith('/') && !returnLocation.pathname.startsWith('//')
      ? `${returnLocation.pathname}${returnLocation.search ?? ''}${returnLocation.hash ?? ''}`
      : '/'

  if (user) {
    return <Navigate to={returnPath} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

    try {
      await login({ email, password })
      navigate(returnPath, { replace: true })
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError && error.status === 401
          ? t('auth.invalidCredentials')
          : t('auth.loginError'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>{t('auth.loginTitle')}</h1>
        <p>{t('auth.loginDescription')}</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">{t('auth.email')}</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <label htmlFor="login-password">{t('auth.password')}</label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {errorMessage && <p role="alert">{errorMessage}</p>}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? t('common.loading') : t('auth.submit')}
          </Button>
        </form>
      </section>
    </main>
  )
}

export default LoginPage
