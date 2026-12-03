import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Single-admin authentication for the private /admin inquiry inbox.
 *
 * - ADMIN_PASSWORD: the password you type at /admin/login.
 * - ADMIN_SESSION_SECRET: a long random string (32+ characters) used to sign
 *   the session cookie. Changing it signs everyone out.
 *
 * The session is a signed, httpOnly cookie that expires after SESSION_HOURS.
 * If either variable is missing, the admin area stays locked.
 */

export const ADMIN_COOKIE = "pegasus_admin";
export const SESSION_HOURS = 8;
const MIN_SECRET_LENGTH = 32;

export type AdminConfig = { password: string; secret: string };

export function getAdminConfig(env: NodeJS.ProcessEnv = process.env): AdminConfig | null {
  const password = env.ADMIN_PASSWORD;
  const secret = env.ADMIN_SESSION_SECRET;
  if (!password || !secret || secret.length < MIN_SECRET_LENGTH) return null;
  return { password, secret };
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  // Hash first so inputs of different lengths still compare in constant time.
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkPassword(input: string, config: AdminConfig): boolean {
  return safeEqual(input, config.password);
}

export function createSessionToken(secret: string, now = Date.now()): string {
  const expires = now + SESSION_HOURS * 60 * 60 * 1000;
  const payload = `v1.${expires}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function verifySessionToken(token: string | undefined, secret: string, now = Date.now()): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const expires = Number(parts[1]);
  if (!Number.isFinite(expires) || expires <= now) return false;
  return safeEqual(parts[2], sign(`${parts[0]}.${parts[1]}`, secret));
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/admin",
    maxAge: SESSION_HOURS * 60 * 60,
  };
}

export async function isAdmin(): Promise<boolean> {
  const config = getAdminConfig();
  // Session checks depend on the current time: always evaluate per request.
  await connection();
  if (!config) return false;
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return verifySessionToken(token, config.secret);
}

/** Call at the top of every admin page and action. Redirects when signed out. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}
