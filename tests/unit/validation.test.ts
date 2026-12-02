import { describe, expect, it } from "vitest";
import { contactSchema, parseInterestParam, toFieldErrors } from "@/lib/validation";

const valid = {
  name: "Juan dela Cruz",
  email: "juan@example.com",
  organization: "",
  interest: "tarapickle",
  message: "We run a club and would like to learn more.",
  privacyAcknowledged: true,
  website: "",
};

describe("contactSchema", () => {
  it("accepts a valid submission and trims values", () => {
    const result = contactSchema.safeParse({ ...valid, name: "  Juan  " });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.name).toBe("Juan");
  });

  it("reports field errors for invalid input", () => {
    const result = contactSchema.safeParse({
      ...valid,
      name: "",
      email: "not-an-email",
      interest: "crypto",
      message: "short",
      privacyAcknowledged: false,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = toFieldErrors(result.error);
      expect(Object.keys(errors).sort()).toEqual(["email", "interest", "message", "name", "privacyAcknowledged"]);
    }
  });

  it("rejects an overlong message", () => {
    expect(contactSchema.safeParse({ ...valid, message: "x".repeat(4001) }).success).toBe(false);
  });

  it("rejects a filled honeypot", () => {
    expect(contactSchema.safeParse({ ...valid, website: "spam" }).success).toBe(false);
  });
});

describe("parseInterestParam", () => {
  it("accepts known values case-insensitively", () => {
    expect(parseInterestParam("TaraPickle")).toBe("tarapickle");
    expect(parseInterestParam("hephaestus")).toBe("hephaestus");
  });
  it("ignores unknown or malformed values", () => {
    expect(parseInterestParam("<script>")).toBeUndefined();
    expect(parseInterestParam(null)).toBeUndefined();
    expect(parseInterestParam(["tarapickle"])).toBeUndefined();
  });
});
