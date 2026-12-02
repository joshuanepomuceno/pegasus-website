import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { E2E_ADMIN_PASSWORD } from "../../playwright.config";

// A real 64×48 PNG (solid teal), generated once, so the browser can decode and resize it.
const PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAY0lEQVR4nO3PwQkAIBDAsNvATX06v0P4CEKhA6Szzv664YIGtKABLWhACxrQgga0oAEtaEALGtCCBrSgAS1oQAsa0IIGtKABLWhACxrQgga0oAEtaEALGtCCBrSgAS1oQAseuyQfZKb+YDD+AAAAAElFTkSuQmCC";

test.describe("rep editor (needs E2E_REDIS_URL)", () => {
  test.describe.configure({ mode: "serial" });
  test.skip(!process.env.E2E_REDIS_URL, "set E2E_REDIS_URL to a disposable Redis to run");
  test.use({ httpCredentials: { username: "admin", password: E2E_ADMIN_PASSWORD } });

  test("add, fix errors, edit, scan, replace link and delete a rep", async ({ page, browser, baseURL }, testInfo) => {
    const lastName = `Tester${testInfo.project.name === "mobile" ? "Mobile" : "Desktop"}${Date.now() % 100000}`;
    const fullName = `Ana ${lastName}`;

    await page.goto("/admin/sales");
    await page.getByRole("link", { name: "Add rep" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Add a sales rep");

    // First attempt with a bad phone number: the error shows and typed values stay.
    await page.getByLabel("First name").fill("Ana");
    await page.getByLabel("Last name").fill(lastName);
    await page.getByLabel("Job title").fill("Account Executive");
    await page.getByLabel("Work email").fill("ana@example.com");
    await page.getByLabel("Work phone (optional)").fill("0917 123");
    await page.getByLabel("Headline").fill("Plan your projects with Ares");
    await page.getByLabel("Button label").fill("Book a demo");
    await page.getByLabel("Product", { exact: true }).selectOption("ares");
    await page.locator("#photo").setInputFiles({ name: "ana.png", mimeType: "image/png", buffer: Buffer.from(PNG_BASE64, "base64") });
    await expect(page.locator('input[name="photoData"]')).toHaveValue(/^data:image\/jpeg;base64,/);
    await page.getByRole("button", { name: "Add rep" }).click();
    await expect(page.getByText("Use international format")).toBeVisible();
    await expect(page.getByLabel("Last name")).toHaveValue(lastName);

    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);

    await page.getByLabel("Work phone (optional)").fill("+63 917 123 4567");
    await page.getByRole("button", { name: "Add rep" }).click();
    await expect(page).toHaveURL(/\/admin\/sales\?notice=added/);
    await expect(page.getByRole("status")).toContainText(`${fullName} was added`);
    const row = page.getByRole("row", { name: new RegExp(fullName) });
    await expect(row).toBeVisible();
    await expect(page.getByText(`${fullName} — added`)).toBeVisible();

    // Edit. (Reloads drop the hidden copy of the previous page that Next keeps for back navigation.)
    await row.getByRole("link", { name: /Edit/ }).click();
    await expect(page).toHaveURL(/\/admin\/sales\/reps\//);
    await page.reload();
    await page.getByLabel("Job title").fill("Senior Account Executive");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("status")).toContainText("details were saved");

    // The customer flow uses the new details and uploaded photo.
    await page.getByRole("row", { name: new RegExp(fullName) }).getByRole("link", { name: /Edit/ }).click();
    await expect(page).toHaveURL(/\/admin\/sales\/reps\//);
    await page.reload();
    const nfcLink = (await page.getByText(/\/r\/.+\?via=nfc$/).textContent())!.trim();
    const customer = await browser.newContext({ baseURL });
    const cp = await customer.newPage();
    await cp.goto(nfcLink.replace(/^https?:\/\/[^/]+/, ""));
    await expect(cp.getByRole("heading", { level: 1 })).toHaveText(fullName);
    await expect(cp.getByText("Senior Account Executive")).toBeVisible();
    const photo = cp.locator('header img[src*="/sales-photo/"]');
    await expect(photo).toBeVisible();
    expect((await cp.request.get((await photo.getAttribute("src"))!)).headers()["content-type"]).toBe("image/jpeg");

    // Replace the link: the old one stops working.
    await page.getByRole("button", { name: "Issue a new link" }).click();
    await expect(page.getByRole("status")).toContainText("New link issued");
    await cp.goto(nfcLink.replace(/^https?:\/\/[^/]+/, ""));
    await expect(cp.getByRole("heading", { level: 1 })).toHaveText(/expired/);
    await customer.close();

    // Delete needs the confirmation box.
    await page.getByRole("button", { name: "Delete rep" }).click();
    await expect(page.getByRole("status")).toContainText("tick the confirmation box");
    await page.getByLabel("Yes, delete this rep").check();
    await page.getByRole("button", { name: "Delete rep" }).click();
    await expect(page.getByRole("status")).toContainText(`was deleted`);
    await expect(page.getByText(`${fullName} — deleted`)).toBeVisible();
  });
});
