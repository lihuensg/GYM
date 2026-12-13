import assert from "node:assert/strict";
import { initial } from "../src/data.ts";
import { turn } from "../src/assistant.ts";
import { context } from "../src/conversation.ts";
import { activation, shutdown } from "../src/activation.ts";
import { defaults, preferences } from "../src/preferences.ts";
import { rules } from "../src/intent.ts";
import { restEnded } from "../src/trainingEvents.ts";

for (const trigger of [
  "oye coach",
  "¡Che, coach!",
  "Hola coach",
  "Hey, couch",
  "Ey coch",
  "OyeCoach",
]) {
  assert.equal(activation(trigger, "Todas"), "", trigger);
  assert.equal(
    activation(trigger + " ¿Qué rutina me toca hoy?", "Todas"),
    "que rutina me toca hoy",
  );
}
assert.equal(activation("Oye coach", "Che Coach"), null);
assert.equal(activation("escuché oye coach por ahí", "Todas"), null);
assert.equal(activation("oye coche", "Oye Coach"), "");
for (const command of [
  "desactivar escucha",
  "apagá el micrófono",
  "Oye coach, dejá de escuchar",
  "desactivá el asistente",
  "detener la escucha",
])
  assert.ok(shutdown(command), command);
assert.equal(preferences("sin almacenamiento").seconds, 20);
let d = initial(),
  c = context(d);
function ask(text, expected, p = defaults) {
  const r = turn(d, c, text, rules, p);
  if (expected) assert.match(r.answer, expected, text + " → " + r.answer);
  c = r.next;
  return r;
}
const direct = "Registrá 70 kilos por 10 repeticiones en press plano";
ask(direct, /Inicio/);
assert.equal(d.work, null);
ask("Sí", /Registro la serie/);
assert.equal(d.work.entries.length, 0);
ask("No, cancelalo");
d = initial();
c = context(d);
ask("Qué rutina me toca hoy", /Fuerza superior/);
ask(
  "Comenzar entrenamiento",
  /4 ejercicios.*Press de banca.*4 series.*8 repeticiones.*80 kilos.*45 segundos/,
);
const w = d.work;
assert.equal(w.entries.length, 0);
ask("Cuánto hice la última vez", /80 kg/);
ask(direct, /registrada.*Descanso de 45 segundos/);
ask(direct, /ya se registró/);
assert.equal(w.entries.length, 1);
assert.ok(w.until);
ask("¿Cuánto tiempo queda?", /segundos/);
assert.match(restEnded(w), /Serie 2/);
ask("Hice otra igual", /70 kg/);
ask("Subilo a 75", /75 kg/);
ask("Bajalo a 60", /60 kg/);
ask("Fueron doce, no diez", /12 rep/);
ask("Hice dos menos", /10 rep/);
ask("Mejor poné 67 kilos y medio", /67,5/);
ask("Anotalo", /registrada/);
assert.equal(w.entries[1].kg, 67.5);
ask("Fueron doce no diez", /Corrijo/);
assert.equal(w.entries[1].reps, 10);
ask("Sí", /corregida/);
assert.equal(w.entries[1].reps, 12);
ask("¿Es mi mejor peso?", /No. Press/);
ask("¿Cómo vengo este mes?", /Este mes/);
ask("Cuántas series me quedan", /quedan 2/);
ask("Registrá 80 kilos en press plano", /Cuántas repeticiones/);
ask("diez", /Registro/);
ask("Registrala", /registrada/);
ask("Registrá 110 kilos por 6 en press", /Cuál/);
ask("plano", /Registro/);
assert.equal(w.entries.length, 3);
ask("Sí", /récord.*Sigue Remo/);
assert.equal(w.i, 1);
ask("Cuál es mi último registro", /110 kg/);
ask("Pasemos al siguiente", /Press de hombros/);
assert.equal(w.i, 2);
w.paused = Date.now();
ask("Reanudar entrenamiento", /Continuamos/);
assert.equal(w.paused, 0);
ask("Registrá setenta kilos por diez repeticiones", /registrada/, {
  ...defaults,
  autoRest: false,
});
assert.equal(w.until, 0);
ask("Registrá diez kilos por doce en peso muerto", /No reconocí/);
const n = w.entries.length;
for (const invalid of [
  "No registres 70 kilos por 10",
  "Registrá 70 kilos por 10 si quiero",
  "Registrá 70 libras por 10",
  "Registrá 70 kilos por 10 o 12",
  "Registrá 70 kilos por 10 en press plano y remo inclinado",
  "Registrá 1000 kg por 10",
  "pagar cuota",
  "canjear FitCoins",
]) {
  ask(invalid);
  assert.equal(w.entries.length, n, invalid);
}
assert.equal(ask("Buscá press plano").path, "biblioteca/Press%20de%20banca");
assert.equal(ask("Abrí el mapa muscular").path, "biblioteca");
assert.equal(ask("Abrí beneficios").path, "beneficios");
ask("Finalizar entrenamiento", /omitidas/);
c.touched = Date.now() - 21000;
ask("sí", /No hay/);
assert.ok(d.work);
ask("Finalizá la sesión", /omitidas/);
ask("sí", /finalizado/);
assert.equal(d.work, null);
console.log(
  "OK · DEMO-04 activación, inicio, controles, orden completa, correcciones, preferencias, avance y cierre",
);
