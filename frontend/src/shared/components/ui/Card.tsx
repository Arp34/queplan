import type { HTMLAttributes, ReactNode } from 'react'

type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
  padding?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'muted'
}

function Card({
  children,
  className = '',
  padding = 'md',
  variant = 'default',
  ...props
}: CardProps) {
  const classes = [
    'rounded-xl border border-border',
    variant === 'muted' ? 'bg-surface-alt' : 'bg-surface',
    padding === 'sm' ? 'p-3' : padding === 'lg' ? 'p-6' : 'p-4',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  )
}

export default Card
