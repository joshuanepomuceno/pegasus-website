import { createHash, timingSafeEqual } from "node:crypto";

/**
 * HTTP Basic authentication for /admin pages (inquiry inbox and sales admin).
 * The password comes from ADMIN_PASSWORD, or SALES_ADMIN_PASSWORD for older
 * setups (any username is accepted). Admin pages are disabled when it is
 * missing or shorter than MIN_ADMIN_PASSWORD_LENGTH.
 *
 * No `server-only` import: this module is also used by src/proxy.ts.
 */

export const MIN_ADMIN_PASSWORD_LENGTH = 12;
export const ADMIN_REALM = "Pegasus admin";

export function getAdminPassword(env: NodeJS.ProcessEnv = process.env): string | null {
  const password = env.ADMIN_PASSWORD || env.SALES_ADMIN_PASSWORD;
  return password && password.length >= MIN_ADMIN_PASSWORD_LENGTH ? password : null;
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** Checks an `Authorization: Basic …` header against the admin password. */
export function isAdminAuthorized(header: string | null | undefined, password: string | null): boolean {
  if (!password || !header?.startsWith("Basic ")) return false;
  let decoded: string;
  try {
    decoded = Buffer.from(header.slice(6).trim(), "base64").toString("utf8");
  } catch {
    return false;
  }
  const sep = decoded.indexOf(":");
  if (sep < 0) return false;
  // Compare fixed-length digests so the check takes the same time whatever was typed.
  return timingSafeEqual(digest(decoded.slice(sep + 1)), digest(password));
}
