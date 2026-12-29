import { useId } from 'react'
import Button from './Button'

type ErrorStateProps = {
  action?: {
    label: string
    onClick: () => void
  }
  description: string
  title: string
}

function ErrorState({ action, description, title }: ErrorStateProps) {
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      className="grid justify-items-center gap-3 rounded-xl border border-danger bg-surface px-6 py-10 text-center"
      role="alert"
    >
      <h2 className="m-0 text-lg font-semibold text-danger" id={titleId}>
        {title}
      </h2>
      <p className="m-0 max-w-prose text-content-muted">{description}</p>
      {action && (
        <Button onClick={action.onClick} variant="secondary">
          {action.label}
        </Button>
      )}
    </section>
  )
}

export default ErrorState
