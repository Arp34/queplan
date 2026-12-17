import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import Button from '../shared/components/ui/Button'
import { useAuth } from '../features/auth/auth-context'

function AppLayout() {
  const { t } = useTranslation()
  const { user, logout, hasSessionError } = useAuth()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [logoutFailed, setLogoutFailed] = useState(false)

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = search.trim()
    if (query.length < 3) {
      return
    }
    navigate(`/buscar?q=${encodeURIComponent(query)}`)
    setSearch('')
  }

  async function handleLogout() {
    setLogoutFailed(false)
    try {
      await logout()
    } catch {
      setLogoutFailed(true)
    }
  }

  return (
    <div className="app">
      <header className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon" aria-hidden="true">
            Q
          </span>
          <span>
            {t('brand.name')}
            <span className="brand-dot">.</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label={t('navigation.explore')}>
          <Link to="/buscar">{t('navigation.explore')}</Link>
          <Link to="/#categorias">{t('navigation.categories')}</Link>
          <Link to="/#comunidad">{t('navigation.community')}</Link>
        </nav>

        <form className="header-search" onSubmit={handleSearch} role="search">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('navigation.searchPlaceholder')}
            aria-label={t('navigation.search')}
            minLength={3}
            maxLength={200}
          />
          <Button type="submit" variant="ghost" aria-label={t('navigation.search')}>
            ⌕
          </Button>
        </form>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="user-name">{user.nombre}</span>
              <Button variant="ghost" onClick={handleLogout}>
                {t('navigation.logout')}
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => navigate('/login')}>
                {t('navigation.login')}
              </Button>
              <Button variant="secondary" onClick={() => navigate('/registro')}>
                {t('navigation.register')}
              </Button>
            </>
          )}
        </div>
      </header>

      {(hasSessionError || logoutFailed) && (
        <p className="app-notice" role="alert">
          {logoutFailed ? t('auth.logoutError') : t('auth.sessionError')}
        </p>
      )}

      <Outlet />

      <footer className="footer">
        <Link to="/" className="brand">
          <span className="brand-icon" aria-hidden="true">
            Q
          </span>
          <span>
            {t('brand.name')}
            <span className="brand-dot">.</span>
          </span>
        </Link>
        <p>{t('brand.tagline')}</p>
        <span>© 2026 {t('brand.name')}</span>
      </footer>
    </div>
  )
}

export default AppLayout
