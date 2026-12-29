import { useTranslation } from 'react-i18next'
import { Link, Route, Routes, useSearchParams } from 'react-router-dom'
import AppLayout from './AppLayout'
import ProtectedRoute from '../features/auth/ProtectedRoute'
import LoginPage from '../pages/auth/LoginPage'
import UiShowcasePage from '../pages/dev/UiShowcasePage'
import HomePage from '../pages/home/HomePage'

interface PlaceholderPageProps {
  titleKey: string
  descriptionKey?: string
  query?: string | null
}

function PlaceholderPage({
  titleKey,
  descriptionKey = 'pages.placeholder',
  query,
}: PlaceholderPageProps) {
  const { t } = useTranslation()

  return (
    <main className="route-message">
      <h1>{t(titleKey)}</h1>
      <p>{t(descriptionKey)}</p>
      {query && <p>{t('search.query', { query })}</p>}
    </main>
  )
}

function SearchPage() {
  const [searchParams] = useSearchParams()
  return (
    <PlaceholderPage
      titleKey="search.title"
      descriptionKey="search.description"
      query={searchParams.get('q')}
    />
  )
}

function RegisterPage() {
  return <PlaceholderPage titleKey="pages.register" />
}

function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <main className="route-message">
      <h1>404</h1>
      <p>{t('pages.notFound')}</p>
      <Link className="button button--primary" to="/">
        {t('common.backHome')}
      </Link>
    </main>
  )
}

function AppRouter() {
  return (
    <Routes>
      {import.meta.env.DEV && <Route path="dev/ui" element={<UiShowcasePage />} />}
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route
          path="planes/:id"
          element={<PlaceholderPage titleKey="pages.planDetail" />}
        />
        <Route
          path="planes/nuevo"
          element={
            <ProtectedRoute>
              <PlaceholderPage titleKey="pages.createPlan" />
            </ProtectedRoute>
          }
        />
        <Route
          path="planes/:id/editar"
          element={
            <ProtectedRoute>
              <PlaceholderPage titleKey="pages.editPlan" />
            </ProtectedRoute>
          }
        />
        <Route path="buscar" element={<SearchPage />} />
        <Route
          path="usuarios/:id"
          element={<PlaceholderPage titleKey="pages.userProfile" />}
        />
        <Route path="login" element={<LoginPage />} />
        <Route path="registro" element={<RegisterPage />} />
        <Route
          path="admin/reportes"
          element={
            <ProtectedRoute adminOnly>
              <PlaceholderPage titleKey="pages.adminReports" />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default AppRouter
