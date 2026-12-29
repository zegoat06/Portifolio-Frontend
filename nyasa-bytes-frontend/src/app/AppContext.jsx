import { useCallback, useEffect, useMemo, useState } from 'react'
import { AppContext } from './context.js'
import { mockDb } from '../api/mockDb.js'
import {
  IS_LIVE_API,
  IS_MOCK_API,
  publicApi,
  authApi,
  studioContentApi,
  studioOpsApi,
  studioAdminApi,
} from '../api/index.js'
import { AUTH_KEY, readStorage, removeStorage, writeStorage } from '../lib/storage.js'
import { DEFAULT_CONSENT } from '../lib/formatters.js'


const DEFAULT_DEMO_USER = {
  email: 'admin@nyasabytes.com',
  name: 'Administrator',
  role: 'Administrator',
}

function unwrapItems(response) {
  if (Array.isArray(response)) return response
  return Array.isArray(response?.items) ? response.items : []
}

export function AppProvider({ children }) {
  const [db, setDb] = useState(() => mockDb.getSnapshot())
  const [user, setUser] = useState(() =>
    IS_LIVE_API ? null : readStorage(AUTH_KEY, null),
  )
  const [consent, setConsent] = useState(DEFAULT_CONSENT)
  const [toasts, setToasts] = useState([])
  const [modalConfig, setModalConfig] = useState(null)

  const refreshDb = useCallback(async () => {
    if (!IS_LIVE_API) {
      setDb(mockDb.getSnapshot())
      return
    }

    const current = mockDb.getSnapshot()
    try {
      const [services, programmes, projects, events, initiatives, pages, homepage, enquiries, registrations, media] =
        await Promise.all([
          publicApi.getServices({ size: 100 }).catch(() => []),
          publicApi.getProgrammes({ size: 100 }).catch(() => []),
          publicApi.getProjects({ size: 100 }).catch(() => []),
          publicApi.getEvents({ size: 100 }).catch(() => []),
          publicApi.getInitiatives({ size: 100 }).catch(() => []),
          publicApi.getPage('pages').catch(() => null),
          publicApi.getPage('homepage').catch(() => null),
          user
            ? studioOpsApi.enquiries.list({ size: 100 }).catch(() => [])
            : Promise.resolve([]),
          user
            ? studioOpsApi.registrations.list({ size: 100 }).catch(() => [])
            : Promise.resolve([]),
          user
            ? studioAdminApi.media.list({ size: 100 }).catch(() => [])
            : Promise.resolve([]),
        ])

      const livePages = Array.isArray(pages) ? pages : pages?.items ? pages.items : []
      setDb({
        ...current,
        services: unwrapItems(services),
        programmes: unwrapItems(programmes),
        projects: unwrapItems(projects),
        events: unwrapItems(events),
        initiatives: unwrapItems(initiatives),
        enquiries: unwrapItems(enquiries),
        registrations: unwrapItems(registrations),
        media: unwrapItems(media),
        pages: [
          ...(homepage ? [{ ...(homepage?.page || homepage), slug: 'homepage', id: homepage?.id || 'homepage' }] : []),
          ...livePages.filter((page) => page.slug !== 'homepage'),
        ].length
          ? [
              ...(homepage ? [{ ...(homepage?.page || homepage), slug: 'homepage', id: homepage?.id || 'homepage' }] : []),
              ...livePages.filter((page) => page.slug !== 'homepage'),
            ]
          : current.pages,
      })
    } catch {
      setDb(current)
    }
  }, [user])

  useEffect(() => {
    if (!IS_LIVE_API) return
    const timer = window.setTimeout(() => {
      refreshDb()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refreshDb])

  useEffect(() => {
    if (!IS_LIVE_API) return
    let cancelled = false
    authApi.me()
      .then((result) => {
        if (cancelled) return
        const sessionUser = result?.user || result
        if (!sessionUser) return
        setUser({
          id: sessionUser.id,
          email: sessionUser.email,
          name: sessionUser.name || 'Staff member',
          role: sessionUser.role || 'Administrator',
          permissions: sessionUser.permissions || [],
        })
      })
      .catch(() => {
        if (!cancelled) setUser(null)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!IS_LIVE_API) return
    let cancelled = false
    publicApi.getConsent()
      .then((result) => {
        if (!cancelled && result) setConsent(result)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const notify = useCallback(({ title, description = '', tone = 'success' }) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((prev) => [...prev, { id, title, description, tone }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4200)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const confirmAction = useCallback((config) => {
    setModalConfig(config)
  }, [])

  const closeModal = useCallback(() => {
    setModalConfig(null)
  }, [])

  const signIn = useCallback(async (email, password) => {
    if (IS_LIVE_API) {
      const res = await authApi.signIn(email, password)
      if (res?.mfaRequired) return res
      const me = res?.user ? res : await authApi.me()
      const session = {
        id: me.id || me.user?.id,
        email: me.email || me.user?.email || email,
        name: me.name || me.user?.name || 'Administrator',
        role: me.role || me.user?.role || 'Administrator',
        permissions: me.permissions || me.user?.permissions || [],
      }
      setUser(session)
      return session
    }
    if (import.meta.env.PROD && IS_MOCK_API) {
      throw new Error('Mock sign-in is unavailable in production builds.')
    }
    const trimmed = String(email || '').trim().toLowerCase()
    let role = 'Administrator'
    let name = 'Administrator'
    if (trimmed === 'content@nyasabytes.com') {
      role = 'Content Manager'
      name = 'Content Manager'
    } else if (trimmed === 'training@nyasabytes.com') {
      role = 'Training Manager'
      name = 'Training Manager'
    }
    const session = { email: trimmed || DEFAULT_DEMO_USER.email, name, role }
    writeStorage(AUTH_KEY, session)
    setUser(session)
    return session
  }, [])

  const signOut = useCallback(async () => {
    if (IS_LIVE_API) {
      try {
        await authApi.signOut()
      } catch {
        // Proceed clearing local session even if cookie already expired
      }
    }
    removeStorage(AUTH_KEY)
    setUser(null)
  }, [])

  const resetDemoData = useCallback(() => {
    if (IS_LIVE_API) {
      notify({ title: 'Reset unavailable', description: 'Development data is not used in live mode.', tone: 'error' })
      return
    }
    mockDb.resetDemoData()
    refreshDb()
    notify({ title: 'Development data restored', description: 'The development records have been reset.' })
  }, [notify, refreshDb])

  // Mutations wrapping mockDb + reactive state update
  const actions = useMemo(
    () => ({
      saveService: async (payload, opts) => {
        if (IS_LIVE_API) {
          const saved = payload.id
            ? await studioContentApi.services.saveDraft(payload.id, payload)
            : await studioContentApi.services.create(payload)
          await refreshDb()
          return { ...payload, ...(saved?.item || saved), visibility: payload.visibility }
        }
        const res = mockDb.upsertService(payload, opts)
        refreshDb()
        return res
      },
      archiveService: async (id) => {
        if (IS_LIVE_API) {
          await studioContentApi.services.archive(id)
          await refreshDb()
          return
        }
        mockDb.archiveService(id)
        refreshDb()
      },
      reorderServices: async (ids) => {
        if (IS_LIVE_API) {
          await studioContentApi.services.reorder(ids)
          await refreshDb()
          return
        }
        mockDb.reorderServices(ids)
        refreshDb()
      },
      saveCourse: async (payload, opts) => {
        if (IS_LIVE_API) {
          const saved = payload.id
            ? await studioContentApi.programmes.saveDraft(payload.id, payload)
            : await studioContentApi.programmes.create(payload)
          await refreshDb()
          return { ...payload, ...(saved?.item || saved) }
        }
        const res = mockDb.upsertCourse(payload, opts)
        refreshDb()
        return res
      },
      archiveCourse: async (id) => {
        if (IS_LIVE_API) {
          await studioContentApi.programmes.archive(id)
          await refreshDb()
          return
        }
        mockDb.archiveCourse(id)
        refreshDb()
      },
      saveEvent: async (payload, opts) => {
        if (IS_LIVE_API) {
          const saved = payload.id
            ? await studioContentApi.events.saveDraft(payload.id, payload)
            : await studioContentApi.events.create(payload)
          await refreshDb()
          return { ...payload, ...(saved?.item || saved) }
        }
        const res = mockDb.upsertEvent(payload, opts)
        refreshDb()
        return res
      },
      archiveEvent: async (id) => {
        if (IS_LIVE_API) {
          await studioContentApi.events.archive(id)
          await refreshDb()
          return
        }
        mockDb.archiveEvent(id)
        refreshDb()
      },
      saveProject: async (payload, opts) => {
        if (IS_LIVE_API) {
          const saved = payload.id
            ? await studioContentApi.projects.saveDraft(payload.id, payload)
            : await studioContentApi.projects.create(payload)
          await refreshDb()
          return { ...payload, ...(saved?.item || saved) }
        }
        const res = mockDb.upsertProject(payload, opts)
        refreshDb()
        return res
      },
      publishService: async (payload) => {
        if (IS_LIVE_API) {
          const saved = payload.id
            ? await studioContentApi.services.saveDraft(payload.id, payload)
            : await studioContentApi.services.create(payload)
          const id = saved?.id || saved?.item?.id || payload.id
          if (!id) throw new Error('The service was not created by the server.')
          const published = await studioContentApi.services.publish(id, saved?.version || payload.version)
          await refreshDb()
          return { ...payload, ...(published?.item || published), id, visibility: 'Published' }
        }
        const saved = mockDb.upsertService({ ...payload, visibility: 'Published' }, { activityLabel: 'Published' })
        refreshDb()
        return saved
      },
      publishCourse: async (payload) => {
        if (IS_LIVE_API) {
          const saved = payload.id
            ? await studioContentApi.programmes.saveDraft(payload.id, payload)
            : await studioContentApi.programmes.create(payload)
          const id = saved?.id || saved?.item?.id || payload.id
          if (!id) throw new Error('The programme was not created by the server.')
          const published = await studioContentApi.programmes.publish(id, saved?.version || payload.version)
          await refreshDb()
          return { ...payload, ...(published?.item || published), id, visibility: 'Published' }
        }
        const saved = mockDb.upsertCourse({ ...payload, visibility: 'Published' }, { activityLabel: 'Published' })
        refreshDb()
        return saved
      },
      publishEvent: async (payload) => {
        if (IS_LIVE_API) {
          const saved = payload.id
            ? await studioContentApi.events.saveDraft(payload.id, payload)
            : await studioContentApi.events.create(payload)
          const id = saved?.id || saved?.item?.id || payload.id
          if (!id) throw new Error('The event was not created by the server.')
          const published = await studioContentApi.events.publish(id, saved?.version || payload.version)
          await refreshDb()
          return { ...payload, ...(published?.item || published), id, visibility: 'Published' }
        }
        const saved = mockDb.upsertEvent({ ...payload, visibility: 'Published' }, { activityLabel: 'Published' })
        refreshDb()
        return saved
      },
      publishProject: async (payload) => {
        if (IS_LIVE_API) {
          const saved = payload.id
            ? await studioContentApi.projects.saveDraft(payload.id, payload)
            : await studioContentApi.projects.create(payload)
          const id = saved?.id || saved?.item?.id || payload.id
          if (!id) throw new Error('The project was not created by the server.')
          const published = await studioContentApi.projects.publish(id, saved?.version || payload.version)
          await refreshDb()
          return { ...payload, ...(published?.item || published), id, visibility: 'Published' }
        }
        const saved = mockDb.upsertProject({ ...payload, visibility: 'Published' }, { activityLabel: 'Published' })
        refreshDb()
        return saved
      },
      archiveProject: async (id) => {
        if (IS_LIVE_API) {
          await studioContentApi.projects.archive(id)
          await refreshDb()
          return
        }
        mockDb.archiveProject(id)
        refreshDb()
      },
      updatePage: async (id, payload, opts) => {
        if (IS_LIVE_API) {
          const saved = await studioContentApi.pages.saveDraft(id, payload)
          await refreshDb()
          return { ...payload, ...(saved?.item || saved) }
        }
        const res = mockDb.updatePage(id, payload, opts)
        refreshDb()
        return res
      },
      publishPage: async (id, payload) => {
        if (IS_LIVE_API) {
          const saved = await studioContentApi.pages.saveDraft(id, payload)
          const published = await studioContentApi.pages.publish(
            id,
            saved?.version || payload.version,
          )
          await refreshDb()
          return published
        }
        const res = mockDb.updatePage(
          id,
          { ...payload, visibility: 'Published', draftSaved: false },
          { activityLabel: 'Published' },
        )
        refreshDb()
        return res
      },
      addAnnouncement: async (payload) => {
        if (IS_LIVE_API) {
          const saved = await studioContentApi.announcements.create(payload)
          await refreshDb()
          return saved
        }
        const res = mockDb.addAnnouncement(payload)
        refreshDb()
        return res
      },
      submitEnquiry: async (payload) => {
        if (IS_LIVE_API) {
          return publicApi.submitEnquiry(payload)
        }
        const res = mockDb.submitEnquiry(payload)
        refreshDb()
        return res
      },
      updateEnquiryStatus: async (id, status) => {
        if (IS_LIVE_API) {
          await studioOpsApi.enquiries.update(id, { status })
          await refreshDb()
          return
        }
        mockDb.updateEnquiryStatus(id, status)
        refreshDb()
      },
      addEnquiryNote: async (id, body) => {
        if (IS_LIVE_API) {
          await studioOpsApi.enquiries.addNote(id, body)
          await refreshDb()
          return
        }
        mockDb.addEnquiryNote(id, body, user?.name || 'Administrator')
        refreshDb()
      },
      submitRegistration: async (payload) => {
        if (IS_LIVE_API) {
          return publicApi.submitProgrammeRegistration(payload.slug, {
            fullName: payload.fullName,
            email: payload.email,
            experience: payload.experience,
            goals: payload.goals,
            consentAccepted: payload.consentAccepted,
            consentVersion: payload.consentVersion,
            website: payload.website || '',
          })
        }
        const res = mockDb.submitRegistration(payload)
        refreshDb()
        return res
      },
      updateRegistrationStatus: async (id, status) => {
        if (IS_LIVE_API) {
          await studioOpsApi.registrations.updateStatus(id, status)
          await refreshDb()
          return
        }
        mockDb.updateRegistrationStatus(id, status)
        refreshDb()
      },
      addRegistrationNote: async (id, body) => {
        if (IS_LIVE_API) {
          await studioOpsApi.registrations.addNote(id, body)
          await refreshDb()
          return
        }
        mockDb.addRegistrationNote(id, body, user?.name || 'Administrator')
        refreshDb()
      },
      addMediaItem: async (payload) => {
        if (IS_LIVE_API && payload.file) {
          const saved = await studioAdminApi.media.upload(payload.file, {
            name: payload.name,
            altText: payload.altText,
          })
          await refreshDb()
          return saved
        }
        const res = mockDb.addMediaItem(payload)
        refreshDb()
        return res
      },
      updateMediaItem: async (id, payload) => {
        if (IS_LIVE_API) {
          await studioAdminApi.media.updateMeta(id, payload)
          await refreshDb()
          return
        }
        mockDb.updateMediaItem(id, payload)
        refreshDb()
      },
    }),
    [refreshDb, user],
  )

  const value = useMemo(
    () => ({
      db,
      isLiveApi: IS_LIVE_API,
      consent,
      api: { publicApi, authApi },
      user,
      signIn,
      signOut,
      resetDemoData,
      actions,
      toasts,
      notify,
      dismissToast,
      modalConfig,
      confirmAction,
      closeModal,
    }),
    [
      db,
      consent,
      user,
      signIn,
      signOut,
      resetDemoData,
      actions,
      toasts,
      notify,
      dismissToast,
      modalConfig,
      confirmAction,
      closeModal,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

