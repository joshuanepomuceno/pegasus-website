import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { E2E_SALES_SECRET } from "../../playwright.config";
import { deriveCardToken, deriveLinkToken } from "../../src/lib/sales-tokens";
import { salesReps } from "../../src/content/sales-reps";

const rep = salesReps.find((r) => r.active)!;
const name = `${rep.firstName} ${rep.lastName}`;
const linkToken = deriveLinkToken(E2E_SALES_SECRET, rep.id, rep.linkVersion);
const cardToken = deriveCardToken(E2E_SALES_SECRET, rep.id, rep.linkVersion);

async function expectAccessible(page: import("@playwright/test").Page) {
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

test.describe("sales rep links", () => {
  test("a scanned link opens the rep's page, hides the token and is not indexable", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto(`/r/${linkToken}?via=qr`);
    await expect(page).toHaveURL(/\/connect$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await expect(page.getByRole("heading", { level: 2, name: rep.cta.headline })).toBeVisible();
    await expect(page.getByRole("link", { name: "Save contact" })).toHaveAttribute("href", "/connect/vcard");
    await expect(page.getByRole("link", { name: "Email" })).toHaveAttribute("href", `mailto:${rep.workEmail}`);
    // Contact form is disabled by default, so the rep's email is offered instead.
    await expect(page.getByText("Online inquiries are not open yet.")).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

    const cookie = (await page.context().cookies()).find((c) => c.name === "pg_rep");
    expect(cookie?.httpOnly).toBe(true);
    expect(cookie?.value.startsWith(`${rep.id}.${rep.linkVersion}.qr.`)).toBe(true);

    await expectAccessible(page);
    expect(errors).toEqual([]);
  });

  test("Save contact downloads the rep's vCard", async ({ page }) => {
    await page.goto(`/r/${linkToken}?via=nfc`);
    const res = await page.request.get("/connect/vcard");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("text/vcard");
    expect(res.headers()["content-disposition"]).toContain(".vcf");
    const body = await res.text();
    expect(body).toContain(`FN:${name}`);
    expect(body).toContain(`EMAIL;TYPE=INTERNET,WORK:${rep.workEmail}`);
  });

  test("an unknown link shows the expired notice and clears attribution", async ({ page }) => {
    await page.goto(`/r/${linkToken}?via=qr`);
    const res = await page.goto("/r/not-a-real-token");
    expect(res?.headers()["x-robots-tag"]).toContain("noindex");
    await expect(page).toHaveURL(/\/connect$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("This link has expired or is no longer active.");
    expect((await page.context().cookies()).find((c) => c.name === "pg_rep")).toBeUndefined();
    await expectAccessible(page);
  });

  test("the rep page and vCard need a session", async ({ page, request }) => {
    await page.goto("/connect");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/expired/);
    expect((await request.get("/connect/vcard")).status()).toBe(404);
  });

  test("a forged cookie is rejected", async ({ page, context, baseURL }) => {
    const expires = Math.floor(Date.now() / 1000) + 3600;
    await context.addCookies([{ name: "pg_rep", value: `${rep.id}.${rep.linkVersion}.qr.${expires}.forged`, url: baseURL! }]);
    await page.goto("/connect");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/expired/);
  });

  test("My card shows the rep's QR code and links", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`/card/${cardToken}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await expect(page.getByRole("img", { name: /QR code/ }).locator("svg")).toBeVisible();
    await expect(page.getByRole("button", { name: "Copy link" })).toBeVisible();
    await expect(page.getByText(`/r/${linkToken}?via=nfc`)).toBeAttached();
    await expectAccessible(page);
    expect(errors).toEqual([]);
  });

  test("an unknown card shows not found", async ({ page }) => {
    await page.goto("/card/not-a-real-token");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("We couldn’t find that page.");
  });
});
