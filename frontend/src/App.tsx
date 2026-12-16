import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import AppRouter from './app/AppRouter'

function App() {
  const { t } = useTranslation()

  useEffect(() => {
    document.title = t('brand.pageTitle')
  }, [t])

  return <AppRouter />
}

export default App
