import { test, expect } from "@playwright/test";

const allowedOrigin =
  "https://site-ej01ej16k-yago-pikachu.vercel.app";

const tokenHeader = "x-vercel-trusted-oidc-idp-token";
const mutatingMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const routes = [
  { path: "/", name: "home" },
  { path: "/agendar", name: "agendar" },
  { path: "/fila", name: "fila" },
  { path: "/agendamentos", name: "meus-agendamentos" }
];

test(
  "Auditoria visual bloqueia escritas e valida páginas, rede e console",
  async ({ page }, testInfo) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const httpFailures: Array<{ url: string; status: number }> = [];
    const networkFailures: Array<{ url: string; error: string | null }> = [];
    const blockedWrites: Array<{ url: string; method: string }> = [];

    const token = process.env.VERCEL_TRUSTED_OIDC_TOKEN;
    if (!token) {
      throw new Error("Token OIDC indisponível.");
    }

    page.on("console", msg => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    page.on("pageerror", error => {
      pageErrors.push(error.message);
    });

    page.on("response", response => {
      if (response.status() >= 400) {
        httpFailures.push({
          url: response.url(),
          status: response.status()
        });
      }
    });

    page.on("requestfailed", request => {
      // Escritas bloqueadas são registradas separadamente abaixo.
      if (!mutatingMethods.has(request.method().toUpperCase())) {
        networkFailures.push({
          url: request.url(),
          error: request.failure()?.errorText ?? null
        });
      }
    });

    await page.route("**/*", async route => {
      const request = route.request();
      const requestUrl = new URL(request.url());
      const method = request.method().toUpperCase();
      const headers = await request.allHeaders();

      // Nunca encaminha um token recebido de outra origem.
      delete headers[tokenHeader];

      // Bloqueia métodos capazes de alterar estado em qualquer destino,
      // inclusive Preview, Supabase e serviços de terceiros.
      if (mutatingMethods.has(method)) {
        blockedWrites.push({ url: request.url(), method });
        await route.abort("blockedbyclient");
        return;
      }

      // O token temporário só é enviado à origem exata do Preview.
      if (requestUrl.origin === allowedOrigin) {
        headers[tokenHeader] = token;
      }

      await route.continue({ headers });
    });

    for (const route of routes) {
      const response = await page.goto(route.path, {
        waitUntil: "domcontentloaded"
      });

      const status = response?.status() ?? null;

      // Captura evidências mesmo quando a página responde com erro HTTP.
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
        status,
        ...metrics
      }));

      expect(
        status,
        `A página ${route.path} deve responder com HTTP 2xx`
      ).not.toBeNull();
      expect(
        status as number,
        `Resposta HTTP inválida em ${route.path}`
      ).toBeGreaterThanOrEqual(200);
      expect(
        status as number,
        `Resposta HTTP inválida em ${route.path}`
      ).toBeLessThan(300);

      expect(
        metrics.documentWidth,
        `Rolagem horizontal em ${route.path}`
      ).toBeLessThanOrEqual(metrics.viewportWidth + 1);
    }

    const diagnostics = {
      consoleErrors,
      pageErrors,
      httpFailures,
      networkFailures,
      blockedWrites
    };

    await testInfo.attach("visual-audit-diagnostics.json", {
      body: JSON.stringify(diagnostics, null, 2),
      contentType: "application/json"
    });

    expect(blockedWrites, "Foram tentadas operações de escrita no navegador").toEqual([]);
    expect(httpFailures, "Foram encontradas respostas HTTP 4xx/5xx").toEqual([]);
    expect(networkFailures, "Foram encontradas falhas de rede").toEqual([]);
    expect(consoleErrors, "Foram encontrados erros no console").toEqual([]);
    expect(pageErrors, "Foram encontrados erros JavaScript").toEqual([]);
  }
);
