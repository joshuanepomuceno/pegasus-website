import "server-only";
import { privacy } from "@/content/privacy";
import { company } from "@/content/company";
import { contactSchema, interestOptions, toFieldErrors, type ContactData, type FieldErrors } from "@/lib/validation";
import type { RateLimiter } from "@/lib/rate-limit";

/**
 * Contact delivery configuration. All values are server-side only.
 *
 * The form is enabled ONLY when every launch gate below passes. Otherwise the
 * contact page shows a truthful "not yet open" notice and the API returns 503.
 */
export type ContactConfig =
  | { enabled: true; from: string; to: string[]; apiKey: string }
  | { enabled: false; reasons: string[] };

export function getContactConfig(env: NodeJS.ProcessEnv = process.env, privacyApproved = privacy.approved): ContactConfig {
  const reasons: string[] = [];
  if (env.CONTACT_FORM_ENABLED !== "true") reasons.push("CONTACT_FORM_ENABLED is not \"true\"");
  if (!privacyApproved) reasons.push("privacy notice not approved (src/content/privacy.ts)");
  if (!env.CONTACT_FROM_EMAIL) reasons.push("CONTACT_FROM_EMAIL missing");
  if (!env.CONTACT_TO_EMAIL) reasons.push("CONTACT_TO_EMAIL missing");
  if (!env.EMAIL_API_KEY) reasons.push("EMAIL_API_KEY missing");
  if (reasons.length > 0) return { enabled: false, reasons };
  return {
    enabled: true,
    from: env.CONTACT_FROM_EMAIL!,
    to: env.CONTACT_TO_EMAIL!.split(",").map((s) => s.trim()).filter(Boolean),
    apiKey: env.EMAIL_API_KEY!,
  };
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
  const repTag = attribution ? ` · via ${attribution.repName}` : "";
  // Tagged inquiries go to the rep, with the main sales inbox copied.
  const recipients = attribution?.notifyEmail
    ? { to: [attribution.notifyEmail], cc: to.filter((address) => address !== attribution.notifyEmail) }
    : { to };
  return {
    from,
    ...recipients,
    replyTo: data.email,
    subject: stripLineBreaks(`[${company.displayName} website] ${interestLabel} inquiry from ${data.name}${repTag}`).slice(0, 200),
    text: [
      ...(attribution
        ? [`Sales rep: ${attribution.repName} (${attribution.repId}) — reached via ${attribution.viaLabel}`, ""]
        : []),
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Organization: ${data.organization || "—"}`,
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
  /** True only when an inquiry was actually handed to the email provider. */
  delivered?: boolean;
};

export async function handleContactSubmission(
  payload: unknown,
  ctx: {
    config: ContactConfig;
    clientId: string;
    rateLimit: RateLimiter;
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

  const send = ctx.send ?? createResendSender(ctx.config.apiKey);
  try {
    await send(buildInquiryEmail(parsed.data, ctx.config.from, ctx.config.to, ctx.attribution));
  } catch (error) {
    console.error("[contact] delivery failed:", error instanceof Error ? error.message : "unknown error");
    return {
      status: 502,
      body: { ok: false, error: "We couldn't send your message. Please try again later." },
    };
  }

  return { status: 200, body: { ok: true }, delivered: true };
}
