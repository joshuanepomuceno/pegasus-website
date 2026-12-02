import { company } from "@/content/company";

/**
 * Deployment-level site configuration, derived from environment variables.
 * Values are read on the server at build/prerender time.
 */

function normalizeUrl(value: string): string {
  const withProtocol = /^https?:\/\//.test(value) ? value : `https://${value}`;
  return withProtocol.replace(/\/+$/, "");
}

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return normalizeUrl(explicit);
  // Vercel system environment variables (no protocol).
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercel) return normalizeUrl(vercel);
  return "http://localhost:3000";
}

/**
 * Indexing is OFF unless explicitly enabled. This keeps previews, staging and
 * the pre-approval production site out of search engines ("private preview
 * mode"). Vercel preview deployments are never indexable.
 */
export function isIndexable(): boolean {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return false;
  return process.env.SITE_INDEXING === "true";
}

/** Name used in copyright and structured data until the legal name is verified. */
export function getPublicEntityName(): string {
  return company.legalNameVerified ? company.legalName : company.displayName;
}
