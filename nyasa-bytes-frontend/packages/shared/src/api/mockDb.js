// LocalStorage-backed mock CMS & submission database for Nyasa Bytes.
// Mirrors the Spring Boot API v1 contract (version, honeypot, ProblemDetail errors,
// duplicate registration & closed intake checks, consentVersion, CAT timestamps).

import { seedData } from '../lib/seedData.js'
import { DB_KEY, makeId, readStorage, writeStorage } from '../lib/storage.js'
import { DEFAULT_CONSENT, ENQUIRY_TYPE_MAP, todayDisplay } from '../lib/formatters.js'
import { ApiError } from './httpClient.js'

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function loadDb() {
  const stored = readStorage(DB_KEY, null)
  if (!stored || !stored.services || !stored.programmes) {
    const fresh = clone(seedData)
    writeStorage(DB_KEY, fresh)
    return fresh
  }
  return stored
}

function saveDb(db) {
  writeStorage(DB_KEY, db)
  return db
}

function pushActivity(db, title, status) {
  db.recentActivity = [
    { id: makeId('act'), title, status: `${status} · Today` },
    ...(db.recentActivity || []),
  ].slice(0, 6)
}

export const mockDb = {
  getSnapshot() {
    return clone(loadDb())
  },

  resetDemoData() {
    const fresh = clone(seedData)
    return saveDb(fresh)
  },

  // Services
  upsertService(payload, { activityLabel } = {}) {
    const db = loadDb()
    const updatedAt = todayDisplay()
    const existingIdx = db.services.findIndex((s) => s.id === payload.id)
    let saved
    if (existingIdx >= 0) {
      const current = db.services[existingIdx]
      const currentVersion = Number(current.version || 1)
      if (payload.version !== undefined && Number(payload.version) !== currentVersion) {
        throw new ApiError({
          status: 409,
          code: 'STALE_VERSION',
          detail: 'This service was updated elsewhere. Reload the latest version before saving.',
        })
      }
      saved = { ...current, ...payload, version: currentVersion + 1, updatedAt }
      db.services[existingIdx] = saved
    } else {
      const nextNum = String(db.services.length + 1).padStart(2, '0')
      saved = {
        id: payload.id || makeId('svc'),
        order: payload.order || nextNum,
        category: payload.category || 'Web',
        visibility: payload.visibility || 'Draft',
        deliverables: payload.deliverables || [],
        linkText: payload.linkText || `Explore ${payload.title}`,
        solutionsLinkText: payload.solutionsLinkText || `View ${payload.title}`,
        ...payload,
        version: 1,
        updatedAt,
      }
      db.services.push(saved)
    }
    pushActivity(
      db,
      saved.title,
      activityLabel || (saved.visibility === 'Published' ? 'Published' : 'Draft updated'),
    )
    saveDb(db)
    return saved
  },

  archiveService(id) {
    const db = loadDb()
    const item = db.services.find((s) => s.id === id)
    if (item) {
      item.visibility = 'Archived'
      item.version = Number(item.version || 1) + 1
      item.updatedAt = todayDisplay()
      pushActivity(db, item.title, 'Archived')
      saveDb(db)
    }
    return db
  },

  reorderServices(orderedIds) {
    const db = loadDb()
    const map = new Map(db.services.map((s) => [s.id, s]))
    db.services = orderedIds
      .map((id, idx) => {
        const s = map.get(id)
        return s ? { ...s, order: String(idx + 1).padStart(2, '0') } : null
      })
      .filter(Boolean)
    pushActivity(db, 'Service directory order', 'Updated')
    saveDb(db)
    return db.services
  },

  // Programmes / Courses
  upsertCourse(payload, { activityLabel } = {}) {
    const db = loadDb()
    const updatedAt = todayDisplay()
    const existingIdx = db.programmes.findIndex((c) => c.id === payload.id)
    let saved
    if (existingIdx >= 0) {
      const current = db.programmes[existingIdx]
      const currentVersion = Number(current.version || 1)
      if (payload.version !== undefined && Number(payload.version) !== currentVersion) {
        throw new ApiError({
          status: 409,
          code: 'STALE_VERSION',
          detail: 'This course was updated elsewhere. Reload the latest version before saving.',
        })
      }
      saved = { ...current, ...payload, version: currentVersion + 1, updatedAt }
      db.programmes[existingIdx] = saved
    } else {
      saved = {
        id: payload.id || makeId('crs'),
        topic: payload.topic || 'Web',
        format: payload.format || 'Live online',
        level: payload.level || 'Beginner',
        intakeStatus: payload.intakeStatus || 'Coming Soon',
        visibility: payload.visibility || 'Draft',
        learningOutcomes: payload.learningOutcomes || [],
        curriculum: payload.curriculum || [],
        ...payload,
        version: 1,
        updatedAt,
      }
      db.programmes.unshift(saved)
    }
    pushActivity(
      db,
      saved.title,
      activityLabel || (saved.visibility === 'Published' ? 'Published' : 'Draft updated'),
    )
    saveDb(db)
    return saved
  },

  archiveCourse(id) {
    const db = loadDb()
    const item = db.programmes.find((c) => c.id === id)
    if (item) {
      item.visibility = 'Archived'
      item.version = Number(item.version || 1) + 1
      item.updatedAt = todayDisplay()
      pushActivity(db, item.title, 'Archived')
      saveDb(db)
    }
    return db
  },

  // Events
  upsertEvent(payload, { activityLabel } = {}) {
    const db = loadDb()
    const updatedAt = todayDisplay()
    const idx = db.events.findIndex((e) => e.id === payload.id)
    let saved
    if (idx >= 0) {
      const current = db.events[idx]
      saved = { ...current, ...payload, version: Number(current.version || 1) + 1, updatedAt }
      db.events[idx] = saved
    } else {
      saved = {
        id: payload.id || makeId('evt'),
        type: payload.type || 'Workshop',
        status: payload.status || 'Planned',
        visibility: payload.visibility || 'Draft',
        shortDate: payload.shortDate || 'TBD',
        ...payload,
        version: 1,
        updatedAt,
      }
      db.events.unshift(saved)
    }
    pushActivity(
      db,
      saved.title,
      activityLabel || (saved.visibility === 'Published' ? 'Published' : 'Draft updated'),
    )
    saveDb(db)
    return saved
  },

  archiveEvent(id) {
    const db = loadDb()
    const item = db.events.find((e) => e.id === id)
    if (item) {
      item.visibility = 'Archived'
      item.updatedAt = todayDisplay()
      pushActivity(db, item.title, 'Archived')
      saveDb(db)
    }
    return db
  },

  // Projects / Case studies
  upsertProject(payload, { activityLabel } = {}) {
    const db = loadDb()
    const updatedAt = todayDisplay()
    const idx = db.projects.findIndex((p) => p.id === payload.id)
    let saved
    if (idx >= 0) {
      const current = db.projects[idx]
      saved = { ...current, ...payload, version: Number(current.version || 1) + 1, updatedAt }
      db.projects[idx] = saved
    } else {
      saved = {
        id: payload.id || makeId('prj'),
        disclosure: payload.disclosure || 'Illustrative case study',
        visibility: payload.visibility || 'Draft',
        snapshotRows: payload.snapshotRows || [
          { item: 'Core workflow', qty: '01', status: 'Active' },
        ],
        ...payload,
        version: 1,
        updatedAt,
      }
      db.projects.unshift(saved)
    }
    pushActivity(
      db,
      saved.name,
      activityLabel || (saved.visibility === 'Published' ? 'Published' : 'Draft updated'),
    )
    saveDb(db)
    return saved
  },

  archiveProject(id) {
    const db = loadDb()
    const item = db.projects.find((p) => p.id === id)
    if (item) {
      item.visibility = 'Archived'
      item.updatedAt = todayDisplay()
      pushActivity(db, item.name, 'Archived')
      saveDb(db)
    }
    return db
  },

  // Pages & Homepage
  updatePage(id, payload, { activityLabel } = {}) {
    const db = loadDb()
    const idx = db.pages.findIndex((p) => p.id === id)
    if (idx >= 0) {
      const current = db.pages[idx]
      db.pages[idx] = {
        ...current,
        ...payload,
        version: Number(current.version || 1) + 1,
        updatedAt: todayDisplay(),
      }
      pushActivity(db, db.pages[idx].title, activityLabel || 'Draft updated')
      saveDb(db)
      return db.pages[idx]
    }
    return null
  },

  addAnnouncement(payload) {
    const db = loadDb()
    const item = {
      id: makeId('ann'),
      title: payload.title,
      summary: payload.summary,
      visibility: payload.visibility || 'Published',
      version: 1,
      updatedAt: todayDisplay(),
    }
    db.announcements = [item, ...(db.announcements || [])]
    pushActivity(db, item.title, 'Announcement added')
    saveDb(db)
    return item
  },

  // Public Form Submissions (aligned with API v1 payloads & error codes)
  submitEnquiry(payload) {
    // SUB-05: Honeypot spam field — silently accept without storing
    if (payload.website && String(payload.website).trim() !== '') {
      return { status: 'RECEIVED', honeypot: true }
    }

    const db = loadDb()
    const typeLabel = ENQUIRY_TYPE_MAP[payload.type] || payload.type || 'General enquiry'
    const item = {
      id: makeId('enq'),
      subject: payload.subject || payload.service || typeLabel,
      type: typeLabel,
      typeEnum: payload.type || 'GENERAL',
      name: payload.name || payload.fullName,
      email: payload.email,
      organisation: payload.organisation || '',
      service: payload.service || '',
      serviceId: payload.serviceId || '',
      timeframe: payload.timeframe || '',
      budget: payload.budgetRange || payload.budget || '',
      message: payload.message || payload.brief || '',
      consentAccepted: Boolean(payload.consentAccepted ?? true),
      consentVersion: payload.consentVersion || DEFAULT_CONSENT.version,
      status: 'New',
      receivedAt: todayDisplay(),
      internalNotes: [],
    }
    db.enquiries.unshift(item)
    pushActivity(db, item.subject, 'Enquiry received')
    saveDb(db)
    return item
  },

  updateEnquiryStatus(id, status) {
    const db = loadDb()
    const item = db.enquiries.find((e) => e.id === id)
    if (item) {
      item.status = status
      pushActivity(db, item.subject, `Marked ${status}`)
      saveDb(db)
    }
    return item
  },

  addEnquiryNote(id, body, author = 'Administrator') {
    const db = loadDb()
    const item = db.enquiries.find((e) => e.id === id)
    if (item) {
      item.internalNotes = [
        ...(item.internalNotes || []),
        { id: makeId('note'), body, author, createdAt: todayDisplay() },
      ]
      saveDb(db)
    }
    return item
  },

  submitRegistration(payload) {
    // SUB-05: Honeypot spam field — same 201 shape without storing
    if (payload.website && String(payload.website).trim() !== '') {
      return { status: 'IN_REVIEW', message: 'Registration does not guarantee a place.' }
    }

    const db = loadDb()
    const course = db.programmes.find((c) => c.slug === payload.slug)
    if (course && (course.intakeStatus === 'Registration Closed' || course.intakeStatus === 'Completed')) {
      throw new ApiError({
        status: 409,
        code: 'REGISTRATION_CLOSED',
        detail: `${course.title} is not accepting registrations for this intake.`,
      })
    }
    if (course?.deadline) {
      const deadline = new Date(course.deadline)
      if (!Number.isNaN(deadline.getTime()) && deadline.getTime() < Date.now()) {
        throw new ApiError({
          status: 409,
          code: 'REGISTRATION_CLOSED',
          detail: 'The registration deadline for this programme has passed.',
        })
      }
    }

    const normalizedEmail = String(payload.email || '').trim().toLowerCase()
    const duplicate = db.registrations.find(
      (r) => r.slug === payload.slug && String(r.applicantEmail || '').trim().toLowerCase() === normalizedEmail,
    )
    if (duplicate) {
      throw new ApiError({
        status: 409,
        code: 'DUPLICATE_REGISTRATION',
        detail: 'A registration with this email already exists for this programme.',
        errors: [{ field: 'email', message: 'You have already registered with this email address.' }],
      })
    }

    const item = {
      id: makeId('reg'),
      title: payload.title || course?.title || payload.slug,
      slug: payload.slug,
      type: payload.type || 'Course registration',
      applicantName: payload.fullName,
      applicantEmail: payload.email,
      experience: payload.experience || 'Not specified',
      notes: payload.goals || payload.notes || '',
      consentAccepted: Boolean(payload.consentAccepted ?? true),
      consentVersion: payload.consentVersion || DEFAULT_CONSENT.version,
      status: 'In Review',
      receivedAt: todayDisplay(),
      internalNotes: [],
    }
    db.registrations.unshift(item)
    pushActivity(db, item.title, 'Registration received')
    saveDb(db)
    return {
      status: 'IN_REVIEW',
      message: 'Registration does not guarantee a place.',
      record: item,
    }
  },

  updateRegistrationStatus(id, status) {
    const db = loadDb()
    const item = db.registrations.find((r) => r.id === id)
    if (item) {
      item.status = status
      pushActivity(db, item.title, `Registration ${status}`)
      saveDb(db)
    }
    return item
  },

  addRegistrationNote(id, body, author = 'Administrator') {
    const db = loadDb()
    const item = db.registrations.find((r) => r.id === id)
    if (item) {
      item.internalNotes = [
        ...(item.internalNotes || []),
        { id: makeId('note'), body, author, createdAt: todayDisplay() },
      ]
      saveDb(db)
    }
    return item
  },

  // Media library
  addMediaItem(payload) {
    const db = loadDb()
    const item = {
      id: makeId('med'),
      name: payload.name || 'Uploaded image',
      altText: payload.altText || '',
      dimensions: payload.dimensions || 'Custom upload',
      meta: 'Uploaded asset',
      url: payload.url || '/studio-collaboration.svg',
      usedOn: payload.usedOn || 'Not assigned yet',
      inUse: false,
    }
    db.media.unshift(item)
    pushActivity(db, item.name, 'Media uploaded')
    saveDb(db)
    return item
  },

  updateMediaItem(id, payload) {
    const db = loadDb()
    const item = db.media.find((m) => m.id === id)
    if (item) {
      Object.assign(item, payload)
      pushActivity(db, item.name, 'Media details updated')
      saveDb(db)
    }
    return item
  },
}
