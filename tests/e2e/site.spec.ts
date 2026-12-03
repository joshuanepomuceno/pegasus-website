import { E2E_ADMIN_PASSWORD } from "../../playwright.config";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const routes = [
  { path: "/", h1: "Technology built with purpose." },
  { path: "/about", h1: "Building technology with a long-term perspective." },
  { path: "/products", h1: "Products built around real people." },
  { path: "/products/tarapickle", h1: "Play. Connect. Compete." },
  { path: "/products/olympus", h1: "Publish with confidence." },
  { path: "/products/ares", h1: "Plan the work. Track the progress." },
  { path: "/products/hephaestus", h1: "People operations, made simpler." },
  { path: "/products/hermes", h1: "Customers and finances, in one place." },
  { path: "/solutions", h1: "Practical technology for evolving organizations." },
  { path: "/contact", h1: "Start a conversation." },
  { path: "/privacy", h1: "Privacy" },
];

test.describe("key routes", () => {
  for (const route of routes) {
    test(`${route.path} renders, is accessible and has no console errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(e.message));

      const res = await page.goto(route.path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(route.h1);
      await expect(page.locator("h1")).toHaveCount(1);

      // Unique title, description and canonical.
      await expect(page).toHaveTitle(/Pegasus Systems/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{40,}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${route.path === "/" ? "" : route.path}$`));
      // Private preview mode by default.
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test("unknown routes return the 404 page", async ({ page }) => {
    const res = await page.goto("/does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("We couldn’t find that page.");
  });

  test("no links point to empty or missing pages", async ({ page, request }) => {
    const seen = new Set<string>();
    for (const route of routes) {
      await page.goto(route.path);
      const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
      for (const href of hrefs) {
        expect(href).not.toBe("#");
        expect(href).not.toBe("");
        if (href.startsWith("/") && !href.startsWith("/#")) seen.add(href.split("#")[0]);
      }
    }
    for (const href of seen) {
      expect((await request.get(href)).status(), href).toBe(200);
    }
  });
});

test.describe("navigation", () => {
  test("skip link moves focus to main content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("product cards link to detail pages", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "TaraPickle", exact: true }).first().click();
    await expect(page).toHaveURL(/\/products\/tarapickle$/);
  });
});

test.describe("desktop header", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024, "desktop only");

  test("products dropdown works by keyboard and closes on Escape", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    const trigger = nav.getByRole("button", { name: "Products" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(nav.getByRole("link", { name: /Pegasus Hephaestus/ })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toBeFocused();

    await trigger.click();
    await nav.getByRole("link", { name: /Pegasus Hephaestus/ }).click();
    await expect(page).toHaveURL(/\/products\/hephaestus$/);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});

test.describe("mobile menu", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= 1024, "mobile only");

  test("opens, navigates and closes", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Open menu" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    const mobileNav = page.getByRole("navigation", { name: "Mobile" });
    await expect(mobileNav).toBeHidden();
    await toggle.click();
    await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
    await expect(mobileNav).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(mobileNav).toBeHidden();

    await page.getByRole("button", { name: "Open menu" }).click();
    await mobileNav.getByRole("link", { name: "Solutions" }).click();
    await expect(page).toHaveURL(/\/solutions$/);
    await expect(mobileNav).toBeHidden();
  });
});

test.describe("contact (default: not configured)", () => {
  test("shows a truthful notice instead of a non-working form", async ({ page }) => {
    await page.goto("/contact?interest=tarapickle");
    await expect(page.getByRole("heading", { name: "Online inquiries are not open yet." })).toBeVisible();
    await expect(page.locator("form")).toHaveCount(0);
  });

  test("API refuses submissions while disabled", async ({ request }) => {
    const res = await request.post("/api/contact", { data: { name: "x" } });
    expect(res.status()).toBe(503);
    expect(await res.json()).toMatchObject({ ok: false });
  });

  test("API rejects non-JSON bodies", async ({ request }) => {
    const res = await request.post("/api/contact", { form: { name: "x" } });
    expect(res.status()).toBe(415);
  });
});

test.describe("quote requests", () => {
  test("product pages link to a preselected quote request", async ({ page }) => {
    await page.goto("/products/hermes");
    const quote = page.getByRole("link", { name: "Request a quote" }).first();
    await expect(quote).toHaveAttribute("href", "/contact?interest=hermes&type=quote");
  });

  test("the sports venture has no quote link", async ({ page }) => {
    await page.goto("/products/tarapickle");
    await expect(page.getByRole("link", { name: "Request a quote" })).toHaveCount(0);
  });
});

test.describe("inquiry inbox", () => {
  test("is noindex and uncached, and needs the admin password", async ({ request }) => {
    const res = await request.get("/admin/inquiries");
    expect(res.status()).toBe(401);
    expect(res.headers()["x-robots-tag"]).toContain("noindex");
    expect(res.headers()["cache-control"]).toContain("no-store");
  });

  test.describe("signed in", () => {
    test.use({ httpCredentials: { username: "admin", password: E2E_ADMIN_PASSWORD } });

    test("is reachable from the admin home and is accessible", async ({ page }) => {
      await page.goto("/admin");
      await page.getByRole("link", { name: /Inquiries/ }).click();
      await expect(page).toHaveURL(/\/admin\/inquiries$/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Inquiries");
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(results.violations).toEqual([]);
    });
  });

  test("is not in the sitemap", async ({ request }) => {
    expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/admin");
  });
});

test.describe("SEO files", () => {
  test("robots.txt blocks crawling in preview mode and sitemap lists launch routes", async ({ request }) => {
    expect(await (await request.get("/robots.txt")).text()).toMatch(/Disallow: \//);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const route of routes.filter((r) => r.path !== "/")) expect(sitemap).toContain(route.path);
  });

  test("social preview image is served", async ({ request }) => {
    const res = await request.get("/opengraph-image");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
  });
});
