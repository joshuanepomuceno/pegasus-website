"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminPassword, isAdminAuthorized } from "@/lib/admin-auth";
import { getRedis } from "@/lib/redis";
import { parseRepForm, type RepFormErrors } from "@/lib/rep-form";
import {
  decodePhoto,
  deleteRepFrom,
  getRepFrom,
  loadRepsFrom,
  logChange,
  photoKey,
  savePhotoTo,
  saveRepTo,
} from "@/lib/sales-repo";

export type RepFormState = {
  errors: RepFormErrors;
  /** Submitted values, so the form keeps what was typed when there are errors. */
  values: Record<string, string>;
  submission: number;
};

/** Server Functions are reachable by POST, so every action checks the password itself. */
async function isAdmin(): Promise<boolean> {
  return isAdminAuthorized((await headers()).get("authorization"), getAdminPassword());
}

function submittedValues(form: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of form.entries()) if (typeof value === "string" && key !== "photoData") values[key] = value;
  return values;
}

export async function saveRepAction(prev: RepFormState, form: FormData): Promise<RepFormState> {
  const fail = (errors: RepFormErrors): RepFormState => ({ errors, values: submittedValues(form), submission: prev.submission + 1 });

  if (!(await isAdmin())) return fail({ form: "Your sign-in has expired. Reload the page and sign in again." });
  let client;
  try {
    client = await getRedis();
  } catch {
    return fail({ form: "Couldn't reach Redis. Please try again in a moment." });
  }
  if (!client) return fail({ form: "Redis isn't connected, so reps can't be edited here." });

  const id = typeof form.get("id") === "string" ? String(form.get("id")) : "";
  const existing = id ? await getRepFrom(client, id) : null;
  if (id && !existing) return fail({ form: "This rep no longer exists. They may have been deleted." });

  const all = await loadRepsFrom(client);
  const parsed = parseRepForm(form, existing, all.map((r) => r.id));
  if (!parsed.ok) return fail(parsed.errors);
  const rep = parsed.rep;

  const photoData = form.get("photoData");
  if (typeof photoData === "string" && photoData !== "") {
    const photo = decodePhoto(photoData);
    if (!photo) return fail({ photo: "That photo couldn't be used. Choose a JPEG or PNG image." });
    await savePhotoTo(client, rep.id, photo);
    rep.photoVersion = (existing?.photoVersion ?? 0) + 1;
    delete rep.photo;
  } else if (form.get("removePhoto") === "on") {
    await client.del(photoKey(rep.id));
    delete rep.photoVersion;
    delete rep.photo;
  }

  await saveRepTo(client, rep);
  await logChange(client, existing ? "edited" : "added", rep);
  redirect(`/admin/sales?notice=${existing ? "updated" : "added"}&rep=${encodeURIComponent(rep.id)}`);
}

async function withRep(form: FormData) {
  if (!(await isAdmin())) redirect("/admin/sales?notice=signin");
  const client = await getRedis();
  const id = String(form.get("id") ?? "");
  const rep = client && id ? await getRepFrom(client, id) : null;
  if (!client || !rep) redirect("/admin/sales?notice=missing");
  return { client, rep };
}

/** Issues a new link: the old QR code, NFC card and open sessions stop working. */
export async function replaceLinkAction(form: FormData): Promise<void> {
  const { client, rep } = await withRep(form);
  const updated = { ...rep, linkVersion: rep.linkVersion + 1 };
  await saveRepTo(client, updated);
  await logChange(client, "replaced link", updated);
  redirect(`/admin/sales/reps/${encodeURIComponent(rep.id)}?notice=link-replaced`);
}

export async function deleteRepAction(form: FormData): Promise<void> {
  const { client, rep } = await withRep(form);
  if (form.get("confirm") !== "on") redirect(`/admin/sales/reps/${encodeURIComponent(rep.id)}?notice=confirm-delete`);
  await deleteRepFrom(client, rep.id);
  await logChange(client, "deleted", rep);
  redirect(`/admin/sales?notice=deleted&rep=${encodeURIComponent(rep.id)}`);
}
