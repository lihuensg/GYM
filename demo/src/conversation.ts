import { type Data, type Entry } from "./data.ts";
import type { Action, Intent } from "./intent.ts";
export type Pending =
  | { kind: "begin"; input: Intent }
  | { kind: "register" | "finish" | "remove" }
  | { kind: "correct"; kg: number; reps: number }
  | { kind: "substitute"; id: number };
export type Conversation = {
  owner: string;
  routine: string;
  session?: number;
  selected: number;
  series: number;
  last?: Entry;
  unit: "kg";
  version: string;
  draft?: { kg?: number; reps?: number };
  pending?: Pending;
  choice?: Intent;
  lastDirect?: { key: string; time: number };
  touched?: number;
  intent?: Action;
  turns: { question: string; answer: string }[];
};
export const owner = (d: Data) =>
  JSON.stringify([d.gym, d.members[0].id, d.members[0].name]);
export function context(d: Data): Conversation {
  const w = d.work,
    plan = d.members[0].training,
    step = w?.steps[w.i] ?? plan.days[d.day][0];
  return {
    owner: owner(d),
    routine: w?.name ?? plan.name,
    session: w?.started,
    selected: step.id,
    series: 1 + (w?.entries.filter((e) => e.i === w.i).length ?? 0),
    last: w?.entries.at(-1),
    unit: "kg",
    turns: [],
    version: JSON.stringify(
      w
        ? [w.started, w.i, w.steps, w.entries, w.kg, w.reps, w.paused, w.edit]
        : [plan.name, d.day, step],
    ),
  };
}
export function sync(d: Data, prev: Conversation) {
  const current = context(d);
  if (prev.owner !== current.owner) return current;
  if (prev.version !== current.version)
    return { ...current, turns: prev.turns };
  return prev;
}
