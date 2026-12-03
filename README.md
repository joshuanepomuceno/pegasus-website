# Pegasus Systems — corporate website

The corporate website MVP for Pegasus Systems Corp., built from the *Pegasus Systems Corp. Corporate Website Development Brief v1.0*.

**Status: private preview.** Search indexing is off and the contact form is disabled until the [launch gates](#launch-gates) are cleared.

## Stack

- Next.js 16 (App Router, Cache Components, Partial Prefetching). Pages are prerendered as static content.
- TypeScript (strict), Tailwind CSS v4, Plus Jakarta Sans (self-hosted by `next/font/google` at build time) and Geist Mono
- Zod for validation (shared by the client and the server), Lucide icons
- Vitest and Testing Library for unit and component tests; Playwright and axe-core for end-to-end and accessibility tests
- Built for Vercel. Inquiries for the private `/admin` inbox are stored in Upstash Redis or Postgres (e.g. Neon). No CMS.

## Getting started

```bash
npm install
cp .env.example .env.local   # optional; every value has a safe default
npm run dev                  # http://localhost:3000
```

Requires Node.js 22.12 or later.

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve the build |
| `npm run lint` | ESLint (Next.js core-web-vitals and TypeScript rules) |
| `npm run typecheck` | Generates route types, then runs `tsc --noEmit` |
| `npm test` | Vitest unit and component tests |
| `npm run test:e2e` | Playwright tests against the production build (run `npm run build` first) |
| `npm run check` | All of the above, in order |

`tests/unit/redis-url.integration.test.ts` runs only when `REDIS_TEST_URL` points at a disposable Redis (it flushes the database).

Playwright uses the Chromium installed by `npx playwright install chromium` (CI) or the one already on the machine.

## Project structure

```text
src/
  app/                    Routes: /, /about, /products, /products/{tarapickle,olympus,ares,hephaestus,hermes},
                          /solutions, /contact, /privacy, /api/contact,
                          /admin (private: inquiry inbox and sales admin), /r, /connect, /card (sales rep links),
                          plus sitemap.ts, robots.ts, opengraph-image.tsx, icon.svg, favicon.ico, apple-icon.png and not-found.tsx
  components/
    layout/               Header (accessible dropdown and mobile menu), footer, logo
    sections/             Hero visual, product cards and pages, feature grids, CTA banner
    contact/              Contact form (client component)
    admin/                Inquiry inbox labels and delete confirmation
    sales/                Sales rep profile, editor and copy-link button
    ui/                   Buttons, sections, badges, page header
  content/                ← edit copy and settings here
    company.ts            Name, brand mode, mission and values, navigation, feature flags, verified contact and social links
    products.ts           Product status, copy, capabilities and accents
    capabilities.ts       Capabilities, approach, engagement areas and principles
    privacy.ts            Privacy notice approval gate and approved text
    leadership.ts         Internal only (server-only; hidden behind a feature flag)
  lib/
    site.ts               Site URL, indexing switch, public entity name
    validation.ts         Zod schema for the contact form, interest options
    contact.ts            Contact gating, delivery (database and/or Resend email) and the submission handler
    inquiries.ts          Inquiry storage: Redis or Postgres (table created automatically; see db/schema.sql)
    redis.ts              Redis client: REDIS_URL connection or Upstash REST (rate limiting and inquiry storage)
    admin-auth.ts         Admin password check (HTTP Basic, used by src/proxy.ts)
    admin-session.ts      Re-checks the admin password inside pages and server actions
    rate-limit.ts         Redis rate limiter, with an in-memory fallback
    sales*.ts             Sales rep links, tokens, statistics and rep storage
tests/unit, tests/e2e
```

## Editing content

All public copy and switches live in `src/content/`. Common tasks:

- **Switch to the Pegasus Labs brand** (after approval): set `brandMode` in `company.ts` to `"pegasus-labs"`.
- **Use the legal name**: once SEC/BIR registration is verified, set `legalNameVerified: true`. The footer copyright and the structured data then use "Pegasus Systems Corp.".
- **Publish a contact email or social profiles**: add only verified values to `publicEmail` and `socialLinks`. When they are empty, nothing is rendered.
- **Change product status**: edit `status` in `products.ts` (`initiative`, `early-access` or `available`). Never add pricing, release dates, customer counts or app store links that have not been confirmed.
- **Show leadership**: get consent from each person, verify their role, then set `featureFlags.showLeadership: true`.
- **Update the logo**: the mark is vector SVG in `public/brand/` (`pegasus-mark.svg`, plus `pegasus-mark-on-dark.svg` with white in place of charcoal), traced from the supplied PNGs kept alongside it. `src/app/icon.svg` is a copy of the mark; regenerate `src/app/favicon.ico` and `src/app/apple-icon.png` from it if the mark changes.

## Environment variables

See `.env.example`. Never commit real values.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical origin. Falls back to Vercel's production URL. |
| `SITE_INDEXING` | `true` allows indexing. Previews (`VERCEL_ENV=preview`) are always noindex. |
| `CONTACT_FORM_ENABLED` | Master switch for the inquiry form |
| `DATABASE_URL` (or `POSTGRES_URL`) | Optional Postgres database for inquiries (used instead of Redis when set) |
| `ADMIN_PASSWORD` | Password for everything under `/admin` (12+ characters; the browser asks for it, any username). `SALES_ADMIN_PASSWORD` is accepted as an older name. Unset = admin off. |
| `CONTACT_FROM_EMAIL` / `CONTACT_TO_EMAIL` | Optional email notifications: verified sender address; monitored inbox(es) |
| `EMAIL_API_KEY` | Resend API key (server-only) |
| `REDIS_URL` | Redis store connected in Vercel → Storage. Used for rate limiting, inquiry storage (when there is no Postgres) and sales rep statistics. |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (or `KV_REST_API_URL` / `KV_REST_API_TOKEN`) | Alternative Redis access, used only when `REDIS_URL` is unset |
| `SALES_LINK_SECRET` | Signs sales rep links and the attribution cookie (server-only, 32+ characters). Unset = rep links disabled. |

The values are read at build time for the static pages, so **redeploy after changing them**.

## Contact workflow

Visitors choose **Request a quote** or **Ask a question**. Product pages, the Solutions page and the closing banners link to `/contact?interest=<product>&type=quote`, which preselects both.

The form is enabled only when all of these are true:
1. `CONTACT_FORM_ENABLED=true`
2. At least one delivery is configured: a database (Redis or `DATABASE_URL`), and/or `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` and `EMAIL_API_KEY`
3. `privacy.approved` is `true` in `src/content/privacy.ts` and the notice has no `[TO CONFIRM]` placeholders left

Until then, `/contact` shows a truthful "not open yet" notice and `POST /api/contact` returns `503`.

When enabled, the form works as follows:
- **Validation**: Zod checks every field on the client and again on the server. The body is limited to 16 KB and must be JSON.
- **Interest preselection**: `?interest=` is preselected only if it matches an allowed value.
- **Spam and abuse**: a honeypot field silently drops bots. Rate limiting allows 5 submissions per 10 minutes per client, and client IPs are hashed.
- **Storage**: with a database, each inquiry is saved first (request type, name, email, organization, size, topic, message, status). IP addresses are not stored. If both a database and email are configured, a failed email does not lose the inquiry.
- **Confirmation**: the success message appears only after the inquiry is saved (or, without a database, after the email provider accepts it).
- **Logging**: only the provider's status code is logged. Message bodies are never logged.

To change provider, replace `createResendSender` in `src/lib/contact.ts`.

### Reading inquiries (`/admin/inquiries`)

1. Connect a database in Vercel → your project → **Storage**. Either:
   - **Redis** (for example Upstash; also used for rate limiting and sales statistics): connecting it sets `REDIS_URL`. In the Upstash console, keep **Eviction** turned off so inquiries are never dropped. Each inquiry is a JSON value at `inquiry:<id>`, indexed by the sorted sets `inquiries:all` and `inquiries:status:<status>`.
   - **Postgres** (for example Neon): connecting it sets `DATABASE_URL`. The `inquiries` table is created on the first submission. Postgres is used if both are connected.
2. Set `ADMIN_PASSWORD` (12+ characters), then redeploy. `SALES_ADMIN_PASSWORD` still works for older setups.
3. Open `https://<your-domain>/admin`. The browser asks for the password (any username). Choose **Inquiries** to see them newest first, filter by status, read one, reply by email, mark it **New**, **Replied** or **Closed**, or delete it (for example, when someone asks for their data to be erased). Inquiries that came through a sales rep's link show the rep.

`/admin` uses HTTP Basic sign-in through `src/proxy.ts`, and every page and action checks the password again. It is noindex, uncached, blocked in `robots.txt` and left out of the sitemap. To sign out, close the browser.

## Sales rep links (QR / NFC)

Each sales rep has a private link that customers open by scanning the rep's QR code or tapping an NFC card. No database is used.

**How it works**
1. `/r/<token>?via=qr|nfc|link` checks the token. It then sets a signed, HttpOnly, 24-hour cookie (`pg_rep`) and redirects to `/connect`, so the token doesn't stay in the address bar.
2. `/connect` shows the rep's profile, Call / Email / Viber buttons, **Save contact** (`/connect/vcard`), the rep's call to action and the inquiry form. Without a valid session it shows an "expired link" notice.
3. Inquiries sent within the 24 hours, from `/connect` or `/contact`, are tagged `· via <rep>` with a "Sales rep" line. They go to the rep's `notifyEmail`, with `CONTACT_TO_EMAIL` copied. The rep is read only from the signed cookie, never from the form.
4. `/card/<token>` is the rep's own **My card** page: a large QR code, Copy/Share link and the NFC link.

These routes are excluded from robots.txt and send `noindex` and `no-referrer` headers. Tokens are HMACs of the rep's id and `linkVersion`, so no secrets are stored in the repository.

**Setup:** generate `SALES_LINK_SECRET` (see `.env.example`) and set it in Vercel and in `.env.local`. Set `NEXT_PUBLIC_SITE_URL` to the production domain in `.env.local` before printing links.

**Manage reps on `/admin/sales` (with Redis).** The admin page has **Add rep** and **Edit** for each rep. From there you can change details, the call to action and where inquiries go; upload a photo (cropped and resized to 400×400 on the device and stored in Redis); switch a rep on or off; **Issue a new link** for a lost phone or card; and delete a rep. Changes go live immediately, with no redeploy, and appear under "Recent changes". Reps are stored in Redis (`sales:reps`). The first time, Redis is filled from `src/content/sales-reps.ts`, and after that the file is not used. Every save is checked against the same rules as the file, and each action checks the admin password again.

**Add a rep without Redis:** follow the steps at the top of `src/content/sales-reps.ts`. Optionally add a photo to `public/sales/`, then add an entry and deploy. Run `npm run sales:links` and send the rep their **My card** link.

**Revoke a lost or leaked link:** increase the rep's `linkVersion` and deploy. To disable a rep, set `active: false`. Rotating `SALES_LINK_SECRET` revokes every rep's links at once.

**Statistics (`/admin/sales`):** with `REDIS_URL` and `ADMIN_PASSWORD` set, the site counts per rep, per day (Philippine time): scans (QR, NFC, link), page views, contacts saved and inquiries sent. It stores counts only, never customer details, and keeps them for 400 days. The page has a 7/30/90-day view and links to each rep's **My card**, so you don't need to run `npm run sales:links`. It uses HTTP Basic sign-in through `src/proxy.ts`, and the page checks the password again. If Redis is down, visits and inquiries still work; the statistics just skip, and the contact form returns 503 while its rate limiter is unavailable.

To test against a real Redis locally, run `redis-server` and then `REDIS_TEST_URL=redis://localhost:6379/15 npm test` and `E2E_REDIS_URL=redis://localhost:6379/14 npm run test:e2e`. These commands empty the database numbers they use.

The inquiry form on `/connect` follows the same launch gates as `/contact`. Until it opens, the page offers the rep's email instead. The draft privacy notice covers rep attribution (see `src/content/privacy.ts`).

## Deployment (Vercel and Cloudflare)

1. Import the GitHub repository into Vercel. The framework preset is Next.js and no build settings are needed.
2. Deploy a **preview** and review the copy, brand, product statuses and legal pages with the founders. Previews are always noindex.
3. Add the approved domain in Vercel. In Cloudflare, create **exactly** the DNS records Vercel shows. Keep the existing MX, SPF, DKIM and DMARC records. Use DNS-only (grey cloud) while Vercel verifies the domain and issues the certificate.
4. Set `NEXT_PUBLIC_SITE_URL` to the canonical origin. Redirect the non-canonical host in Vercel's domain settings.
5. Configure contact delivery: connect Redis or Postgres and set the admin variables (and, optionally, verify a sending domain with Resend for email alerts). Approve the privacy notice, then send a real test inquiry and confirm it appears in `/admin` before announcing.
6. Set `SITE_INDEXING=true` for Production only, redeploy, then check `/robots.txt`, `/sitemap.xml`, canonical tags, mobile layout and the contact flow.

**Rollback:** in Vercel → Deployments, choose the last good deployment and click *Promote to Production* (instant rollback). To take the form offline immediately, set `CONTACT_FORM_ENABLED=false` and redeploy.

**Maintenance:** run `npm outdated` monthly and update in a branch with `npm run check`. Review the content files whenever a product's status changes.

## Launch gates

These are tracked internally and are not shown as placeholder content on the site:

- [ ] Registered legal name and SEC/BIR status (`legalNameVerified`)
- [ ] Pegasus Systems vs Pegasus Labs brand (`brandMode`)
- [ ] Approved logo and palette (the winged-horse mark and charcoal/slate/teal/silver palette are in; the Hephaestus accent is provisional)
- [ ] Actual domain and monitored contact inbox
- [ ] Approved service offerings on `/solutions`, plus employment/IP conflict safeguards
- [ ] Current status of every product (TaraPickle, Olympus, Ares, Hephaestus, Hermes); provisional accents for the Pegasus business products; real product screenshots (current previews are labelled illustrations)
- [ ] Leadership publication consent
- [ ] Privacy notice: a draft is in `src/content/privacy.ts` (readable copy: `docs/privacy-notice-draft.md`, regenerated with `npm run privacy:draft`). Resolve every `[TO CONFIRM]` item, have it reviewed under the Data Privacy Act of 2012 (RA 10173), then set `approved: true`. The form and the full notice stay hidden while any placeholder remains.
- [ ] Optional `/terms` (`featureFlags.showTerms`; the page is not built yet)

Accessibility (WCAG 2.2 AA) and performance figures are implementation targets verified by automated tooling. They are not certifications.
