import { defineConfig, devices } from "@playwright/test";

// End-to-end tests against a running app with the seed data (pnpm db:reset).
// Locally: E2E_BASE_URL defaults to the dev server. In CI: the production
// image from compose.yaml, on port 3100.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3210",
    locale: "pt-BR",
    trace: "retain-on-failure",
  },
  projects: [{ name: "celular", use: { ...devices["Pixel 7"] } }],
});
