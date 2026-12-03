import { defineConfig } from "@playwright/test";

if (!process.env.PREVIEW_URL) {
  throw new Error("PREVIEW_URL is required. Supply the exact Vercel Preview URL, not production.");
}

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],
  use: { baseURL: process.env.PREVIEW_URL, headless: true, screenshot: "only-on-failure", trace: "retain-on-failure" },
  projects: [
    { name: "mobile-320", use: { viewport: { width: 320, height: 800 } } },
    { name: "mobile-360", use: { viewport: { width: 360, height: 800 } } },
    { name: "mobile-390", use: { viewport: { width: 390, height: 844 } } },
    { name: "mobile-430", use: { viewport: { width: 430, height: 900 } } },
    { name: "tablet-768", use: { viewport: { width: 768, height: 1024 } } }
  ]
});
