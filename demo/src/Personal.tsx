import { useState } from "react";
import {
  Dumbbell,
  Flame,
  Clock,
  ChartNoAxesColumn,
  Calendar,
  Trophy,
  CreditCard,
  Gift,
  ArrowRight,
  Send,
  ScanQrCode,
  Camera,
  Users,
  Mic,
  Repeat2,
  Sparkles,
  Activity,
} from "lucide-react";
import {
  useDemo,
  Heading,
  Tabs,
  Select,
  Line,
  Track,
  Bars,
  Curve,
  Empty,
} from "./ui";
import { date, library, trend, status, money } from "./data";
import { member } from "./Member";
export function Progress() {
  const { d, save, go, param } = useDemo(),
    [tab, set] = useState(0),
    [w, weeks] = useState(8),
    [id, choose] = useState(
      param
        ? +param
        : d.measurement !== null && !d.prefs["Ocultar mediciones"]
          ? -1
          : 0,
    ),
    [metric, select] = useState(0),
    [detail, show] = useState(-1);
  const me = d.members[0],
    s = d.sessions.filter((r) => r.day > -w * 7),
    activity = Array.from(
      { length: w },
      (_, i) => s.filter((t) => Math.floor(-t.day / 7) === w - i - 1).length,
    );
  const volume = s.reduce(
    (v, t) => v + t.entries.reduce((n, e) => n + e.kg * e.reps, 0),
    0,
  );
  const body =
    id === -1 && d.measurement !== null && !d.prefs["Ocultar mediciones"];
  const history = body
    ? [
        d.measurement!,
        76.3,
        76.4,
        77.3,
        77.1,
        78,
        77.6,
        78.6,
        78.9,
        79.3,
        79.1,
        80,
      ]
        .slice(0, w * 1.5)
        .map((value, i) => ({ value, day: -Math.round(i * 4.6) }))
    : s.flatMap((t) => {
        const entries = t.entries.filter((e) => e.id === id);
        return entries.length
          ? [
              {
                day: t.day,
                value:
                  metric === 2
                    ? entries.reduce((v, e) => v + e.kg * e.reps, 0)
                    : Math.max(...entries.map((e) => (metric ? e.reps : e.kg))),
              },
            ]
          : [];
      });
  const values = history.map((t) => t.value).reverse(),
    delta = values.length
      ? Number((values[values.length - 1] - values[0]).toFixed(1))
      : 0,
    unit = metric === 1 ? "rep" : "kg";
  return (
    <>
      <Tabs
        items={["Resumen", "Sesiones", "Logros"]}
        at={tab}
        set={set}
        icons={[ChartNoAxesColumn, Calendar, Trophy]}
      />
      {!tab ? (
        <>
          <div className="card activity">
            <Heading
              action={
                <Select
                  label="Período"
                  options={["4 semanas", "8 semanas"]}
                  value={w / 4 - 1}
                  set={(i) => weeks((i + 1) * 4)}
                />
              }
            >
              Actividad semanal
            </Heading>
            <Bars values={activity} work />
          </div>
          <div className="grid3 stats">
            {[Dumbbell, Flame, Clock].map((I, i) => (
              <div key={i} className="card">
                <I />
                <h2>
                  {
                    [
                      s.length,
                      volume.toLocaleString("es-AR"),
                      s
                        .reduce((t, r) => t + r.minutes, 0)
                        .toLocaleString("es-AR"),
                    ][i]
                  }
                </h2>
                <small>{["Sesiones", "Volumen kg", "Minutos"][i]}</small>
              </div>
            ))}
          </div>
          <div className="card evolution">
            <Heading
              action={
                <b className="accent">
                  {values.length
                    ? (delta > 0 ? "+" : "") + delta + " " + unit
                    : "—"}
                </b>
              }
            >
              {body ? "Progreso corporal" : "Evolución de cargas"}
            </Heading>
            <div className="row">
              <Select
                label="Ejercicio"
                options={[
                  ...(d.measurement !== null && !d.prefs["Ocultar mediciones"]
                    ? ["Peso corporal"]
                    : []),
                  ...library.map((e) => e.name),
                ]}
                offset={
                  d.measurement !== null && !d.prefs["Ocultar mediciones"]
                    ? -1
                    : 0
                }
                value={id}
                set={(i) => {
                  choose(i);
                  select(0);
                }}
              />
              {body ? (
                <small>En {w} semanas</small>
              ) : (
                <Select
                  label="Indicador"
                  options={["Peso", "Reps", "Volumen"]}
                  value={metric}
                  set={select}
                />
              )}
            </div>
            {values.length ? (
              <div className="curveBox">
                <Curve
                  values={values.length > 1 ? values : [values[0], values[0]]}
                  dots
                />
              </div>
            ) : (
              <Empty>Sin series en el período.</Empty>
            )}
          </div>
          <div className="grid2 progressPair">
            <button className="card stack" onClick={() => go(member("abono"))}>
              <h3>
                <CreditCard />
                Abono
              </h3>
              <h3 className="accent">
                {me.days > 0 ? "Vence en " + me.days + " días" : "Vencido"}
              </h3>
              <small>Plan {me.plan.name}</small>
              <span className="btn lime">
                Renovar <ArrowRight />
              </span>
            </button>
            <button
              className="card stack"
              onClick={() => go(member("beneficios"))}
            >
              <h3>
                <Gift />
                Premios
              </h3>
              <img src="./gift.png" alt="" />
              <h2>
                {me.coins} <small>pts</small>
              </h2>
              <small>{Math.max(0, 2540 - me.coins)} para el kit</small>
              <Track value={me.coins / 25.4} />
            </button>
          </div>
          <div className="card extras">
            <h3>
              {body ? "Peso corporal" : library[id]?.name} · {w} semanas
            </h3>
            {history.map((t, i) => (
              <Line key={i} title={date(t.day)} action={t.value + " " + unit} />
            ))}
          </div>
        </>
      ) : tab === 1 ? (
        <>
          <div className="card">
            <h3>Calendario · Últimos 28 días</h3>
            <div className="calendar">
              {Array.from({ length: 28 }, (_, i) => (
                <span
                  key={i}
                  className={s.some((t) => t.day === i - 27) ? "lime" : ""}
                >
                  {date(i - 27).slice(0, 2)}
                </span>
              ))}
            </div>
          </div>
          <div className="card">
            {s.map((t, i) => (
              <div key={i}>
                <Line
                  title={t.name}
                  sub={
                    date(t.day) +
                    " · " +
                    t.minutes +
                    " min · " +
                    t.entries.length +
                    " series"
                  }
                  onClick={() => show(detail === i ? -1 : i)}
                />
                {detail === i &&
                  t.entries.map((e, j) => (
                    <small key={j}>
                      {library[e.id].name} · {e.kg} kg × {e.reps}
                    </small>
                  ))}
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <button className="btn lime" onClick={() => go(member("wrapped"))}>
            Abrir FitWrapped <Trophy />
          </button>
          <div className="card">
            <Heading>Objetivo · 4 sesiones semanales</Heading>
            <Track value={activity[w - 1] * 25} />
            <p>
              {activity[w - 1]} sesiones en los últimos 7 días · 12 días de
              constancia
            </p>
            {library.map((e) => {
              const kg = s.flatMap((a) =>
                a.entries.filter((r) => r.id === e.id).map((r) => r.kg),
              );
              return kg.length ? (
                <Line
                  key={e.id}
                  img={e.img}
                  title={e.name}
                  action={Math.max(...kg) + " kg"}
                  onClick={() => {
                    choose(e.id);
                    set(0);
                  }}
                />
              ) : null;
            })}
          </div>
          {!d.prefs["Ocultar mediciones"] && (
            <form
              className="card stack"
              onSubmit={(e) => {
                e.preventDefault();
                const kg = Number(new FormData(e.currentTarget).get("kg"));
                save(
                  (x) => (x.measurement = kg),
                  "Medición privada actualizada",
                );
              }}
            >
              <label>
                Medición voluntaria ficticia · kg
                <input
                  name="kg"
                  type="number"
                  required
                  min={1}
                  max={999}
                  step=".1"
                  defaultValue={d.measurement ?? ""}
                />
              </label>
              <button className="btn">Guardar medición</button>
              <button
                className="link"
                type="button"
                onClick={(e) => {
                  e.currentTarget.form!.reset();
                  choose(0);
                  save((x) => (x.measurement = null), "Medición eliminada");
                  const input = e.currentTarget.form!.querySelector("input")!;
                  input.value = "";
                }}
              >
                Eliminar
              </button>
            </form>
          )}
        </>
      )}
    </>
  );
}
export function Coach({ admin = false }: { admin?: boolean }) {
  const { d, go } = useDemo(),
    [chat, push] = useState<string[]>([]),
    [q, type] = useState(""),
    me = d.members[0],
    e = library[d.work?.steps[d.work.i].id ?? me.training.days[d.day][0].id];
  const prompts = admin
    ? [
        "Próximos vencimientos",
        "Hora pico",
        "Evolución de cobros",
        "Riesgo de abandono",
        "Uso de FitCoins",
        "Acciones comerciales",
      ]
    : [
        "Mi rutina",
        "Explicá el ejercicio",
        "Mi progreso",
        "Mi abono",
        "Necesito motivación",
        "Alternativa de ejercicio",
      ];
  function send(text: string) {
    if (!text.trim()) return;
    const q = text.toLowerCase(),
      t = trend(d);
    const answer = admin
      ? /venc/.test(q)
        ? t.due.length +
          " abonos vencen en 7 días. Revisá la lista de Operación y confirmá las renovaciones antes de contactar."
        : /hora|pico/.test(q)
          ? "El pico histórico es a las 18 h. Revisá la distribución de profesores antes de abrir otro turno."
          : /cob|ingreso/.test(q)
            ? money(t.revenue) +
              " en cobros confirmados en " +
              d.period +
              " días. Revisá devoluciones en Caja para entender el neto."
            : /riesgo|aband/.test(q)
              ? t.risk.length +
                " socios registraron hasta dos visitas en 14 días. Es una señal de seguimiento, no una predicción."
              : /coin/.test(q)
                ? "Hay " +
                  d.rewards.length +
                  " recompensas. Se registraron " +
                  d.moves.filter((m) => m.code).length +
                  " canjes en el libro de la demo. Revisá el stock antes de emitir más puntos."
                : "Podés evaluar un desafío de cuatro semanas y comparar participación y renovaciones. Prepará un comunicado para revisión."
      : /abono|cuota/.test(q)
        ? me.plan.name +
          " · " +
          status(me) +
          ". Te quedan " +
          Math.max(0, me.days) +
          " días. En Mi abono podés revisar la cobertura y simular el pago."
        : /altern|sustit/.test(q)
          ? "Para " +
            e.name +
            " tenés la variante " +
            library.find((a) => a.group === e.group && a.id !== e.id)?.name +
            ". Elegila en Sustituir durante la sesión. La indicación original se conserva."
          : /ejerc|explic/.test(q)
            ? e.name +
              " · " +
              e.note +
              " Equipo: " +
              e.equip +
              ". Consultá la ficha y las indicaciones de tu profe."
            : /progreso|avance/.test(q)
              ? "Registraste " +
                d.sessions.length +
                " sesiones en ocho semanas. Podés comparar cargas y repeticiones por ejercicio en Progreso."
              : /motiva/.test(q)
                ? "Llevás 12 días de constancia. El descanso también forma parte del plan. Cuando quieras, podés retomar desde Inicio."
                : "Tu rutina es " +
                  (d.work?.name || me.training.name) +
                  ". El ejercicio actual es " +
                  e.name +
                  ". Revisá la meta de cada serie y ajustá los valores antes de registrarla.";
    push([...chat, text, answer]);
    type("");
  }
  return (
    <div className="stack">
      <div className="card">
        <Line
          title={admin ? "Asistente del gimnasio" : "Tu coach IA"}
          img="robot"
          sub="Simulación guiada · Sin acciones automáticas"
        />
        <div className="row wrap">
          {prompts.map((p) => (
            <button className="pill" key={p} onClick={() => send(p)}>
              {p}
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite">
        {chat.map((m, i) => (
          <p key={i} className={"chat " + (i % 2 ? "card" : "pill lime")}>
            {m}
          </p>
        ))}
      </div>
      <form
        className="row"
        onSubmit={(ev) => {
          ev.preventDefault();
          send(q);
        }}
      >
        <input
          placeholder="Escribí tu consulta"
          value={q}
          onChange={(e) => type(e.target.value)}
        />
        <button className="btn lime" aria-label="Enviar">
          <Send />
        </button>
      </form>
      {!admin && (
        <button
          className="btn"
          onClick={() => go(member(d.work ? "sesion" : "entrenar"))}
        >
          Volver al plan
        </button>
      )}
    </div>
  );
}
export function Wrapped() {
  const { d, go } = useDemo(),
    [at, set] = useState(0),
    s = d.sessions;
  return (
    <div className="stack">
      <div className="wrapped card">
        <span className="eyebrow">GYM / 8 SEMANAS</span>
        <img src={"./" + ["hero", "coach", "cup"][at] + ".png"} alt="" />
        <h1>{[s.length, s.reduce((a, v) => a + v.minutes, 0), 12][at]}</h1>
        <h2>
          {
            [
              "sesiones registradas",
              "minutos en movimiento",
              "días de constancia",
            ][at]
          }
        </h2>
        <p>
          {
            ["Cada serie cuenta", "Tiempo para vos", "Objetivo tras objetivo"][
              at
            ]
          }
        </p>
      </div>
      <Tabs items={["Sesiones", "Tiempo", "Logros"]} at={at} set={set} />
      <button className="btn" onClick={() => go(member("progreso"))}>
        Mi progreso
      </button>
    </div>
  );
}
export function Lab() {
  const { d, save, param, go, toast } = useDemo(),
    [at, set] = useState(param ? +param : -1),
    [step, next] = useState(0);
  const options = [
    "QR por máquina",
    "Análisis de técnica",
    "Ocupación estimada",
    "FitWrapped",
    "Compañero de entrenamiento",
    "Coach por voz",
    "Sustitución inteligente",
  ];
  return (
    <div className="stack">
      <div className="card">
        {[ScanQrCode, Camera, Activity, Trophy, Users, Mic, Repeat2].map(
          (I, i) => (
            <Line
              key={i}
              title={options[i]}
              icon={I}
              onClick={() => {
                if (i === 2 || i === 3)
                  go(member(i === 2 ? "actividad" : "wrapped"));
                set(i);
                next(0);
              }}
            />
          ),
        )}
      </div>
      {at >= 0 && (
        <div className="card stack">
          <Heading icon={Sparkles}>{options[at]}</Heading>
          <small>Simulación local · Sin sensores</small>
          {at === 0 ? (
            <>
              <p>Banco 04 · {d.sites[d.site]} · Disponible</p>
              <button
                className="btn lime"
                onClick={() => go(member("ejercicio/0"))}
              >
                Simular escaneo
              </button>
              <button
                className="btn"
                onClick={() => toast("Código inválido · Elegí otro equipo")}
              >
                Probar QR inválido
              </button>
            </>
          ) : at === 1 ? (
            <>
              <img
                src="./bench.png"
                className="guide"
                alt="Ejemplo de encuadre"
              />
              <p>
                {
                  [
                    "Vista lateral de ejemplo. No se captura video.",
                    "Encuadre incompleto. Probá con la vista lateral completa.",
                    "Ejemplo · La barra se desplaza hacia un lado. Pedí una revisión a tu profe. No es una evaluación profesional.",
                    "Solicitud ficticia registrada",
                  ][step]
                }
              </p>
              {step < 3 && (
                <button className="btn lime" onClick={() => next(step + 1)}>
                  {
                    ["Simular captura", "Reintentar", "Solicitar revisión"][
                      step
                    ]
                  }
                </button>
              )}
            </>
          ) : at === 4 ? (
            <>
              <p>
                {d.config.match ||
                  [
                    "Solo mayores de 18. El contacto requiere aceptación mutua.",
                    "Invitación de Dani · Fuerza · Tarde · Sin compartir ubicación ni contacto",
                  ][step]}
              </p>
              {!d.config.match && (
                <button
                  className="btn lime"
                  onClick={() =>
                    step
                      ? save(
                          (x) =>
                            (x.config.match =
                              "Invitación aceptada · Fuerza · Tarde"),
                        )
                      : next(1)
                  }
                >
                  {step ? "Aceptar invitación" : "Participar voluntariamente"}
                </button>
              )}
              {(step > 0 || d.config.match) && (
                <div className="row wrap">
                  {["Bloquear", "Reportar", "Salir"].map((a) => (
                    <button
                      key={a}
                      className="btn"
                      onClick={() => {
                        save(
                          (x) =>
                            (x.config.match =
                              a === "Salir"
                                ? ""
                                : a === "Bloquear"
                                  ? "Perfil bloqueado"
                                  : "Reporte en revisión"),
                        );
                        next(0);
                      }}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <p>
                {at === 5
                  ? "Durante la sesión, abrí las opciones y elegí Simular registro por voz. Revisá los valores antes de confirmar."
                  : "Elegí el botón de flechas junto a Registrar serie para ver alternativas aprobadas por tu profe."}
              </p>
              <button
                className="btn lime"
                onClick={() => go(member(d.work ? "sesion" : "entrenar"))}
              >
                Abrir entrenamiento
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
