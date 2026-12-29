import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/** Warns before tab close, browser navigation and app-link navigation. */
export function useUnsavedChanges(isDirty) {
  const location = useLocation()
  const currentUrlRef = useRef(`${location.pathname}${location.search}${location.hash}`)

  useEffect(() => {
    currentUrlRef.current = `${location.pathname}${location.search}${location.hash}`
  }, [location])

  useEffect(() => {
    if (!isDirty) return
    function handleBeforeUnload(event) {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    function handleDocumentClick(event) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) return
      const anchor = event.target?.closest?.('a[href]')
      if (!anchor || anchor.target === '_blank') return
      const url = new URL(anchor.href, window.location.href)
      if (url.origin !== window.location.origin) return
      if (`${url.pathname}${url.search}${url.hash}` === currentUrlRef.current) return
      event.preventDefault()
      if (window.confirm('You have unsaved changes. Leave this page without saving?')) {
        window.location.assign(`${url.pathname}${url.search}${url.hash}`)
      }
    }
    function handlePopState() {
      if (!window.confirm('You have unsaved changes. Leave this page without saving?')) {
        window.history.pushState(null, '', currentUrlRef.current)
      }
    }
    window.addEventListener('popstate', handlePopState)
    document.addEventListener('click', handleDocumentClick, true)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      window.removeEventListener('popstate', handlePopState)
      document.removeEventListener('click', handleDocumentClick, true)
    }
  }, [isDirty])
}
