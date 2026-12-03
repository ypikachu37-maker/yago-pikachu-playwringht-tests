import { test, expect } from "@playwright/test";

const allowedOrigin =
  "https://site-ej01ej16k-yago-pikachu.vercel.app";

const tokenHeader =
  "x-vercel-trusted-oidc-idp-token";

test.beforeEach(async ({ page }) => {
  const token = process.env.VERCEL_TRUSTED_OIDC_TOKEN;

  if (!token) {
    throw new Error("Token OIDC indisponível.");
  }

  await page.route("**/*", async route => {
    const requestUrl = new URL(route.request().url());
    const headers = await route.request().allHeaders();

    // Remove qualquer token herdado antes de decidir o destino.
    delete headers[tokenHeader];

    // Envia o token somente ao Preview autorizado, nunca a terceiros.
    if (requestUrl.origin === allowedOrigin) {
      headers[tokenHeader] = token;
    }

    await route.continue({ headers });
  });
});

const routes = [
  { path: "/", name: "home" },
  { path: "/agendar", name: "agendar" },
  { path: "/fila", name: "fila" },
  { path: "/agendamentos", name: "meus-agendamentos" }
];

test(
  "Auditoria visual sem operações de escrita",
  async ({ page }, testInfo) => {
    const consoleErrors: string[] = [];

    page.on("console", msg => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    page.on("pageerror", error => {
      consoleErrors.push(error.message);
    });

    for (const route of routes) {
      const response = await page.goto(route.path, {
        waitUntil: "domcontentloaded"
      });

      await page.waitForTimeout(1000);

      await page.screenshot({
        path: testInfo.outputPath(`${route.name}.png`),
        fullPage: true
      });

      const metrics = await page.evaluate(() => ({
        viewportWidth: document.documentElement.clientWidth,
        documentWidth: document.documentElement.scrollWidth,
        title: document.title
      }));

      console.log(JSON.stringify({
        route: route.path,
        status: response?.status() ?? null,
        ...metrics
      }));

      expect(
        metrics.documentWidth,
        `Rolagem horizontal em ${route.path}`
      ).toBeLessThanOrEqual(metrics.viewportWidth + 1);
    }

    await testInfo.attach("console-errors.json", {
      body: JSON.stringify(consoleErrors, null, 2),
      contentType: "application/json"
    });

    console.log("Erros de console:", JSON.stringify(consoleErrors));
  }
);
