import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
const site = process.env.DEMO_URL || "http://127.0.0.1:5186/";
const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
p.setDefaultTimeout(15000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const btn = (name) =>
  p.getByRole("button", { name, exact: true }).first().click();
const photo = async (name) =>
  p
    .locator(".phone")
    .screenshot({
      path: "evidencia/demo04/" + name + ".png",
      animations: "disabled",
    });
const state = () =>
  p.evaluate(() => JSON.parse(localStorage.getItem("GYM.demo01.v1")));
const listening = () => p.waitForFunction(() => window.live && !window.saying);
const spoken = async (regex) => {
  await p.waitForFunction(() => !!window.saying);
  const answer = await p.evaluate(() => window.saying.text);
  assert.match(answer, regex);
  await p.evaluate(() => {
    const u = window.saying;
    window.saying = null;
    u.onend();
    u.onend();
  });
};
const tell = async (text, re) => {
  await listening();
  await p.evaluate((text) => window.rec.result(text, true), text);
  if (re) await spoken(re);
};
try {
  await mkdir("evidencia/demo04", { recursive: true });
  await p.clock.install();
  await p.addInitScript(() => {
    const mock = (k, value) =>
      Object.defineProperty(window, k, { configurable: true, value });
    window.starts = window.locks = window.releases = window.aborts = 0;
    window.said = [];
    const overlap = () => {
      if (window.live || window.saying) throw Error("Audio superpuesto");
    };
    mock(
      "SpeechRecognition",
      class {
        index = 0;
        results = [];
        start() {
          overlap();
          window.starts++;
          window.live = true;
          window.rec = this;
        }
        abort() {
          window.aborts++;
          window.live = false;
        }
        result(text, isFinal) {
          this.results[this.index] = { isFinal, 0: { transcript: text } };
          if (isFinal) this.index++;
          this.onresult({ results: this.results });
          if (isFinal) this.onresult({ results: this.results });
        }
      },
    );
    mock(
      "SpeechSynthesisUtterance",
      class {
        constructor(text) {
          this.text = text;
        }
      },
    );
    mock("speechSynthesis", {
      getVoices: () => [],
      speak(u) {
        overlap();
        window.said.push(u.text);
        window.saying = u;
      },
      cancel() {
        window.saying = null;
      },
    });
    Object.defineProperty(navigator, "wakeLock", {
      configurable: true,
      value: {
        async request(kind) {
          if (kind !== "screen") throw Error("Bloqueo inesperado");
          window.locks++;
          const lock = new EventTarget();
          lock.release = async () => {
            window.releases++;
            lock.released = true;
            lock.dispatchEvent(new Event("release"));
          };
          return lock;
        },
      },
    });
  });
  await p.goto(site + "#/socio");
  await btn("Abrir asistente");
  await btn("Ajustes de voz");
  await p.getByLabel("Modo de escucha").selectOption("hands");
  await p.getByLabel("Mantener la pantalla encendida").check();
  await btn("Listo");
  assert.equal(await p.evaluate(() => window.starts), 0);
  await btn("Hablar");
  await listening();
  await p.evaluate(() =>
    window.rec.result("ruido de fondo registrá 100 kilos por 5", true),
  );
  assert.doesNotMatch(await p.locator(".voice").innerText(), /ruido de fondo/);
  await photo("espera");
  assert.equal(await p.evaluate(() => window.locks), 0);
  await tell("Oye, Coach", /Te escucho/);
  await tell("¿Qué rutina me toca hoy?", /Fuerza superior/);
  await listening();
  const starts = await p.evaluate(() => window.starts);
  await btn("Minimizar asistente");
  await btn("Progreso");
  await btn("Inicio");
  assert.equal(await p.evaluate(() => window.starts), starts);
  await photo("indicador");
  await tell(
    "Empezar entrenamiento",
    /4 ejercicios.*8 repeticiones.*Último registro/,
  );
  await p.waitForFunction(() => window.locks === 1);
  await tell("Cuánto levanté la última vez", /80 kg/);
  await tell(
    "Registrá 70 kilos por 10 repeticiones en press plano",
    /registrada.*Descanso de 45/,
  );
  assert.equal((await state()).work.entries.length, 1);
  await tell(
    "Registrá 70 kilos por 10 repeticiones en press plano",
    /ya se registró/,
  );
  await tell("Poneme dos segundos de descanso", /2 segundos/);
  await spoken(/Terminó el descanso.*Serie 2/);
  await tell("Hice 70 kilos", /Cuántas repeticiones/);
  await tell("diez", /Registro la serie/);
  await btn("Expandir asistente");
  await listening();
  await photo("confirmacion");
  await tell("Sí", /Serie registrada/);
  assert.equal((await state()).work.entries.length, 2);
  await tell("Pasemos al siguiente", /Remo inclinado/);
  assert.equal((await state()).work.i, 1);
  await tell("Cómo vengo este mes", /Este mes/);
  await tell("Buscá press plano", /Busqué Press de banca/);
  await p.getByPlaceholder("Buscá un ejercicio").waitFor();
  await tell("Mostrame mi progreso", /Abrí progreso/);
  await tell("Finalizar entrenamiento", /omitidas/);
  await listening();
  await p.clock.fastForward(21000);
  await listening();
  await p.getByText("Esperando activación", { exact: true }).waitFor();
  await tell("sí");
  assert.ok((await state()).work);
  await tell("Che coach, cuántos puntos tengo", /FitCoins/);
  await tell("Finalizá la sesión", /omitidas/);
  await tell("Confirmo", /finalizado/);
  assert.equal((await state()).work, null);
  await p.waitForFunction(() => window.releases === 1);
  await tell("Dejá de escuchar");
  await p.getByText("Desactivado", { exact: true }).waitFor();
  const off = await p.evaluate(() => window.starts);
  await p.evaluate(() =>
    window.rec.result("Oye Coach, empezar entrenamiento", true),
  );
  await p.clock.fastForward(25000);
  assert.equal(await p.evaluate(() => window.starts), off);
  assert.equal(
    await p.evaluate(
      () =>
        window.said.filter((t) => t.startsWith("Terminó el descanso")).length,
    ),
    1,
  );
  assert.doesNotMatch(
    await p.evaluate(() => JSON.stringify(localStorage)),
    /ruido de fondo|Oye Coach, empezar/,
  );
  console.log(
    "OK · recorrido manos libres completo, privacidad, inactividad, aviso único, Wake Lock y navegación",
  );
  await p.goto(site + "#/socio");
  await p.reload();
  await p.locator(".home").waitFor();
  assert.equal(await p.evaluate(() => window.starts), 0);
  await btn("Entrenar manos libres");
  await btn("Activar y entrenar");
  await spoken(/Fuerza superior/);
  await listening();
  await p.waitForFunction(() => window.locks === 1);
  await p.evaluate(() => window.rec.onerror({ error: "network" }));
  await listening();
  await p.evaluate(() => window.rec.onerror({ error: "not-allowed" }));
  await p.waitForFunction(() => window.releases === 1);
  const count = await p.evaluate(() => window.starts);
  await p.clock.fastForward(30000);
  assert.equal(await p.evaluate(() => window.starts), count);
  await p.evaluate(() =>
    Object.defineProperty(navigator, "wakeLock", { value: undefined }),
  );
  await btn("Hablar");
  await p
    .getByText(/Pantalla activa no disponible/)
    .first()
    .waitFor();
  await p.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await p.clock.fastForward(5000);
  assert.equal(await p.evaluate(() => window.live), false);
  assert.deepEqual(errors, []);
  console.log(
    "OK · preferencias sin permiso persistido, recuperación, permiso denegado, incompatibilidad y limpieza",
  );
} catch (e) {
  console.log(
    p.url(),
    errors,
    await p
      .locator("main")
      .innerText()
      .catch(() => ""),
  );
  throw e;
} finally {
  await browser.close();
}
