import { describe, expect, it } from "vitest";
import { findPlaceholders, isPrivacyNoticePublishable, privacy } from "@/content/privacy";

describe("privacy notice gate", () => {
  it("is not publishable while unapproved", () => {
    expect(isPrivacyNoticePublishable({ ...privacy, approved: false })).toBe(false);
  });

  it("stays unpublishable when approved but placeholders remain", () => {
    expect(findPlaceholders().length).toBeGreaterThan(0);
    expect(isPrivacyNoticePublishable({ ...privacy, approved: true })).toBe(false);
  });

  it("becomes publishable only once approved and every placeholder is resolved", () => {
    const resolved = JSON.parse(JSON.stringify(privacy.notice).replace(/\[TO CONFIRM[^\]]*\]/g, "confirmed"));
    expect(isPrivacyNoticePublishable({ approved: true, notice: resolved })).toBe(true);
  });

  it("covers the Data Privacy Act essentials", () => {
    const text = JSON.stringify(privacy.notice);
    for (const needle of ["National Privacy Commission", "Data Protection Officer", "Upstash", "Vercel", "delete", "sales representative", "24 hours"]) {
      expect(text).toContain(needle);
    }
  });
});
