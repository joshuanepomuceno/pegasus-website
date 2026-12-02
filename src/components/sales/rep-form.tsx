"use client";

import { useActionState, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import Link from "next/link";
import { AlertCircle, ImagePlus, Loader2 } from "lucide-react";
import type { SalesRep } from "@/content/sales-reps";
import { interestOptions } from "@/lib/validation";
import { saveRepAction, type RepFormState } from "@/app/admin/sales/actions";

const PHOTO_SIZE = 400;

const inputClass =
  "mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/30";

/** Centre-crops and resizes an image to a 400×400 JPEG data URL, on the device. */
async function resizePhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = PHOTO_SIZE;
    canvas.height = PHOTO_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function Field({
  name,
  label,
  hint,
  error,
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${name}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${name}-error`} className="mt-1.5 flex items-start gap-1.5 text-sm text-red-700">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function RepForm({ rep, photoUrl }: { rep: SalesRep | null; photoUrl?: string }) {
  const [state, action, pending] = useActionState<RepFormState, FormData>(saveRepAction, {
    errors: {},
    values: {},
    submission: 0,
  });
  const [preview, setPreview] = useState<string | null>(null);
  const [photoData, setPhotoData] = useState("");
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const e = state.errors;
  const submitted = state.submission > 0;

  // After a failed save, show what was typed; otherwise the saved values.
  const value = (name: string, saved: string | undefined | null) => (submitted ? (state.values[name] ?? "") : (saved ?? ""));
  const activeDefault = submitted ? state.values.active === "on" : (rep?.active ?? true);

  async function onPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    try {
      const data = await resizePhoto(file);
      setPhotoData(data);
      setPreview(data);
      setRemovePhoto(false);
    } catch {
      setPhotoError("That image couldn't be opened. Try a JPEG or PNG photo.");
    }
  }

  const describe = (name: string, hint?: boolean) =>
    [hint ? `${name}-hint` : null, e[name as keyof typeof e] ? `${name}-error` : null].filter(Boolean).join(" ") || undefined;
  const input = (name: string, saved: string | undefined | null, props: Record<string, unknown> = {}) => (
    <input
      id={name}
      name={name}
      defaultValue={value(name, saved)}
      aria-invalid={e[name as keyof typeof e] ? true : undefined}
      aria-describedby={describe(name, Boolean(props["data-hint"]))}
      className={`${inputClass} ${e[name as keyof typeof e] ? "border-red-600" : "border-slate-300"}`}
      {...props}
    />
  );
  const shownPhoto = removePhoto ? null : (preview ?? photoUrl ?? null);

  return (
    <form key={state.submission} action={action} noValidate aria-busy={pending} className="grid gap-8">
      {rep ? <input type="hidden" name="id" value={rep.id} /> : null}
      <input type="hidden" name="photoData" value={photoData} />

      {e.form || Object.keys(e).length > 0 ? (
        <div role="alert" className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>{e.form ?? "Please correct the highlighted fields."}</p>
        </div>
      ) : null}

      <fieldset className="grid gap-5">
        <legend className="mb-1 text-lg font-semibold text-ink">Profile</legend>
        <div className="flex items-center gap-5">
          {shownPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element -- local preview of a data URL
            <img src={shownPhoto} alt="" className="size-24 shrink-0 rounded-full border border-border object-cover" />
          ) : (
            <span aria-hidden="true" className="flex size-24 shrink-0 items-center justify-center rounded-full bg-surface text-muted">
              <ImagePlus className="size-8" />
            </span>
          )}
          <div className="grid gap-2">
            <label htmlFor="photo" className="text-sm font-semibold text-ink">
              Photo <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              ref={fileRef}
              id="photo"
              type="file"
              accept="image/*"
              onChange={onPhoto}
              aria-describedby="photo-hint"
              className="text-sm file:mr-3 file:min-h-11 file:rounded-lg file:border file:border-border file:bg-white file:px-4 file:font-semibold file:text-ink"
            />
            <p id="photo-hint" className="text-sm text-muted">
              Cropped to a square and resized on this device.
            </p>
            {photoUrl && !preview ? (
              <label className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  name="removePhoto"
                  checked={removePhoto}
                  onChange={(ev) => setRemovePhoto(ev.target.checked)}
                  className="size-5 accent-teal-700"
                />
                Remove current photo
              </label>
            ) : null}
            {photoError || e.photo ? (
              <p role="alert" className="text-sm text-red-700">
                {photoError ?? e.photo}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="firstName" label="First name" error={e.firstName}>
            {input("firstName", rep?.firstName, { autoComplete: "off", required: true, maxLength: 60 })}
          </Field>
          <Field name="lastName" label="Last name" error={e.lastName}>
            {input("lastName", rep?.lastName, { autoComplete: "off", required: true, maxLength: 60 })}
          </Field>
        </div>
        <Field name="title" label="Job title" error={e.title}>
          {input("title", rep?.title, { required: true, maxLength: 80, placeholder: "Account Executive" })}
        </Field>
        <Field name="note" label="Short intro (optional)" hint="Shown under their name and saved in the contact." error={e.note}>
          {input("note", rep?.note, { maxLength: 200, "data-hint": true, placeholder: "Ask me about Pegasus Hermes for accounting and CRM." })}
        </Field>
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="mb-1 text-lg font-semibold text-ink">Contact details</legend>
        <Field name="workEmail" label="Work email" error={e.workEmail}>
          {input("workEmail", rep?.workEmail, { type: "email", inputMode: "email", required: true, autoComplete: "off" })}
        </Field>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field name="workPhone" label="Work phone (optional)" error={e.workPhone}>
            {input("workPhone", rep?.workPhone, { type: "tel", placeholder: "+63 917 123 4567" })}
          </Field>
          <Field name="mobilePhone" label="Mobile (optional)" error={e.mobilePhone}>
            {input("mobilePhone", rep?.mobilePhone, { type: "tel", placeholder: "+63 917 123 4567" })}
          </Field>
          <Field name="viber" label="Viber (optional)" error={e.viber}>
            {input("viber", rep?.viber, { type: "tel", placeholder: "+63 917 123 4567" })}
          </Field>
        </div>
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="mb-1 text-lg font-semibold text-ink">Call to action</legend>
        <Field name="ctaHeadline" label="Headline" error={e.ctaHeadline}>
          {input("ctaHeadline", rep?.cta.headline, { required: true, maxLength: 80, placeholder: "See Pegasus Hermes in action" })}
        </Field>
        <Field name="ctaBody" label="Description (optional)" error={e.ctaBody}>
          <textarea
            id="ctaBody"
            name="ctaBody"
            rows={3}
            maxLength={240}
            defaultValue={value("ctaBody", rep?.cta.body)}
            aria-invalid={e.ctaBody ? true : undefined}
            aria-describedby={describe("ctaBody")}
            className={`${inputClass} ${e.ctaBody ? "border-red-600" : "border-slate-300"} resize-y`}
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="ctaButton" label="Button label" error={e.ctaButton}>
            {input("ctaButton", rep?.cta.button, { required: true, maxLength: 30, placeholder: "Book a demo" })}
          </Field>
          <Field name="ctaInterest" label="Product" error={e.ctaInterest}>
            <select
              id="ctaInterest"
              name="ctaInterest"
              defaultValue={value("ctaInterest", rep?.cta.interest)}
              aria-invalid={e.ctaInterest ? true : undefined}
              aria-describedby={describe("ctaInterest")}
              className={`${inputClass} ${e.ctaInterest ? "border-red-600" : "border-slate-300"}`}
            >
              <option value="">Select a product</option>
              {interestOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="mb-1 text-lg font-semibold text-ink">Inquiries</legend>
        <Field
          name="notifyEmail"
          label="Send this rep's inquiries to (optional)"
          hint="Usually their work email. The main sales inbox is always copied. Leave empty to send to the main inbox only."
          error={e.notifyEmail}
        >
          {input("notifyEmail", rep ? rep.notifyEmail : "", { type: "email", inputMode: "email", "data-hint": true })}
        </Field>
        <label className="flex items-start gap-3 text-ink">
          <input type="checkbox" name="active" defaultChecked={activeDefault} className="mt-0.5 size-5 shrink-0 accent-teal-700" />
          <span>
            <span className="font-semibold">Active</span>
            <span className="block text-sm text-muted">When off, this rep’s QR code and NFC link show the “expired link” page.</span>
          </span>
        </label>
      </fieldset>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-teal-700 px-6 font-semibold text-white hover:bg-teal-800 disabled:opacity-70"
        >
          {pending ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : null}
          {pending ? "Saving…" : rep ? "Save changes" : "Add rep"}
        </button>
        <Link
          href="/admin/sales"
          className="inline-flex min-h-12 items-center justify-center rounded-lg border border-border bg-white px-6 font-semibold text-ink hover:bg-surface"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
