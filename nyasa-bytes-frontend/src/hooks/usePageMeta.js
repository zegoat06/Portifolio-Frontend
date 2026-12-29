import { useEffect } from 'react'

/** Sets document title and meta description per route. */
export function usePageMeta(title, description) {
  useEffect(() => {
    const fullTitle = title ? `${title} · Nyasa Bytes` : 'Nyasa Bytes — Building Technology. Empowering People.'
    document.title = fullTitle
    if (!description) return
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'description'
      document.head.appendChild(meta)
    }
    meta.setAttribute('content', description)
  }, [title, description])
}
