/**
 * Privacy notice configuration.
 *
 * Launch gate: the privacy notice must identify the actual personal
 * information controller and a verified contact, and be reviewed for the
 * Philippine Data Privacy Act of 2012 (RA 10173), its IRR and applicable
 * NPC issuances before ANY personal data is collected.
 *
 * `notice` below is a DRAFT. Every "[TO CONFIRM: …]" marker is a fact that
 * must be supplied or checked by the company — nothing has been invented.
 *
 * While the notice is not publishable (see isPrivacyNoticePublishable):
 *   - /privacy shows a short, truthful statement of current practice
 *     (no forms, no non-essential cookies or analytics) instead of a policy.
 *   - The contact form stays disabled regardless of environment variables.
 *
 * Sales rep links: inquiries sent from a rep's /connect page are attributed
 * to that rep through a 24-hour first-party cookie (rep id, link source and
 * expiry only) and routed to the rep. The notice below covers this.
 *
 * To publish: replace every [TO CONFIRM] marker, have the text reviewed,
 * set the effective date and set `approved: true`.
 *
 * A readable copy for review is generated at docs/privacy-notice-draft.md
 * (npm run privacy:draft).
 */

export type PrivacySection = { heading: string; paragraphs: string[]; items?: string[] };

export type PrivacyNotice = {
  effectiveDate: string;
  controller: string;
  contact: string;
  sections: PrivacySection[];
};

/** @deprecated Use PrivacyNotice. */
export type ApprovedPrivacyNotice = PrivacyNotice;

export const PLACEHOLDER_MARKER = "[TO CONFIRM";

const notice: PrivacyNotice = {
  effectiveDate: "[TO CONFIRM: effective date, e.g. 1 January 2027]",
  controller: "[TO CONFIRM: registered legal name, e.g. Pegasus Systems Corp.]",
  contact:
    "For questions about this notice or to exercise your rights, contact our Data Protection Officer at [TO CONFIRM: privacy email address] or write to us at [TO CONFIRM: registered business address].",
  sections: [
    {
      heading: "Who we are",
      paragraphs: [
        "This website is operated by [TO CONFIRM: registered legal name] (“Pegasus”, “we”, “us”), a company based in the Philippines. We are the personal information controller for the information described in this notice.",
        "Our Data Protection Officer is [TO CONFIRM: name or role of the Data Protection Officer], who can be reached using the contact details at the end of this notice.",
      ],
    },
    {
      heading: "What this notice covers",
      paragraphs: [
        "This notice explains how we handle personal information collected through this website, including quote requests and inquiries sent through our contact form. It does not cover our software products, which have their own terms and notices.",
      ],
    },
    {
      heading: "Information we collect",
      paragraphs: ["When you send a quote request or inquiry, we collect what you enter in the form:"],
      items: [
        "Whether you are requesting a quote or asking a question",
        "Your name and work email address",
        "Your organization and its approximate size, if you choose to provide them",
        "The product or topic you are asking about, and your message",
        "Your confirmation that you have read this notice, and the date and time you sent the form",
      ],
    },
    {
      heading: "Information collected automatically",
      paragraphs: [
        "To limit spam and abuse of the contact form, we keep a one-way, scrambled (hashed) version of your IP address for up to 10 minutes. It is not stored with your inquiry and is deleted automatically.",
        "Our hosting provider processes technical information such as IP addresses, browser type and the pages requested, in server logs needed to deliver and secure the website.",
        "If you reach us through a Pegasus sales representative’s QR code, NFC card or link, we set one cookie that records which representative it was and how you reached them (QR code, NFC or link). It expires after 24 hours. If you send an inquiry within that time, it is tagged with that representative and sent to them as well as our sales team.",
        "We also count, per representative and per day, how many times their link was scanned or opened, their contact card was saved and an inquiry was sent. These counts contain no details about you and are kept for up to 400 days.",
        "This website does not use advertising, analytics or other tracking cookies.",
        "Please do not include passwords, government ID numbers, health information or other sensitive personal information in your message.",
      ],
    },
    {
      heading: "How we use your information",
      paragraphs: ["We use the information you send us only to:"],
      items: [
        "Respond to your inquiry and prepare any quote you request",
        "Follow up on that request and keep a record of our correspondence",
        "Pass your inquiry to the sales representative who introduced you, if you came through their link",
        "Protect the website and contact form against spam, abuse and security threats",
      ],
    },
    {
      heading: "Why we are allowed to use it",
      paragraphs: [
        "Under Section 12 of the Data Privacy Act, we process this information because it is necessary to take steps you have asked for before entering into a contract (such as preparing a quote), for our legitimate interest in answering inquiries and keeping our website secure, and with your consent when you submit the form. [TO CONFIRM: legal basis reviewed by counsel]",
        "We do not sell your personal information, and we will not add you to marketing lists unless you separately agree.",
      ],
    },
    {
      heading: "Who can see your information",
      paragraphs: [
        "Only authorized Pegasus personnel who handle inquiries can read them, through a password-protected administration area. If you came through a sales representative’s link, that representative also receives your inquiry.",
        "We use these service providers, who process the information on our behalf and under their own security and privacy commitments:",
      ],
      items: [
        "Vercel Inc. — website hosting. [TO CONFIRM: Vercel function region, e.g. Washington, D.C., USA]",
        "Upstash, Inc. — the database where inquiries and sales statistics are stored. [TO CONFIRM: Upstash database region, e.g. Singapore]",
      ],
    },
    {
      heading: "Transfers outside the Philippines",
      paragraphs: [
        "Because our service providers operate data centers outside the Philippines, your information may be stored or processed in other countries. We choose providers that protect data in transit and at rest, and we remain responsible for your information under the Data Privacy Act.",
        "We will disclose personal information to others only when required by law, or to protect our rights or the safety of others.",
      ],
    },
    {
      heading: "How long we keep it",
      paragraphs: [
        "We keep inquiries for as long as needed to respond and follow up, and no longer than [TO CONFIRM: retention period, e.g. 24 months] after our last communication with you, unless the inquiry leads to a business relationship or the law requires us to keep it longer. After that, we delete it.",
        "Hashed IP addresses used to limit spam are deleted automatically within 10 minutes. The sales representative cookie expires after 24 hours. Server logs are kept by our hosting provider for a limited period under its own retention policy.",
      ],
    },
    {
      heading: "How we protect it",
      paragraphs: [
        "Information is encrypted in transit (HTTPS), stored with access-controlled service providers, and accessible only to authorized personnel through a password-protected administration area. We validate and limit what the form accepts, and we limit repeated submissions.",
        "No method of transmission or storage is completely secure. If a personal data breach occurs, we will notify the National Privacy Commission and affected individuals when required by law.",
      ],
    },
    {
      heading: "Your rights",
      paragraphs: ["Under the Data Privacy Act of 2012, you have the right to:"],
      items: [
        "Be informed about how your personal information is processed",
        "Access the personal information we hold about you",
        "Correct inaccurate or incomplete information",
        "Object to processing, and ask us to delete or block your information",
        "Receive a copy of your information in a commonly used electronic format (data portability)",
        "Be compensated for damages caused by inaccurate, incomplete, outdated, false or unlawfully obtained information, or unauthorized use",
        "File a complaint with the National Privacy Commission (privacy.gov.ph)",
      ],
    },
    {
      heading: "Exercising your rights",
      paragraphs: [
        "To make a request, contact us using the details below. We may ask you to confirm your identity before acting on it. Deleting your inquiry removes it from our database.",
      ],
    },
    {
      heading: "Children",
      paragraphs: [
        "This website and our contact form are intended for businesses and adults. We do not knowingly collect personal information from children under 18.",
      ],
    },
    {
      heading: "Changes to this notice",
      paragraphs: [
        "We may update this notice when our practices or the law change. The effective date at the top shows when it was last revised.",
      ],
    },
  ],
};

export const privacy: {
  /** Set to true only after every [TO CONFIRM] marker is resolved and the text is reviewed. */
  approved: boolean;
  notice: PrivacyNotice;
} = {
  approved: false,
  notice,
};

/** Unresolved "[TO CONFIRM: …]" markers anywhere in the notice. */
export function findPlaceholders(n: PrivacyNotice = privacy.notice): string[] {
  return JSON.stringify(n).match(/\[TO CONFIRM[^\]]*\]/g) ?? [];
}

/**
 * The notice is published (and the contact form may open) only when it is
 * approved AND has no unresolved placeholders.
 */
export function isPrivacyNoticePublishable(p: typeof privacy = privacy): boolean {
  return p.approved && findPlaceholders(p.notice).length === 0;
}
