import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";

const site = process.argv[2] ?? "http://127.0.0.1:4186/GYM/";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()]);
  });
  page.on("requestfailed", (r) => errors.push([r.url(), r.failure()]));
  page.on("request", (r) => {
    if (r.url().startsWith("http") && !r.url().startsWith(site))
      errors.push(r.url());
  });
  for (const [path, selector] of [
    ["", ".portal"],
    ["#/socio", ".mobile.home"],
    ["#/admin", ".dash"],
    ["#/saas", ".saas .kpis"],
    ["#/socio/biblioteca", ".anatomy"],
    ["#/admin/reportes", ".reports"],
    ["#/socio/beneficios", ".streak"],
  ]) {
    await page.setViewportSize(
      path.includes("socio")
        ? { width: 390, height: 844 }
        : { width: 1440, height: 960 },
    );
    for (const reload of [false, true]) {
      const response = reload
        ? await page.reload()
        : await page.goto(site + path);
      if (response) assert.equal(response.status(), 200);
      await page.waitForSelector(selector);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((i) => i.decode()));
      });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      assert.equal(page.url(), site + path);
    }
    console.log("Carga y recarga OK", site + path);
  }
  const files = (
    await readdir("dist", { recursive: true, withFileTypes: true })
  ).filter((f) => f.isFile());
  for (let start = 0; start < files.length; start += 5) {
    await Promise.all(
      files.slice(start, start + 5).map(async (f) => {
        const file = join(f.parentPath, f.name);
        const resource = file.replaceAll("\\", "/").split("dist/").pop();
        const res = await page.request.get(site + resource);
        assert.equal(res.status(), 200, resource);
        assert.equal(
          sha(await res.body()),
          sha(await readFile(file)),
          resource,
        );
      }),
    );
  }
  console.log("Archivos con HTTP 200 y SHA-256 idéntico", files.length);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
