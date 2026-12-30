export function FormField({
  id,
  label,
  required = false,
  error,
  help,
  children,
}) {
  const errorId = error ? `${id}-error` : undefined
  const helpId = help ? `${id}-help` : undefined

  return (
    <div className="nb-field">
      {label && (
        <label htmlFor={id} className="nb-label">
          {label}
          {required && <span className="nb-label__req">*</span>}
        </label>
      )}
      {children}
      {error && (
        <span id={errorId} className="nb-field-error" role="alert">
          {error}
        </span>
      )}
      {!error && help && (
        <span id={helpId} className="nb-field-help">
          {help}
        </span>
      )}
    </div>
  )
}
