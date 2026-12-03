// @ts-check
import { defineConfig, devices } from "@playwright/test";

// With no BASE_URL the checks run against a local copy of this folder (pull requests).
// With BASE_URL set they run against a real site (the weekly live check).
const live = process.env.BASE_URL;

export default defineConfig({
  testDir: "tests",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: live || "http://localhost:4173" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: live ? undefined : {
    command: "node tests/serve.mjs",
    url: "http://localhost:4173/index.html",
    reuseExistingServer: !process.env.CI,
  },
});
