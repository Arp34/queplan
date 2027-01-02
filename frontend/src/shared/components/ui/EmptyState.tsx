import { useId, type ReactNode } from 'react'
import Button from './Button'

type EmptyStateProps = {
  action?: {
    label: string
    onClick: () => void
  }
  description: string
  title: string
  icon?: ReactNode
}

function EmptyState({ action, description, icon, title }: EmptyStateProps) {
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      className="grid justify-items-center gap-3 rounded-xl border border-dashed border-border bg-surface-alt px-6 py-10 text-center"
      role="status"
    >
      {icon && (
        <span aria-hidden="true" className="text-3xl text-accent">
          {icon}
        </span>
      )}
      <h2 className="m-0 text-lg font-semibold text-content" id={titleId}>
        {title}
      </h2>
      <p className="m-0 max-w-prose text-content-muted">{description}</p>
      {action && <Button onClick={action.onClick}>{action.label}</Button>}
    </section>
  )
}

export default EmptyState
