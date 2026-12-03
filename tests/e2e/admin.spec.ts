import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { E2E_ADMIN_PASSWORD, E2E_SALES_SECRET } from "../../playwright.config";
import { deriveLinkToken } from "../../src/lib/sales-tokens";
import { salesReps } from "../../src/content/sales-reps";

const rep = salesReps.find((r) => r.active)!;
const repName = `${rep.firstName} ${rep.lastName}`;

test.describe("sales admin (signed out)", () => {
  test("asks for a password", async ({ request }) => {
    for (const path of ["/admin", "/admin/sales", "/admin/inquiries"]) {
      const res = await request.get(path);
      expect(res.status()).toBe(401);
      expect(res.headers()["www-authenticate"]).toMatch(/^Basic /);
      expect(res.headers()["x-robots-tag"]).toContain("noindex");
    }
  });
  test("rejects a wrong password", async ({ request }) => {
    const res = await request.get("/admin/sales", {
      headers: { Authorization: `Basic ${Buffer.from("admin:wrong-password-123").toString("base64")}` },
    });
    expect(res.status()).toBe(401);
  });
});

test.describe("sales admin (signed in)", () => {
  test.use({ httpCredentials: { username: "admin", password: E2E_ADMIN_PASSWORD } });

  test("shows each rep with their My card link", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/admin");
    await page.getByRole("link", { name: /Sales reps/ }).click();
    await expect(page).toHaveURL(/\/admin\/sales$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sales reps");
    const row = page.getByRole("row", { name: new RegExp(repName) });
    await expect(row.getByRole("link", { name: /My card/ })).toHaveAttribute("href", /\/card\//);
    await page.getByRole("link", { name: "7 days" }).click();
    await expect(page).toHaveURL(/days=7$/);
    await expect(page.getByRole("link", { name: "7 days" })).toHaveAttribute("aria-current", "page");

    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test("counts a QR scan (needs E2E_REDIS_URL)", async ({ page, browser, baseURL }) => {
    test.skip(!process.env.E2E_REDIS_URL, "set E2E_REDIS_URL to a disposable Redis to run");
    const qrCell = () => page.getByRole("row", { name: new RegExp(repName) }).getByRole("cell").nth(2);
    await page.goto("/admin/sales?days=7");
    const before = Number((await qrCell().textContent())?.split("·")[0]);

    const customer = await browser.newContext({ baseURL });
    const customerPage = await customer.newPage();
    await customerPage.goto(`/r/${deriveLinkToken(E2E_SALES_SECRET, rep.id, rep.linkVersion)}?via=qr`);
    await customer.close();

    await expect(async () => {
      await page.reload();
      expect(Number((await qrCell().textContent())?.split("·")[0])).toBeGreaterThan(before);
    }).toPass({ timeout: 10_000 });
  });
});
