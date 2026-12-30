// Complete endpoint map matching Nyasa Bytes API Endpoint Design (v1)

export const STUDIO_CONTENT_TYPES = [
  'services',
  'service-categories',
  'projects',
  'programmes',
  'instructors',
  'events',
  'initiatives',
  'pages',
  'announcements',
]

export const API_ENDPOINTS = {
  public: {
    site: '/public/site',
    page: (key) => `/public/pages/${encodeURIComponent(key)}`,
    services: '/public/services',
    service: (slug) => `/public/services/${encodeURIComponent(slug)}`,
    projects: '/public/projects',
    project: (slug) => `/public/projects/${encodeURIComponent(slug)}`,
    programmes: '/public/programmes',
    programme: (slug) => `/public/programmes/${encodeURIComponent(slug)}`,
    events: '/public/events',
    event: (slug) => `/public/events/${encodeURIComponent(slug)}`,
    initiatives: '/public/initiatives',
    consent: '/public/consent',
    sitemap: '/public/sitemap',
    enquiries: '/public/enquiries',
    programmeRegistration: (slug) =>
      `/public/programmes/${encodeURIComponent(slug)}/registrations`,
  },

  auth: {
    csrf: '/auth/csrf',
    signIn: '/auth/sign-in',
    mfaVerify: '/auth/mfa/verify',
    signOut: '/auth/sign-out',
    me: '/auth/me',
    passwordReset: '/auth/password-reset',
    passwordResetConfirm: '/auth/password-reset/confirm',
    acceptInvitation: '/auth/invitations/accept',
    mfa: '/auth/mfa',
  },

  studio: {
    dashboard: '/studio/dashboard',
    servicesOrder: '/studio/services/order',

    content: (type) => ({
      list: `/studio/${type}`,
      create: `/studio/${type}`,
      detail: (id) => `/studio/${type}/${encodeURIComponent(id)}`,
      update: (id) => `/studio/${type}/${encodeURIComponent(id)}`,
      preview: (id) => `/studio/${type}/${encodeURIComponent(id)}/preview`,
      publish: (id) => `/studio/${type}/${encodeURIComponent(id)}/publish`,
      unpublish: (id) => `/studio/${type}/${encodeURIComponent(id)}/unpublish`,
      archive: (id) => `/studio/${type}/${encodeURIComponent(id)}/archive`,
      restore: (id) => `/studio/${type}/${encodeURIComponent(id)}/restore`,
      references: (id) => `/studio/${type}/${encodeURIComponent(id)}/references`,
      versions: (id) => `/studio/${type}/${encodeURIComponent(id)}/versions`,
      restoreVersion: (id, versionId) =>
        `/studio/${type}/${encodeURIComponent(id)}/versions/${encodeURIComponent(versionId)}/restore`,
    }),

    registrations: {
      list: '/studio/registrations',
      detail: (id) => `/studio/registrations/${encodeURIComponent(id)}`,
      update: (id) => `/studio/registrations/${encodeURIComponent(id)}`,
      notes: (id) => `/studio/registrations/${encodeURIComponent(id)}/notes`,
      export: '/studio/registrations/export',
    },

    enquiries: {
      list: '/studio/enquiries',
      detail: (id) => `/studio/enquiries/${encodeURIComponent(id)}`,
      update: (id) => `/studio/enquiries/${encodeURIComponent(id)}`,
      notes: (id) => `/studio/enquiries/${encodeURIComponent(id)}/notes`,
      export: '/studio/enquiries/export',
    },

    media: {
      list: '/studio/media',
      detail: (id) => `/studio/media/${encodeURIComponent(id)}`,
      upload: '/studio/media',
      update: (id) => `/studio/media/${encodeURIComponent(id)}`,
      replaceFile: (id) => `/studio/media/${encodeURIComponent(id)}/file`,
      remove: (id) => `/studio/media/${encodeURIComponent(id)}`,
    },

    staff: {
      list: '/studio/staff',
      invite: '/studio/staff/invitations',
      resendInvitation: (id) => `/studio/staff/${encodeURIComponent(id)}/invitations/resend`,
      updateRole: (id) => `/studio/staff/${encodeURIComponent(id)}`,
      removeAccess: (id) => `/studio/staff/${encodeURIComponent(id)}/remove-access`,
      assignments: (id) => `/studio/staff/${encodeURIComponent(id)}/assignments`,
    },

    enquiryRouting: '/studio/enquiry-routing',
    settings: '/studio/settings',
    audit: '/studio/audit',
    emailFailures: '/studio/email-failures',
    retryEmailFailure: (id) => `/studio/email-failures/${encodeURIComponent(id)}/retry`,

    privacy: {
      search: '/studio/privacy-requests/search',
      export: '/studio/privacy-requests/export',
      erase: '/studio/privacy-requests/erase',
    },
  },
}
