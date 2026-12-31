import { useEffect, useId, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import Button from './Button'

type ModalProps = {
  children: React.ReactNode
  isOpen: boolean
  onClose: () => void
  title: string
}

function Modal({ children, isOpen, onClose, title }: ModalProps) {
  const { t } = useTranslation()
  const dialogRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  const titleId = useId()

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const previouslyFocused = document.activeElement
    const dialog = dialogRef.current
    dialog?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab' || !dialog) {
        return
      }

      const focusableElements = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => !element.hasAttribute('hidden'))
      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      if (!firstElement || !lastElement) {
        event.preventDefault()
        dialog.focus()
      } else if (document.activeElement === dialog) {
        event.preventDefault()
        const elementToFocus = event.shiftKey ? lastElement : firstElement
        elementToFocus.focus()
      } else if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus()
      }
    }
  }, [isOpen])

  if (!isOpen) {
    return null
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-overlay p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-modal="true"
        className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 text-content shadow-xl focus:outline-none"
        role="dialog"
        tabIndex={-1}
      >
        <header className="mb-4 flex items-start justify-between gap-4">
          <h2 className="m-0 text-xl font-semibold" id={titleId}>
            {title}
          </h2>
          <Button
            aria-label={t('ui.modal.close')}
            className="shrink-0"
            onClick={onClose}
            variant="ghost"
          >
            <span aria-hidden="true">×</span>
          </Button>
        </header>
        {children}
      </div>
    </div>
  )
}

export default Modal
