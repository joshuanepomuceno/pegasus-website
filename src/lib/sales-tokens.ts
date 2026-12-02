import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Token derivation for sales rep links. Pure functions with no project
 * imports, so `scripts/sales-links.mjs` can use them directly.
 *
 * Nothing secret is stored in the repository: every token is an HMAC of the
 * rep's id and `linkVersion`, keyed with SALES_LINK_SECRET. Bumping a rep's
 * `linkVersion` (or rotating the secret) invalidates their old links.
 */

/** How the customer reached the rep's page. Shown on tagged inquiries. */
export const viaValues = ["qr", "nfc", "link"] as const;
export type Via = (typeof viaValues)[number];

export const MIN_SECRET_LENGTH = 32;

function hmac(secret: string, purpose: string, ...parts: (string | number)[]): string {
  return createHmac("sha256", secret).update([purpose, ...parts].join(":")).digest("base64url");
}

/** Token in the customer-facing link (`/r/<token>`) — what the QR code and NFC tag hold. */
export function deriveLinkToken(secret: string, repId: string, version: number): string {
  return hmac(secret, "pegasus-sales-link", repId, version).slice(0, 22);
}

/** Token for the rep's own "My card" page (`/card/<token>`). */
export function deriveCardToken(secret: string, repId: string, version: number): string {
  return hmac(secret, "pegasus-sales-card", repId, version).slice(0, 22);
}

export function signSession(secret: string, repId: string, version: number, via: Via, expiresAt: number): string {
  return hmac(secret, "pegasus-sales-session", repId, version, via, expiresAt);
}

/** Constant-time string comparison. */
export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function parseVia(value: unknown): Via {
  return typeof value === "string" && (viaValues as readonly string[]).includes(value) ? (value as Via) : "link";
}
