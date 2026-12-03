import "server-only";
import { isPrivacyNoticePublishable } from "@/content/privacy";
import { company } from "@/content/company";
import { contactSchema, interestOptions, orgSizeOptions, requestTypeOptions, toFieldErrors, type ContactData, type FieldErrors } from "@/lib/validation";
import type { RateLimiter } from "@/lib/rate-limit";
import { getStorageKind, type InquiryStore } from "@/lib/inquiries";

/**
 * Contact delivery configuration. All values are server-side only.
 *
 * Inquiries are delivered to at least one of:
 * - a database (Postgres via DATABASE_URL, or Upstash Redis), read in the private /admin page;
 * - email (CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL and EMAIL_API_KEY through Resend).
 *
 * The form is enabled ONLY when CONTACT_FORM_ENABLED is "true", the privacy
 * notice is approved and at least one delivery is configured. Otherwise the
 * contact page shows a truthful "not yet open" notice and the API returns 503.
 */
export type EmailConfig = { from: string; to: string[]; apiKey: string };

export type ContactConfig =
  | { enabled: true; database: boolean; email: EmailConfig | null }
  | { enabled: false; reasons: string[] };

export function getEmailConfig(env: NodeJS.ProcessEnv = process.env): EmailConfig | null {
  if (!env.CONTACT_FROM_EMAIL || !env.CONTACT_TO_EMAIL || !env.EMAIL_API_KEY) return null;
  const to = env.CONTACT_TO_EMAIL.split(",").map((s) => s.trim()).filter(Boolean);
  if (to.length === 0) return null;
  return { from: env.CONTACT_FROM_EMAIL, to, apiKey: env.EMAIL_API_KEY };
}

export function getContactConfig(env: NodeJS.ProcessEnv = process.env, privacyApproved = isPrivacyNoticePublishable()): ContactConfig {
  const reasons: string[] = [];
  const database = getStorageKind(env) !== null;
  const email = getEmailConfig(env);
  if (env.CONTACT_FORM_ENABLED !== "true") reasons.push("CONTACT_FORM_ENABLED is not \"true\"");
  if (!privacyApproved) reasons.push("privacy notice not approved or has [TO CONFIRM] placeholders (src/content/privacy.ts)");
  if (!database && !email) {
    reasons.push("no delivery configured: connect a database (Postgres or Upstash Redis), or set CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL and EMAIL_API_KEY");
  }
  if (reasons.length > 0) return { enabled: false, reasons };
  return { enabled: true, database, email };
}

export function isContactFormEnabled(): boolean {
  return getContactConfig().enabled;
}

export type EmailMessage = {
  from: string;
  to: string[];
  cc?: string[];
  replyTo: string;
  subject: string;
  text: string;
};

export type EmailSender = (message: EmailMessage) => Promise<void>;

/** Sends through the Resend HTTP API. Swap this function to change provider. */
export function createResendSender(apiKey: string): EmailSender {
  return async (message) => {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: message.from,
        to: message.to,
        ...(message.cc && message.cc.length > 0 ? { cc: message.cc } : {}),
        reply_to: message.replyTo,
        subject: message.subject,
        text: message.text,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      // Log status only — never the message body or the submitter's details.
      throw new Error(`Email provider responded with status ${res.status}`);
    }
  };
}

function stripLineBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

/**
 * Sales rep attribution, taken ONLY from the verified session cookie set by a
 * rep's tap/scan link — never from the submitted form.
 */
export type RepAttribution = {
  repId: string;
  repName: string;
  /** Rep's inbox for tagged inquiries, or null to use the main inbox only. */
  notifyEmail: string | null;
  /** How the customer reached the rep's page, e.g. "QR code". */
  viaLabel: string;
};

export function buildInquiryEmail(
  data: ContactData,
  from: string,
  to: string[],
  attribution?: RepAttribution | null,
): EmailMessage {
  const interestLabel = interestOptions.find((o) => o.value === data.interest)?.label ?? data.interest;
  const kind = data.requestType === "quote" ? "Quote request" : "Inquiry";
  const sizeLabel = orgSizeOptions.find((o) => o.value === data.orgSize)?.label;
  const repTag = attribution ? ` · via ${attribution.repName}` : "";
  // Tagged inquiries go to the rep, with the main sales inbox copied.
  const recipients = attribution?.notifyEmail
    ? { to: [attribution.notifyEmail], cc: to.filter((address) => address !== attribution.notifyEmail) }
    : { to };
  return {
    from,
    ...recipients,
    replyTo: data.email,
    subject: stripLineBreaks(`[${company.displayName} website] ${kind}: ${interestLabel} — ${data.name}${repTag}`).slice(0, 200),
    text: [
      ...(attribution
        ? [`Sales rep: ${attribution.repName} (${attribution.repId}) — reached via ${attribution.viaLabel}`, ""]
        : []),
      `Request: ${requestTypeOptions.find((o) => o.value === data.requestType)?.label ?? data.requestType}`,
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Organization: ${data.organization || "—"}`,
      `Organization size: ${sizeLabel ?? "—"}`,
      `Interest: ${interestLabel}`,
      `Privacy notice acknowledged: yes`,
      "",
      "Message:",
      data.message,
    ].join("\n"),
  };
}

export type SubmissionResult = {
  status: number;
  body:
    | { ok: true }
    | { ok: false; error: string; fieldErrors?: FieldErrors };
  headers?: Record<string, string>;
  /** True only when an inquiry was actually saved or handed to the email provider. */
  delivered?: boolean;
};

export async function handleContactSubmission(
  payload: unknown,
  ctx: {
    config: ContactConfig;
    clientId: string;
    rateLimit: RateLimiter;
    store?: InquiryStore | null;
    send?: EmailSender;
    attribution?: RepAttribution | null;
  },
): Promise<SubmissionResult> {
  if (!ctx.config.enabled) {
    return {
      status: 503,
      body: { ok: false, error: "Online inquiries are not open yet." },
    };
  }

  let limit;
  try {
    limit = await ctx.rateLimit(ctx.clientId);
  } catch {
    console.error("[contact] rate limiter unavailable");
    return { status: 503, body: { ok: false, error: "Service temporarily unavailable. Please try again later." } };
  }
  if (!limit.allowed) {
    return {
      status: 429,
      body: { ok: false, error: "Too many submissions. Please wait a few minutes and try again." },
      headers: { "Retry-After": String(limit.retryAfterSeconds) },
    };
  }

  if (typeof payload !== "object" || payload === null) {
    return { status: 400, body: { ok: false, error: "Invalid request." } };
  }

  // Honeypot: pretend success so bots get no signal, but send nothing.
  const website = (payload as Record<string, unknown>).website;
  if (typeof website === "string" && website.length > 0) {
    return { status: 200, body: { ok: true } };
  }

  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      status: 400,
      body: { ok: false, error: "Please correct the highlighted fields.", fieldErrors: toFieldErrors(parsed.error) },
    };
  }

  const failed: SubmissionResult = {
    status: 502,
    body: { ok: false, error: "We couldn't send your message. Please try again later." },
  };
  const rep = ctx.attribution
    ? { repId: ctx.attribution.repId, repName: ctx.attribution.repName, repVia: ctx.attribution.viaLabel }
    : null;

  // 1. Save to the database (the record of truth when configured).
  let saved = false;
  if (ctx.config.database) {
    if (!ctx.store) {
      console.error("[contact] database configured but no store available");
      return failed;
    }
    try {
      await ctx.store.create(parsed.data, rep);
      saved = true;
    } catch (error) {
      console.error("[contact] database save failed:", error instanceof Error ? error.name : "unknown error");
      return failed;
    }
  }

  // 2. Email notification. Required only when there is no database.
  const email = ctx.config.email;
  if (email) {
    const send = ctx.send ?? createResendSender(email.apiKey);
    try {
      await send(buildInquiryEmail(parsed.data, email.from, email.to, ctx.attribution));
    } catch (error) {
      console.error("[contact] email delivery failed:", error instanceof Error ? error.message : "unknown error");
      if (!saved) return failed;
    }
  }

  return { status: 200, body: { ok: true }, delivered: true };
}
