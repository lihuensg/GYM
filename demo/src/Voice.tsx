import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Mic,
  AudioLines,
  Volume2,
  VolumeX,
  Square,
  SlidersHorizontal,
  X,
  Send,
  ChevronLeft,
  History,
  Check,
  Keyboard,
  ChevronDown,
} from "lucide-react";
import { useDemo, Round } from "./ui";
import { library, type Routine } from "./data";
import { context, sync, owner } from "./conversation";
import { turn } from "./assistant";
import { rules } from "./intent";
import { useSpeech } from "./useSpeech";
import { recognition, synthesis, voiceList } from "./speech";
import { preferences, phrases, type Preferences } from "./preferences";
import { useScreen } from "./wakeLock";
import { start } from "./workout";
import { briefing, feedback, restEnded } from "./trainingEvents";
import "./voice.css";

const Open = createContext({
  open: () => {},
  prepare: (_r: Routine, _day: number) => {},
  autoRest: true,
});
export const useAutoRest = () => useContext(Open).autoRest;
export function VoiceButton({ menu = false }: { menu?: boolean }) {
  const { open } = useContext(Open);
  return (
    <button
      className={menu ? "line" : "round voiceTrigger"}
      aria-label={menu ? "Asistente por voz" : "Abrir asistente"}
      onClick={open}
    >
      <AudioLines />
      {menu && "Asistente por voz"}
    </button>
  );
}
export function HandsStart({
  routine,
  day,
  small = false,
}: {
  routine: Routine;
  day: number;
  small?: boolean;
}) {
  const coach = useContext(Open);
  return (
    <button
      className={small ? "round handsStart" : "btn"}
      aria-label="Entrenar manos libres"
      title="Entrenar manos libres"
      onClick={() => coach.prepare(routine, day)}
    >
      <Mic />
      {!small && "Entrenar manos libres"}
    </button>
  );
}
const samples = [
  "Mi rutina",
  "Explicá el ejercicio",
  "Mi progreso",
  "Mi abono",
  "Necesito motivación",
  "Alternativa de ejercicio",
];
const choices = {
  autoRest: "Iniciar descanso después de cada serie",
  alerts: "Avisar al terminar el descanso",
  next: "Anunciar el próximo ejercicio",
  previous: "Recordar el último peso",
  records: "Avisar récords",
  screen: "Mantener la pantalla encendida",
};
export function VoiceHost({ children }: { children: ReactNode }) {
  const { d, go, save, page, param } = useDemo(),
    full = page === "coach";
  const storage = "GYM.coach.v4." + owner(d);
  const [prefs, configure] = useState(() => preferences(storage));
  const [open, set] = useState(false),
    [launch, setLaunch] = useState(false);
  const [prepared, prepare] = useState<{ routine: Routine; day: number }>();
  const opener = useRef<HTMLElement | null>(null);
  const [voices, list] = useState(voiceList),
    [question, type] = useState(""),
    [view, show] = useState<"chat" | "history" | "settings" | "consent">(
      "chat",
    );
  const [chat, replace] = useState(() => context(d)),
    current = sync(d, chat);
  const log = useRef<HTMLDivElement>(null),
    box = useRef<HTMLElement>(null);
  const w = d.work;
  const welcome = useRef(false),
    previous = useRef(w),
    byVoice = useRef(false);
  function expire() {
    replace((old) => ({
      ...context(d),
      turns: old.turns,
      lastDirect: old.lastDirect,
    }));
  }
  const speech = useSpeech({
    handle(text) {
      const data = {
        ...d,
        work: structuredClone(d.work),
        sessions: d.sessions.slice(),
      };
      const result = turn(data, current, text, rules, {
        ...prefs,
        autoRest: !hands || prefs.autoRest,
      });
      if (result.changed) {
        byVoice.current = true;
        save((next) => {
          next.work = data.work;
          if (!data.work) next.sessions = data.sessions;
        });
      }
      replace(result.next);
      type("");
      show("chat");
      if (result.path !== undefined) {
        if (full) set(true);
        go("/socio" + (result.path ? "/" + result.path : ""));
      }
      return { answer: result.answer, valid: result.next.intent !== "clarify" };
    },
    prefs,
    expire,
    version: current.version,
    pending: current.pending
      ? "Esperando confirmación"
      : current.choice || current.draft
        ? "Esperando información adicional"
        : undefined,
  });
  const { stop, phase, send, partial, error, enabled, mic } = speech;
  const hands = enabled && prefs.mode === "hands";
  const screen = useScreen(!!w && !w.paused && hands && prefs.screen);
  const busy =
    enabled || ["Interpretando", "Ejecutando", "Respondiendo"].includes(phase);
  const history = full || view === "history",
    last = current.turns.at(-1),
    pending = current.pending;
  const visible = full || open;
  const phrase = prefs.phrase === "Todas" ? "Oye Coach" : prefs.phrase;
  function finish() {
    stop("Desactivado");
    set(false);
    replace(context(d));
    type("");
    show("chat");
    prepare(undefined);
    if (full) go(w ? "/socio/sesion" : "/socio");
    else opener.current?.focus();
  }
  function hide() {
    if (full) {
      if (window.history.state?.idx) window.history.back();
      else go("/socio");
    }
    set(false);
    show("chat");
    opener.current?.focus();
  }
  function change(patch: Partial<Preferences>) {
    stop();
    const next = { ...prefs, ...patch };
    configure(next);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
    } catch {
      /* in-memory only */
    }
  }
  function handsOn() {
    change({
      mode: "hands",
      sound: prefs.mode === "hands" ? prefs.sound : true,
    });
    welcome.current = !!prepared;
    if (prepared) {
      if (!d.work) save((next) => start(next, prepared.routine, prepared.day));
      go("/socio/sesion");
      prepare(undefined);
    }
    show("chat");
    setLaunch(true);
  }
  function expand() {
    opener.current = document.activeElement as HTMLElement;
    set(true);
    show("chat");
    prepare(undefined);
  }
  useLayoutEffect(() => {
    if (launch) {
      setLaunch(false);
      speech.start(w && welcome.current ? briefing(d, prefs) : undefined);
      welcome.current = false;
    }
  }, [launch]);
  useEffect(() => {
    const api = synthesis(),
      update = () => list(voiceList());
    api?.addEventListener?.("voiceschanged", update);
    return () => api?.removeEventListener?.("voiceschanged", update);
  }, []);
  useLayoutEffect(() => {
    if (visible) box.current?.focus({ preventScroll: true });
  }, [visible]);
  useLayoutEffect(() => {
    if (chat.version !== current.version) replace(current);
  }, [current.version]);
  useLayoutEffect(() => {
    if (page === "ejercicio" && param && library[+param])
      replace((c) => ({ ...c, selected: +param }));
  }, [page, param]);
  useLayoutEffect(() => {
    if (log.current)
      log.current.scrollTop =
        last || partial || error || phase === "Esperando activación"
          ? log.current.scrollHeight
          : 0;
    if (open && page === "sesion" && view === "chat")
      document.querySelector(".current")?.scrollIntoView({ block: "center" });
  }, [
    last,
    partial,
    full,
    view,
    page,
    open,
    error,
    phase === "Esperando activación",
  ]);
  useEffect(() => {
    const old = previous.current;
    previous.current = w;
    if (byVoice.current) {
      byVoice.current = false;
      return;
    }
    if (!w || !hands) return;
    if (!old) speech.announce(briefing(d, prefs));
    else if (w.entries.length > old.entries.length)
      speech.announce("Serie registrada. " + feedback(d, old.i, prefs));
    else if (old.i !== w.i && prefs.next)
      speech.announce("Seguimos con " + library[w.steps[w.i].id].name + ".");
  }, [w, hands, launch]);
  const notified = useRef(0);
  useEffect(() => {
    if (
      !w?.until ||
      w.paused ||
      !hands ||
      !prefs.alerts ||
      !prefs.sound ||
      w.until <= Date.now() ||
      notified.current === w.until
    )
      return;
    const id = window.setTimeout(() => {
      if (notified.current === w.until) return;
      notified.current = w.until;
      speech.announce(restEnded(w));
    }, w.until - Date.now());
    return () => clearTimeout(id);
  }, [w?.until, w?.paused, w?.i, hands, prefs.alerts, prefs.sound]);
  const status = mic ? "Micrófono activo · " + phase : phase;
  const hint =
    "El navegador puede procesar audio en línea. La frase se detecta por transcripción. Otras voces pueden activarla.";
  return (
    <Open.Provider
      value={{
        open: expand,
        autoRest: !hands || prefs.autoRest,
        prepare: (routine, day) => {
          stop();
          expand();
          prepare({ routine, day });
          show("consent");
        },
      }}
    >
      {!full && <div className="scene">{children}</div>}
      {!visible && (busy || error) && (
        <div className="coachStrip row">
          <button
            className="row grow"
            onClick={expand}
            aria-label="Expandir asistente"
          >
            <AudioLines className={mic ? "accent" : ""} />
            <span>
              <b role="status">{status}</b>
              <small>
                {partial ||
                  error ||
                  (phase === "Esperando activación"
                    ? "Decí «" + phrase + "»"
                    : last?.answer) ||
                  "Ver conversación"}
              </small>
            </span>
          </button>
          <Round
            icon={busy ? Square : X}
            label={busy ? "Detener voz" : "Cerrar aviso"}
            onClick={() => stop("Desactivado")}
          />
        </div>
      )}
      {visible && (
        <section
          className={"voice " + (full ? "full" : "compact") + " " + view}
          ref={box}
          tabIndex={-1}
          aria-label="Asistente de entrenamiento"
          onKeyDown={(e) => {
            if (e.key === "Escape") finish();
          }}
        >
          <div className="row voiceBar">
            {full && <Round icon={ChevronLeft} label="Volver" onClick={hide} />}
            <button
              className="grow"
              onClick={hide}
              aria-label="Minimizar asistente"
            >
              <b>
                {full ? "Coach IA" : "Coach"} {!full && <ChevronDown />}
              </b>
              <small role="status">{phase}</small>
            </button>
            {!full && (
              <Round
                icon={History}
                label={history ? "Ocultar historial" : "Ver historial"}
                onClick={() => {
                  show(history ? "chat" : "history");
                  prepare(undefined);
                }}
              />
            )}
            {phase === "Respondiendo" ? (
              <Round
                icon={Square}
                label="Interrumpir respuesta"
                onClick={() => stop()}
              />
            ) : (
              <button
                className="round"
                disabled={!synthesis()}
                aria-label="Respuestas habladas"
                aria-pressed={prefs.sound}
                onClick={() => change({ sound: !prefs.sound })}
              >
                {prefs.sound ? <Volume2 /> : <VolumeX />}
              </button>
            )}
            <button
              className="round"
              aria-label="Ajustes de voz"
              aria-pressed={view === "settings"}
              onClick={() => {
                stop();
                prepare(undefined);
                show(view === "settings" ? "chat" : "settings");
              }}
            >
              <SlidersHorizontal />
            </button>
            <Round icon={X} label="Finalizar conversación" onClick={finish} />
          </div>
          {view === "consent" ? (
            <div className="stack voiceSettings">
              <h3>
                <AudioLines />
                Entrenar manos libres
              </h3>
              <p>
                {w?.name || prepared?.routine.name} · Decí «{phrase}» y tu
                consulta. Podés detener la escucha en cualquier momento.
              </p>
              <small>{hint} La demo no guarda audio.</small>
              <button
                className="btn lime"
                disabled={!recognition()}
                onClick={handsOn}
              >
                <Mic />
                Activar y entrenar
              </button>
              {!recognition() && (
                <p>El navegador no reconoce voz. Usá los controles manuales.</p>
              )}
              <button
                className="btn"
                onClick={() => {
                  if (prepared && !w)
                    save((next) => start(next, prepared.routine, prepared.day));
                  finish();
                  go("/socio/sesion");
                }}
              >
                Entrenar manualmente
              </button>
            </div>
          ) : view === "settings" ? (
            <div className="stack voiceSettings">
              <label>
                Modo de escucha
                <select
                  value={prefs.mode}
                  onChange={(e) =>
                    change({
                      mode: e.target.value as Preferences["mode"],
                      ...(e.target.value === "hands" ? { sound: true } : {}),
                    })
                  }
                >
                  <option value="tap">Pulsar para hablar</option>
                  <option value="auto">Conversación</option>
                  <option value="hands">Manos libres</option>
                </select>
              </label>
              <label>
                Frase de activación
                <select
                  value={prefs.phrase}
                  onChange={(e) => change({ phrase: e.target.value })}
                >
                  {phrases.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label>
                Tiempo de espera
                <select
                  value={prefs.seconds}
                  onChange={(e) => change({ seconds: +e.target.value })}
                >
                  {[10, 20, 30, 45, 60].map((n) => (
                    <option key={n} value={n}>
                      {n} segundos
                    </option>
                  ))}
                </select>
              </label>
              <small>
                {hint} Al vencer el tiempo, manos libres vuelve a esperar la
                frase. Conversación se pausa.
              </small>
              <label>
                Voz
                <select
                  disabled={!synthesis()}
                  value={prefs.voice}
                  onChange={(e) => change({ voice: e.target.value })}
                >
                  <option value="">Automática · Español argentino</option>
                  {voices.map((v, i) => (
                    <option key={i} value={v.voiceURI}>
                      {v.name} · {v.lang}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Velocidad · {prefs.rate.toLocaleString("es-AR")}×
                <input
                  type="range"
                  min=".6"
                  max="1.6"
                  step=".1"
                  value={prefs.rate}
                  onChange={(e) => change({ rate: +e.target.value })}
                />
              </label>
              <label>
                Volumen · {Math.round(prefs.volume * 100)} %
                <input
                  type="range"
                  min="0"
                  max="1"
                  step=".05"
                  value={prefs.volume}
                  onChange={(e) => change({ volume: +e.target.value })}
                />
              </label>
              {(Object.keys(choices) as (keyof typeof choices)[]).map((k) => (
                <label className="row between toggle" key={k}>
                  {choices[k]}
                  <input
                    type="checkbox"
                    checked={prefs[k]}
                    onChange={(e) => change({ [k]: e.target.checked })}
                  />
                </label>
              ))}
              {!navigator.wakeLock && (
                <small>Pantalla activa no disponible en este navegador.</small>
              )}
              <button className="btn lime" onClick={() => show("chat")}>
                Listo
              </button>
            </div>
          ) : (
            <>
              <div className="voiceLog" ref={log} aria-live="polite">
                {!busy && !last && recognition() && (
                  <button className="pill quickHands" onClick={handsOn}>
                    <AudioLines />
                    Activar {phrase}
                  </button>
                )}
                {history && (
                  <>
                    <div className="voiceWelcome">
                      <div className={"orb " + (busy ? "live" : "")}>
                        <AudioLines />
                      </div>
                      <h2>¿Qué hacemos hoy?</h2>
                      <small>Interpretación simulada · Datos ficticios</small>
                    </div>
                    {full && !last && (
                      <p className="voiceExample">
                        Probá decir «¿Qué ejercicio me toca?» o «Poneme dos
                        minutos de descanso».
                      </p>
                    )}
                    <div className="row wrap">
                      {samples.map((s) => (
                        <button
                          key={s}
                          className="pill"
                          onClick={() => send(s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {(history ? current.turns : current.turns.slice(-1)).map(
                  (turn, i) => (
                    <div className="turn" key={i}>
                      <p>{turn.question}</p>
                      <div>{turn.answer}</div>
                    </div>
                  ),
                )}
                {!last && !history && !hands && (
                  <p>
                    Probá «65 kilos por 10» o «Mi rutina».
                    <small>Interpretación simulada</small>
                  </p>
                )}
                {hands && phase === "Esperando activación" && (
                  <div className="wakeHint row">
                    <AudioLines />
                    <div>
                      <b>Decí «{phrase}»</b>
                      <small>Podés sumar la consulta en la misma frase.</small>
                    </div>
                  </div>
                )}
                {hands && !last && phase !== "Esperando activación" && (
                  <p>
                    {phase === "Respondiendo"
                      ? "Coach está hablando."
                      : "Te escucho. Podés preguntar por tu rutina."}
                  </p>
                )}
                {partial && <p className="accent">{partial}</p>}
                {error && <p role="alert">{error}</p>}
                {!recognition() && (
                  <p>
                    <Keyboard /> Reconocimiento no disponible. Usá el teclado.
                  </p>
                )}
                {!synthesis() && (
                  <small>Lectura en voz alta no disponible.</small>
                )}
              </div>
              {pending && (
                <div className="row decision">
                  <button className="btn grow" onClick={() => send("Cancelar")}>
                    Cancelar
                  </button>
                  <button className="btn lime grow" onClick={() => send("Sí")}>
                    <Check />
                    Confirmar
                  </button>
                </div>
              )}
              <form
                className="row voiceInput"
                onSubmit={(e) => {
                  e.preventDefault();
                  send(question);
                }}
              >
                <button
                  type="button"
                  className={"orb " + (busy ? "live" : "")}
                  disabled={!recognition() && !busy}
                  aria-label={busy ? "Detener voz" : "Hablar"}
                  onClick={
                    busy ? () => stop("Desactivado") : () => speech.start()
                  }
                >
                  {busy ? <Square /> : <Mic />}
                </button>
                <input
                  aria-label="Mensaje al asistente"
                  placeholder="Escribí tu consulta"
                  maxLength={300}
                  className="grow"
                  value={question}
                  onChange={(e) => {
                    stop();
                    type(e.target.value);
                  }}
                />
                <button
                  className="round"
                  aria-label="Enviar"
                  disabled={!question.trim()}
                >
                  <Send />
                </button>
              </form>
              <small className="voiceInfo">
                {mic
                  ? "● Micrófono activo"
                  : prefs.mode === "hands"
                    ? "Manos libres"
                    : prefs.mode === "auto"
                      ? "Conversación"
                      : "Pulsar para hablar"}{" "}
                · {screen && screen + " · "}
                {mic
                  ? "Decí «Desactivar escucha» para parar."
                  : enabled
                    ? "Tocá el cuadrado para detener."
                    : hint}
              </small>
              {full && (
                <button
                  className="link"
                  onClick={() => {
                    set(true);
                    go(d.work ? "/socio/sesion" : "/socio/entrenar");
                  }}
                >
                  Volver al plan
                </button>
              )}
            </>
          )}
        </section>
      )}
    </Open.Provider>
  );
}
