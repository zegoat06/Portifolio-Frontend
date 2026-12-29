const configuredPublicSiteUrl = import.meta.env.VITE_PUBLIC_SITE_URL

export const PUBLIC_SITE_URL =
  configuredPublicSiteUrl || (import.meta.env.DEV ? 'http://localhost:5173' : 'https://nyasabytes.com')

export function getPublicSiteUrl(path = '/') {
  return new URL(path, `${PUBLIC_SITE_URL.replace(/\/+$/, '')}/`).toString()
}
