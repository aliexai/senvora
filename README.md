# SENVORA Technologies — Corporate Website & Admin Dashboard

A production-ready corporate portfolio site with a fully functional, session-protected admin
dashboard. Built with **Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion +
Drizzle ORM + PostgreSQL**.

Brand: **SENVORA TECHNOLOGIES — Secure. Build. Innovate.**
Palette: Cyan `#00C9E8` · Deep Navy `#101827` · White `#FFFFFF` · Light `#F4F8FC`.

---

## 1. Features

**Public website** — Home, About Us, Services (+ 6 detail pages), Projects portfolio with
category filtering, dynamic project detail pages with image gallery lightbox, Our Process,
Contact with a working enquiry form, sticky navigation, mobile menu, SEO metadata, XML
sitemap, robots.txt, Open Graph tags, 404 page, reduced-motion support.

**Admin dashboard** (`/admin`) — email/password login with signed httpOnly session cookies,
rate limiting, forgot-password reset flow, secure logout.

| Area | Capabilities |
| --- | --- |
| Dashboard | Total / published / draft projects, services, unread inquiries, recent activity, quick actions |
| Projects | Create, edit, delete, publish/unpublish, feature, mark sample/real, categories, dates, technologies, key features, SEO, video + project links |
| Images | Real uploads from your computer (JPG/JPEG/PNG/WEBP, 5 MB max, magic-byte validated), progress bars, preview, delete, cover selection, gallery reordering |
| Services | Add, edit, delete, icon, image, features, publish/hide, reorder |
| Content | Homepage hero, About (mission/vision/values/expertise/trust), Why choose us, Working process, CTA, footer, portfolio intro |
| Inquiries | Read, mark read/replied, reply by email/WhatsApp, delete |
| Settings | Admin name/email, change password, contact details, social links, SEO, logo/favicon, contact-form toggle, **CEO profile** (photo, bio, quote, expertise, LinkedIn, show/hide) |

---

## 2. Local setup

```bash
npm install
cp .env.example .env      # then edit the values
npx drizzle-kit push      # create the tables
npx tsx scripts/seed.ts   # optional — the app also auto-seeds on first request
npm run dev
```

Open http://localhost:3000 for the site and http://localhost:3000/admin for the dashboard.

### Admin credentials

`ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env` are used **only** to create the admin row the first
time the database is seeded. There is no hardcoded default password anywhere in the codebase.
If those variables are missing, the seed generates a random password and prints it once to the
console.

Change the password immediately after first sign-in: **Admin → Settings → Change password**.

---

## 3. Environment variables

See [`.env.example`](.env.example).
For local development, copy it to `.env.local` and set `DATABASE_URL` to your PostgreSQL
connection URI. Supabase publishable/secret API keys are not PostgreSQL connection strings.

| Key | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `SUPABASE_URL` | Supabase project URL for image storage |
| `SUPABASE_SECRET_KEY` | Server-only key used to upload public website images |
| `DIRECT_URL` | Direct/session-pooler URI used by Drizzle Kit for schema changes |
| `SUPABASE_STORAGE_BUCKET` | Existing public Storage bucket (default: `senvora-uploads`) |
| `SESSION_SECRET` | Signs the admin session JWT (min 16 chars) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Bootstrap admin account (seed only) |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin for sitemap/robots/OG |

---

## 4. Data model (Drizzle / PostgreSQL)

`admins` · `project_categories` · `projects` · `project_images` · `services` ·
`site_content` · `inquiries` · `site_settings`

Foreign keys: `projects.category_id → project_categories.id` (ON DELETE SET NULL),
`project_images.project_id → projects.id` (ON DELETE CASCADE).

Access control is enforced in the data layer, not the UI:

* every admin server action calls `requireAdmin()` and rejects unauthenticated requests;
* upload endpoints verify the session cookie before storing any image;
* public queries only read `status = 'published'` projects and `published = true` services;
* anyone may `POST /api/contact` to submit an enquiry (validated, size-limited, rate-limited
  login, magic-byte file validation, no secret ever shipped to the client bundle).

---

## 5. Image storage

On Vercel, uploads are stored in the configured public Supabase Storage bucket so files persist
across serverless invocations and deployments. Create the bucket (default `senvora-uploads`) in
Supabase Storage, mark it public, and set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in the
Vercel project environment. Never expose the service-role key to browser code. Local development
without storage credentials uses the `uploads/` directory and `GET /api/files/<name>`. Allowed:
JPG, JPEG, PNG, WEBP ≤ 5 MB. Files are validated by declared MIME type and magic bytes.

Brand imagery (hero, about, service and project sample shots) lives in `public/images/`.

---

## 6. Deployment

For Vercel, add `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`,
`SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `NEXT_PUBLIC_SITE_URL` to the project
environment. Use a Supabase PostgreSQL connection suitable for serverless hosting (the Supabase
pooler is recommended), and create the public image bucket described above.

Apply the database schema once before the first deployment, from a trusted environment with
`DATABASE_URL` set:

```bash
npx drizzle-kit push
```

Import the project into Vercel using the Next.js preset; Vercel runs the production build and
serves the app. For local or self-hosted deployment:

```bash
npm ci
npm run build
npm start
```

5. Sign in at `/admin`, change the password, then set your real contact details and company
   social links under **Settings**.
6. Manage the leadership profile at `/admin/ceo`. For HTTPS hosting, secure cookies are enabled
   automatically when `NODE_ENV=production`.

Reverse-proxy notes: forward `x-forwarded-for` so login rate limiting keys correctly.

---

## 7. Project structure

```
src/
  app/
    (site)/            # public pages: home, about, services, projects, process, contact
    admin/             # login + guarded panel (dashboard, projects, services, content,
                       # inquiries, settings) and server actions
    api/               # auth, contact, admin upload, file serving
    sitemap.ts robots.ts not-found.tsx
  components/          # site UI (navbar, footer, cards, gallery, CEO section) + admin UI
  db/                  # drizzle schema + idempotent seed
  lib/                 # session auth, site queries, admin types, upload helpers
scripts/seed.ts
public/images/         # generated brand imagery + favicon
uploads/               # runtime image uploads (created on demand)
```

---

## 8. Notes on content integrity

* Portfolio entries created before real case studies exist are flagged **sample/demo** and
  labelled as such on the public site. Uncheck “Sample entry” once a project is real.
* No client counts, awards, certifications or history are invented — every factual claim is
  editable from **Admin → Website content**.
* The CEO section is fully dynamic (`ceo.*` content keys). The portrait currently in use is a
  generated stand-in; replace it in **Admin → Settings → CEO profile** with the real photograph
  of Sajid Iqbal.
* The LinkedIn button only renders when a real profile URL has been entered — no URL is
  invented.
