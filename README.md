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
2. Copy `.env.example` to `.env`; point `DATABASE_URL` at the Aiven `KMJ-Website` database and add a random `AUTH_SECRET`. This Aiven server preserves database-name case. The Aiven CA certificate is stored at `certs/aiven-ca.pem` and referenced by `DATABASE_CA_CERT_PATH`.
3. Run `npm install`.
4. Run `npm run db:generate`, `npm run db:deploy` and `npm run dev`.
5. Open `http://localhost:3000/en` or `http://localhost:3000/ml`.

The public website works without database-backed content. Admin access at `/admin` requires an account. To create the first Super Admin, set `CMS_BOOTSTRAP_ADMIN_USERNAME`, an 11+ character `CMS_BOOTSTRAP_ADMIN_PASSWORD`, and optionally `CMS_BOOTSTRAP_ADMIN_NAME` in the ignored `.env` file, then run `npm run db:admin:create`; remove those bootstrap values after creation. Admins can sign in with username or email. Content records are stored in MySQL, with server-side session and role checks; only Super Admins can publish, and Reviewers can approve submissions. Published bilingual content is served from a public-only API. Contact form submissions, media upload, user administration, settings and the other CMS modules still need their own server-backed workflows.

## Before production

This repository is not yet a complete production CMS deployment. Before publishing, the organisation must provide verified copy, brand assets, approved leadership details, statistics, addresses, consented photography and contact channels. Configure Auth.js secrets and create the initial Super Admin. Add persistent rate limiting, configure R2 uploads with MIME/size validation and signed URLs, add rich-text sanitisation, and finish database-backed contact, media, user, settings, and remaining module workflows. Keep the admin behind access control until those services are complete.

## Database

`prisma/schema.prisma` targets MySQL and defines users and roles, bilingual content fields, publication workflow, approved district listings, media metadata, homepage sections, enquiries and audit records. The Aiven `KMJ-Website` target uses the CA certificate at `certs/aiven-ca.pem`; run `npm run db:deploy` to apply checked-in migrations and `npm run db:seed` to add unapproved district placeholders. Use `npm run db:migrate` only for local development schema changes.

## Routes

Public routes are prefixed with `/en` and `/ml`. The language switch preserves the active route. Main page templates cover about, history, leadership, initiatives, news, events, galleries, organisations, district directory, downloads, contact, privacy, terms, search, and localized detail routes. The shared footer provides the `/admin` Content Studio preview link; the admin view also links back to the public site.
