import { library } from "./data.ts";
import type { Conversation } from "./conversation.ts";

export const screens = {
  inicio: "",
  coach: "coach",
  "mapa muscular": "biblioteca",
  rutina: "entrenar",
  entrenar: "entrenar",
  entrenamiento: "sesion",
  sesion: "sesion",
  biblioteca: "biblioteca",
  progreso: "progreso",
  perfil: "perfil",
  beneficios: "beneficios",
  abono: "abono",
  cuota: "abono",
  fitcoins: "canjes",
  ingresos: "historial",
  ingreso: "ingreso",
  ajustes: "ajustes",
  avisos: "avisos",
  gimnasio: "gimnasio",
  historial: "progreso",
} as const;
export type Screen = keyof typeof screens;
export const tools = {
  begin: "session",
  continue: "session",
  advance: "session",
  search: "view",
  direct: "draft",
  time: "read",
  month: "read",
  personalBest: "read",
  previous: "read",
  pendingSets: "read",
  session: "read",
  routine: "read",
  current: "read",
  last: "read",
  history: "read",
  progress: "read",
  best: "read",
  membership: "read",
  coins: "read",
  next: "read",
  explain: "read",
  alternative: "read",
  motivate: "read",
  navigate: "view",
  detail: "view",
  weight: "draft",
  repetitions: "draft",
  prepare: "draft",
  repeat: "draft",
  configure: "timer",
  start: "timer",
  pause: "timer",
  resume: "timer",
  finish: "proposal",
  correct: "proposal",
  remove: "proposal",
  substitute: "proposal",
  confirm: "decision",
  register: "decision",
  cancel: "decision",
  clarify: "message",
} as const;
export type Action = keyof typeof tools;
export type Intent = {
  action: Action;
  ids?: number[];
  kg?: number;
  reps?: number;
  seconds?: number;
  screen?: Screen;
  message?: string;
  search?: string;
};
export interface Interpreter {
  interpret(text: string, context: Readonly<Conversation>): Intent;
}

const small =
  "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve".split(
    " ",
  );
const tens = "treinta cuarenta cincuenta sesenta setenta ochenta noventa".split(
  " ",
);
const hundreds =
  "ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos".split(
    " ",
  );
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/(\d)[,.](\d)/g, "$1.$2")
    .replace(/[^a-z0-9.\-]+/g, " ")
    .replace(/\.(?!\d)/g, " ")
    .trim()
    .replace(/\s+/g, " ");
export function numbers(input: string) {
  const words = normalize(input)
    .replace(/\b(un|una)\b/g, "uno")
    .replace(/\bveintiun(a)?\b/g, "veintiuno")
    .replace(/\bcien\b/g, "100")
    .split(" ");
  const result: string[] = [];
  for (let i = 0; i < words.length; i++) {
    let base = 0;
    const h = hundreds.indexOf(words[i]);
    if (h >= 0) {
      base = (h + 1) * 100;
      i++;
    }
    const t = tens.indexOf(words[i]),
      n = small.indexOf(words[i]);
    if (t >= 0) {
      base += (t + 3) * 10;
      const u = small.indexOf(words[i + 2]);
      if (words[i + 1] === "y" && u > 0 && u < 10) {
        base += u;
        i += 2;
      }
    } else if (n >= 0) base += n;
    else if (base) i--;
    else {
      result.push(words[i]);
      continue;
    }
    result.push(String(base));
  }
  return result
    .join(" ")
    .replace(/(\d+) (?:coma|punto) (\d+)/g, "$1.$2")
    .replace(
      /(\d+)(\s*(?:kilos?|kilogramos?|kgs?|minutos?|min))? y medi[oa]\b/g,
      "$1.5$2",
    )
    .replace(/(\d)([a-z])/g, "$1 $2")
    .replace(/x(\d)/g, "x $1");
}

const aliases: Record<string, string[]> = {
  "Press de banca": [
    "press plano",
    "press de pecho",
    "press banca",
    "press de banco",
    "banca",
    "pecho plano",
  ],
  "Press de hombros": ["press militar", "press hombros"],
  "Remo unilateral": ["remo a una mano"],
  "Curl de bíceps": ["curl biceps"],
  Sentadilla: ["sentadillas"],
  "Plancha con toques": ["plancha"],
  Flexiones: ["lagartijas"],
};
const names = library.flatMap((e) =>
  [e.name, ...(aliases[e.name] ?? [])].map((name) => ({
    id: e.id,
    name: normalize(name),
  })),
);
function exercises(s: string, options?: number[]) {
  const has = (name: string) => (" " + s + " ").includes(" " + name + " ");
  const hits = names.filter((n) => has(n.name));
  const exact = hits
    .filter(
      (n) => !hits.some((m) => m.name !== n.name && m.name.includes(n.name)),
    )
    .map((n) => n.id);
  if (exact.length) return [...new Set(exact)];
  if (options) {
    const chosen = options.filter((id) =>
      names.some(
        (n) =>
          n.id === id && n.name.split(" ").some((w) => w.length > 2 && has(w)),
      ),
    );
    if (chosen.length) return chosen;
  }
  return library
    .filter((e) => has(normalize(e.name).split(" ")[0]))
    .map((e) => e.id);
}
// A complete imperative is the confirmation. Reject extra clauses and fuzzy exercise matches.
function explicitOrder(text: string, ids: number[]) {
  if (ids.length > 1) return false;
  let command = text.replace(/ por favor$/, "");
  if (ids.length) {
    const match = names.find(
      (n) => n.id === ids[0] && command.endsWith(" en " + numbers(n.name)),
    );
    if (!match) return false;
    command = command.slice(0, -(" en " + numbers(match.name)).length);
  }
  return /^(?:registra|registrar|anota|guardar|guarda|anotame|registrame) (?:la serie de )?\d+(?:\.\d+)? (?:kilos?|kg[s]?|kilogramos?) (?:por|x) \d+(?: repeticiones| reps?| repeticion)?$/.test(
    command,
  );
}
const clarify = (message: string): Intent => ({ action: "clarify", message });
function parse(text: string, c: Readonly<Conversation>): Intent {
  const s = normalize(text),
    t = numbers(
      text.replace(/\bun (descanso|temporizador|cron[oó]metro)/gi, "$1"),
    );
  const ids = exercises(s, c.choice?.ids);
  const request = (action: Action): Intent => ({ action, ids });
  if (
    /^(no|cancelar?|descarta|olvidalo|mejor no|dejalo|no gracias|no registrar|no lo hagas)$/.test(
      s,
    )
  )
    return request("cancel");
  if (
    /^(si|si por favor|si confirmo|confirmo|confirmar|dale|si registra(?:la)?|si guarda(?:la)?)$/.test(
      s,
    )
  )
    return request("confirm");
  if (
    /^((registra|guarda|anota)(r|la)?( la)?( serie)?|confirmar serie)$/.test(s)
  )
    return request("register");
  const correction = /^fueron (\d+)(?: repeticiones)? no (\d+)$/.exec(t);
  if (correction) {
    const old = Number(correction[2]),
      reps = Number(correction[1]);
    if (c.draft?.reps === old) return { action: "repetitions", reps };
    if (!c.draft && c.last?.reps === old) return { action: "correct", reps };
    return clarify(
      "¿Qué serie querés corregir? No coincide con el último registro.",
    );
  }
  if (/^(anotalo|anotala|registralo|registrala|guardalo|guardala)$/.test(s))
    return request("register");
  if (/\b(cancelalo|cancelala|cancela|descartalo)\b/.test(s))
    return request("cancel");
  if (/\b(no|nunca|tampoco|sin confirmar)\b/.test(s)) return request("cancel");
  if (
    /\bpaga(?:r|me)?\b|abona[r ]|renov|canje[aor]|transfer|compr|cobrar|sumar puntos|saldo de otro|de otro socio/.test(
      s,
    )
  )
    return clarify(
      "Solo puedo consultar tu abono y tus FitCoins. No hago operaciones financieras.",
    );
  if (
    /lesion|duele|dolor|diagnos|medic|recomend|deberia|cuanto (subo|aumento)|me conviene/.test(
      s,
    )
  )
    return clarify(
      "No indico cargas ni doy consejos médicos. Consultá con un profesional.",
    );
  if (
    /^(?:empeza|empezar|empecemos|arranca|arrancar|inicia|iniciar|comenza|comenzar|comencemos|quiero empezar)(?: a entrenar| (?:el |mi |la |un |una )?(?:entrenamiento|sesion|rutina)(?: de hoy)?)$/.test(
      s,
    )
  )
    return request("begin");
  if (
    /^(reanuda|reanudar|retoma|continua|continuar|segui) (el |la |mi )?(entrenamiento|sesion|rutina)$/.test(
      s,
    )
  )
    return request("continue");
  if (
    /^(?:pasemos|pasa|avanza|vamos|salta|cambia|avanzar|pasar)(?: al| a| de)? (?:siguiente|proximo|ejercicio)(?: ejercicio)?$/.test(
      s,
    )
  )
    return request("advance");
  if (/^(?:busca|buscar|buscame|encontra|mostrame ejercicios de) /.test(s)) {
    const search = s.replace(
      /^(?:busca|buscar|buscame|encontra|mostrame ejercicios de) (?:ejercicios? (?:de |para )?)?/,
      "",
    );
    return { action: "search", search, ids: ids.length === 1 ? ids : [] };
  }
  if (/indicaciones|como se hace|tecnica de/.test(s)) return request("explain");
  if (
    /cuanto (?:tiempo )?(?:me )?(?:falta|queda)|tiempo restante|cuanto (?:descanso|le queda)/.test(
      s,
    )
  )
    return request("time");
  if (/series (?:me )?(?:quedan|faltan|pendientes)|cuantas series/.test(s))
    return request("pendingSets");
  if (/sesion activa|entrenamiento activo|estoy entrenando/.test(s))
    return request("session");
  if (
    /ultimo registro|ultima serie (?:que hice|registrada)|^que hice en la ultima serie/.test(
      s,
    )
  )
    return request("previous");
  if (/este mes|mes actual/.test(s)) return request("month");
  if (/es (?:mi |el )?mejor peso|es (?:un |mi )?record|bati mi record/.test(s))
    return request("personalBest");
  const relative = /^hice (\d+)(?: repeticiones)? menos$/.exec(t);
  if (relative) {
    const base =
      c.draft?.reps ?? (c.last?.id === c.selected ? c.last?.reps : undefined);
    return base == null
      ? clarify("¿Cuántas repeticiones hiciste?")
      : { action: "repetitions", reps: base - Number(relative[1]) };
  }
  const adjust =
    /^(?:subilo|bajalo|dejalo|ponelo|subi el peso|baja el peso) a (\d+(?:\.\d+)?)(?: kg| kilos)?$/.exec(
      t,
    );
  if (adjust) return { action: "weight", kg: Number(adjust[1]) };
  if (
    !ids.length &&
    ((/\b(en|para) (?:el |la )?(?!mi |este |esta |ese |esa |hoy\b|el ejercicio\b|kilos?\b|kg\b|\d)[a-z]+/.test(
      t,
    ) &&
      (/\d/.test(t) || /levante|peso|carga|evolu|registro/.test(s))) ||
      /peso muerto|prensa|dominadas|triceps|bicicleta/.test(s))
  )
    return clarify("No reconocí el ejercicio. Decime el nombre de la ficha.");
  if (
    c.choice &&
    ids.length === 1 &&
    c.choice.ids?.includes(ids[0]) &&
    !/\d/.test(t) &&
    !/(cuanto|mostra|abri|mejor|ultima)/.test(s)
  )
    return { ...c.choice, ids };
  if (
    /(termin|finaliz|cerr)(a|ar|emos|ame)? (el |la |mi )?(sesion|entrenamiento|rutina)|^finalizar?$/.test(
      s,
    )
  )
    return request("finish");
  if (/(elimin|borr|quita)/.test(s))
    return /ultima serie/.test(s)
      ? request("remove")
      : clarify("Solo puedo proponer borrar la última serie de la sesión.");
  if (/sustitui|reemplaza|cambia (el )?ejercicio por/.test(s))
    return {
      action: "substitute",
      ids: s.includes(" por ") ? exercises(s.split(" por ").at(-1)!) : ids,
    };
  if (/alternativa|variante/.test(s)) return request("alternative");
  if (/motiv/.test(s)) return request("motivate");
  if (
    /proximo ejercicio|siguiente ejercicio|ejercicio (sigue|siguiente)|que sigue/.test(
      s,
    )
  )
    return request("next");
  if (/explica|como (se )?hace/.test(s)) return request("explain");
  if (
    /ficha|detalle|^(abri|mostrame|ver) /.test(s) &&
    !/progreso|evolucion|historial/.test(s) &&
    (ids.length || /ejercicio|ficha/.test(s))
  )
    return request("detail");
  if (
    /^(mostra(me)?|lleva(me)?|abri(r|me)?|anda|ir|ver|volve(r)?|quiero ver|navega) /.test(
      s,
    )
  ) {
    const screen = (Object.keys(screens) as Screen[]).find((k) =>
      s.endsWith(" " + k),
    );
    if (screen) return { action: "navigate", screen };
  }
  if (/abono|cuota|venc[eio]|plan de pago/.test(s))
    return request("membership");
  if (/puntos|fit *coins?|monedas/.test(s)) return request("coins");
  if (/mejor|record|maxim/.test(s) && !/^mejor (pone|cambia|deja)/.test(s))
    return request("best");
  if (
    /ultima vez|ultimo peso|ultima carga|cuanto (levante|hice)|peso anterior|ultima sesion/.test(
      s,
    )
  )
    return request("last");
  if (
    /progreso|evolu|como (vengo|voy)|avance|esta semana|cuantas (veces|sesiones)/.test(
      s,
    )
  )
    return request("progress");
  if (/historia[l]?|entrenamientos/.test(s)) return request("history");
  if (/rutina|plan de hoy/.test(s)) return request("routine");
  if (/que (ejercicio|me toca)|ejercicio actual|en que voy/.test(s))
    return request("current");
  if (
    /menos|negativo|-\s*\d|\blb[s]?\b|libras|tonelada|\bmil\b|gramos\b(?!.*kilo)/.test(
      t.replace(/kilogramos?/g, "kg"),
    )
  )
    return clarify("Usá kilos de 0 a 999 y repeticiones enteras de 1 a 999.");
  if (
    /\d+ (?:o|a) \d+|\d+ (?:series|serie)\b|\d+ (?:kgs?|kilos?) (?:mas|menos)|\b(?:subi|aumenta|baja|suma|resta)\b/.test(
      t,
    ) &&
    !/ a \d+/.test(t)
  )
    return clarify(
      "Decime el peso final en kilos y las repeticiones de una sola serie.",
    );
  const values = t.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  if (
    /descanso|temporizador|cronometro|minutos?|segundos?|\b(min|seg)\b|^pausa$|^reanuda$/.test(
      t,
    )
  ) {
    if (/pausa|frena|detene/.test(s)) return request("pause");
    if (/reanuda|continua/.test(s)) return request("resume");
    const durations = [
      ...t.matchAll(/(\d+(?:\.\d+)?) *(min(?:uto)?s?|seg(?:undo)?s?|s)\b/g),
    ];
    if (
      durations.length !== values.length ||
      (!values.length && !/inicia|empeza|arranca/.test(s))
    )
      return clarify("Decime la duración en minutos o segundos.");
    return {
      action: /configura|prepara|ajusta/.test(s) ? "configure" : "start",
      seconds: durations.length
        ? durations.reduce(
            (sum, m) => sum + Number(m[1]) * (m[2][0] === "m" ? 60 : 1),
            0,
          )
        : undefined,
    };
  }
  if (
    /otra (serie )?igual|repeti(r)? (la )?(ultima )?serie|misma serie|siguiente serie|proxima serie/.test(
      s,
    )
  )
    return request("repeat");
  const correcting = /ultima serie|serie anterior/.test(s);
  if (
    /(primera|segunda|tercera|cuarta|otra) serie|serie (\d+|previa)/.test(t) &&
    /correg|modifica|cambia/.test(s)
  )
    return clarify("Solo puedo proponer corregir la última serie.");
  if (/correg|corri|modifica/.test(s) && !correcting && !c.draft)
    return clarify("Indicá si querés corregir la última serie.");
  if (
    /\b(en|para|de) (?:el )?[a-z]+$/.test(s) &&
    !ids.length &&
    values.length &&
    !/serie|repeticiones|kilos|peso/.test(s.split(" ").at(-1)!)
  )
    return clarify("No reconocí el ejercicio. Decime el nombre de la ficha.");
  const pair =
    /(\d+(?:\.\d+)?) *(?:kg[s]?|kilos?)? *(?:x|por) *(\d+(?:\.\d+)?)/.exec(t);
  const kgUnit = /(\d+(?:\.\d+)?) *(?:kg[s]?|kilos?|kilogramos?)\b/.exec(t);
  const repUnit =
    /(\d+(?:\.\d+)?) *(?:reps?|repeticiones|repeticion|veces)\b/.exec(t);
  let kg = Number(pair?.[1] ?? kgUnit?.[1]),
    reps = Number(pair?.[2] ?? repUnit?.[1]);
  if (values.length === 1 && !kgUnit && !repUnit) {
    if (/peso|carga|kilo/.test(s)) kg = values[0];
    else if (/rep/.test(s)) reps = values[0];
    else if (c.draft?.kg != null && c.draft.reps == null) reps = values[0];
    else if (c.draft?.reps != null && c.draft.kg == null) kg = values[0];
  }
  if (values.length > Number(!isNaN(kg)) + Number(!isNaN(reps)))
    return clarify(
      "¿Cuántos kilos y cuántas repeticiones? Indicá cada unidad.",
    );
  if (
    values.length ||
    correcting ||
    /prepara.*serie|hice.*serie|cambia.*peso/.test(s)
  ) {
    return {
      action: correcting
        ? "correct"
        : explicitOrder(t, ids) && !isNaN(kg) && !isNaN(reps)
          ? "direct"
          : isNaN(kg) && !isNaN(reps)
            ? "repetitions"
            : !isNaN(kg) && isNaN(reps)
              ? "weight"
              : "prepare",
      ids,
      kg: isNaN(kg) ? undefined : kg,
      reps: isNaN(reps) ? undefined : reps,
    };
  }
  if (ids.length) return request("detail");
  return clarify("Probá con «Mi rutina», «Mi progreso» o «65 kilos por 10».");
}
export const rules: Interpreter = { interpret: parse };
