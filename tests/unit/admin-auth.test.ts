import { describe, expect, it } from "vitest";
import {
  checkPassword,
  createSessionToken,
  getAdminConfig,
  SESSION_HOURS,
  verifySessionToken,
} from "@/lib/admin-auth";

const secret = "s".repeat(40);

describe("getAdminConfig", () => {
  it("is locked unless both values are set and the secret is long enough", () => {
    expect(getAdminConfig({} as NodeJS.ProcessEnv)).toBeNull();
    expect(getAdminConfig({ ADMIN_PASSWORD: "pw", ADMIN_SESSION_SECRET: "short" } as unknown as NodeJS.ProcessEnv)).toBeNull();
    expect(getAdminConfig({ ADMIN_PASSWORD: "pw", ADMIN_SESSION_SECRET: secret } as unknown as NodeJS.ProcessEnv)).toEqual({
      password: "pw",
      secret,
    });
  });
});

describe("admin session tokens", () => {
  it("accepts a fresh token signed with the same secret", () => {
    expect(verifySessionToken(createSessionToken(secret), secret)).toBe(true);
  });
  it("rejects expired, tampered, foreign or missing tokens", () => {
    const now = Date.now();
    const token = createSessionToken(secret, now);
    expect(verifySessionToken(token, secret, now + SESSION_HOURS * 3_600_000 + 1)).toBe(false);
    const [v, exp, sig] = token.split(".");
    expect(verifySessionToken(`${v}.${Number(exp) + 1000}.${sig}`, secret, now)).toBe(false);
    expect(verifySessionToken(token, "x".repeat(40), now)).toBe(false);
    expect(verifySessionToken(undefined, secret)).toBe(false);
    expect(verifySessionToken("garbage", secret)).toBe(false);
  });
});

describe("checkPassword", () => {
  it("compares exactly", () => {
    const config = { password: "correct horse", secret };
    expect(checkPassword("correct horse", config)).toBe(true);
    expect(checkPassword("correct hors", config)).toBe(false);
    expect(checkPassword("", config)).toBe(false);
  });
});
