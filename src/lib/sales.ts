import "server-only";
import { z } from "zod";
import { salesReps, type SalesRep } from "@/content/sales-reps";
import { interestOptions } from "@/lib/validation";
import {
  MIN_SECRET_LENGTH,
  deriveCardToken,
  deriveLinkToken,
  parseVia,
  safeEqual,
  signSession,
  type Via,
} from "@/lib/sales-tokens";

export type { SalesRep } from "@/content/sales-reps";
export type { Via } from "@/lib/sales-tokens";

/** HttpOnly cookie that carries the rep attribution from the tap to the inquiry. */
export const SALES_COOKIE = "pg_rep";
export const SESSION_SECONDS = 24 * 60 * 60;

const phone = z.string().trim().regex(/^\+[0-9 ()-]{7,24}$/, "use international format, e.g. +63 917 123 4567");

export const repSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "lowercase letters, numbers and hyphens only").max(60),
  linkVersion: z.number().int().min(1),
  active: z.boolean(),
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(80),
  photo: z.string().regex(/^\/sales\/[a-z0-9._-]+\.(jpe?g|png)$/i, "must be /sales/<file>.jpg or .png").optional(),
  photoVersion: z.number().int().min(1).optional(),
  workPhone: phone.optional(),
  mobilePhone: phone.optional(),
  workEmail: z.email(),
  viber: phone.optional(),
  note: z.string().trim().max(200).optional(),
  cta: z.object({
    headline: z.string().trim().min(1).max(80),
    body: z.string().trim().max(240).optional(),
    button: z.string().trim().min(1).max(30),
    interest: z.enum(interestOptions.map((o) => o.value) as [string, ...string[]]),
  }),
  notifyEmail: z.email().nullable(),
});

/** Validates the rep list in src/content/sales-reps.ts. Throws (failing the build) on a bad entry or a duplicate id. */
export function validateReps(reps: SalesRep[]): SalesRep[] {
  const seen = new Set<string>();
  reps.forEach((rep, index) => {
    const parsed = repSchema.safeParse(rep);
    if (!parsed.success) {
      const detail = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
      throw new Error(`src/content/sales-reps.ts entry #${index + 1} (${rep.id ?? "no id"}) is invalid — ${detail}`);
    }
    if (seen.has(rep.id)) throw new Error(`src/content/sales-reps.ts has a duplicate id: ${rep.id}`);
    seen.add(rep.id);
  });
  return reps;
}

/** Reps from src/content/sales-reps.ts. Use getReps() (src/lib/sales-repo.ts) to read the live list. */
export const fileReps = validateReps(salesReps);

/** Returns the signing secret, or null when the feature is not configured. */
export function getSalesSecret(env: NodeJS.ProcessEnv = process.env): string | null {
  const secret = env.SALES_LINK_SECRET;
  return secret && secret.length >= MIN_SECRET_LENGTH ? secret : null;
}

export function repFullName(rep: Pick<SalesRep, "firstName" | "lastName">): string {
  return `${rep.firstName} ${rep.lastName}`;
}

export function findRepByLinkToken(token: string, secret: string, list: SalesRep[]): SalesRep | null {
  return list.find((rep) => rep.active && safeEqual(token, deriveLinkToken(secret, rep.id, rep.linkVersion))) ?? null;
}

export function findRepByCardToken(token: string, secret: string, list: SalesRep[]): SalesRep | null {
  return list.find((rep) => rep.active && safeEqual(token, deriveCardToken(secret, rep.id, rep.linkVersion))) ?? null;
}

/** Cookie value: `<repId>.<version>.<via>.<expiresAt>.<signature>`. */
export function createSessionValue(rep: SalesRep, via: Via, secret: string, now: number = Date.now()): string {
  const expiresAt = Math.floor(now / 1000) + SESSION_SECONDS;
  return [rep.id, rep.linkVersion, via, expiresAt, signSession(secret, rep.id, rep.linkVersion, via, expiresAt)].join(".");
}

export type SalesSession = { rep: SalesRep; via: Via };

/**
 * Verifies a session cookie. Returns null if it is missing, tampered with,
 * expired, or if the rep has since been disabled or had their link revoked.
 */
export function readSession(
  value: string | undefined,
  secret: string | null,
  list: SalesRep[],
  now: number = Date.now(),
): SalesSession | null {
  if (!value || !secret) return null;
  const parts = value.split(".");
  if (parts.length !== 5) return null;
  const [repId, versionRaw, viaRaw, expiresRaw, signature] = parts;
  const version = Number(versionRaw);
  const expiresAt = Number(expiresRaw);
  const via = parseVia(viaRaw);
  if (!Number.isInteger(version) || !Number.isInteger(expiresAt) || via !== viaRaw) return null;
  if (!safeEqual(signature, signSession(secret, repId, version, via, expiresAt))) return null;
  if (expiresAt <= Math.floor(now / 1000)) return null;
  const rep = list.find((r) => r.id === repId);
  if (!rep || !rep.active || rep.linkVersion !== version) return null;
  return { rep, via };
}

/** Photo address: an uploaded photo (served from Redis) or a file under /public. */
export function repPhotoUrl(rep: Pick<SalesRep, "id" | "photo" | "photoVersion">): string | undefined {
  if (rep.photoVersion) return `/sales-photo/${rep.id}?v=${rep.photoVersion}`;
  return rep.photo;
}

export const viaLabels: Record<Via, string> = { qr: "QR code", nfc: "NFC tap", link: "shared link" };

/** Links for one rep, as printed by `npm run sales:links` and shown on their "My card" page. */
export function repLinks(rep: SalesRep, secret: string, siteUrl: string) {
  const link = `${siteUrl}/r/${deriveLinkToken(secret, rep.id, rep.linkVersion)}`;
  return {
    qr: `${link}?via=qr`,
    nfc: `${link}?via=nfc`,
    share: `${link}?via=link`,
    card: `${siteUrl}/card/${deriveCardToken(secret, rep.id, rep.linkVersion)}`,
  };
}
