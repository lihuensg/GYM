import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
await mkdir("evidencia", { recursive: true });
const b = await chromium.launch({ channel: "chrome" }),
  p = await b.newPage(),
  errors = [];
p.on("pageerror", (e) => errors.push(String(e)));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text().slice(0, 250));
});
const base = (process.env.DEMO_URL || "http://127.0.0.1:5186/") + "#/";
const pages = [
  "",
  ...[
    "",
    "/entrenar",
    "/ingreso",
    "/beneficios",
    "/progreso",
    "/biblioteca",
    "/perfil",
    "/abono",
    "/lab",
    "/coach",
    "/escanear",
    "/ajustes",
    "/actividad",
    "/ejercicio/2",
    "/wrapped",
    "/canjes",
    "/catalogo",
    "/historial",
    "/reto",
    "/avisos",
    "/gimnasio",
  ].map((s) => "socio" + s),
  ...[
    "",
    "/operacion",
    "/reportes",
    "/recepcion",
    "/socios",
    "/planes",
    "/cobros",
    "/rutinas",
    "/asistencias",
    "/ia",
    "/clases",
    "/premios",
    "/avisos",
    "/config",
    "/profesores",
    "/ficha",
  ].map((s) => "admin" + s),
  ...[
    "",
    "/organizaciones",
    "/planes",
    "/tecnologia",
    "/soporte",
    "/auditoria",
  ].map((s) => "saas" + s),
];
let count = 0;
await p.goto(base);
await p.waitForSelector(".portal");
for (const width of [320, 375, 390, 768, 1024, 1440]) {
  await p.setViewportSize({
    width,
    height: width < 500 ? Math.round(width * 2.12) : 900,
  });
  for (const path of pages) {
    await p.goto(base + path);
    await p.waitForFunction(
      (path) =>
        document
          .querySelector(".app")
          ?.classList.contains(path.split("/")[0] || "app") &&
        document.querySelector("main")?.offsetWidth > 0 &&
        document.title.endsWith(path.split("/")[1] || path || "Demo comercial"),
      path,
      { timeout: 20000 },
    );
    await p.evaluate(() => document.fonts.ready);
    if (width === 320 || width === 1024) await p.waitForTimeout(100);
    const [overflow, clip] = await p.evaluate(() => {
      const boxes = [
        document.documentElement,
        ...document.querySelectorAll(
          ".scroll,.card,.bar,.hero,.tabs,.panel,.dock,.grid2,.grid3,.grid4,.btn,.row,.heading,.shell main,.pageTitle",
        ),
      ].filter(
        (el) =>
          el.scrollWidth > el.clientWidth + 3 &&
          el.clientWidth > 1 &&
          !el.matches(
            ".kpi,.challenge,.tabs,.bulletins .line,.streakChart,.assistant,.stories,.streak,.editor .catalog",
          ),
      );
      const clips = [
        ...document.querySelectorAll(
          ".mobile .card,.mobile .btn,.mobile .hero",
        ),
      ].filter(
        (e) => e.clientHeight > 1 && e.scrollHeight > e.clientHeight + 5,
      );
      return [
        boxes
          .map((el) => [el.className, el.scrollWidth - el.clientWidth])
          .slice(0, 4),
        clips
          .map((el) => [el.className, el.scrollHeight - el.clientHeight])
          .slice(0, 4),
      ];
    });
    if (overflow.length || clip.length)
      console.log(width, path, JSON.stringify({ overflow, clip }));
    if (overflow.some(([s]) => s === "" || s === "scroll"))
      errors.push(width + " " + path);
    if (
      (width === 320 &&
        [
          "socio",
          "socio/ingreso",
          "socio/beneficios",
          "socio/biblioteca",
          "socio/progreso",
          "admin",
          "admin/reportes",
        ].includes(path)) ||
      (width === 1024 && ["admin", "admin/reportes"].includes(path))
    ) {
      await p.waitForTimeout(500);
      await p.evaluate(() =>
        Promise.all([...document.images].map((i) => i.decode())),
      );
      await p.screenshot({
        path: "evidencia/" + width + "-" + path.replaceAll("/", "-") + ".png",
      });
    }
    count++;
  }
  console.log(width, "ok");
}
await b.close();
console.log(count, "vistas");
assert.deepEqual(errors, []);
