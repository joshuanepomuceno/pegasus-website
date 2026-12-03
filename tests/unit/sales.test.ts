import { describe, expect, it } from "vitest";
import {
  createSessionValue,
  findRepByCardToken,
  findRepByLinkToken,
  getSalesSecret,
  readSession,
  repLinks,
  validateReps,
  type SalesRep,
} from "@/lib/sales";
import { salesReps } from "@/content/sales-reps";
import { deriveCardToken, deriveLinkToken } from "@/lib/sales-tokens";
import { buildVCard, escapeVCard, foldLine, vcardFileName } from "@/lib/vcard";

const secret = "test-secret-that-is-long-enough-123456";
const rep: SalesRep = {
  id: "juan-delacruz",
  linkVersion: 1,
  active: true,
  firstName: "Juan",
  lastName: "Dela Cruz",
  title: "Account Executive",
  workPhone: "+63 917 123 4567",
  workEmail: "juan@example.com",
  note: "Hermes; accounting, CRM",
  cta: { headline: "See Hermes", button: "Book a demo", interest: "hermes" },
  notifyEmail: "juan@example.com",
};
const list = [rep];

describe("rep content", () => {
  it("the checked-in rep list is valid", () => {
    expect(() => validateReps(salesReps)).not.toThrow();
  });
  it("rejects bad entries and duplicate ids", () => {
    expect(() => validateReps([{ ...rep, workPhone: "0917 123 4567" }])).toThrow(/workPhone/);
    expect(() => validateReps([{ ...rep, cta: { ...rep.cta, interest: "nope" as never } }])).toThrow(/interest/);
    expect(() => validateReps([rep, rep])).toThrow(/duplicate/);
  });
});

describe("secret", () => {
  it("is required and must be long enough", () => {
    expect(getSalesSecret({} as NodeJS.ProcessEnv)).toBeNull();
    expect(getSalesSecret({ SALES_LINK_SECRET: "short" } as unknown as NodeJS.ProcessEnv)).toBeNull();
    expect(getSalesSecret({ SALES_LINK_SECRET: secret } as unknown as NodeJS.ProcessEnv)).toBe(secret);
  });
});

describe("link tokens", () => {
  const token = deriveLinkToken(secret, rep.id, 1);

  it("finds the rep for a valid token", () => {
    expect(findRepByLinkToken(token, secret, list)?.id).toBe(rep.id);
  });
  it("rejects wrong secrets, other tokens and the card token", () => {
    expect(findRepByLinkToken(token, `${secret}x`, list)).toBeNull();
    expect(findRepByLinkToken("x".repeat(22), secret, list)).toBeNull();
    expect(findRepByLinkToken(deriveCardToken(secret, rep.id, 1), secret, list)).toBeNull();
  });
  it("is revoked by bumping linkVersion or disabling the rep", () => {
    expect(findRepByLinkToken(token, secret, [{ ...rep, linkVersion: 2 }])).toBeNull();
    expect(findRepByLinkToken(token, secret, [{ ...rep, active: false }])).toBeNull();
  });
  it("card tokens find the rep", () => {
    expect(findRepByCardToken(deriveCardToken(secret, rep.id, 1), secret, list)?.id).toBe(rep.id);
    expect(findRepByCardToken(token, secret, list)).toBeNull();
  });
  it("builds the rep's links", () => {
    const links = repLinks(rep, secret, "https://pegasus.example");
    expect(links.qr).toBe(`https://pegasus.example/r/${token}?via=qr`);
    expect(links.nfc).toMatch(/\?via=nfc$/);
    expect(links.card).toMatch(/^https:\/\/pegasus\.example\/card\//);
  });
});

describe("session cookie", () => {
  const now = 1_800_000_000_000;
  const value = createSessionValue(rep, "qr", secret, now);

  it("round-trips the rep and source", () => {
    expect(readSession(value, secret, list, now)).toMatchObject({ rep: { id: rep.id }, via: "qr" });
  });
  it("expires after 24 hours", () => {
    expect(readSession(value, secret, list, now + 24 * 3600 * 1000 - 1000)).not.toBeNull();
    expect(readSession(value, secret, list, now + 24 * 3600 * 1000)).toBeNull();
  });
  it("rejects tampering", () => {
    const parts = value.split(".");
    expect(readSession([ "other-rep", ...parts.slice(1)].join("."), secret, [...list, { ...rep, id: "other-rep" }], now)).toBeNull();
    expect(readSession([...parts.slice(0, 2), "nfc", ...parts.slice(3)].join("."), secret, list, now)).toBeNull();
    expect(readSession(value, `${secret}x`, list, now)).toBeNull();
    expect(readSession("garbage", secret, list, now)).toBeNull();
    expect(readSession(undefined, secret, list, now)).toBeNull();
    expect(readSession(value, null, list, now)).toBeNull();
  });
  it("ends when the rep's link is revoked or the rep is disabled", () => {
    expect(readSession(value, secret, [{ ...rep, linkVersion: 2 }], now)).toBeNull();
    expect(readSession(value, secret, [{ ...rep, active: false }], now)).toBeNull();
  });
});

describe("vCard", () => {
  it("escapes special characters and folds long lines", () => {
    expect(escapeVCard("a;b,c\\d\ne")).toBe("a\\;b\\,c\\\\d\\ne");
    const folded = foldLine("X".repeat(200));
    expect(folded.split("\r\n").every((l) => l.length <= 75)).toBe(true);
    expect(folded.replace(/\r\n /g, "")).toBe("X".repeat(200));
  });
  it("contains the rep's details", () => {
    const card = buildVCard(rep, { organization: "Pegasus Systems", website: "https://pegasus.example" });
    expect(card).toMatch(/^BEGIN:VCARD\r\nVERSION:3\.0\r\n/);
    expect(card).toContain("N:Dela Cruz;Juan;;;");
    expect(card).toContain("FN:Juan Dela Cruz");
    expect(card).toContain("ORG:Pegasus Systems");
    expect(card).toContain("TEL;TYPE=WORK,VOICE:+639171234567");
    expect(card).toContain("EMAIL;TYPE=INTERNET,WORK:juan@example.com");
    expect(card).toContain("NOTE:Hermes\\; accounting\\, CRM");
    expect(card).not.toContain("PHOTO");
    expect(card.endsWith("END:VCARD\r\n")).toBe(true);
  });
  it("embeds a photo when given", () => {
    const card = buildVCard(rep, {
      organization: "Pegasus Systems",
      website: "https://pegasus.example",
      photo: { base64: "A".repeat(300), type: "JPEG" },
    });
    expect(card).toContain("PHOTO;ENCODING=b;TYPE=JPEG:");
    expect(card.split("\r\n").every((l) => l.length <= 75)).toBe(true);
  });
  it("names the file after the rep", () => {
    expect(vcardFileName(rep)).toBe("juan-dela-cruz.vcf");
  });
});
