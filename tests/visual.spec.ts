import { test, expect } from "@playwright/test";

const routes = [
  { path: "/", name: "home" },
  { path: "/agendar", name: "agendar" },
  { path: "/fila", name: "fila" },
  { path: "/agendamentos", name: "meus-agendamentos" }
];

test("captura páginas do cliente e verifica responsividade sem enviar formulários", async ({ page }, testInfo) => {
  const consoleErrors: string[] = [];
  page.on("console", msg => { if (msg.type() === "error") consoleErrors.push(msg.text()); });
  page.on("pageerror", error => consoleErrors.push(error.message));

  for (const route of routes) {
    const response = await page.goto(route.path, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: testInfo.outputPath(`${route.name}.png`), fullPage: true });

    const metrics = await page.evaluate(() => ({
      viewportWidth: document.documentElement.clientWidth,
      documentWidth: document.documentElement.scrollWidth,
      title: document.title
    }));
    console.log(JSON.stringify({ route: route.path, status: response?.status() ?? null, ...metrics }));
    expect(metrics.documentWidth, `Rolagem horizontal em ${route.path}`).toBeLessThanOrEqual(metrics.viewportWidth + 1);
  }

  await testInfo.attach("console-errors.json", {
    body: JSON.stringify(consoleErrors, null, 2),
    contentType: "application/json"
  });
  console.log("Erros de console:", JSON.stringify(consoleErrors));
});
