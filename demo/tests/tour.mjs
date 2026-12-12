import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
page.setDefaultTimeout(20000);
const site = process.env.DEMO_URL || "http://127.0.0.1:5186/";
const base = site + "#/";
const errors = [];
page.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.status() + " " + r.url());
});
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text().slice(0, 300));
});
page.on("request", (r) => {
  if (r.url().startsWith("http") && !r.url().startsWith(site))
    errors.push(r.url());
});
const visit = async (route) => {
  await page.goto(base + route);
  await page.waitForFunction(
    (r) =>
      document.title.endsWith(r.split("/")[1] || r || "Demo comercial") &&
      !!document.querySelector("main"),
    route,
  );
};
const text = (t) => page.getByText(t, { exact: true }).first();
const click = async (t) => text(t).click();
const btn = (t) =>
  page.getByRole("button", { name: t, exact: true }).first().click();
const field = (s, v) => page.getByLabel(s).first().fill(v);
const confirm = () => page.locator("dialog .lime").click();
const state = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("GYM.demo01.v1")));
try {
  await visit("");
  await click("App del socio");
  await click("Empezar a entrenar");
  await btn("Aumentar kg");
  await click("Registrar serie");
  await btn("Pausar descanso");
  const paused = (await state()).work.left;
  assert.ok(paused > 0);
  await page.reload();
  await btn("Reanudar descanso");
  await btn("Omitir descanso");
  await page.locator(".sesion .line").last().click();
  await btn("Reducir kg");
  await click("Guardar corrección");
  assert.equal((await state()).work.entries[0].kg, 80);
  await btn("Sustituir ejercicio");
  await page
    .locator(".sesion .line")
    .filter({ hasText: "Flexiones" })
    .first()
    .click();
  await click("Registrar serie");
  assert.equal((await state()).work.entries[1].id, 7);
  await btn("Omitir descanso");
  await click("Finalizar");
  await confirm();
  await text("¡Sesión registrada!").waitFor();
  assert.equal((await state()).sessions[0].entries.length, 2);
  console.log("OK · sesión, persistencia, descanso, corrección y sustitución");
  await visit("socio/biblioteca");
  await btn("Ver espalda");
  await click("Remo inclinado");
  await text("Últimas cargas").waitFor();
  await visit("socio/escanear");
  for (const i of [1, 2, 3, 0, 0]) {
    await page.getByLabel("Escenario QR").selectOption(String(i));
    await click("Simular escaneo");
  }
  assert.equal((await state()).visits.length, 552);
  await visit("socio/catalogo");
  await page.locator(".catalogo .btn").first().click();
  await confirm();
  await text("Mis FitCoins").waitFor();
  assert.equal((await state()).members[0].coins, 1830);
  await visit("socio/abono");
  await page.locator(".abono .btn.lime").click();
  await confirm();
  assert.equal((await state()).members[0].days, 37);
  console.log(
    "OK · mapa muscular, validaciones de ingreso, cupón y renovación",
  );
  await visit("socio/gimnasio");
  await click("Cambiar a Forma Club");
  await text("Circuito funcional").waitFor();
  await visit("socio/canjes");
  assert.equal(await page.getByText(/Cupón GYM-/).count(), 0);
  await visit("socio/gimnasio");
  await click("Cambiar a gimnasio principal");
  await text("Fuerza superior").waitFor();
  await visit("admin");
  await page.locator("aside").getByText("Recepción", { exact: true }).click();
  await click("Alta rápida");
  await field("Nombre y apellido", "Demo del Río");
  await click("Crear socio");
  await text("Ficha del socio").waitFor();
  await click("Registrar cobro");
  await field("Pago parcial", "10000");
  await click("Registrar cobro");
  await confirm();
  assert.equal((await state()).members.at(-1).debt, 14980);
  await click("Registrar cobro");
  await confirm();
  assert.equal((await state()).members.at(-1).debt, 0);
  await visit("admin/recepcion");
  await click("Registrar ingreso");
  assert.equal((await state()).visits[0].id, 1320);
  await visit("admin/planes");
  await click("Crear plan");
  await field("Nombre del plan", "Plan demo");
  await click("Guardar plan");
  assert.equal((await state()).plans.at(-1).name, "Plan demo");
  console.log("OK · alta, recepción, pago parcial, cancelación y plan");
  await visit("admin/rutinas");
  await click("Nueva rutina");
  await field("Nombre de la rutina", "Plan de muestra");
  await page.locator(".catalog button").first().click();
  await field("Series", "1");
  await page.getByPlaceholder("Buscar por nombre o #número").fill("Alex Vega");
  await click("Alex Vega");
  await click("Guardar borrador");
  await click("Vista previa");
  await click("Asignar rutina");
  await confirm();
  await text("Ficha del socio").waitFor();
  await visit("socio");
  await text("Plan de muestra").waitFor();
  await click("Empezar a entrenar");
  await click("Registrar serie");
  await btn("Omitir descanso");
  await click("Finalizar");
  await confirm();
  await text("¡Sesión registrada!").waitFor();
  assert.equal((await state()).sessions[0].omitted, 0);
  console.log("OK · edición, asignación y sesión completa");
  await visit("admin/avisos");
  await field("Título", "Turnos especiales");
  await field("Contenido", "Aviso ficticio");
  await click("Publicar ahora");
  await visit("socio/avisos");
  await click("Turnos especiales");
  await visit("admin/premios");
  await field("Recompensa", "Botella de muestra");
  await btn("Crear recompensa");
  await visit("socio/catalogo");
  await text("Botella de muestra").waitFor();
  await visit("admin/reportes");
  const download = page.waitForEvent("download");
  await click("CSV");
  assert.equal((await download).suggestedFilename(), "GYM-demo.csv");
  await visit("saas");
  await click("Forma Club · Plus");
  await field("Cuota mensual", "15000");
  await click("Guardar cuota");
  assert.equal((await state()).orgs[1].limit, 15000);
  await visit("saas/soporte");
  await click("Resolver");
  await visit("");
  await btn("Cambiar tema");
  await page.reload();
  await page.locator(".light").waitFor();
  await click("Restablecer datos");
  await confirm();
  assert.equal((await state()).members.length, 1320);
  assert.equal((await state()).theme, false);
  console.log("OK · comunicado, premio, exportación, SaaS, tema y reinicio");
  for (const width of [320, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await visit("admin");
    if (width <= 1100) {
      await btn("Abrir menú");
      await btn("Cerrar");
    }
    await visit("socio");
    await click("Empezar a entrenar");
    await click("Registrar serie");
    await btn("Omitir descanso");
    assert.ok(
      await page.evaluate(
        () => document.querySelector(".scroll").scrollWidth <= innerWidth,
      ),
    );
    await visit("");
    await click("Restablecer datos");
    await confirm();
    console.log("OK · menú y registro", width);
  }
  assert.deepEqual(errors, []);
} catch (e) {
  console.log(page.url(), errors);
  throw e;
} finally {
  await browser.close();
}
