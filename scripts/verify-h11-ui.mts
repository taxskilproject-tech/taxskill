import { mkdirSync, writeFileSync } from "node:fs";
import type { Page } from "playwright-core";
import { chromium } from "playwright-core";

import { loadH11LabEnvironment } from "./utils/h11-lab-environment";

const environment = loadH11LabEnvironment();
const origin = environment.APP_BASE_URL;
const allowedOrigins = new Set<string>([
  origin,
  environment.NEXT_PUBLIC_SUPABASE_URL,
]);
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const audit = process.argv.includes("--audit");
const output = audit
  ? "test-results/local/audit-after"
  : "docs/hitos/evidencias/capturas/h11";
mkdirSync(output, { recursive: true });
const checks: string[] = [];
const errors: string[] = [];
async function checkResponsiveWidths(page: Page) {
  for (const width of [375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    if (
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      )
    ) {
      console.log(
        await page.evaluate(() =>
          [...document.querySelectorAll("main *")]
            .filter(
              (element) =>
                element.getBoundingClientRect().right > window.innerWidth,
            )
            .map((element) => ({
              tag: element.tagName,
              id: element.id,
              width: element.getBoundingClientRect().width,
            }))
            .slice(0, 15),
        ),
      );
      throw new Error("HORIZONTAL_OVERFLOW_" + width);
    }
  }
  checks.push("375, 390, 768, 1024 y 1440px sin desbordamiento");
}
async function checkAuditWidths(
  page: Page,
  email: string,
  index: number,
  admin: boolean,
) {
  for (const width of [320, 375, 768, 1024, 1366]) {
    await page.setViewportSize({ width, height: 812 });
    await page.evaluate(
      () => new Promise<number>((resolve) => requestAnimationFrame(resolve)),
    );
    if (
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      )
    )
      errors.push(email.split("@")[0] + "-" + index + "-" + width);
    if (admin && (width === 320 || width === 1366))
      await page.screenshot({
        path: output + "/" + index + "-" + width + ".png",
      });
  }
}
function observeFirstResult() {
  const selector =
    location.pathname === "/dashboard"
      ? 'main button[aria-label="Fuera de plazo de H11 Empresa A"]'
      : "main article";
  const result = document.querySelector(selector);
  if (!result?.getClientRects().length) return false;
  performance.mark("h11-visible");
  return true;
}
function navigationMetrics() {
  const [navigation] = performance.getEntriesByType("navigation");
  const [visible] = performance.getEntriesByName("h11-visible");
  const requests = performance
    .getEntriesByType("resource")
    .filter((entry) => entry.name.includes("/rpc/h07_query"));
  return {
    htmlMs:
      navigation instanceof PerformanceNavigationTiming
        ? Math.round(navigation.responseEnd)
        : null,
    firstReportRequestMs: Math.round(requests[0]?.startTime ?? 0),
    lastReportEndMs: Math.round(
      Math.max(0, ...requests.map((entry) => entry.startTime + entry.duration)),
    ),
    visibleMs: Math.round(visible.startTime),
  };
}
async function measureViews(page: Page, paths: string[]) {
  await page.setViewportSize({ width: 1366, height: 768 });
  const measurements = [];
  for (const path of paths) {
    const times: number[] = [];
    const samples = [];
    for (let run = 0; run <= 20; run++) {
      const start = performance.now();
      await page.goto(origin + "/" + path, { waitUntil: "domcontentloaded" });
      const target = path.startsWith("dashboard")
        ? page.getByRole("button", { name: /Fuera de plazo de H11 Empresa A/ })
        : page.locator("main article");
      await Promise.all([
        target.first().waitFor(),
        page.waitForFunction(observeFirstResult),
      ]);
      times.push(Math.round(performance.now() - start));
      samples.push(await page.evaluate(navigationMetrics));
    }
    const ordered = times.slice(1).sort((a, b) => a - b);
    measurements.push({
      path,
      samples: samples.slice(1),
      ordered,
      p50: ordered[9],
      p95: ordered[18],
      max: ordered[19],
    });
  }
  writeFileSync(
    output + "/latency.json",
    JSON.stringify(measurements, null, 2) + "\n",
  );
}
async function auditWorkspace(page: Page, email: string, companyId: string) {
  const admin = email === "h11-admin@example.test";
  const views = [
    "dashboard?document_month=2026-10",
    "actividades",
    "documentos?document_month=2026-10",
    "documentos?document_month=2026-10&document_view=pending",
    "empresas",
    `empresas/${companyId}?tab=resumen`,
    `empresas/${companyId}?tab=tributario`,
    "notificaciones",
  ];
  if (admin)
    views.push(
      `empresas/${companyId}?tab=laboral_general`,
      `empresas/${companyId}?tab=laboral_trabajador`,
      "buzon-sunat",
      "reportes",
      "auditoria",
      "usuarios",
      ...[
        "catalogo",
        "plantillas",
        "reglas",
        "roles",
        "responsables",
        "parametros",
        "historial",
        "whatsapp",
        "operacion",
      ].map((tab) => "configuracion?tab=" + tab),
    );
  for (const [index, path] of views.entries()) {
    await page.goto(origin + "/" + path);
    await page
      .locator("main h1")
      .first()
      .waitFor({ timeout: 5000 })
      .catch(async () => {
        await page.locator("main").waitFor();
      });
    await page.waitForLoadState("networkidle");
    await checkAuditWidths(page, email, index, admin);
  }
  checks.push(
    email.split("@")[0] + " · " + views.length + " vistas en cinco anchos",
  );
  if (!admin) return;
  const mode = page.locator("#operation-mode");
  await mode.waitFor();
  if ((await mode.inputValue()) !== "generation_only")
    throw new Error("UNEXPECTED_OPERATION_MODE");
  await page.getByText(/deben permanecer pausados/).waitFor();
  if (await page.getByText(/No se pudo consultar la preparación/).count())
    throw new Error("PREPARATION_CHECK_FAILED");
  await mode.selectOption("production");
  await page
    .getByText(/Avisos y resumen diario.*no está configurado/)
    .waitFor();
  await mode.selectOption("generation_only");
  checks.push("Evaluación de generación con WhatsApp pausado y modo completo");
  await page.goto(origin + "/configuracion?tab=historial");
  const profiles = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/rest/v1/profiles" &&
      response.url().includes("organization_members") &&
      response.request().method() === "GET",
  );
  await page.locator("#history-entity").selectOption("profiles");
  if (!(await profiles).ok()) throw new Error("PROFILE_HISTORY_FAILED");
  checks.push("Historial de perfiles filtrado por membresía");
  await measureViews(page, [views[0], views[2], views[3]]);
  await page.goto(origin + "/documentos?document_month=2026-10&page=2");
  await page.locator("main article").first().waitFor();
  await page.goto(
    origin + "/documentos?document_view=pending&document_month=2026-10&page=2",
  );
  await page.locator("main article").first().waitFor();
  await page
    .locator("#company-context")
    .selectOption({ label: "H11 Empresa B" });
  await page.waitForURL(
    (url) =>
      !url.searchParams.has("page") || url.searchParams.get("page") === "1",
  );
  await page.getByText("Sin entregas pendientes", { exact: true }).waitFor();
  checks.push("Página fuera de rango y cambio de empresa");
  await page.goto(origin + "/notificaciones?view=buzon");
  await page.getByRole("button", { name: "Actualizar avisos" }).waitFor();
  const request = page.waitForRequest(
    (req) =>
      req.url() ===
        environment.NEXT_PUBLIC_SUPABASE_URL + "/rest/v1/rpc/h10_query" &&
      req.method() === "POST" &&
      req.postDataJSON().p_resource === "alerts",
  );
  await page.getByRole("button", { name: "Actualizar avisos" }).click();
  await request;
  checks.push("Actualizar recarga alertas guardadas del buzón");
  const roles = (url: URL) =>
    url.origin === environment.NEXT_PUBLIC_SUPABASE_URL &&
    url.pathname === "/rest/v1/roles";
  await page.route(roles, (route) =>
    route.fulfill({
      status: 400,
      json: { message: "Local test only" },
      headers: { "access-control-allow-origin": origin },
    }),
  );
  await page.goto(origin + "/empresas");
  await page.getByRole("button", { name: "Nueva empresa" }).click();
  const retry = page.getByRole("button", { name: "Reintentar consulta" });
  await retry.waitFor();
  await page.unroute(roles);
  await retry.click();
  await page.getByRole("dialog").locator("form").waitFor();
  checks.push("Recuperación tras fallo del directorio");
}
async function verifyProfile(email: string) {
  const session = await browser.newContext({
    viewport: { width: 1366, height: 768 },
  });
  await session.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (!allowedOrigins.has(url.origin))
      throw new Error("REMOTE_TEST_DESTINATION_FORBIDDEN");
    await route.continue();
  });
  const page = await session.newPage();
  page.on("pageerror", (error) => errors.push(error.name));
  await page.goto(origin + "/login");
  await page.getByLabel(/Correo/).fill(email);
  await page
    .getByLabel("Contraseña", { exact: true })
    .fill(environment.H11_FIXTURE_PASSWORD);
  await page.getByRole("button", { name: "Ingresar al estudio" }).click();
  await page.waitForURL("**/dashboard", { timeout: 30000 });
  const indicators = page.getByRole("region", {
    name: "Indicadores por empresa",
  });
  await indicators.getByLabel("Periodo documental").fill("2026-10");
  const late = page
    .getByRole("button", { name: /Fuera de plazo de H11 Empresa A/ })
    .first();
  await late.waitFor({ state: "visible" });
  await late.click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByRole("heading", { name: "Fuera de plazo", exact: true })
    .waitFor();
  await dialog
    .getByRole("link", { name: "PDT 2" })
    .or(dialog.getByRole("link", { name: "PDT 1" }))
    .first()
    .waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  if (!(await late.evaluate((element) => document.activeElement === element)))
    throw new Error("DIALOG_FOCUS_NOT_RESTORED");
  checks.push(
    email.split("@")[0] + ": login, mes y detalle del indicador, Escape",
  );
  if (email === "h11-admin@example.test")
    await page.screenshot({
      path: output + "/indicadores-escritorio.png",
      fullPage: true,
    });
  const companyId = await page
    .getByLabel("Contexto de empresa", { exact: true })
    .first()
    .locator("option")
    .filter({ hasText: "H11 Empresa A" })
    .getAttribute("value");
  if (!companyId) throw new Error("LOCAL_COMPANY_REQUIRED");
  await page.goto(
    origin + "/empresas/" + companyId + "?tab=resumen&document_month=2026-10",
  );
  await page
    .getByRole("button", { name: "Fuera de plazo de H11 Empresa A" })
    .first()
    .waitFor();
  checks.push(
    email.split("@")[0] + ": resumen de empresa con pestaña y periodo",
  );
  await page.goto(origin + "/documentos?document_month=2026-10");
  await page
    .getByRole("button", { name: "Archivos subidos", exact: true })
    .waitFor();
  await page.getByRole("button", { name: "Abrir archivo" }).first().waitFor();
  if (email === "h11-client@example.test") {
    if (await page.getByLabel("Asistente contable", { exact: true }).count())
      throw new Error("CLIENT_SEES_ASSISTANT_SELECTOR");
  } else {
    await page
      .getByLabel("Asistente contable", { exact: true })
      .selectOption({ index: 1 });
    await page.waitForURL(/assistant_id=/);
  }
  await page
    .getByRole("button", { name: "Pendientes de entrega", exact: true })
    .click();
  await page.waitForURL(/document_view=pending/);
  await page
    .getByText("Archivos requeridos por subir o corregir.", { exact: true })
    .waitFor();
  await page.getByRole("link", { name: /PDT/ }).first().waitFor();
  const pendingOrigin = page.url();
  await page.getByRole("link", { name: /PDT/ }).first().click();
  await page.waitForURL(/\/actividades\//);
  if (!new URL(page.url()).searchParams.has("deliverableId"))
    throw new Error("SELECTED_FILE_NOT_PRESERVED");
  await page.getByRole("link", { name: "← Volver al listado" }).click();
  await page.waitForURL(pendingOrigin);
  await page.getByRole("link", { name: /PDT/ }).first().waitFor();
  checks.push(
    email.split("@")[0] +
      ": subidas, asistente, pendientes y retorno al listado",
  );
  if (email === "h11-admin@example.test") {
    await page.screenshot({
      path: output + "/pendientes-escritorio.png",
      fullPage: true,
    });
    await checkResponsiveWidths(page);
    await page.setViewportSize({ width: 390, height: 844 });
    if (
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      )
    )
      throw new Error("MOBILE_HORIZONTAL_OVERFLOW");
    await page.screenshot({
      path: output + "/pendientes-movil.png",
      fullPage: false,
    });
    await page.goto(origin + "/dashboard?document_month=2026-10");
    await page
      .locator("summary")
      .filter({ hasText: "H11 Empresa A" })
      .waitFor();
    await page.locator("summary").filter({ hasText: "H11 Empresa A" }).click();
    await page
      .getByRole("button", { name: "Fuera de plazo de H11 Empresa A" })
      .last()
      .waitFor();
    await page.screenshot({
      path: output + "/indicadores-movil.png",
      fullPage: false,
    });
    checks.push("Móvil 390px sin desbordamiento y empresa ampliable");
  }
  if (audit) await auditWorkspace(page, email, companyId);
  await session.close();
}
try {
  for (const email of [
    "h11-admin@example.test",
    "h11-staff@example.test",
    "h11-supervisor@example.test",
    "h11-client@example.test",
  ])
    await verifyProfile(email);
  if (errors.length)
    throw new Error("BROWSER_RUNTIME_ERRORS " + errors.join(", "));
  writeFileSync(
    audit ? output + "/checks.json" : "docs/hitos/evidencias/h11-ui.json",
    JSON.stringify(
      {
        recorded_at: new Date().toISOString(),
        environment: "docker_h11_54631_app_4011",
        fictitious: true,
        checks,
        runtime_errors: errors.length,
        remote_requests: false,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(checks.length + " recorridos de interfaz H11 aprobados.");
} finally {
  await browser.close();
}
