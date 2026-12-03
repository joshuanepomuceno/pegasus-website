import type { Interest } from "../lib/validation";

/**
 * Sales reps reachable through tap/scan links (`/r/<token>` → `/connect`).
 *
 * WHEN REDIS IS CONNECTED (REDIS_URL), reps are managed on /admin/sales and
 * stored in Redis; this file is only used once, to fill Redis the first
 * time. Edit reps on the admin page instead. The steps below apply only
 * to sites running without Redis.
 *
 * TO ADD A REP
 *   1. Optional: add a square photo (about 400×400 px, under 100 KB) to
 *      public/sales/<id>.jpg — it is also embedded in the downloaded vCard.
 *   2. Add an entry below. Every field is checked when the site builds.
 *   3. Commit and deploy.
 *   4. Run `npm run sales:links` to print the rep's customer link (for the
 *      QR code / NFC tag) and their private "My card" link.
 *
 * TO REVOKE A LOST OR LEAKED LINK: increase `linkVersion` by 1 and deploy.
 * The old link, old QR code and any open 24-hour sessions stop working.
 * Run `npm run sales:links` again for the new links.
 *
 * TO DISABLE A REP: set `active: false`.
 *
 * Launch gate: get each rep's consent before publishing their contact
 * details, and prefer work phone numbers and email addresses.
 */
export type SalesRep = {
  /** Permanent id (lowercase letters, numbers, hyphens). Used in links and inquiry tags — never change it. */
  id: string;
  /** Increase by 1 to invalidate this rep's current links. */
  linkVersion: number;
  active: boolean;

  // ---- Profile page and vCard ----
  firstName: string;
  lastName: string;
  title: string;
  /** Path under /public, e.g. "/sales/juan-delacruz.jpg". Omit to show initials. */
  photo?: string;
  /** Set by the admin editor when a photo is uploaded to Redis. Don't set by hand. */
  photoVersion?: number;
  /** International format, e.g. "+63 917 123 4567". */
  workPhone?: string;
  mobilePhone?: string;
  workEmail: string;
  /** Viber number in international format. Shown as a button on the page. */
  viber?: string;
  /** Short line shown on the page and saved in the contact's notes. */
  note?: string;

  // ---- Call to action ----
  cta: {
    headline: string;
    body?: string;
    button: string;
    /** Pre-selects the inquiry form's topic. */
    interest: Interest;
  };

  /**
   * Where this rep's tagged inquiries are sent. The main sales inbox
   * (CONTACT_TO_EMAIL) is always copied. Set to null to send tagged
   * inquiries to the main inbox only.
   */
  notifyEmail: string | null;
};

export const salesReps: SalesRep[] = [
  // PLACEHOLDER — replace with a real rep (and their consent) before sharing links.
  // Its inquiries go to the main sales inbox only (notifyEmail: null).
  {
    id: "sample-rep",
    linkVersion: 1,
    active: true,
    firstName: "Sample",
    lastName: "Representative",
    title: "Account Executive",
    workPhone: "+63 900 000 0000",
    workEmail: "sales@example.com",
    note: "Ask me how Pegasus Hermes handles accounting and CRM for growing SMEs.",
    cta: {
      headline: "See Pegasus Hermes in action",
      body: "Book a short walkthrough of accounting and CRM, tailored to how your team already works.",
      button: "Book a demo",
      interest: "hermes",
    },
    notifyEmail: null,
  },
];
