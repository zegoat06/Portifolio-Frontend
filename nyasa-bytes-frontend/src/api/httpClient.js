// HTTP client tailored to the Nyasa Bytes Spring Boot API (/api/v1)
// Handles HttpOnly session cookies, CSRF tokens, and Spring ProblemDetail errors.

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '')
const configuredApiMode = (import.meta.env.VITE_API_MODE || '').toLowerCase()
export const IS_LIVE_API =
  configuredApiMode === 'live' ||
  (!configuredApiMode && import.meta.env.PROD)
export const IS_MOCK_API = !IS_LIVE_API

let csrfCache = null // { headerName, token }

export class ApiError extends Error {
  constructor({ status = 500, code = 'UNKNOWN_ERROR', detail = 'Something went wrong.', errors = [] }) {
    super(detail)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.detail = detail
    this.errors = Array.isArray(errors) ? errors : []
  }

  /** Converts ProblemDetail errors[] into a { [field]: message } map for forms. */
  toFieldErrors() {
    const map = {}
    for (const err of this.errors) {
      if (err?.field && err?.message && !map[err.field]) {
        map[err.field] = err.message
      }
    }
    return map
  }
}

export function clearCsrfToken() {
  csrfCache = null
}

function buildUrl(path, params) {
  const normalized = path.startsWith('/') ? path : `/${path}`
  const url = new URL(`${API_BASE_URL}${normalized}`, window.location.origin)
  if (params && typeof params === 'object') {
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '' || value === 'All') return
      url.searchParams.set(key, String(value))
    })
  }
  return API_BASE_URL.startsWith('http') ? url.toString() : `${url.pathname}${url.search}`
}

async function fetchCsrfToken() {
  if (csrfCache?.token) return csrfCache
  const res = await fetch(buildUrl('/auth/csrf'), {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) return null
  const data = await res.json().catch(() => null)
  if (data?.token) {
    csrfCache = {
      headerName: data.headerName || 'X-CSRF-TOKEN',
      token: data.token,
    }
  }
  return csrfCache
}

function isStateChanging(method) {
  return ['POST', 'PUT', 'PATCH', 'DELETE'].includes(String(method).toUpperCase())
}

async function parseError(response) {
  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }
  return new ApiError({
    status: payload?.status || response.status,
    code: payload?.code || `HTTP_${response.status}`,
    detail: payload?.detail || payload?.message || response.statusText || 'Request failed.',
    errors: payload?.errors || [],
  })
}

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    params,
    headers = {},
    skipCsrf = false,
    rawResponse = false,
  } = options

  const reqHeaders = {
    Accept: 'application/json',
    ...headers,
  }

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  if (body !== undefined && !isFormData && !reqHeaders['Content-Type']) {
    reqHeaders['Content-Type'] = 'application/json'
  }

  // Attach CSRF token on state-changing requests (skip for public anonymous writes if desired)
  if (isStateChanging(method) && !skipCsrf) {
    const csrf = await fetchCsrfToken()
    if (csrf?.token) {
      reqHeaders[csrf.headerName] = csrf.token
    }
  }

  const response = await fetch(buildUrl(path, params), {
    method,
    credentials: 'include',
    headers: reqHeaders,
    body:
      body === undefined
        ? undefined
        : isFormData
          ? body
          : JSON.stringify(body),
  })

  if (!response.ok) {
    throw await parseError(response)
  }

  if (rawResponse) return response
  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json') || contentType.includes('application/problem+json')) {
    return response.json()
  }
  return response.text()
}

/** Downloads a CSV export from an endpoint (e.g. POST /studio/enquiries/export). */
export async function downloadCsv(path, { body, fallbackFilename = 'export.csv' } = {}) {
  const response = await apiRequest(path, {
    method: 'POST',
    body: body || {},
    headers: { Accept: 'text/csv' },
    rawResponse: true,
  })
  const blob = await response.blob()
  const disposition = response.headers.get('content-disposition') || ''
  const match = disposition.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i)
  const filename = match ? decodeURIComponent(match[1]) : fallbackFilename

  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.URL.revokeObjectURL(url)
}
