/**
 * Prints every active sales rep's links from src/content/sales-reps.ts.
 *
 * With Redis connected, reps are managed on /admin/sales, which also shows
 * each rep's links — use that instead; this script only sees the file.
 *
 *   npm run sales:links
 *
 * Needs SALES_LINK_SECRET (read from .env.local if present) and the public
 * site address in NEXT_PUBLIC_SITE_URL — use the SAME values as production,
 * or the printed links will not work on the live site.
 */
import { salesReps } from "../src/content/sales-reps.ts";
import { MIN_SECRET_LENGTH, deriveCardToken, deriveLinkToken } from "../src/lib/sales-tokens.ts";

const secret = process.env.SALES_LINK_SECRET;
if (!secret || secret.length < MIN_SECRET_LENGTH) {
  console.error(`SALES_LINK_SECRET is missing or shorter than ${MIN_SECRET_LENGTH} characters. Set it in .env.local.`);
  process.exit(1);
}

const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
if (!process.env.NEXT_PUBLIC_SITE_URL) console.warn("NEXT_PUBLIC_SITE_URL is not set — printing localhost links.\n");

for (const rep of salesReps) {
  const name = `${rep.firstName} ${rep.lastName}`;
  if (!rep.active) {
    console.log(`${name} (${rep.id}) — inactive, no links\n`);
    continue;
  }
  const link = `${site}/r/${deriveLinkToken(secret, rep.id, rep.linkVersion)}`;
  console.log(`${name} (${rep.id}, link version ${rep.linkVersion})`);
  console.log(`  My card (send to the rep only): ${site}/card/${deriveCardToken(secret, rep.id, rep.linkVersion)}`);
  console.log(`  Write to NFC card:              ${link}?via=nfc`);
  console.log(`  QR code (shown on My card):     ${link}?via=qr`);
  console.log(`  Shareable link:                 ${link}?via=link\n`);
}
