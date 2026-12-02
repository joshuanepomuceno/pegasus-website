import { describe, expect, it, vi } from "vitest";
import { getContactConfig, handleContactSubmission, type ContactConfig } from "@/lib/contact";
import { createMemoryRateLimiter } from "@/lib/rate-limit";

const enabled: ContactConfig = { enabled: true, from: "web@example.com", to: ["team@example.com"], apiKey: "test" };
const valid = {
  name: "Maria",
  email: "maria@example.com",
  organization: "Acme",
  interest: "hephaestus",
  message: "We are a 40-person company exploring HR software.",
  privacyAcknowledged: true,
};
const allow = async () => ({ allowed: true, remaining: 4, retryAfterSeconds: 0 });

describe("getContactConfig", () => {
  const env = {
    CONTACT_FORM_ENABLED: "true",
    CONTACT_FROM_EMAIL: "a@example.com",
    CONTACT_TO_EMAIL: "b@example.com, c@example.com",
    EMAIL_API_KEY: "k",
  } as unknown as NodeJS.ProcessEnv;

  it("is disabled by default", () => {
    expect(getContactConfig({} as NodeJS.ProcessEnv, true).enabled).toBe(false);
  });
  it("stays disabled until the privacy notice is approved", () => {
    const config = getContactConfig(env, false);
    expect(config.enabled).toBe(false);
    if (!config.enabled) expect(config.reasons.join()).toMatch(/privacy/);
  });
  it("enables when every gate passes", () => {
    const config = getContactConfig(env, true);
    expect(config).toMatchObject({ enabled: true, to: ["b@example.com", "c@example.com"] });
  });
});

describe("handleContactSubmission", () => {
  it("returns 503 when the form is disabled", async () => {
    const send = vi.fn();
    const res = await handleContactSubmission(valid, {
      config: { enabled: false, reasons: [] }, clientId: "1", rateLimit: allow, send,
    });
    expect(res.status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });

  it("returns 400 with field errors for invalid input", async () => {
    const send = vi.fn();
    const res = await handleContactSubmission({ ...valid, email: "nope" }, {
      config: enabled, clientId: "1", rateLimit: allow, send,
    });
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ ok: false, fieldErrors: { email: expect.any(String) } });
    expect(send).not.toHaveBeenCalled();
  });

  it("silently accepts honeypot submissions without sending", async () => {
    const send = vi.fn();
    const res = await handleContactSubmission({ ...valid, website: "http://spam" }, {
      config: enabled, clientId: "1", rateLimit: allow, send,
    });
    expect(res.status).toBe(200);
    expect(send).not.toHaveBeenCalled();
  });

  it("sends the inquiry with reply-to set to the submitter", async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    const res = await handleContactSubmission(valid, { config: enabled, clientId: "1", rateLimit: allow, send });
    expect(res.status).toBe(200);
    expect(send).toHaveBeenCalledOnce();
    const message = send.mock.calls[0][0];
    expect(message.replyTo).toBe("maria@example.com");
    expect(message.to).toEqual(["team@example.com"]);
    expect(message.subject).toContain("Pegasus Hephaestus");
    expect(message.text).toContain(valid.message);
  });

  it("returns 502 and no success when delivery fails", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const send = vi.fn().mockRejectedValue(new Error("provider down"));
    const res = await handleContactSubmission(valid, { config: enabled, clientId: "1", rateLimit: allow, send });
    expect(res.status).toBe(502);
    expect(res.body.ok).toBe(false);
    // Message bodies must never be logged.
    expect(JSON.stringify(errorSpy.mock.calls)).not.toContain(valid.message);
    errorSpy.mockRestore();
  });

  it("strips line breaks from the subject (header injection)", async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    await handleContactSubmission({ ...valid, name: "Eve\r\nBcc: x@example.com" }, {
      config: enabled, clientId: "1", rateLimit: allow, send,
    });
    expect(send.mock.calls[0][0].subject).not.toMatch(/[\r\n]/);
  });

  it("returns 429 once the rate limit is exceeded", async () => {
    const rateLimit = createMemoryRateLimiter(2, 60);
    const send = vi.fn().mockResolvedValue(undefined);
    const ctx = { config: enabled, clientId: "203.0.113.5", rateLimit, send };
    expect((await handleContactSubmission(valid, ctx)).status).toBe(200);
    expect((await handleContactSubmission(valid, ctx)).status).toBe(200);
    const third = await handleContactSubmission(valid, ctx);
    expect(third.status).toBe(429);
    expect(third.headers?.["Retry-After"]).toBeDefined();
  });
});

describe("createMemoryRateLimiter", () => {
  it("resets after the window", async () => {
    let now = 0;
    const limiter = createMemoryRateLimiter(1, 10, () => now);
    expect((await limiter("a")).allowed).toBe(true);
    expect((await limiter("a")).allowed).toBe(false);
    expect((await limiter("b")).allowed).toBe(true);
    now = 11_000;
    expect((await limiter("a")).allowed).toBe(true);
  });
});

describe("sales rep attribution", () => {
  const attribution = { repId: "juan-delacruz", repName: "Juan Dela Cruz", notifyEmail: "juan@example.com", viaLabel: "QR code" };

  it("sends tagged inquiries to the rep and copies the sales inbox", async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    const res = await handleContactSubmission(valid, { config: enabled, clientId: "1", rateLimit: allow, send, attribution });
    expect(res.status).toBe(200);
    const message = send.mock.calls[0][0];
    expect(message.to).toEqual(["juan@example.com"]);
    expect(message.cc).toEqual(["team@example.com"]);
    expect(message.subject).toMatch(/via Juan Dela Cruz$/);
    expect(message.text).toMatch(/^Sales rep: Juan Dela Cruz \(juan-delacruz\) — reached via QR code/);
  });

  it("tags but keeps the main inbox when the rep has no notify email", async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    await handleContactSubmission(valid, {
      config: enabled, clientId: "1", rateLimit: allow, send, attribution: { ...attribution, notifyEmail: null },
    });
    const message = send.mock.calls[0][0];
    expect(message.to).toEqual(["team@example.com"]);
    expect(message.cc).toBeUndefined();
    expect(message.subject).toMatch(/via Juan Dela Cruz$/);
  });

  it("ignores any rep field in the submitted form", async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    await handleContactSubmission({ ...valid, rep: "juan-delacruz" }, { config: enabled, clientId: "1", rateLimit: allow, send });
    const message = send.mock.calls[0][0];
    expect(message.to).toEqual(["team@example.com"]);
    expect(message.subject).not.toMatch(/via/);
    expect(message.text).not.toMatch(/Sales rep/);
  });
});
