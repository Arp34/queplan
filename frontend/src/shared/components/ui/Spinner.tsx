import { useTranslation } from 'react-i18next'

type SpinnerProps = {
  label?: string
  size?: 'sm' | 'md' | 'lg'
}

const sizeClasses = {
  sm: 'size-4 border-2',
  md: 'size-6 border-2',
  lg: 'size-10 border-[0.1875rem]',
}

function Spinner({ label, size = 'md' }: SpinnerProps) {
  const { t } = useTranslation()
  const accessibleLabel = label ?? t('ui.loading')

  return (
    <span aria-label={accessibleLabel} className="inline-flex" role="status">
      <span
        aria-hidden="true"
        className={[
          'animate-spin rounded-full border-primary border-t-transparent motion-reduce:animate-none',
          sizeClasses[size],
        ].join(' ')}
      />
    </span>
  )
}

export default Spinner
