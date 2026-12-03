// Writes docs/privacy-notice-draft.md from src/content/privacy.ts for review.
// Run: npm run privacy:draft
import { writeFileSync } from "node:fs";
import { findPlaceholders, privacy } from "../src/content/privacy.ts";

const n = privacy.notice;
const out: string[] = [
  "# Privacy notice — DRAFT for review",
  "",
  "> Generated from `src/content/privacy.ts` (`npm run privacy:draft`). Edit the source file, not this copy.",
  `> Status: ${privacy.approved ? "approved" : "not approved"}. Unresolved items: ${findPlaceholders().length}.`,
  "> This draft is not legal advice; have it reviewed under the Data Privacy Act of 2012 (RA 10173) before publishing.",
  "",
  `**Effective:** ${n.effectiveDate}  `,
  `**Personal information controller:** ${n.controller}`,
  "",
];
for (const s of n.sections) {
  out.push(`## ${s.heading}`, "");
  for (const p of s.paragraphs) out.push(p, "");
  if (s.items) out.push(...s.items.map((i) => `- ${i}`), "");
}
out.push("## Contact", "", n.contact, "", "---", "", "## Items to confirm before publishing", "");
out.push(...[...new Set(findPlaceholders())].map((p) => `- [ ] ${p.slice(1, -1).replace(/^TO CONFIRM: /, "")}`), "");
writeFileSync(new URL("../docs/privacy-notice-draft.md", import.meta.url), out.join("\n"));
console.log("Wrote docs/privacy-notice-draft.md");
