import { getBadgeVariant } from '../../lib/formatters.js'

export function StatusBadge({ label, variant }) {
  const tone = variant || getBadgeVariant(label)
  return <span className={`nb-badge nb-badge--${tone}`}>{label}</span>
}
