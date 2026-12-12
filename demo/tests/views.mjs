import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
const url = (process.env.DEMO_URL || "http://127.0.0.1:5186/") + "#/";
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text().slice(0, 300));
});
await mkdir("evidencia", { recursive: true });
const routes = [
  "",
  "socio",
  "socio/progreso",
  "socio/entrenar",
  "socio/biblioteca",
  "socio/ingreso",
  "socio/beneficios",
  "socio/sesion",
  "admin",
  "admin/operacion",
  "admin/reportes",
  "admin/recepcion",
  "admin/socios",
  "admin/cobros",
  "admin/rutinas",
  "saas",
  "socio/wrapped",
  "socio/lab",
  "socio/coach",
  "socio/escanear",
  "socio/catalogo",
  "socio/abono",
  "admin/avisos",
  "admin/premios",
  "admin/asistencias",
  "admin/planes",
  "saas/tecnologia",
];
for (const path of process.argv.length > 2 ? process.argv.slice(2) : routes) {
  const mobile = path.startsWith("socio");
  await page.setViewportSize(
    mobile ? { width: 448, height: 936 } : { width: 1330, height: 898 },
  );
  await page.goto(url + path);
  await page
    .waitForSelector("main", { timeout: 20000 })
    .catch(() => console.log("main missing", path));
  await page.waitForTimeout(520);
  await page.evaluate(() =>
    Promise.all([...document.images].map((i) => i.decode())),
  );
  if (path === "socio/sesion") {
    await page.goto(url + "socio");
    await page.getByText("Empezar a entrenar").click();
    await page.getByText("Registrar serie", { exact: true }).click();
    await page.waitForTimeout(2850);
  }
  await page.evaluate(() => document.fonts.ready);
  const name = path.replaceAll("/", "-") || "portal";
  await page.screenshot({ path: "evidencia/" + name + ".png" });
  if (path === "socio/biblioteca") {
    await page.getByLabel("Ver espalda").click();
    await page.screenshot({ path: "evidencia/mapa-posterior.png" });
  }
  if (path === "socio/progreso") {
    await page.getByLabel("Ejercicio", { exact: true }).selectOption("0");
    await page.screenshot({ path: "evidencia/progreso-cargas.png" });
  }
  console.log(
    name,
    await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.scrollHeight,
      document.querySelector(".scroll")?.scrollWidth,
    ]),
  );
}
console.log(errors);
await browser.close();
if (errors.length) process.exitCode = 1;
