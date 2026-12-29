import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Badge from '../../shared/components/ui/Badge'
import Button from '../../shared/components/ui/Button'
import Card from '../../shared/components/ui/Card'
import EmptyState from '../../shared/components/ui/EmptyState'
import ErrorState from '../../shared/components/ui/ErrorState'
import Input from '../../shared/components/ui/Input'
import Modal from '../../shared/components/ui/Modal'
import Select from '../../shared/components/ui/Select'
import Spinner from '../../shared/components/ui/Spinner'
import Textarea from '../../shared/components/ui/Textarea'

function UiShowcasePage() {
  const { t } = useTranslation()
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-10 text-content sm:px-6">
      <header className="grid gap-2">
        <p className="m-0 text-sm font-semibold uppercase tracking-wide text-accent">
          {t('ui.eyebrow')}
        </p>
        <h1 className="m-0 text-3xl font-bold">{t('ui.title')}</h1>
        <p className="m-0 text-content-muted">{t('ui.description')}</p>
      </header>

      <section aria-labelledby="ui-buttons-title" className="grid gap-4">
        <h2 className="m-0 text-xl font-semibold" id="ui-buttons-title">
          {t('ui.buttons')}
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button>{t('ui.buttonPrimary')}</Button>
          <Button variant="secondary">{t('ui.buttonSecondary')}</Button>
          <Button variant="ghost">{t('ui.buttonGhost')}</Button>
          <Button disabled>{t('ui.buttonDisabled')}</Button>
        </div>
      </section>

      <section aria-labelledby="ui-fields-title" className="grid gap-4">
        <h2 className="m-0 text-xl font-semibold" id="ui-fields-title">
          {t('ui.fields')}
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Input label={t('ui.inputLabel')} placeholder={t('ui.inputPlaceholder')} />
          <Input
            error={t('ui.inputError')}
            label={t('ui.inputErrorLabel')}
            value=""
            readOnly
          />
          <Textarea label={t('ui.textareaLabel')} placeholder={t('ui.textareaPlaceholder')} />
          <Select label={t('ui.selectLabel')} defaultValue="">
            <option disabled value="">
              {t('ui.selectPlaceholder')}
            </option>
            <option value="friends">{t('ui.selectOptionFriends')}</option>
            <option value="family">{t('ui.selectOptionFamily')}</option>
          </Select>
        </div>
      </section>

      <section aria-labelledby="ui-cards-title" className="grid gap-4">
        <h2 className="m-0 text-xl font-semibold" id="ui-cards-title">
          {t('ui.cards')}
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <h3 className="m-0 font-semibold">{t('ui.cardDefaultTitle')}</h3>
            <p className="mb-0 mt-2 text-content-muted">{t('ui.cardDescription')}</p>
          </Card>
          <Card padding="lg" variant="muted">
            <h3 className="m-0 font-semibold">{t('ui.cardMutedTitle')}</h3>
            <p className="mb-0 mt-2 text-content-muted">{t('ui.cardDescription')}</p>
          </Card>
        </div>
      </section>

      <section aria-labelledby="ui-badges-title" className="grid gap-4">
        <h2 className="m-0 text-xl font-semibold" id="ui-badges-title">
          {t('ui.badges')}
        </h2>
        <div className="flex flex-wrap gap-3">
          <Badge>{t('ui.badgeNeutral')}</Badge>
          <Badge variant="primary">{t('ui.badgePrimary')}</Badge>
          <Badge variant="accent">{t('ui.badgeAccent')}</Badge>
          <Badge variant="danger">{t('ui.badgeDanger')}</Badge>
        </div>
      </section>

      <section aria-labelledby="ui-modal-title" className="grid gap-4">
        <h2 className="m-0 text-xl font-semibold" id="ui-modal-title">
          {t('ui.modal.title')}
        </h2>
        <div>
          <Button onClick={() => setIsModalOpen(true)}>{t('ui.modal.open')}</Button>
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title={t('ui.modal.heading')}
          >
            <p className="m-0 text-content-muted">{t('ui.modal.description')}</p>
            <div className="mt-6 flex justify-end">
              <Button onClick={() => setIsModalOpen(false)} variant="ghost">
                {t('ui.modal.close')}
              </Button>
            </div>
          </Modal>
        </div>
      </section>

      <section aria-labelledby="ui-spinner-title" className="grid gap-4">
        <h2 className="m-0 text-xl font-semibold" id="ui-spinner-title">
          {t('ui.spinners')}
        </h2>
        <div className="flex items-center gap-6">
          <Spinner label={t('ui.loading')} size="sm" />
          <Spinner label={t('ui.loading')} />
          <Spinner label={t('ui.loading')} size="lg" />
        </div>
      </section>

      <section aria-labelledby="ui-states-title" className="grid gap-4">
        <h2 className="m-0 text-xl font-semibold" id="ui-states-title">
          {t('ui.states')}
        </h2>
        <EmptyState
          description={t('ui.emptyDescription')}
          title={t('ui.emptyTitle')}
        />
        <ErrorState
          action={{ label: t('ui.retry'), onClick: () => undefined }}
          description={t('ui.errorDescription')}
          title={t('ui.errorTitle')}
        />
      </section>
    </main>
  )
}

export default UiShowcasePage
