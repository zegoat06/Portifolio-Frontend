// Formatters, CAT timezone display, API enum mappers, and badge tone helpers

export const ENQUIRY_TYPE_MAP = {
  GENERAL: 'General enquiry',
  SOFTWARE_PROJECT: 'Software project',
  TRAINING: 'Training',
  WORKSHOP: 'Workshop',
  COLLABORATION: 'Collaboration',
}

export const ENQUIRY_LABEL_TO_ENUM = {
  'General enquiry': 'GENERAL',
  'Software project': 'SOFTWARE_PROJECT',
  Training: 'TRAINING',
  Workshop: 'WORKSHOP',
  Collaboration: 'COLLABORATION',
}

export const REGISTRATION_STATUS_MAP = {
  IN_REVIEW: 'In Review',
  ACCEPTED: 'Accepted',
  RESOLVED: 'Resolved',
  ARCHIVED: 'Archived',
}

export const DEFAULT_CONSENT = {
  version: '2026-01',
  wording: 'I agree to be contacted about this request and understand how my details are used.',
}

export function padCount(n) {
  return String(Math.max(0, Number(n) || 0)).padStart(2, '0')
}

export function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export function formatShortDate(isoOrDate) {
  if (!isoOrDate) return 'Date to be confirmed'
  const date = new Date(isoOrDate)
  if (Number.isNaN(date.getTime())) return String(isoOrDate)
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Blantyre',
  })
}

/** Formats an ISO 8601 timestamp in CAT (Africa/Blantyre, UTC+2). */
export function formatCatDateTime(isoOrDate) {
  if (!isoOrDate) return '—'
  const date = new Date(isoOrDate)
  if (Number.isNaN(date.getTime())) return String(isoOrDate)
  const formatted = date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Africa/Blantyre',
  })
  return `${formatted} CAT`
}

export function todayDisplay() {
  return new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Blantyre',
  })
}

export function getBadgeVariant(status = '') {
  const s = String(status).toLowerCase()
  if (
    s.includes('open for registration') ||
    s === 'published' ||
    s === 'resolved' ||
    s === 'accepted' ||
    s === 'full access' ||
    s === 'in use' ||
    s === 'upcoming' ||
    s === 'free'
  ) {
    return 'mint'
  }
  if (
    s.includes('coming soon') ||
    s.includes('in review') ||
    s === 'in_review' ||
    s === 'planned' ||
    s.includes('illustrative')
  ) {
    return 'warning'
  }
  if (
    s.includes('registration closed') ||
    s === 'no access' ||
    s === 'closed' ||
    s === 'error'
  ) {
    return 'error'
  }
  if (
    s.includes('in progress') ||
    s === 'new' ||
    s === 'contacted' ||
    s === 'edit assigned'
  ) {
    return 'info'
  }
  return 'neutral'
}
