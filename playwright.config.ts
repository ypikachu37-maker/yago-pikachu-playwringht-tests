import { defineConfig } from "@playwright/test";

const allowedUrl =
  "https://site-ej01ej16k-yago-pikachu.vercel.app";

if (process.env.PREVIEW_URL !== allowedUrl) {
  throw new Error("Destino não autorizado.");
}

if (!process.env.VERCEL_TRUSTED_OIDC_TOKEN) {
  throw new Error("Identidade OIDC ausente.");
}

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,

  reporter: [
    ["list"],
    ["html", {
      outputFolder: "playwright-report",
      open: "never"
    }]
  ],

  use: {
    baseURL: allowedUrl,
    headless: true,
    screenshot: "only-on-failure",
    trace: "off",
    serviceWorkers: "block"
  },

  projects: [
    {
      name: "mobile-320",
      use: { viewport: { width: 320, height: 800 } }
    },
    {
      name: "mobile-360",
      use: { viewport: { width: 360, height: 800 } }
    },
    {
      name: "mobile-390",
      use: { viewport: { width: 390, height: 844 } }
    },
    {
      name: "mobile-430",
      use: { viewport: { width: 430, height: 900 } }
    },
    {
      name: "tablet-768",
      use: { viewport: { width: 768, height: 1024 } }
    }
  ]
});
