import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3200);
export const E2E_SALES_SECRET = "e2e-only-sales-link-secret-0123456789";
export const E2E_ADMIN_PASSWORD = "e2e-only-admin-password";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "off" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Desktop Chrome"], viewport: { width: 360, height: 780 }, hasTouch: true } },
  ],
  // Runs against the production build. Run `npm run build` first.
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    // Test-only secret so the sales rep link flow can be exercised.
    env: {
      SALES_LINK_SECRET: E2E_SALES_SECRET,
      SALES_ADMIN_PASSWORD: E2E_ADMIN_PASSWORD,
      // Optional: point at a disposable Redis to exercise statistics end to end.
      ...(process.env.E2E_REDIS_URL ? { REDIS_URL: process.env.E2E_REDIS_URL } : {}),
    },
  },
});
