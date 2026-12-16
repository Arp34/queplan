import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Button from '../../shared/components/ui/Button'
import '../../App.css'

function HomePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [searchError, setSearchError] = useState(false)

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = search.trim()
    if (query.length < 3) {
      setSearchError(true)
      return
    }

    setSearchError(false)
    navigate(`/buscar?q=${encodeURIComponent(query)}`)
  }

  return (
    <main>
      <section className="hero" id="explorar">
        <div className="hero-content">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            {t('home.eyebrow')}
          </span>

          <h1>
            {t('home.title')}
            <br />
            <span>{t('home.titleHighlight')}</span>
            <br />
            {t('home.titleEnd')}
          </h1>

          <p className="hero-description">{t('home.description')}</p>

          <form className="search-box" onSubmit={handleSearch}>
            <span className="search-icon" aria-hidden="true">
              ⌕
            </span>
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setSearchError(false)
              }}
              placeholder={t('navigation.searchPlaceholder')}
              aria-label={t('navigation.search')}
              minLength={3}
              maxLength={200}
            />
            <Button type="submit">
              {t('search.button')} <span aria-hidden="true">→</span>
            </Button>
          </form>
          {searchError && (
            <p className="form-error" role="alert">
              {t('search.tooShort')}
            </p>
          )}

          <p className="search-hint">{t('search.hint')}</p>
        </div>

        <div className="hero-decoration" aria-hidden="true">
          <div className="decoration-circle circle-one" />
          <div className="decoration-circle circle-two" />
          <div className="hero-card">
            <span className="hero-card-icon">✦</span>
            <span>{t('home.catalogStatus')}</span>
            <strong>{t('home.titleEnd')}</strong>
          </div>
          <span className="floating-star star-one">✳</span>
          <span className="floating-star star-two">✦</span>
        </div>
      </section>

      <section className="categories-section" id="categorias">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">{t('home.sectionEyebrow')}</span>
            <h2>{t('home.categoriesTitle')}</h2>
            <p>{t('home.categoriesDescription')}</p>
          </div>
          <span className="catalog-status">{t('home.catalogStatus')}</span>
        </div>

        <div className="catalog-placeholder">
          <span className="placeholder-icon" aria-hidden="true">
            ✦
          </span>
          <div>
            <strong>{t('home.categoriesPlaceholder')}</strong>
            <p>{t('home.categoriesPlaceholderDescription')}</p>
          </div>
        </div>
      </section>

      <section className="plans-section" id="comunidad">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">{t('home.communityEyebrow')}</span>
            <h2>{t('home.plansTitle')}</h2>
            <p>{t('home.plansDescription')}</p>
          </div>
        </div>

        <div className="empty-plans">
          <span aria-hidden="true">✧</span>
          <h3>{t('home.emptyTitle')}</h3>
          <p>{t('home.emptyDescription')}</p>
        </div>
      </section>
    </main>
  )
}

export default HomePage
