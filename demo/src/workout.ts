import { library, type Data, type Routine, type Session } from "./data.ts";

export function start(d: Data, r: Routine, day: number) {
  if (d.work) return;
  const steps = structuredClone(r.days[day]);
  d.work = {
    name: r.name,
    steps,
    original: r.days[day],
    entries: [],
    i: 0,
    started: Date.now(),
    until: 0,
    left: 0,
    paused: 0,
    kg: library[steps[0].id].kg,
    reps: steps[0].reps,
  };
}
export function changeStep(w: Session, i: number) {
  w.i = i;
  w.kg = library[w.steps[i].id].kg;
  w.reps = w.steps[i].reps;
  delete w.edit;
}
export const count = (w: Session, i = w.i) =>
  w.entries.filter((e) => e.i === i).length;
export const nextIndex = (w: Session) =>
  w.steps.findIndex((s, i) => i > w.i && count(w, i) < s.sets);
export function advance(w: Session) {
  const i = nextIndex(w);
  if (i >= 0) changeStep(w, i);
}
export function remaining(w: Session) {
  return w.until
    ? Math.max(0, Math.ceil((w.until - Date.now()) / 1000))
    : w.left;
}
export function rest(w: Session, seconds: number, run: boolean) {
  w.left = run ? 0 : seconds;
  w.until = run ? Date.now() + seconds * 1000 : 0;
}
export const validKg = (n: number) => Number.isFinite(n) && n >= 0 && n <= 999;
export const validReps = (n: number) =>
  Number.isInteger(n) && n > 0 && n <= 999;
export function registerSet(w: Session, autoRest = true) {
  const { i, kg, reps } = w,
    s = w.steps[i];
  if (w.paused || !validKg(kg) || !validReps(reps)) return false;
  if (w.edit != null) {
    const entry = w.entries[w.edit];
    if (!entry || entry.i !== i) return false;
    Object.assign(entry, { kg, reps });
    delete w.edit;
    return true;
  }
  if (count(w) >= s.sets) return false;
  w.entries.push({ id: s.id, i, kg, reps });
  rest(w, autoRest ? s.rest : 0, autoRest && s.rest > 0);
  if (count(w) === s.sets) advance(w);
  return true;
}
export function finishWorkout(d: Data) {
  const w = d.work;
  if (!w?.entries.length) return false;
  d.sessions.unshift({
    name: w.name,
    day: 0,
    minutes: Math.max(
      1,
      Math.round(((w.paused || Date.now()) - w.started) / 60000),
    ),
    entries: w.entries,
    omitted: w.steps.reduce((a, b) => a + b.sets, 0) - w.entries.length,
  });
  d.work = null;
  return true;
}
