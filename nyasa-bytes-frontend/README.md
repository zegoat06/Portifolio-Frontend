# Nyasa Bytes Frontend

React + Vite monorepo for the **Nyasa Bytes** public website and **Admin Content Studio**. The apps have separate entrypoints and production builds, share the frontend API/design system code, and are served on separate hosts behind one reverse proxy.

## Tech Stack
- React 19
- Vite 5
- React Router DOM 7
- TanStack React Query 5
- Plain CSS design-token architecture (`Space Grotesk` + `Inter`)

## Apps and development
```bash
npm install
npm run dev:public   # http://localhost:5173
npm run dev:admin    # http://localhost:5174/admin/sign-in
npm run build:public # Build only the public website into dist/public
npm run build:admin  # Build only the Content Studio into dist/admin
npm run build       # Build both apps independently
npm run preview:public # Preview the public build on port 4173
npm run preview:admin  # Preview the admin build on port 4174
npm run lint     # Run oxlint checks
```

The source is split by application:
- `apps/public/src/` contains the public site entrypoint, routes, layouts, and public pages.
- `apps/admin/src/` contains the Content Studio entrypoint, routes, layouts, and admin pages.
- `packages/shared/src/` contains shared API clients, app state, hooks, utilities, design tokens, and common components.

The public build does not import Studio route components. The apps can be developed, built, and deployed independently while using one shared source of common functionality.

## Production routing

The included [Nginx configuration](./deploy/nginx/nyasa-bytes.conf) routes:
- `https://nyasabytes.com` and `https://www.nyasabytes.com` to `/srv/nyasa-bytes/public`.
- `https://studio.nyasabytes.com` to `/srv/nyasa-bytes/admin`.
- `/api/v1/*` on both hosts to the Spring Boot API at `127.0.0.1:8080`.
- Legacy `/admin/*` paths on the public host to the Studio subdomain.

After `npm run build`, deploy the contents of `dist/public` and `dist/admin` to those respective directories. Configure DNS for the public and Studio hosts, and provision a TLS certificate that covers both the apex/www hostnames and `studio.nyasabytes.com` at the certificate paths used in the Nginx file before enabling the config. The API remains same-origin with each app through the reverse proxy; the Studio session cookie should be host-only and Secure/HttpOnly.

For local development, the Studio's “View public site” link and sign-in logo use `http://localhost:5173`. Set `VITE_PUBLIC_SITE_URL` in the deployment environment if the public domain differs.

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

### Admin Content Studio (`studio.nyasabytes.com`)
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
  - `VITE_PUBLIC_SITE_URL=https://nyasabytes.com` (used by Studio links back to the public site).
- **API layer**:
  - `packages/shared/src/api/httpClient.js` — `credentials: 'include'` cookie sessions, automatic CSRF token retrieval (`GET /api/v1/auth/csrf`), Spring `ProblemDetail` error parsing (`status`, `code`, `detail`, `errors[]`), and CSV download helper.
  - `packages/shared/src/api/endpoints.js` — Complete endpoint map for `/public`, `/auth`, and `/studio` (`services`, `service-categories`, `projects`, `programmes`, `instructors`, `events`, `initiatives`, `pages`, `announcements`, `registrations`, `enquiries`, `media`, `staff`, `enquiry-routing`, `settings`, `audit`, `email-failures`, `privacy-requests`).
  - `packages/shared/src/api/nyasaApi.js` — Ready-to-use `publicApi`, `authApi`, `studioContentApi`, `studioOpsApi`, and `studioAdminApi`.
- **Submission contracts**:
  - Contact & project enquiries include `type` enum (`GENERAL`, `SOFTWARE_PROJECT`, `TRAINING`, `WORKSHOP`, `COLLABORATION`), `consentAccepted`, `consentVersion`, and hidden `website` honeypot spam field (SUB-05).
  - Course registrations send `{ fullName, email, experience, goals, consentAccepted, consentVersion, website }` and handle `409 REGISTRATION_CLOSED` and `409 DUPLICATE_REGISTRATION`.

All edits in mock mode persist in `localStorage` and update the public website immediately. Use **Reset demo data** from the top-right account menu to restore sample seed records.
