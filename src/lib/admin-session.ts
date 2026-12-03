import "server-only";
import { headers } from "next/headers";
import { connection } from "next/server";
import { getAdminPassword, isAdminAuthorized } from "@/lib/admin-auth";

/**
 * Re-checks the admin password inside pages and server actions.
 * src/proxy.ts already asks for it on every /admin request.
 */
export async function isAdminRequest(): Promise<boolean> {
  await connection();
  return isAdminAuthorized((await headers()).get("authorization"), getAdminPassword());
}

export class AdminAuthError extends Error {
  constructor() {
    super("Sign-in required.");
  }
}

/** Throws when the request is not signed in (used by server actions). */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdminRequest())) throw new AdminAuthError();
}
