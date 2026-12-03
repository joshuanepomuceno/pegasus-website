"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import {
  contactSchema,
  interestOptions,
  LIMITS,
  orgSizeOptions,
  parseInterestParam,
  parseRequestTypeParam,
  requestTypeOptions,
  toFieldErrors,
  type ContactField,
  type FieldErrors,
  type Interest,
  type RequestType,
} from "@/lib/validation";

type Status = "idle" | "submitting" | "success" | "error";

const fieldOrder: ContactField[] = [
  "requestType",
  "name",
  "email",
  "organization",
  "orgSize",
  "interest",
  "message",
  "privacyAcknowledged",
];

const requestTypeHints: Record<RequestType, string> = {
  quote: "Pricing for a Pegasus application, tailoring or on-site setup",
  inquiry: "Anything else about our products, partnerships or company",
};

const inputClass =
  "mt-2 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-slate-400 transition-colors duration-150 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/30";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-1.5 text-sm text-red-700">
      <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  );
}

export function ContactForm({
  initialInterest,
  initialRequestType = "inquiry",
  repName,
  submitLabel,
}: {
  initialInterest?: Interest;
  initialRequestType?: RequestType;
  /** Set on a sales rep's /connect page: the inquiry is tagged to this rep. */
  repName?: string;
  /** Overrides the submit button text (otherwise it follows the request type). */
  submitLabel?: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [requestType, setRequestType] = useState<RequestType>(initialRequestType);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  function focusFirstError(fieldErrors: FieldErrors) {
    const first = fieldOrder.find((f) => fieldErrors[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;
    const form = new FormData(event.currentTarget);
    const payload = {
      requestType: String(form.get("requestType") ?? ""),
      orgSize: String(form.get("orgSize") ?? ""),
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      organization: String(form.get("organization") ?? ""),
      interest: String(form.get("interest") ?? ""),
      message: String(form.get("message") ?? ""),
      privacyAcknowledged: form.get("privacyAcknowledged") === "on",
      website: String(form.get("website") ?? ""),
    };

    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors = toFieldErrors(parsed.error);
      setErrors(fieldErrors);
      setFormError(null);
      setStatus("idle");
      focusFirstError(fieldErrors);
      return;
    }

    setErrors({});
    setFormError(null);
    setStatus("submitting");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok: boolean; error?: string; fieldErrors?: FieldErrors }
        | null;

      if (res.ok && data?.ok) {
        setStatus("success");
        requestAnimationFrame(() => successRef.current?.focus());
        return;
      }
      if (res.status === 400 && data?.fieldErrors && Object.keys(data.fieldErrors).length > 0) {
        setErrors(data.fieldErrors);
        setStatus("idle");
        focusFirstError(data.fieldErrors);
        return;
      }
      setFormError(data?.error ?? "Something went wrong. Please try again later.");
      setStatus("error");
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
    } catch {
      setFormError("We couldn't reach the server. Please check your connection and try again.");
      setStatus("error");
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="rounded-[var(--radius-card)] border border-emerald-200 bg-emerald-50 p-8">
        <CheckCircle2 aria-hidden="true" className="size-8 text-emerald-700" />
        <h2 ref={successRef} tabIndex={-1} className="mt-4 text-2xl font-semibold text-ink focus:outline-none">
          {requestType === "quote" ? "Thank you — your quote request has been sent." : "Thank you — your message has been sent."}
        </h2>
        <p className="mt-3 text-muted">
          {repName
            ? `${repName} has received it and will reply to the email address you provided.`
            : "We have received it and will reply to the email address you provided."}
        </p>
      </div>
    );
  }

  const submitting = status === "submitting";
  const describe = (field: ContactField, extra?: string) =>
    [errors[field] ? `${field}-error` : null, extra].filter(Boolean).join(" ") || undefined;
  const border = (field: ContactField) => (errors[field] ? "border-red-600" : "border-slate-300");

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate aria-busy={submitting} className="grid gap-6">
      {formError ? (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 focus:outline-none"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>{formError}</p>
        </div>
      ) : null}

      {repName ? (
        <p className="rounded-lg border border-teal-700/20 bg-teal-700/5 px-4 py-3 text-sm text-ink">
          Your message goes to <span className="font-semibold">{repName}</span> and the Pegasus sales team.
        </p>
      ) : null}

      <fieldset aria-describedby={describe("requestType")}>
        <legend className="text-sm font-semibold text-ink">I&apos;d like to…</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {requestTypeOptions.map((option) => (
            <label
              key={option.value}
              className={`flex cursor-pointer gap-3 rounded-lg border bg-white p-4 transition-colors has-[:checked]:border-teal-700 has-[:checked]:bg-teal-700/5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-teal-700/40 ${
                errors.requestType ? "border-red-600" : "border-slate-300"
              }`}
            >
              <input
                type="radio"
                name="requestType"
                value={option.value}
                checked={requestType === option.value}
                onChange={() => setRequestType(option.value)}
                className="mt-0.5 size-4 shrink-0 accent-teal-700"
              />
              <span>
                <span className="block font-semibold text-ink">{option.label}</span>
                <span className="mt-0.5 block text-sm text-muted">{requestTypeHints[option.value]}</span>
              </span>
            </label>
          ))}
        </div>
        <FieldError id="requestType-error" message={errors.requestType} />
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-sm font-semibold text-ink">
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={LIMITS.name}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describe("name")}
            className={`${inputClass} ${border("name")}`}
          />
          <FieldError id="name-error" message={errors.name} />
        </div>
        <div>
          <label htmlFor="email" className="text-sm font-semibold text-ink">
            Work email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            maxLength={LIMITS.email}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describe("email")}
            className={`${inputClass} ${border("email")}`}
          />
          <FieldError id="email-error" message={errors.email} />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="organization" className="text-sm font-semibold text-ink">
            Organization <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="organization"
            name="organization"
            type="text"
            autoComplete="organization"
            maxLength={LIMITS.organization}
            aria-invalid={errors.organization ? true : undefined}
            aria-describedby={describe("organization")}
            className={`${inputClass} ${border("organization")}`}
          />
          <FieldError id="organization-error" message={errors.organization} />
        </div>
        <div>
          <label htmlFor="orgSize" className="text-sm font-semibold text-ink">
            Organization size <span className="font-normal text-muted">(optional)</span>
          </label>
          <select
            id="orgSize"
            name="orgSize"
            defaultValue=""
            aria-invalid={errors.orgSize ? true : undefined}
            aria-describedby={describe("orgSize")}
            className={`${inputClass} ${border("orgSize")}`}
          >
            <option value="">Prefer not to say</option>
            {orgSizeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldError id="orgSize-error" message={errors.orgSize} />
        </div>
      </div>

      <div>
        <label htmlFor="interest" className="text-sm font-semibold text-ink">
          {requestType === "quote" ? "Quote for" : "Inquiry about"}
        </label>
        <select
          id="interest"
          name="interest"
          required
          defaultValue={initialInterest ?? ""}
          aria-invalid={errors.interest ? true : undefined}
          aria-describedby={describe("interest")}
          className={`${inputClass} ${border("interest")}`}
        >
          <option value="" disabled>
            Select a topic
          </option>
          {interestOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <FieldError id="interest-error" message={errors.interest} />
      </div>

      <div>
        <label htmlFor="message" className="text-sm font-semibold text-ink">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          required
          maxLength={LIMITS.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describe("message", "message-hint")}
          className={`${inputClass} ${border("message")} resize-y`}
        />
        <p id="message-hint" className="mt-2 text-sm text-muted">
          {requestType === "quote"
            ? "Tell us about your team, the workflows you want to cover and any custom modules or on-site setup you need. "
            : null}
          Please don’t include passwords, ID numbers or other sensitive personal information.
        </p>
        <FieldError id="message-error" message={errors.message} />
      </div>

      {/* Honeypot — hidden from people and assistive technology. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input
            id="privacyAcknowledged"
            name="privacyAcknowledged"
            type="checkbox"
            required
            aria-invalid={errors.privacyAcknowledged ? true : undefined}
            aria-describedby={describe("privacyAcknowledged")}
            className="mt-0.5 size-5 shrink-0 rounded border-slate-300 accent-teal-700"
          />
          <label htmlFor="privacyAcknowledged" className="text-sm leading-relaxed text-ink">
            I have read the{" "}
            <Link href="/privacy" className="font-medium text-teal-700 underline underline-offset-4" target="_blank">
              privacy notice
            </Link>{" "}
            and understand how my inquiry will be handled.
          </label>
        </div>
        <FieldError id="privacyAcknowledged-error" message={errors.privacyAcknowledged} />
      </div>

      <div>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-teal-700 px-6 py-2.5 text-[0.9375rem] font-semibold text-white transition-colors duration-200 hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : null}
          {submitting ? "Sending…" : submitLabel ?? (requestType === "quote" ? "Request a quote" : "Send message")}
        </button>
        <p aria-live="polite" className="sr-only">
          {submitting ? "Sending your message." : ""}
        </p>
      </div>
    </form>
  );
}

/** Reads ?interest= and ?type= and preselects them when they are known options. */
export function ContactFormFromParams() {
  const params = useSearchParams();
  const interest = parseInterestParam(params.get("interest"));
  const requestType = parseRequestTypeParam(params.get("type"));
  return (
    <ContactForm
      key={`${interest ?? "none"}-${requestType ?? "none"}`}
      initialInterest={interest}
      initialRequestType={requestType}
    />
  );
}
