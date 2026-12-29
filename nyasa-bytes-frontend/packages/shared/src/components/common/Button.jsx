export function Button({
  children,
  variant = 'primary',
  size = 'md',
  block = false,
  type = 'button',
  className = '',
  ...rest
}) {
  const classes = [
    'nb-btn',
    `nb-btn--${variant}`,
    size === 'sm' ? 'nb-btn--sm' : '',
    block ? 'nb-btn--block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  )
}
