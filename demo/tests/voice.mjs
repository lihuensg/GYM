import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const base = process.env.DEMO_URL || "http://127.0.0.1:5186/";
const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
p.setDefaultTimeout(20000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("request", (r) => {
  if (r.url().startsWith("http") && !r.url().startsWith(base))
    errors.push(r.url());
});
const btn = (name) =>
  p.getByRole("button", { name, exact: true }).first().click();
const state = () =>
  p.evaluate(() => JSON.parse(localStorage.getItem("GYM.demo01.v1")).work);
const wait = (text) => p.locator(".voice").getByText(text).last().waitFor();
const send = async (text, match) => {
  const input = p.getByLabel("Mensaje al asistente");
  await input.fill(text);
  await input.press("Enter");
  await wait(match);
};
const capture = async (name) => {
  await p.evaluate(() => document.fonts.ready);
  await p.locator(".phone").screenshot({
    path: "evidencia/demo04/" + name + ".png",
    animations: "disabled",
  });
};
try {
  await mkdir("evidencia/demo04", { recursive: true });
  await p.addInitScript(() => {
    const api = (key, value) =>
      Object.defineProperty(window, key, { value, configurable: true });
    api("SpeechRecognition", undefined);
    api("webkitSpeechRecognition", undefined);
    api("speechSynthesis", undefined);
  });
  await p.goto(base + "#/socio");
  await btn("Empezar a entrenar");
  await btn("Abrir asistente");
  await wait(/Reconocimiento no disponible/);
  await send(
    "Hoy hice sesenta y cinco kilos en press plano",
    /Cuántas repeticiones/,
  );
  assert.equal(await p.getByLabel("kg", { exact: true }).inputValue(), "65");
  await send("diez", /Registro la serie/);
  assert.equal((await state()).entries.length, 0);
  await btn("Confirmar");
  await wait(/Serie registrada/);
  assert.equal((await state()).entries.length, 1);
  await send("Otra serie igual", /Registro la serie/);
  await btn("Cancelar");
  await wait(/Cancelado/);
  await send("Poneme dos minutos de descanso", /120 segundos/);
  await send("Pausá el descanso", /pausado ·/);
  assert.ok((await state()).left > 0);
  await send("Reanudá el descanso", /en marcha/);
  await send("Mostrame mi progreso", /Abrí progreso/);
  await p.waitForURL("**/#/socio/progreso");
  await btn("Finalizar conversación");
  console.log(
    "OK · teclado sin APIs, confirmación, cancelación, descanso, navegación",
  );
  await p.addInitScript(() => {
    const api = (key, value) =>
      Object.defineProperty(window, key, { value, configurable: true });
    window.starts = window.aborts = window.cancels = 0;
    api(
      "webkitSpeechRecognition",
      class {
        start() {
          window.rec = this;
          window.starts++;
        }
        abort() {
          window.aborts++;
        }
        result(text, final) {
          this.onresult({
            results: [{ isFinal: final, 0: { transcript: text } }],
          });
        }
        finish(text) {
          this.result(text, true);
          this.result(text, true);
          this.onend();
          this.onend();
        }
      },
    );
    api(
      "SpeechSynthesisUtterance",
      class {
        constructor(text) {
          this.text = text;
        }
      },
    );
    api("speechSynthesis", {
      getVoices: () => [
        { name: "AR Natural", voiceURI: "ar", lang: "es-AR" },
        { name: "Castellano", voiceURI: "es", lang: "es-ES" },
      ],
      speak: (u) => {
        window.spoken = u;
      },
      cancel: () => window.cancels++,
    });
  });
  await p.goto(base + "#/socio/sesion");
  await p.reload();
  await btn("Abrir asistente");
  await btn("Omitir descanso");
  assert.equal(await p.evaluate(() => window.starts), 0);
  await btn("Hablar");
  assert.equal(await p.evaluate(() => window.rec.lang), "es-AR");
  await p.evaluate(() => window.rec.onerror({ error: "not-allowed" }));
  await wait(/Permiso denegado/);
  await btn("Hablar");
  await p.evaluate(() => window.rec.onerror({ error: "network" }));
  await wait(/Falló la conexión/);
  await btn("Ajustes de voz");
  await p.getByLabel("Modo de escucha").selectOption("auto");
  await btn("Listo");
  await btn("Respuestas habladas");
  await btn("Hablar");
  await p.evaluate(() => window.rec.result("setenta kilos", false));
  await wait(/setenta kilos/);
  assert.equal((await state()).kg, 65);
  await p.evaluate(() => window.rec.finish("setenta kilos por ocho"));
  await wait(/Registro la serie/);
  await wait("Respondiendo");
  assert.equal(await p.evaluate(() => window.spoken.voice.lang), "es-AR");
  assert.equal(await p.evaluate(() => window.starts), 3);
  for (const [width, height] of [
    [320, 678],
    [390, 844],
    [768, 960],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height });
    await capture("serie-" + width);
    const layout = await p.evaluate(() => {
      const panel = document.querySelector(".voice").getBoundingClientRect();
      const current = document
        .querySelector(".counters")
        .getBoundingClientRect();
      return {
        fits: current.bottom <= panel.top && current.top >= 0,
        overflow: [
          ...document.querySelectorAll(
            ".voice,.voiceBar,.voiceInput,.scene,.current",
          ),
        ].some((e) => e.scrollWidth > e.clientWidth + 2),
      };
    });
    assert.deepEqual(
      layout,
      { fits: true, overflow: false },
      String(width) + " " + JSON.stringify(layout),
    );
  }
  await p.evaluate(() => window.spoken.onend());
  await wait("Esperando confirmación");
  await p.evaluate(() => window.rec.finish("Sí"));
  await wait(/Serie registrada/);
  assert.equal((await state()).entries.length, 2);
  await btn("Interrumpir respuesta");
  assert.equal(await p.evaluate(() => window.cancels), 1);
  await btn("Hablar");
  await p.evaluate(() => window.dispatchEvent(new Event("offline")));
  await wait(/Sin conexión/);
  await btn("Hablar");
  const aborts = await p.evaluate(() => window.aborts);
  await btn("Finalizar conversación");
  assert.equal(await p.evaluate(() => window.aborts), aborts + 1);
  await p.evaluate(() => window.rec.finish("otra serie igual"));
  assert.equal((await state()).entries.length, 2);
  await p.goto(base + "#/socio/coach");
  await wait(/Qué hacemos hoy/);
  await capture("coach");
  await btn("Ajustes de voz");
  await capture("ajustes");
  await btn("Listo");
  await btn("Respuestas habladas");
  await send("Cómo vengo entrenando", /sesiones en/);
  await btn("Hablar");
  await p.goto(base + "#/socio");
  await p.locator(".home").waitFor();
  assert.equal(await p.evaluate(() => window.aborts), aborts + 1);
  await btn("Detener voz");
  assert.equal(await p.evaluate(() => window.aborts), aborts + 2);
  // Exercise the unprefixed constructor and reject a late "sí" after a manual edit.
  await p.evaluate(() => {
    Object.defineProperty(window, "SpeechRecognition", {
      value: window.webkitSpeechRecognition,
    });
    Object.defineProperty(window, "webkitSpeechRecognition", {
      value: undefined,
    });
  });
  await p.goto(base + "#/socio/sesion");
  await btn("Abrir asistente");
  await send("Otra serie igual", /Registro la serie/);
  await btn("Hablar");
  await btn("Aumentar kg");
  await wait("Pausado");
  await p.evaluate(() => window.rec.finish("Sí"));
  await send("Sí", /No hay una propuesta/);
  assert.equal((await state()).entries.length, 2);
  await send("Mostrame mi perfil", /Abrí perfil/);
  await send("Abrí mi gimnasio", /Abrí gimnasio/);
  await btn("Cambiar a Forma Club");
  await p.locator(".home").waitFor();
  assert.equal(await p.locator(".voice").count(), 0);
  await btn("Abrir asistente");
  await send("¿Cuántos puntos tengo?", /700 FitCoins/);
  await btn("Ver historial");
  assert.equal(await p.locator(".turn").count(), 1);
  assert.deepEqual(errors, []);
  console.log(
    "OK · Chrome",
    browser.version(),
    " · APIs simuladas, permiso, conexión, parciales, voz, duplicados, limpieza y panel en cuatro anchos",
  );
} finally {
  await browser.close();
}
