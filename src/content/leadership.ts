import "server-only";

/**
 * INTERNAL REFERENCE ONLY — not rendered unless `featureFlags.showLeadership`
 * is enabled in src/content/company.ts.
 *
 * Launch gate: obtain each person's consent, verify their position and confirm
 * any employment/IP conflict obligations before enabling. Never add capital
 * contributions, compensation, equity, employment details, personal contact
 * information or fabricated headshots.
 *
 * `server-only` keeps this module out of client bundles.
 */
export type Leader = { name: string; role: string; focus: string };

export const leadership: Leader[] = [
  { name: "Joshua Noel V. Nepomuceno", role: "CEO / Systems Architect", focus: "Strategy and architecture" },
  { name: "Seth Edward Hernandez", role: "CTO", focus: "Engineering and technical direction" },
  { name: "Steven Nichol Guiao", role: "COO", focus: "Operations and market development" },
  { name: "Alyssa Herrera", role: "CFO", focus: "Finance and governance" },
];
