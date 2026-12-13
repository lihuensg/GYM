import { type Data, type Session, library } from "./data.ts";
import { count } from "./workout.ts";
import type { Preferences } from "./preferences.ts";

export function briefing(d: Data, p: Preferences) {
  const w = d.work!;
  const step = w.steps[w.i],
    e = library[step.id];
  const prev = d.sessions
    .find((s) => s.entries.some((a) => a.id === step.id))
    ?.entries.filter((a) => a.id === step.id)
    .at(-1);
  return [
    w.name + ", " + w.steps.length + " ejercicios.",
    (w.entries.length ? "Seguimos con " : "Primero, ") + e.name + ".",
    step.sets + " series de " + step.reps + " repeticiones.",
    p.previous && prev
      ? "Último registro: " + prev.kg + " kilos por " + prev.reps + "."
      : "",
    "Descanso indicado: " + step.rest + " segundos.",
  ]
    .filter(Boolean)
    .join(" ");
}
export function feedback(d: Data, before: number, p: Preferences) {
  const w = d.work!,
    last = w.entries.at(-1)!;
  const weights = d.sessions.flatMap((s) =>
    s.entries.filter((a) => a.id === last.id).map((e) => e.kg),
  );
  const best = Math.max(
    ...weights,
    ...w.entries
      .slice(0, -1)
      .filter((e) => e.id === last.id)
      .map((e) => e.kg),
  );
  const messages = [];
  if (p.records && Number.isFinite(best) && last.kg > best)
    messages.push("Nuevo récord de carga.");
  if (w.until)
    messages.push("Descanso de " + w.steps[before].rest + " segundos.");
  if (p.next && before !== w.i)
    messages.push("Sigue " + library[w.steps[w.i].id].name + ".");
  return messages.join(" ");
}
export function restEnded(w: Session) {
  const step = w.steps[w.i],
    n = count(w) + 1;
  return (
    "Terminó el descanso." +
    (n <= step.sets ? " Serie " + n + " de " + library[step.id].name + "." : "")
  );
}
