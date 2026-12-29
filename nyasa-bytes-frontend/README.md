# Nyasa Bytes Frontend

Full React + Vite implementation of the **Nyasa Bytes** public website and **Admin Content Studio** based on the Nyasa Bytes design system.

## Tech Stack
- React 19
- Vite 5
- React Router DOM 7
- TanStack React Query 5
- Plain CSS design-token architecture (`Space Grotesk` + `Inter`)

## Scripts
```bash
npm install
npm run dev      # Start local dev server
npm run lint     # Run oxlint checks
npm run build    # Build production bundle
npm run preview  # Preview production build
```

## Routes Overview

### Public Website
- `/` — Home
- `/solutions` — Software services directory
- `/solutions/:slug` — Service detail
- `/academy` — Academy landing
- `/academy/catalogue` — Searchable & filterable course catalogue
- `/academy/catalogue/:slug` — Course detail
- `/academy/catalogue/:slug/register` — Course registration (or closed state)
- `/academy/catalogue/:slug/registered` — Registration received
- `/community` — Workshops & community initiatives
- `/community/:slug` — Event / initiative detail
- `/projects/:slug` — Case study (e.g. `/projects/stockroom`)
- `/about` — About Nyasa Bytes
- `/contact` — General contact form
- `/contact/project-enquiry` — Project enquiry form with inline validation
- `/contact/project-enquiry/received` — Enquiry confirmation

### Admin Content Studio
- `/admin/sign-in` — Staff sign-in (demo auth: any valid email & password; use `content@...` or `training@...` to preview role labels)
- `/admin` — Dashboard overview with live KPIs, activity log, and schedule
- `/admin/services` — Services management, categories, reorder tab, editor, publish confirmation, published view
- `/admin/training` — Training programmes & instructors management, course editor with curriculum builder
- `/admin/registrations` — Registrations inbox & status inspector
- `/admin/community` — Community events management & editor
- `/admin/projects` — Projects / case studies management & editor
- `/admin/content` — Website content pages, announcements, homepage editor, page content editor
- `/admin/preview/:type/:id` — Draft content preview frame
- `/admin/enquiries` — Enquiries inbox & status inspector
- `/admin/media` — Media library with upload and alternative text editing
- `/admin/settings` — Roles & permissions matrix and team invite flow

## Spring Boot API Integration (`/api/v1`)

This frontend is wired to the **Nyasa Bytes API Endpoint Design (v1)**:
- Copy `.env.example` to `.env.local` and set:
  - `VITE_API_MODE=live` to send requests to the Spring Boot backend (default `mock` uses `localStorage`).
  - `VITE_API_BASE_URL=/api/v1`
  - `VITE_BACKEND_ORIGIN=http://localhost:8080` (used by the Vite dev proxy in `vite.config.js`).
- **API layer**:
  - `src/api/httpClient.js` — `credentials: 'include'` cookie sessions, automatic CSRF token retrieval (`GET /api/v1/auth/csrf`), Spring `ProblemDetail` error parsing (`status`, `code`, `detail`, `errors[]`), and CSV download helper.
  - `src/api/endpoints.js` — Complete endpoint map for `/public`, `/auth`, and `/studio` (`services`, `service-categories`, `projects`, `programmes`, `instructors`, `events`, `initiatives`, `pages`, `announcements`, `registrations`, `enquiries`, `media`, `staff`, `enquiry-routing`, `settings`, `audit`, `email-failures`, `privacy-requests`).
  - `src/api/nyasaApi.js` — Ready-to-use `publicApi`, `authApi`, `studioContentApi`, `studioOpsApi`, and `studioAdminApi`.
- **Submission contracts**:
  - Contact & project enquiries include `type` enum (`GENERAL`, `SOFTWARE_PROJECT`, `TRAINING`, `WORKSHOP`, `COLLABORATION`), `consentAccepted`, `consentVersion`, and hidden `website` honeypot spam field (SUB-05).
  - Course registrations send `{ fullName, email, experience, goals, consentAccepted, consentVersion, website }` and handle `409 REGISTRATION_CLOSED` and `409 DUPLICATE_REGISTRATION`.

All edits in mock mode persist in `localStorage` and update the public website immediately. Use **Reset demo data** from the top-right account menu to restore sample seed records.
