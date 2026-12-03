import "server-only";
import { repSchema, type SalesRep } from "@/lib/sales";

/** Form field names used by the rep editor (src/components/sales/rep-form.tsx). */
export const repFormFields = [
  "firstName",
  "lastName",
  "title",
  "workEmail",
  "workPhone",
  "mobilePhone",
  "viber",
  "note",
  "ctaHeadline",
  "ctaBody",
  "ctaButton",
  "ctaInterest",
  "notifyEmail",
] as const;
export type RepFormField = (typeof repFormFields)[number] | "photo" | "form";
export type RepFormErrors = Partial<Record<RepFormField, string>>;

const pathToField: Record<string, RepFormField> = {
  "cta.headline": "ctaHeadline",
  "cta.body": "ctaBody",
  "cta.button": "ctaButton",
  "cta.interest": "ctaInterest",
};

const friendly: Partial<Record<RepFormField, string>> = {
  firstName: "Enter a first name (up to 60 characters).",
  lastName: "Enter a last name (up to 60 characters).",
  title: "Enter a job title (up to 80 characters).",
  workEmail: "Enter a valid work email address.",
  notifyEmail: "Enter a valid email address, or leave it empty.",
  workPhone: "Use international format, e.g. +63 917 123 4567.",
  mobilePhone: "Use international format, e.g. +63 917 123 4567.",
  viber: "Use international format, e.g. +63 917 123 4567.",
  note: "Keep the note under 200 characters.",
  ctaHeadline: "Enter a headline (up to 80 characters).",
  ctaBody: "Keep the description under 240 characters.",
  ctaButton: "Enter a button label (up to 30 characters).",
  ctaInterest: "Choose a product.",
};

/** "María Dela Cruz" → "maria-dela-cruz", made unique against existing ids. */
export function makeRepId(firstName: string, lastName: string, existing: Iterable<string>): string {
  const base =
    `${firstName} ${lastName}`
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "rep";
  const taken = new Set(existing);
  if (!taken.has(base)) return base;
  for (let n = 2; ; n += 1) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
}

function text(form: FormData, name: string): string | undefined {
  const value = form.get(name);
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

/**
 * Builds a rep from the editor's form. `existing` is the rep being edited
 * (null when adding). Id, link version and photo are kept from `existing`.
 */
export function parseRepForm(
  form: FormData,
  existing: SalesRep | null,
  takenIds: Iterable<string>,
): { ok: true; rep: SalesRep } | { ok: false; errors: RepFormErrors } {
  const firstName = text(form, "firstName") ?? "";
  const lastName = text(form, "lastName") ?? "";
  const candidate: SalesRep = {
    id: existing?.id ?? makeRepId(firstName, lastName, takenIds),
    linkVersion: existing?.linkVersion ?? 1,
    active: form.get("active") === "on",
    firstName,
    lastName,
    title: text(form, "title") ?? "",
    ...(existing?.photo ? { photo: existing.photo } : {}),
    ...(existing?.photoVersion ? { photoVersion: existing.photoVersion } : {}),
    workPhone: text(form, "workPhone"),
    mobilePhone: text(form, "mobilePhone"),
    workEmail: text(form, "workEmail") ?? "",
    viber: text(form, "viber"),
    note: text(form, "note"),
    cta: {
      headline: text(form, "ctaHeadline") ?? "",
      body: text(form, "ctaBody"),
      button: text(form, "ctaButton") ?? "",
      interest: (text(form, "ctaInterest") ?? "") as SalesRep["cta"]["interest"],
    },
    notifyEmail: text(form, "notifyEmail") ?? null,
  };
  // Drop undefined optional fields so the stored JSON stays tidy.
  for (const key of Object.keys(candidate) as (keyof SalesRep)[]) if (candidate[key] === undefined) delete candidate[key];
  if (candidate.cta.body === undefined) delete candidate.cta.body;

  const parsed = repSchema.safeParse(candidate);
  if (parsed.success) return { ok: true, rep: parsed.data as SalesRep };

  const errors: RepFormErrors = {};
  for (const issue of parsed.error.issues) {
    const path = issue.path.join(".");
    const field = pathToField[path] ?? (path as RepFormField);
    if (!(field in errors)) errors[field] = friendly[field] ?? issue.message;
  }
  return { ok: false, errors };
}
