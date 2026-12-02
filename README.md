# Pegasus Systems — corporate website

The corporate website MVP for Pegasus Systems Corp., built from the *Pegasus Systems Corp. Corporate Website Development Brief v1.0*.

**Status: private preview.** Search indexing is off and the contact form is disabled until the [launch gates](#launch-gates) are cleared.

## Stack

- Next.js 16 (App Router, Cache Components, Partial Prefetching). Pages are prerendered as static content.
- TypeScript (strict), Tailwind CSS v4, Plus Jakarta Sans (self-hosted by `next/font/google` at build time) and Geist Mono
- Zod for validation (shared by the client and the server), Lucide icons
- Vitest and Testing Library for unit and component tests; Playwright and axe-core for end-to-end and accessibility tests
- Built for Vercel. No database or CMS.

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

Playwright uses the Chromium installed by `npx playwright install chromium` (CI) or the one already on the machine.

## Project structure

```text
src/
  app/                    Routes: /, /about, /products, /products/{tarapickle,olympus,ares,hephaestus,hermes},
                          /solutions, /contact, /privacy, /api/contact,
                          plus sitemap.ts, robots.ts, opengraph-image.tsx, icon.png, apple-icon.png and not-found.tsx
  components/
    layout/               Header (accessible dropdown and mobile menu), footer, logo
    sections/             Hero visual, product cards and pages, feature grids, CTA banner
    contact/              Contact form (client component)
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
    contact.ts            Contact gating, email delivery (Resend) and the submission handler
    rate-limit.ts         Upstash Redis rate limiter, with an in-memory fallback
tests/unit, tests/e2e
```

## Editing content

All public copy and switches live in `src/content/`. Common tasks:

- **Switch to the Pegasus Labs brand** (after approval): set `brandMode` in `company.ts` to `"pegasus-labs"`.
- **Use the legal name**: once SEC/BIR registration is verified, set `legalNameVerified: true`. The footer copyright and the structured data then use "Pegasus Systems Corp.".
- **Publish a contact email or social profiles**: add only verified values to `publicEmail` and `socialLinks`. When they are empty, nothing is rendered.
- **Change product status**: edit `status` in `products.ts` (`initiative`, `early-access` or `available`). Never add pricing, release dates, customer counts or app store links that have not been confirmed.
- **Show leadership**: get consent from each person, verify their role, then set `featureFlags.showLeadership: true`.
- **Update the logo**: the mark is a PNG in `public/brand/` (`pegasus-icon.png`, plus `pegasus-icon-on-dark.png` for dark backgrounds). Swap those files, and regenerate `src/app/icon.png` and `src/app/apple-icon.png`. An SVG version would be sharper; when one exists, use it in `components/layout/logo.tsx`.

## Environment variables

See `.env.example`. Never commit real values.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical origin. Falls back to Vercel's production URL. |
| `SITE_INDEXING` | `true` allows indexing. Previews (`VERCEL_ENV=preview`) are always noindex. |
| `CONTACT_FORM_ENABLED` | Master switch for the inquiry form |
| `CONTACT_FROM_EMAIL` / `CONTACT_TO_EMAIL` | Verified sender address; monitored inbox(es) |
| `EMAIL_API_KEY` | Resend API key (server-only) |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Shared rate limiting (recommended in production) |

The values are read at build time for the static pages, so **redeploy after changing them**.

## Contact workflow

The form is enabled only when all of these are true:
1. `CONTACT_FORM_ENABLED=true`
2. `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` and `EMAIL_API_KEY` are set
3. `privacy.approved` is `true` in `src/content/privacy.ts`

Until then, `/contact` shows a truthful "not open yet" notice and `POST /api/contact` returns `503`.

When enabled, the form works as follows:
- **Validation**: Zod checks every field on the client and again on the server. The body is limited to 16 KB and must be JSON.
- **Interest preselection**: `?interest=` is preselected only if it matches an allowed value.
- **Spam and abuse**: a honeypot field silently drops bots. Rate limiting allows 5 submissions per 10 minutes per client, and client IPs are hashed.
- **Confirmation**: the success message appears only after the email provider accepts the message.
- **Logging**: only the provider's status code is logged. Message bodies are never logged.

To change provider, replace `createResendSender` in `src/lib/contact.ts`.

## Deployment (Vercel and Cloudflare)

1. Import the GitHub repository into Vercel. The framework preset is Next.js and no build settings are needed.
2. Deploy a **preview** and review the copy, brand, product statuses and legal pages with the founders. Previews are always noindex.
3. Add the approved domain in Vercel. In Cloudflare, create **exactly** the DNS records Vercel shows. Keep the existing MX, SPF, DKIM and DMARC records. Use DNS-only (grey cloud) while Vercel verifies the domain and issues the certificate.
4. Set `NEXT_PUBLIC_SITE_URL` to the canonical origin. Redirect the non-canonical host in Vercel's domain settings.
5. Configure contact delivery: verify the sending domain with Resend, set the variables, approve the privacy notice, then send a real test message before announcing.
6. Set `SITE_INDEXING=true` for Production only, redeploy, then check `/robots.txt`, `/sitemap.xml`, canonical tags, mobile layout and the contact flow.

**Rollback:** in Vercel → Deployments, choose the last good deployment and click *Promote to Production* (instant rollback). To take the form offline immediately, set `CONTACT_FORM_ENABLED=false` and redeploy.

**Maintenance:** run `npm outdated` monthly and update in a branch with `npm run check`. Review the content files whenever a product's status changes.

## Launch gates

These are tracked internally and are not shown as placeholder content on the site:

- [ ] Registered legal name and SEC/BIR status (`legalNameVerified`)
- [ ] Pegasus Systems vs Pegasus Labs brand (`brandMode`)
- [ ] Approved logo and palette (the winged-horse mark and charcoal/slate/teal/silver palette are in; a vector SVG of the mark is still needed; the Hephaestus accent is provisional)
- [ ] Actual domain and monitored contact inbox
- [ ] Approved service offerings on `/solutions`, plus employment/IP conflict safeguards
- [ ] Current status of every product (TaraPickle, Olympus, Ares, Hephaestus, Hermes); provisional accents for the Pegasus business products; real product screenshots (current previews are labelled illustrations)
- [ ] Leadership publication consent
- [ ] Privacy notice: controller, contact, retention and rights, reviewed under the Data Privacy Act of 2012 (RA 10173)
- [ ] Optional `/terms` (`featureFlags.showTerms`; the page is not built yet)

Accessibility (WCAG 2.2 AA) and performance figures are implementation targets verified by automated tooling. They are not certifications.
