import assert from "node:assert/strict";
import { initial, alternate } from "../src/data.ts";
import { start, changeStep, registerSet, remaining } from "../src/workout.ts";
import { context } from "../src/conversation.ts";
import { turn } from "../src/assistant.ts";
import { numbers, rules } from "../src/intent.ts";

let d = initial(),
  c = context(d);
function ask(text, expected) {
  const r = turn(d, c, text);
  c = r.next;
  if (expected) assert.match(r.answer, expected, text + " → " + r.answer);
  return r;
}
for (const [text, value] of [
  ["sesenta y cinco", "65"],
  ["diez", "10"],
  ["ciento veintidós", "122"],
  ["noventa y nueve coma cinco", "99.5"],
  ["sesenta y dos kilos y medio", "62.5 kilos"],
  ["65,5", "65.5"],
  ["veintidós", "22"],
])
  assert.equal(numbers(text), value);
for (const text of [
  "press plano",
  "press banca",
  "press de pecho",
  "Press de banca",
])
  assert.deepEqual(rules.interpret(text, c).ids, [0]);
ask("65 kilos", /empezá/);
start(d, d.members[0].training, 0);
const w = d.work;
ask("Hoy hice sesenta y cinco kilos en press plano", /Cuántas repeticiones/);
assert.equal(w.kg, 65);
ask("Sí", /No hay/);
ask("Diez", /Registro/);
assert.equal(w.entries.length, 0);
assert.equal(
  turn(d, c, "cualquier cosa", { interpret: () => ({ action: "confirm" }) })
    .changed,
  undefined,
);
ask("Sí", /registrada/);
ask("Sí", /No hay/);
ask("Registrar serie", /No hay/);
assert.equal(w.entries.length, 1);
assert.equal(w.entries[0].reps, 10);
ask("Otra serie igual", /65 kg/);
ask("Cambiá el peso a setenta", /70 kg/);
ask("cancelar");
ask("sí", /No hay/);
assert.equal(w.entries.length, 1);
ask("Hice diez repeticiones", /Cuántos kilos/);
ask("Hice sesenta y dos kilos y medio", /62,5/);
ask("Registrar serie", /registrada/);
assert.equal(w.entries[1].kg, 62.5);
ask("Hice 67,5 kg en press", /Cuál/);
assert.equal(w.kg, 62.5);
ask("plano", /repeticiones/);
assert.equal(w.kg, 67.5);
ask("ocho");
w.kg = 78;
ask("sí", /No hay/);
assert.equal(w.entries.length, 2);
ask("65 kilos por 8");
registerSet(w);
ask("sí", /No hay/);
assert.equal(w.entries.length, 3);
for (const bad of [
  "1000 kg",
  "menos cinco kilos",
  "65 libras",
  "-65 kg",
  "10,5 repeticiones",
  "65",
  "30 kg en bicicleta",
  "70 kg en peso muerto",
  "60 kg en máquina desconocida",
  "no registres 80 kg",
  "65 kg y 40 kg",
]) {
  ask(bad);
  assert.equal(w.kg, 65, bad);
  assert.equal(c.pending, undefined, bad);
}
ask("65 por 8");
changeStep(w, 1);
ask("sí", /No hay/);
assert.equal(w.entries.length, 3);
ask("Poneme dos minutos de descanso", /120 segundos/);
assert.ok(remaining(w) > 118);
ask("Pausá el descanso");
assert.equal(w.until, 0);
ask("Reanudá el descanso");
assert.ok(w.until);
ask("Configurá un minuto y medio de descanso", /90 segundos/);
assert.equal(w.left, 90);
ask("Iniciá el temporizador", /90 segundos/);
ask("¿Cómo vengo entrenando?", /6 sesiones/);
ask("¿Cuántas veces entrené esta semana?", /6 sesiones/);
ask("¿Cómo evolucionó mi peso en press plano?", /→/);
ask("¿Cuál fue mi mejor registro?", /100 kg/);
ask("¿Cuánto levanté la última vez?", /80 kg/);
ask("¿Qué ejercicio me toca?", /Remo inclinado/);
ask("¿Qué ejercicio sigue?", /Press de hombros/);
ask("¿Qué rutina tengo hoy?", /Fuerza superior/);
ask("¿Cuándo vence mi abono?", /18.12.26/);
ask("¿Cuántos puntos tengo?", /2.480/);
assert.equal(ask("Mostrame mi progreso").path, "progreso");
assert.equal(ask("Abrí la ficha de press plano").path, "ejercicio/0");
ask("pagá mi cuota", /financieras/);
assert.equal(d.members[0].days, 7);
ask("sustituí por remo unilateral", /Sustituyo/);
assert.equal(w.steps[1].id, 1);
ask("confirmo");
assert.equal(w.steps[1].id, 8);
ask("corregí la última serie a 60 kg", /Corrijo/);
assert.equal(w.entries.at(-1).kg, 65);
ask("sí");
assert.equal(w.entries.at(-1).kg, 60);
ask("borrá la última serie", /Elimino/);
assert.equal(w.entries.length, 3);
ask("sí");
assert.equal(w.entries.length, 2);
ask("Finalizar entrenamiento", /omitidas/);
ask("No");
assert.equal(d.sessions.length, 32);
ask("Finalizar entrenamiento");
ask("sí", /finalizado/);
assert.equal(d.sessions.length, 33);
ask("cuántas veces entrené esta semana", /7 sesiones/);
ask("cuánto levanté la última vez en press plano", /62,5/);
start(d, d.members[0].training, 0);
ask("65 kilos por diez");
d.members[0].id = 8;
ask("Sí", /No hay/);
assert.equal(c.turns.length, 1);
ask("65 kilos por diez");
d = alternate();
start(d, d.members[0].training, 0);
ask("sí", /No hay/);
assert.equal(c.turns.length, 1);
assert.equal(d.work.entries.length, 0);
ask("puntos", /700/);
assert.equal(
  turn(d, c, "", {
    interpret: () => ({ action: "navigate", screen: "constructor" }),
  }).path,
  undefined,
);
assert.equal(
  turn(d, c, "", { interpret: () => ({ action: "eval" }) }).changed,
  undefined,
);
console.log(
  "OK · interpretación, conversación, validación, consultas, aislamiento y operaciones de sesión",
);
