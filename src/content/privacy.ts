/**
 * Privacy notice configuration.
 *
 * Launch gate: the full privacy notice must identify the actual personal
 * information controller and a verified contact, and be reviewed for the
 * Philippine Data Privacy Act of 2012 (RA 10173), its IRR and applicable
 * NPC issuances before ANY personal data is collected.
 *
 * While `approved` is false:
 *   - /privacy shows a short, truthful statement of current practice
 *     (no forms, no non-essential cookies or analytics) instead of a policy.
 *   - The contact form stays disabled regardless of environment variables.
 *
 * Sales rep links: inquiries sent from a rep's /connect page are attributed
 * to that rep through a 24-hour first-party cookie (rep id, link source and
 * expiry only) and routed to the rep. The approved notice must cover this.
 *
 * To publish: have counsel approve the text, fill in `approvedNotice`,
 * set `approved: true`, and record the effective date.
 */

export type PrivacySection = { heading: string; paragraphs: string[] };

export type ApprovedPrivacyNotice = {
  effectiveDate: string;
  controller: string;
  contact: string;
  sections: PrivacySection[];
};

export const privacy: {
  approved: boolean;
  approvedNotice: ApprovedPrivacyNotice | null;
} = {
  approved: false,
  approvedNotice: null,
};
