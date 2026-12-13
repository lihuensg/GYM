import { type Data, date, library, status } from "./data.ts";
import {
  type Conversation,
  type Pending,
  context,
  sync,
} from "./conversation.ts";
import {
  type Interpreter,
  type Intent,
  tools,
  screens,
  rules,
} from "./intent.ts";
import {
  start,
  changeStep,
  count,
  nextIndex,
  registerSet,
  remaining,
  rest,
  validKg,
  validReps,
  finishWorkout,
} from "./workout.ts";

import { defaults, type Preferences } from "./preferences.ts";
import { briefing, feedback } from "./trainingEvents.ts";
const kgText = (n: number) => n.toLocaleString("es-AR") + " kg";
const setText = (e: { kg: number; reps: number }) =>
  kgText(e.kg) + " × " + e.reps + " rep.";
const name = (id: number) => library[id].name;
const noData = "Todavía no hay registros de ese ejercicio.";
function query(d: Data, intent: Intent, id: number) {
  const m = d.members[0],
    w = d.work,
    steps = w?.steps ?? m.training.days[d.day],
    e = library[id];
  const week = d.sessions.filter((s) => s.day > -7 && s.day <= 0).length;
  switch (intent.action) {
    case "time":
      return w && remaining(w)
        ? "Quedan " +
            remaining(w) +
            " segundos de descanso" +
            (w.until ? "." : ", en pausa.")
        : "No hay descanso pendiente.";
    case "pendingSets":
      return w
        ? "Te quedan " +
            (w.steps[w.i].sets - count(w)) +
            " series en " +
            name(w.steps[w.i].id) +
            " y " +
            (w.steps.reduce((n, s) => n + s.sets, 0) - w.entries.length) +
            " en total."
        : "No hay sesión activa.";
    case "session":
      return w
        ? w.name +
            (w.paused ? " en pausa." : " en curso.") +
            " Series registradas: " +
            w.entries.length +
            "."
        : "No hay sesión activa.";
    case "previous": {
      const a = w?.entries.at(-1);
      return a
        ? "Última serie confirmada: " + name(a.id) + " · " + setText(a)
        : "Todavía no registraste series en esta sesión.";
    }
    case "month": {
      const list = d.sessions.filter(
        (s) => date(s.day).slice(3) === date().slice(3),
      );
      return (
        "Este mes completaste " +
        list.length +
        " sesiones y " +
        list.reduce((n, s) => n + s.minutes, 0) +
        " minutos."
      );
    }
    case "personalBest": {
      const last = w?.entries.at(-1);
      const current =
        last && (!intent.ids?.length || id === last.id) ? last : undefined;
      const target = current?.id ?? id;
      const entries = [...(w?.entries ?? [])]
        .reverse()
        .concat(d.sessions.flatMap((s) => s.entries.slice().reverse()))
        .filter((a) => a.id === target);
      if (!entries.length) return noData;
      const max = Math.max(...entries.map((a) => a.kg));
      return (
        (entries[0].kg === max ? "Sí. " : "No. ") +
        name(target) +
        " · Último peso: " +
        kgText(entries[0].kg) +
        ". Mejor carga: " +
        kgText(max) +
        "."
      );
    }
    case "coins":
      return "Tenés " + m.coins.toLocaleString("es-AR") + " FitCoins.";
    case "membership":
      return (
        m.plan.name +
        " · " +
        status(m) +
        ". " +
        (m.days > 0 ? "Vence el " : "Venció el ") +
        date(m.days - 1) +
        " inclusive."
      );
    case "routine":
      return (
        (w?.name ?? m.training.name) +
        " · " +
        steps.map((s) => name(s.id)).join(", ") +
        "."
      );
    case "current": {
      const step = steps[w?.i ?? 0];
      if (w && count(w) >= step.sets)
        return name(step.id) + " ya está completo.";
      return (
        name(step.id) +
        " · Serie " +
        (w ? count(w) + 1 : 1) +
        " de " +
        step.sets +
        ". Meta de " +
        step.reps +
        " repeticiones."
      );
    }
    case "next": {
      const next = steps[w ? nextIndex(w) : 1];
      return next
        ? "Sigue " + name(next.id) + "."
        : "No hay otro ejercicio después de este.";
    }
    case "explain":
      return e.name + " · " + e.note + " Equipo: " + e.equip + ".";
    case "motivate":
      return (
        "Llevás " +
        week +
        " sesiones en los últimos 7 días. El descanso también forma parte del plan."
      );
    case "alternative": {
      const options = library.filter((a) => a.id !== id && a.group === e.group);
      return options.length
        ? "Alternativas para " +
            e.name +
            ": " +
            options.map((a) => a.name).join(", ") +
            "."
        : "No hay variantes disponibles.";
    }
    case "history":
      if (!intent.ids?.length)
        return (
          d.sessions
            .slice(0, 3)
            .map(
              (s) =>
                date(s.day) +
                " · " +
                s.name +
                ", " +
                s.entries.length +
                " series",
            )
            .join(". ") || "No hay sesiones finalizadas."
        );
      break;
    case "progress":
      if (!intent.ids?.length)
        return (
          "Completaste " +
          week +
          " sesiones en los últimos 7 días y " +
          d.sessions.filter((s) => s.day > -56).length +
          " en 8 semanas."
        );
      break;
  }
  const records = d.sessions.flatMap((s) => {
    const entries = s.entries.filter((x) => x.id === id);
    return entries.length
      ? [
          {
            day: s.day,
            last: entries.at(-1)!,
            max: Math.max(...entries.map((a) => a.kg)),
          },
        ]
      : [];
  });
  if (!records.length) return noData;
  const first = records.at(-1)!,
    latest = records[0],
    prefix = e.name + " · ";
  if (intent.action === "last")
    return (
      prefix +
      date(latest.day) +
      ", última serie de la sesión finalizada: " +
      setText(latest.last)
    );
  if (intent.action === "best")
    return (
      prefix +
      "Mejor carga en sesiones finalizadas: " +
      kgText(Math.max(...records.map((r) => r.max))) +
      "."
    );
  if (intent.action === "history")
    return (
      prefix +
      records
        .slice(0, 3)
        .map((r) => date(r.day) + ": " + kgText(r.max))
        .join(". ")
    );
  return (
    prefix +
    "Máxima por sesión: " +
    kgText(first.max) +
    (records.length > 1
      ? " → " +
        kgText(latest.max) +
        " (" +
        (latest.max > first.max ? "+" : "") +
        kgText(latest.max - first.max) +
        ")."
      : " en tu única sesión.")
  );
}

type Result = { answer: string; path?: string; changed?: boolean };
const say = (answer: string, path?: string): Result => ({ answer, path });
const update = (answer: string, path?: string): Result => ({
  answer,
  path,
  changed: true,
});
const invalid =
  "Revisá los valores. Indicá de 0 a 999 kg y entre 1 y 999 repeticiones enteras.";
function execute(
  d: Data,
  c: Conversation,
  input: Intent,
  p: Preferences,
): Result {
  const { action, ids = [], seconds, screen } = input,
    group = tools[action],
    w = d.work;
  const pending = c.pending;
  delete c.pending;
  delete c.choice;
  if (
    !Object.hasOwn(tools, action) ||
    !Array.isArray(ids) ||
    ids.some((id) => !Number.isInteger(id) || !library[id])
  )
    return say("No pude validar el comando.");
  if (action === "cancel") {
    delete c.draft;
    return say("Cancelado. Los campos siguen editables.");
  }
  if (action === "clarify") return say(input.message ?? "¿Podés repetirlo?");
  if (ids.length > 1) {
    c.choice = input;
    return say("¿Cuál quisiste decir? " + ids.map(name).join(", ") + ".");
  }
  const id = ids[0] ?? c.selected;
  if (group === "read") {
    if (ids.length) c.selected = id;
    if (action === "current")
      c.selected = w?.steps[w.i].id ?? d.members[0].training.days[d.day][0].id;
    const answer = query(d, input, id);
    if (
      pending?.kind === "register" &&
      w &&
      c.draft &&
      c.selected === w.steps[w.i].id
    ) {
      c.pending = pending;
      return say(
        answer + " ¿Registro " + name(c.selected) + " · " + setText(w) + "?",
      );
    }
    return say(answer);
  }
  if (action === "detail") {
    c.selected = id;
    return say("Abrí la ficha de " + name(id) + ".", "ejercicio/" + id);
  }
  if (action === "navigate") {
    if (!screen || !Object.hasOwn(screens, screen))
      return say("Esa pantalla no está disponible.");
    const path = screens[screen];
    return say(
      "Abrí " + screen + ".",
      path === "sesion" && !w ? "entrenar" : path,
    );
  }
  if (action === "search") {
    const search = ids.length ? name(id) : input.search;
    if (!search || search.length > 60 || !/^[a-záéíóúñü0-9 ]+$/i.test(search))
      return say("¿Qué ejercicio querés buscar?");
    return say(
      "Busqué " + search + " en la biblioteca.",
      "biblioteca/" + encodeURIComponent(search),
    );
  }
  const beginFromDraft = action === "confirm" && pending?.kind === "begin";
  if (action === "begin" || action === "continue" || beginFromDraft) {
    if (w?.edit != null)
      return say("Terminá la corrección manual antes de continuar.");
    if (!w && action === "continue")
      return say("No hay sesión activa. Decime «Empezá a entrenar».");
    if (!w) start(d, d.members[0].training, d.day);
    else if (w.paused) {
      w.started += Date.now() - w.paused;
      w.paused = 0;
    }
    const answer = w
      ? "Continuamos con " + name(w.steps[w.i].id) + "."
      : briefing(d, p);
    if (beginFromDraft && !w) {
      const proposal = execute(
        d,
        c,
        { ...pending.input, action: "prepare" },
        p,
      );
      return update(answer + " " + proposal.answer, "sesion");
    }
    return update(answer, "sesion");
  }
  if (!w) {
    if (group === "draft" && action !== "repeat") {
      if (
        ids.length &&
        !d.members[0].training.days[d.day].some((s) => s.id === id)
      )
        return say(
          "Ese ejercicio no está en la rutina de hoy. Revisá tu plan.",
          "entrenar",
        );
      c.pending = { kind: "begin", input };
      return say(
        "Primero empezá una sesión. ¿Inicio " +
          d.members[0].training.name +
          " y preparo los valores para revisar?",
      );
    }
    return say("Primero empezá un entrenamiento desde tu rutina.");
  }

  if (w.edit != null)
    return say("Terminá la corrección manual antes de continuar.");
  if (group === "timer") {
    const time = remaining(w);
    if (action === "pause" && (!w.until || !time))
      return say("No hay un descanso corriendo.");
    if (action === "resume" && (w.until || !time))
      return say("No hay un descanso pausado.");
    const duration =
      action === "pause" || action === "resume"
        ? time
        : (seconds ?? (w.left || w.steps[w.i].rest));
    if (!Number.isInteger(duration) || duration < 1 || duration > 3600)
      return say("Elegí entre 1 segundo y 60 minutos.");
    const run = action === "start" || action === "resume";
    rest(w, duration, run);
    return update(
      "Descanso " +
        (run ? "en marcha" : action === "pause" ? "pausado" : "preparado") +
        " · " +
        duration +
        " segundos.",
    );
  }
  if (w.paused) return say("Reanudá la sesión para continuar.");
  if (action === "advance") {
    const index = nextIndex(w);
    if (index < 0)
      return say("No hay otro ejercicio pendiente después de este.");
    changeStep(w, index);
    rest(w, 0, false);
    delete c.draft;
    return update(
      "Pasamos a " +
        name(w.steps[index].id) +
        ". " +
        w.steps[index].sets +
        " series de " +
        w.steps[index].reps +
        ".",
      "sesion",
    );
  }
  const last = w.entries.at(-1),
    current = w.steps[w.i].id;
  const propose = (proposal: Pending, answer: string) => {
    c.pending = proposal;
    return say(answer);
  };
  if (action === "confirm" || action === "register") {
    if (!pending || (action === "register" && pending.kind !== "register"))
      return say(
        "No hay una propuesta para confirmar. Decime los valores primero.",
      );
    delete c.draft;
    switch (pending.kind) {
      case "begin":
        return say("La sesión cambió. Revisá el entrenamiento.");
      case "register":
        const before = w.i;
        return registerSet(w, p.autoRest)
          ? update(
              "Serie registrada. " +
                name(current) +
                " · " +
                setText(w.entries.at(-1)!) +
                " " +
                feedback(d, before, p),
            )
          : say("No se pudo registrar esa serie.");
      case "finish":
        return finishWorkout(d)
          ? update("Entrenamiento finalizado.", "resumen")
          : say("No hay series.");
      case "substitute":
        if (
          !library[pending.id] ||
          library[pending.id].group !== library[current].group
        )
          return say("Variante no disponible.");
        w.steps[w.i].id = pending.id;
        changeStep(w, w.i);
        return update("Sustituí el ejercicio por " + name(pending.id) + ".");
      case "correct":
        if (!last || !validKg(pending.kg) || !validReps(pending.reps))
          return say(invalid);
        last.kg = pending.kg;
        last.reps = pending.reps;
        return update("Última serie corregida.");
      case "remove":
        if (!last) return say("No hay series.");
        w.entries.pop();
        changeStep(w, last.i);
        rest(w, 0, false);
        return update("Eliminé la última serie.");
    }
  }
  if (action === "finish") {
    const missing = w.steps.reduce((n, s) => n + s.sets, 0) - w.entries.length;
    return last
      ? propose(
          { kind: "finish" },
          "Registraste " +
            w.entries.length +
            " series. Quedarán " +
            missing +
            " omitidas. ¿Finalizo el entrenamiento?",
        )
      : say("Todavía no registraste series.");
  }
  if (action === "substitute") {
    if (
      !ids.length ||
      id === current ||
      library[id].group !== library[current].group
    )
      return say("Elegí una variante aprobada para " + name(current) + ".");
    return propose(
      { kind: "substitute", id },
      "¿Sustituyo " + name(current) + " por " + name(id) + "?",
    );
  }
  if (action === "correct" || action === "remove") {
    if (!last || (ids.length && last.id !== id))
      return say("No coincide con la última serie de esta sesión.");
    const desc = name(last.id) + " · " + setText(last);
    if (action === "remove")
      return propose(
        { kind: "remove" },
        "¿Elimino la última serie de " + desc + "?",
      );
    const kg = input.kg ?? last.kg,
      reps = input.reps ?? last.reps;
    if (!validKg(kg) || !validReps(reps)) return say(invalid);
    if (input.kg == null && input.reps == null)
      return say("Decime «corregí la última serie a 65 kilos», por ejemplo.");
    return propose(
      { kind: "correct", kg, reps },
      "¿Corrijo la última serie de " +
        desc +
        " a " +
        setText({ kg, reps }) +
        "?",
    );
  }
  if (group !== "draft") return say("Acción no disponible.");
  const target = ids.length ? id : current;
  const i =
    target === current ? w.i : w.steps.findIndex((s) => s.id === target);
  if (i < 0) return say(name(target) + " no está en esta sesión.");
  if (count(w, i) >= w.steps[i].sets)
    return say("Ya completaste las series de " + name(target) + ".");
  if (action === "repeat" && (!last || last.id !== target || last.i !== i))
    return say("No hay una serie anterior de este ejercicio para repetir.");
  const prev = i === w.i ? c.draft : undefined;
  const kg = action === "repeat" ? last?.kg : (input.kg ?? prev?.kg);
  const reps = action === "repeat" ? last?.reps : (input.reps ?? prev?.reps);
  if (
    (kg !== undefined && !validKg(kg)) ||
    (reps !== undefined && !validReps(reps))
  )
    return say(invalid);
  if (action === "direct") {
    if (
      input.kg == null ||
      input.reps == null ||
      (i !== w.i && w.steps.filter((s) => s.id === target).length !== 1)
    )
      return say("Seleccioná el ejercicio y repetí los valores.");
    const key = [w.started, ids[0] ?? "actual", input.kg, input.reps].join("/");
    if (c.lastDirect?.key === key && Date.now() - c.lastDirect.time < 5000)
      return say("Esa orden ya se registró. Para repetirla decí «Otra igual».");
    if (i !== w.i) changeStep(w, i);
    w.kg = input.kg;
    w.reps = input.reps;
    if (!registerSet(w, p.autoRest)) return say("No pude registrar la serie.");
    delete c.draft;
    c.lastDirect = { key, time: Date.now() };
    return update(
      "Serie registrada. " +
        name(target) +
        " · " +
        setText(w.entries.at(-1)!) +
        " " +
        feedback(d, i, p),
    );
  }
  if (i !== w.i) changeStep(w, i);
  c.draft = { kg, reps };
  if (kg != null) w.kg = kg;
  if (reps != null) w.reps = reps;
  const label = name(target) + " · ";
  if (kg == null)
    return update(
      label +
        (reps != null ? reps + " repeticiones. " : "") +
        "¿Cuántos kilos usaste?",
    );
  if (reps == null)
    return update(label + kgText(kg) + ". ¿Cuántas repeticiones hiciste?");
  c.pending = { kind: "register" };
  return update(label + setText({ kg, reps }) + " ¿Registro la serie?");
}

// Only the existing mock store commits writes. Reads never clone or persist the member list.
export function turn(
  d: Data,
  previous: Conversation,
  text: string,
  provider: Interpreter = rules,
  p: Preferences = defaults,
) {
  const c = { ...sync(d, previous) };
  if (c.touched && Date.now() - c.touched > p.seconds * 1000) {
    delete c.pending;
    delete c.draft;
    delete c.choice;
    c.selected = context(d).selected;
  }
  const intent = provider.interpret(text, c);
  const decision = intent.action === "register" || intent.action === "confirm";
  const result =
    (decision && rules.interpret(text, c).action !== intent.action) ||
    (intent.action === "direct" &&
      JSON.stringify(rules.interpret(text, c)) !== JSON.stringify(intent))
      ? say("Necesito una confirmación explícita.")
      : execute(d, c, intent, p);
  const fresh = context(d);
  const next: Conversation = {
    ...c,
    ...fresh,
    selected: result.changed ? fresh.selected : c.selected,
    touched: intent.action === "clarify" ? c.touched : Date.now(),
    intent: intent.action,
    turns: [...c.turns.slice(-19), { question: text, answer: result.answer }],
  };
  if (
    result.changed &&
    !c.pending &&
    !["prepare", "weight", "repetitions", "repeat"].includes(intent.action) &&
    tools[intent.action] !== "timer"
  )
    delete next.draft;
  return { ...result, next };
}
