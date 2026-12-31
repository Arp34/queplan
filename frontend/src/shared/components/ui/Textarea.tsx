import { forwardRef, useId, type TextareaHTMLAttributes } from 'react'

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  error?: string
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className = '', error, id, label, ...props },
  ref,
) {
  const generatedId = useId()
  const textareaId = id ?? generatedId
  const errorId = `${textareaId}-error`
  const describedBy = [props['aria-describedby'], error ? errorId : undefined]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="grid content-start gap-1.5">
      <label className="text-sm font-medium text-content" htmlFor={textareaId}>
        {label}
      </label>
      <textarea
        {...props}
        ref={ref}
        id={textareaId}
        aria-describedby={describedBy || undefined}
        aria-invalid={error ? true : props['aria-invalid']}
        className={[
          'w-full rounded-lg border bg-surface px-3 py-2 text-content placeholder:text-content-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60',
          error ? 'border-danger' : 'border-border',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      />
      {error && (
        <p id={errorId} className="text-sm text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  )
})

Textarea.displayName = 'Textarea'

export default Textarea
