# People’s Coalition of Canada (`canadianpeople.org`)

Production-ready advocacy/editorial platform built with Next.js, Prisma, and PostgreSQL.

## Stack
- Next.js 16 + TypeScript + App Router
- Tailwind CSS + reusable UI primitives
- Prisma ORM + PostgreSQL
- NextAuth (credentials) for admin auth
- TipTap rich text editor
- Server Actions + Zod validation

## Setup
1. Install dependencies:
   - `npm install`
2. Configure env:
   - `cp .env.example .env.local`
   - Update `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`
   - For subscriber email notifications, also set:
     - `SMTP_HOST`
     - `SMTP_PORT` (e.g. `587`)
     - `SMTP_SECURE` (`true` for SMTPS, otherwise `false`)
     - `SMTP_USER` and `SMTP_PASS` (if auth is required)
     - `EMAIL_FROM` (sender address used for newsletter notifications)
3. Generate database schema:
   - `npm run db:push`
4. Seed data:
   - `npm run db:seed`
5. Run dev server:
   - `npm run dev`

## Admin Login (Development)
- Admin: `admin@canadianpeople.org` / `DevAdmin!2026` (single account; all CMS actions require this role)
- Login URL: `/admin/login`

## Scripts
- `npm run dev` – start local dev
- `npm run build` – production build
- `npm run start` – run production server
- `npm run db:push` – sync Prisma schema
- `npm run db:seed` – seed demo content

## Deployment (Vercel + Neon/Supabase)
1. Create managed Postgres database (Neon/Supabase).
2. Set environment variables in Vercel:
   - `DATABASE_URL`
   - `AUTH_SECRET`
   - `NEXT_PUBLIC_SITE_URL`
3. Deploy app from main branch.
4. Run `npm run db:push` and `npm run db:seed` once against production DB (or migration workflow).

## Storage: Local to Cloud
Current uploads use local disk (`public/uploads`) for development.
To migrate to S3/Cloudinary:
1. Replace `saveLocalUpload` implementation in `src/lib/storage.ts`.
2. Keep same return shape (`{ url/path, filename, size }`).
3. Update `STORAGE_DRIVER` and cloud credentials in env.

## Donation Integrations
Current Donate page uses external link placeholder.
To add Stripe or other providers:
1. Add checkout API route/server action.
2. Store donation sessions/events in DB if needed.
3. Connect webhook for payment confirmations.
4. Replace CTA on `/donate` and campaign CTAs.

## Newsletter Provider Integrations
Current setup stores subscribers in DB (`NewsletterSubscriber`) and can email all subscribed users automatically whenever a post is newly published (draft -> published transition, or create as published).
To connect Mailchimp / ConvertKit / Brevo:
1. Add provider adapter inside `submitNewsletter` action.
2. Send successful signups to external provider API.
3. Preserve local DB write as source of truth/audit trail.

## SEO Features
- Dynamic metadata on key pages
- `sitemap.xml` via `src/app/sitemap.ts`
- `robots.txt` via `src/app/robots.ts`
- Article JSON-LD structured data

## Accessibility Notes
- Semantic regions and headings
- Keyboard-friendly navigation and focus styles
- Form labels + status messaging
- Contrast-safe token palette
