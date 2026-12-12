# Kerala Muslim Jamaath — public website preview

A bilingual Next.js App Router foundation for the Kerala Muslim Jamaath public website and CMS concept. All editorial names, statistics, contact details and history remain clearly identified as placeholders until verified by the organisation.

## Stack

- Next.js App Router, React and TypeScript
- next-intl English / Malayalam routes (`/en`, `/ml`)
- Tailwind CSS 4 import pipeline and custom editorial design tokens
- Aiven MySQL / Prisma 7 schema for content, districts, roles, media, workflow and audit records
- Auth.js Credentials sign-in with database-backed roles for content editing
- Cloudflare R2 environment configuration reserved for deployment setup

## Run locally

1. Install Node.js 20.9 or newer and create an Aiven MySQL service/database.
2. Copy `.env.example` to `.env`; point `DATABASE_URL` at the Aiven `KMJ-Website` database and add a random `AUTH_SECRET`. This Aiven server preserves database-name case. The Aiven CA certificate is stored at `certs/aiven-ca.pem` and referenced by `DATABASE_CA_CERT_PATH`. `DB_CONNECTION_LIMIT` defaults to one per serverless instance to keep connection use modest on hosted MySQL; raise only if the database plan allows it.
3. Run `npm install`.
4. Run `npm run db:generate`, `npm run db:deploy` and `npm run dev`.
5. Open `http://localhost:3000/en` or `http://localhost:3000/ml`.

The public website reads its editable hero banners, announcements, homepage sections, initiatives, leadership cards, news, events, gallery items, associated organisations and publications from public `ContentRecord` rows. On the first authenticated visit to the Content Studio, missing website preview entries are inserted into MySQL as published, visibly marked samples; existing unedited sample rows are reconciled from draft/private to published/public so the status shown in the admin matches what visitors see. Editing a sample removes its sample marker and future bootstrap runs leave that content untouched. Replace sample copy and imagery with verified information before treating it as official. Admin access at `/admin` requires an account. To create the first Super Admin, set `CMS_BOOTSTRAP_ADMIN_USERNAME`, an 11+ character `CMS_BOOTSTRAP_ADMIN_PASSWORD`, and optionally `CMS_BOOTSTRAP_ADMIN_NAME` in the ignored `.env` file, then run `npm run db:admin:create`; remove those bootstrap values after creation. Admins can sign in with username or email. Content records, contact enquiries, district listings, user accounts, and audit events use separate MySQL tables and authenticated APIs. Only Super Admins can publish edited content; Reviewers can approve content and district details. Published content is served from a public-only API.

## Before production

This repository still needs production CMS work. Before publishing, the organisation must provide verified copy, brand assets, approved leadership details, statistics, addresses, consented photography and contact channels. Configure production `DATABASE_URL`, `AUTH_SECRET` and `AUTH_TRUST_HOST=true` in Vercel; do not set `AUTH_URL` to localhost. The Aiven CA certificate is bundled at `certs/aiven-ca.pem` and can be overridden with `DATABASE_CA_CERT_PATH`. The current editor stores bilingual text, image URLs, CTAs and publication state. Cloudflare R2 bulk uploads, rich-text sanitisation, scheduled publishing, and full homepage-section ordering/visibility still need implementation and configuration before claiming the entire CMS scope is complete.

## Database

`prisma/schema.prisma` targets MySQL and defines users and roles, bilingual content fields, publication workflow, approved district listings, media metadata, homepage sections, enquiries and audit records. The Aiven `KMJ-Website` target uses the CA certificate at `certs/aiven-ca.pem`; run `npm run db:deploy` to apply checked-in migrations and `npm run db:seed` to add unapproved district placeholders. Use `npm run db:migrate` only for local development schema changes.

## Routes

Public routes are prefixed with `/en` and `/ml`. The language switch preserves the active route. Main page templates cover about, history, leadership, initiatives, news, events, galleries, organisations, district directory, downloads, contact, privacy, terms, search, and localized detail routes. The shared footer provides the `/admin` Content Studio preview link; the admin view also links back to the public site.
