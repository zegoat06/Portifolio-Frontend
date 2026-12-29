// Typed service facade covering every endpoint in the Nyasa Bytes Spring Boot API v1

import { apiRequest, clearCsrfToken, downloadCsv } from './httpClient.js'
import { API_ENDPOINTS } from './endpoints.js'

// ---------------------------------------------------------------------------
// Public endpoints (/api/v1/public — no auth required, Published items only)
// ---------------------------------------------------------------------------
export const publicApi = {
  getSite: () => apiRequest(API_ENDPOINTS.public.site),
  getPage: (key) => apiRequest(API_ENDPOINTS.public.page(key)),
  getServices: (params) => apiRequest(API_ENDPOINTS.public.services, { params }),
  getService: (slug) => apiRequest(API_ENDPOINTS.public.service(slug)),
  getProjects: (params) => apiRequest(API_ENDPOINTS.public.projects, { params }),
  getProject: (slug) => apiRequest(API_ENDPOINTS.public.project(slug)),
  getProgrammes: (params) => apiRequest(API_ENDPOINTS.public.programmes, { params }),
  getProgramme: (slug) => apiRequest(API_ENDPOINTS.public.programme(slug)),
  getEvents: (params) => apiRequest(API_ENDPOINTS.public.events, { params }),
  getEvent: (slug) => apiRequest(API_ENDPOINTS.public.event(slug)),
  getInitiatives: (params) => apiRequest(API_ENDPOINTS.public.initiatives, { params }),
  getConsent: () => apiRequest(API_ENDPOINTS.public.consent),
  getSitemap: () => apiRequest(API_ENDPOINTS.public.sitemap),

  /**
   * POST /api/v1/public/enquiries
   * payload: { type, name, email, message, consentAccepted, consentVersion, website, organisation?, serviceId?, timeframe?, budgetRange? }
   */
  submitEnquiry: (payload) =>
    apiRequest(API_ENDPOINTS.public.enquiries, {
      method: 'POST',
      body: payload,
      skipCsrf: true,
    }),

  /**
   * POST /api/v1/public/programmes/{slug}/registrations
   * payload: { fullName, email, experience, goals, consentAccepted, consentVersion, website }
   */
  submitProgrammeRegistration: (slug, payload) =>
    apiRequest(API_ENDPOINTS.public.programmeRegistration(slug), {
      method: 'POST',
      body: payload,
      skipCsrf: true,
    }),
}

// ---------------------------------------------------------------------------
// Auth endpoints (/api/v1/auth — Secure HttpOnly cookie session + CSRF)
// ---------------------------------------------------------------------------
export const authApi = {
  getCsrf: () => apiRequest(API_ENDPOINTS.auth.csrf),
  signIn: async (email, password) => {
    const res = await apiRequest(API_ENDPOINTS.auth.signIn, {
      method: 'POST',
      body: { email, password },
    })
    clearCsrfToken()
    return res
  },
  verifyMfa: (code, challengeToken) =>
    apiRequest(API_ENDPOINTS.auth.mfaVerify, {
      method: 'POST',
      body: { code, challengeToken },
    }),
  signOut: async () => {
    const res = await apiRequest(API_ENDPOINTS.auth.signOut, { method: 'POST' })
    clearCsrfToken()
    return res
  },
  me: () => apiRequest(API_ENDPOINTS.auth.me),
  requestPasswordReset: (email) =>
    apiRequest(API_ENDPOINTS.auth.passwordReset, {
      method: 'POST',
      body: { email },
      skipCsrf: true,
    }),
  confirmPasswordReset: (token, newPassword) =>
    apiRequest(API_ENDPOINTS.auth.passwordResetConfirm, {
      method: 'POST',
      body: { token, newPassword },
      skipCsrf: true,
    }),
  acceptInvitation: (token, name, password) =>
    apiRequest(API_ENDPOINTS.auth.acceptInvitation, {
      method: 'POST',
      body: { token, name, password },
      skipCsrf: true,
    }),
  enrolMfa: () => apiRequest(API_ENDPOINTS.auth.mfa, { method: 'POST' }),
  removeMfa: (code) => apiRequest(API_ENDPOINTS.auth.mfa, { method: 'DELETE', body: { code } }),
}

// ---------------------------------------------------------------------------
// Studio content endpoints (/api/v1/studio/{type})
// types: services, service-categories, projects, programmes, instructors,
//        events, initiatives, pages, announcements
// ---------------------------------------------------------------------------
export function createStudioContentClient(type) {
  const ep = API_ENDPOINTS.studio.content(type)
  return {
    list: (params) => apiRequest(ep.list, { params }),
    create: (payload) => apiRequest(ep.create, { method: 'POST', body: payload }),
    get: (id) => apiRequest(ep.detail(id)),
    saveDraft: (id, payload) => apiRequest(ep.update(id), { method: 'PUT', body: payload }),
    preview: (id) => apiRequest(ep.preview(id)),
    publish: (id, version) =>
      apiRequest(ep.publish(id), { method: 'POST', body: version !== undefined ? { version } : {} }),
    unpublish: (id, version) =>
      apiRequest(ep.unpublish(id), { method: 'POST', body: version !== undefined ? { version } : {} }),
    archive: (id, version) =>
      apiRequest(ep.archive(id), { method: 'POST', body: version !== undefined ? { version } : {} }),
    restore: (id, targetStatus = 'DRAFT') =>
      apiRequest(ep.restore(id), { method: 'POST', body: { targetStatus } }),
    references: (id) => apiRequest(ep.references(id)),
    versions: (id) => apiRequest(ep.versions(id)),
    restoreVersion: (id, versionId) =>
      apiRequest(ep.restoreVersion(id, versionId), { method: 'POST' }),
  }
}

export const studioContentApi = {
  services: {
    ...createStudioContentClient('services'),
    reorder: (orderedIds) =>
      apiRequest(API_ENDPOINTS.studio.servicesOrder, {
        method: 'PUT',
        body: { orderedIds },
      }),
  },
  serviceCategories: createStudioContentClient('service-categories'),
  projects: createStudioContentClient('projects'),
  programmes: createStudioContentClient('programmes'),
  instructors: createStudioContentClient('instructors'),
  events: createStudioContentClient('events'),
  initiatives: createStudioContentClient('initiatives'),
  pages: createStudioContentClient('pages'),
  announcements: createStudioContentClient('announcements'),
}

// ---------------------------------------------------------------------------
// Studio operations (registrations & enquiries)
// ---------------------------------------------------------------------------
export const studioOpsApi = {
  registrations: {
    list: (params) => apiRequest(API_ENDPOINTS.studio.registrations.list, { params }),
    get: (id) => apiRequest(API_ENDPOINTS.studio.registrations.detail(id)),
    updateStatus: (id, status, version) =>
      apiRequest(API_ENDPOINTS.studio.registrations.update(id), {
        method: 'PATCH',
        body: { status, ...(version !== undefined ? { version } : {}) },
      }),
    addNote: (id, body) =>
      apiRequest(API_ENDPOINTS.studio.registrations.notes(id), {
        method: 'POST',
        body: { body },
      }),
    exportCsv: (filters) =>
      downloadCsv(API_ENDPOINTS.studio.registrations.export, {
        body: filters,
        fallbackFilename: 'nyasa-bytes-registrations.csv',
      }),
  },

  enquiries: {
    list: (params) => apiRequest(API_ENDPOINTS.studio.enquiries.list, { params }),
    get: (id) => apiRequest(API_ENDPOINTS.studio.enquiries.detail(id)),
    update: (id, patch) =>
      apiRequest(API_ENDPOINTS.studio.enquiries.update(id), {
        method: 'PATCH',
        body: patch,
      }),
    addNote: (id, body) =>
      apiRequest(API_ENDPOINTS.studio.enquiries.notes(id), {
        method: 'POST',
        body: { body },
      }),
    exportCsv: (filters) =>
      downloadCsv(API_ENDPOINTS.studio.enquiries.export, {
        body: filters,
        fallbackFilename: 'nyasa-bytes-enquiries.csv',
      }),
  },
}

// ---------------------------------------------------------------------------
// Studio media, staff & administration endpoints
// ---------------------------------------------------------------------------
export const studioAdminApi = {
  getDashboard: () => apiRequest(API_ENDPOINTS.studio.dashboard),

  media: {
    list: (params) => apiRequest(API_ENDPOINTS.studio.media.list, { params }),
    get: (id) => apiRequest(API_ENDPOINTS.studio.media.detail(id)),
    upload: (file, { name, altText }) => {
      const formData = new FormData()
      formData.append('file', file)
      if (name) formData.append('name', name)
      formData.append('altText', altText || '')
      return apiRequest(API_ENDPOINTS.studio.media.upload, {
        method: 'POST',
        body: formData,
      })
    },
    updateMeta: (id, payload) =>
      apiRequest(API_ENDPOINTS.studio.media.update(id), {
        method: 'PATCH',
        body: payload,
      }),
    replaceFile: (id, file) => {
      const formData = new FormData()
      formData.append('file', file)
      return apiRequest(API_ENDPOINTS.studio.media.replaceFile(id), {
        method: 'PUT',
        body: formData,
      })
    },
    remove: (id) =>
      apiRequest(API_ENDPOINTS.studio.media.remove(id), { method: 'DELETE' }),
  },

  staff: {
    list: (params) => apiRequest(API_ENDPOINTS.studio.staff.list, { params }),
    invite: (email, role) =>
      apiRequest(API_ENDPOINTS.studio.staff.invite, {
        method: 'POST',
        body: { email, role },
      }),
    resendInvitation: (id) =>
      apiRequest(API_ENDPOINTS.studio.staff.resendInvitation(id), { method: 'POST' }),
    updateRole: (id, role) =>
      apiRequest(API_ENDPOINTS.studio.staff.updateRole(id), {
        method: 'PATCH',
        body: { role },
      }),
    removeAccess: (id) =>
      apiRequest(API_ENDPOINTS.studio.staff.removeAccess(id), { method: 'POST' }),
    getAssignments: (id) => apiRequest(API_ENDPOINTS.studio.staff.assignments(id)),
    saveAssignments: (id, assignments) =>
      apiRequest(API_ENDPOINTS.studio.staff.assignments(id), {
        method: 'PUT',
        body: { assignments },
      }),
  },

  getEnquiryRouting: () => apiRequest(API_ENDPOINTS.studio.enquiryRouting),
  saveEnquiryRouting: (routing) =>
    apiRequest(API_ENDPOINTS.studio.enquiryRouting, { method: 'PUT', body: routing }),
  getSettings: () => apiRequest(API_ENDPOINTS.studio.settings),
  saveSettings: (settings) =>
    apiRequest(API_ENDPOINTS.studio.settings, { method: 'PUT', body: settings }),
  getAuditLog: (params) => apiRequest(API_ENDPOINTS.studio.audit, { params }),
  getEmailFailures: (params) => apiRequest(API_ENDPOINTS.studio.emailFailures, { params }),
  retryEmailFailure: (id) =>
    apiRequest(API_ENDPOINTS.studio.retryEmailFailure(id), { method: 'POST' }),

  privacy: {
    search: (email) =>
      apiRequest(API_ENDPOINTS.studio.privacy.search, { method: 'POST', body: { email } }),
    exportData: (email) =>
      apiRequest(API_ENDPOINTS.studio.privacy.export, { method: 'POST', body: { email } }),
    eraseData: (email, reason) =>
      apiRequest(API_ENDPOINTS.studio.privacy.erase, {
        method: 'POST',
        body: { email, reason },
      }),
  },
}
