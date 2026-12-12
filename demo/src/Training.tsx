import { useEffect, useState } from "react";
import {
  Search,
  Layers,
  Dumbbell,
  LayoutGrid,
  Play,
  HeartPulse,
  Leaf,
  Flame,
  Rotate3D,
  BicepsFlexed,
  Shirt,
  PersonStanding,
  Footprints,
  ScanLine,
  StretchHorizontal,
  Ellipsis,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Pause,
  SkipForward,
  Timer,
  Repeat2,
  Mic,
  Pencil,
  BookOpen,
  Camera,
  CircleCheck,
} from "lucide-react";
import {
  useDemo,
  Line,
  Heading,
  Check,
  ChevronLeft,
  Round,
  Select,
  Tabs,
  Empty,
  Track,
} from "./ui";
import {
  cats,
  groups,
  library,
  quick,
  coaches,
  type Data,
  type Routine,
  type Session,
} from "./data";
import { member, Avatar } from "./Member";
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
function changeStep(w: Session, i: number) {
  w.i = i;
  w.kg = library[w.steps[i].id].kg;
  w.reps = w.steps[i].reps;
}
function Anatomy({ group, set }: { group: number; set: (i: number) => void }) {
  const [back, flip] = useState(group === 1);
  const zones = [
    "M61 99 Q68 75 103 81 L103 120 Q72 133 61 99 M107 81 Q142 75 151 99 Q138 131 108 120Z",
    "M62 82 L91 63 L106 74 L121 63 L147 82 L135 141 L110 174 L100 174 L76 141Z",
    "M40 110 Q41 73 79 78 L58 111 Z M131 78 Q173 73 172 110 L153 111 Z",
    "M40 109 L60 118 L43 163 L12 218 L20 166Z M150 118 L171 109 L195 174 L199 219 L167 164Z",
    "M79 124 L130 124 L136 156 L119 196 L91 196 L75 155Z",
    "M71 178 L101 202 L99 269 H55Z M139 178 L111 202 L111 269 H155Z",
  ];
  const choose = (i: number) => {
    if (i === 1) flip(true);
    if (i === 0 || i === 4) flip(false);
    set(i);
  };
  return (
    <section className="card anatomy">
      <h3>Mapa muscular</h3>
      <small>Elegí un músculo para ver ejercicios</small>
      <div className="row">
        <div className="model">
          <svg
            viewBox="0 0 208 269"
            aria-label={back ? "Vista posterior" : "Vista frontal"}
          >
            <defs>
              <radialGradient id="posterior" cx=".38" cy=".3" r=".77">
                <stop stopColor="#747b82" />
                <stop offset=".46" stopColor="#343b41" />
                <stop offset="1" stopColor="#101418" />
              </radialGradient>
              <radialGradient id="selectedBack" cx=".56" cy=".42" r=".74">
                <stop stopColor="#eaff87" />
                <stop offset=".64" stopColor="#acec37" />
                <stop offset="1" stopColor="#587321" />
              </radialGradient>
              <linearGradient id="muscle">
                <stop stopColor="#557112" />
                <stop offset=".5" stopColor="#cbff4d" />
                <stop offset="1" stopColor="#72991b" />
              </linearGradient>
              <linearGradient id="back">
                <stop stopColor="#353a40" />
                <stop offset=".45" stopColor="#151719" />
                <stop offset=".55" stopColor="#555d65" />
                <stop offset="1" stopColor="#202226" />
              </linearGradient>
            </defs>
            <image
              href="./anatomy.png"
              width="208"
              height="269"
              style={{ filter: group === 0 && !back ? "" : "grayscale(1)" }}
            />
            {back && (
              <g fill="url(#posterior)" stroke="#71757b" strokeWidth=".6">
                <path d="M87 36 Q80 1 106 1 Q132 1 125 36 Q121 52 106 50 Q91 52 87 36Z" />
                {[false, true].map((mirror) => (
                  <g
                    key={String(mirror)}
                    transform={mirror ? "translate(212 0) scale(-1 1)" : ""}
                  >
                    <path
                      d="M91 44 Q94 60 84 66 L61 79 Q65 110 76 141 L73 179 Q55 226 56 269 H96 L106 213 V48Z"
                      fill="url(#back)"
                    />
                    <path d="M70 188 Q81 178 104 203 L99 229 Q87 237 64 221Z" />
                    <path d="M64 221 Q81 235 98 229 L93 269 H73 Q65 253 64 221Z" />
                    <path d="M77 141 Q83 159 81 184 L98 193 L103 165Z" />
                    <g
                      fill={
                        group === 1 ? "url(#selectedBack)" : "url(#posterior)"
                      }
                      stroke={group === 1 ? "#637e28" : "#1c2023"}
                      onClick={() => choose(1)}
                      cursor="pointer"
                    >
                      <path d="M91 51 Q91 65 65 76 Q93 83 104 124 L105 67 Q97 62 91 51Z" />
                      <path d="M69 80 Q89 86 96 112 Q87 108 68 103 Q75 89 69 80Z" />
                      <path d="M64 104 Q95 104 103 126 L104 174 Q93 157 77 143 Q79 128 64 104Z" />
                      <path
                        d="M75 111 Q86 116 100 132 M78 121 Q93 135 100 144 M82 138 L101 158 M93 70 Q100 80 102 100"
                        fill="none"
                        opacity=".45"
                      />
                    </g>
                  </g>
                ))}
              </g>
            )}
            {zones.map(
              (z, i) =>
                (back ? i !== 0 && i !== 4 : i !== 1) && (
                  <path
                    key={i}
                    d={z}
                    onClick={() => choose(i)}
                    fill={
                      group === i && i !== 0 && i !== 1
                        ? "url(#muscle)"
                        : "transparent"
                    }
                    opacity=".8"
                    cursor="pointer"
                  >
                    <title>{groups[i]}</title>
                  </path>
                ),
            )}
          </svg>
          <Round
            icon={Rotate3D}
            label={back ? "Ver frente" : "Ver espalda"}
            onClick={() => {
              flip(!back);
              set(back ? 0 : 1);
            }}
          />
        </div>
        <div className="muscles">
          {groups.map((g, i) => {
            const I = [
              ScanLine,
              Shirt,
              PersonStanding,
              BicepsFlexed,
              StretchHorizontal,
              Footprints,
            ][i];
            return (
              <button
                key={g}
                aria-pressed={group === i}
                className={"btn " + (group === i ? "lime" : "")}
                onClick={() => choose(i)}
              >
                <I />
                {g}
                {group === i && <span>›</span>}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
export function Training() {
  const { d, save, page, param, go } = useDemo(),
    me = d.members[0],
    isQuick = !!param && page === "entrenar",
    r = isQuick ? quick[+param] || me.training : me.training,
    day = isQuick ? 0 : d.day;
  const [tab, setTab] = useState(0),
    [group, groupBy] = useState(0),
    [q, query] = useState(""),
    [cat, category] = useState(-1),
    [equip, equipment] = useState(-1),
    [search, open] = useState(false),
    [touched, touch] = useState(false);
  const gear = [...new Set(library.map((e) => e.equip))],
    list = library.filter(
      (e) =>
        (group === -1 || e.group === group) &&
        (cat === -1 || e.cat === cat) &&
        (equip === -1 || e.equip === gear[equip]) &&
        [e.name, e.equip, groups[e.group]]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    );
  const detail = (id: number) => go(member("ejercicio/" + id));
  const results = (
    <div className="card">
      {!list.length && <Empty>Sin coincidencias. Probá otro filtro.</Empty>}
      {list.map((e) => (
        <Line
          img={e.img}
          key={e.id}
          title={e.name}
          sub={groups[e.group] + " · " + e.equip}
          onClick={() => detail(e.id)}
        />
      ))}
    </div>
  );
  if (page === "biblioteca")
    return (
      <>
        <div className="row mhead">
          <Avatar />
          <div className="grow">
            <h2>Biblioteca</h2>
            <small>Ejercicios, músculos y rutinas</small>
          </div>
          <Round
            icon={Search}
            label="Buscar ejercicios"
            onClick={() => {
              open(!search);
              groupBy(search ? 0 : -1);
              setTab(0);
              category(-1);
              equipment(-1);
              query("");
            }}
          />
        </div>
        <Tabs
          items={["Ejercicios", "Rutinas", "Categorías"]}
          icons={[Dumbbell, Layers, LayoutGrid]}
          at={tab}
          set={(i) => {
            setTab(i);
            open(false);
            groupBy(0);
          }}
        />
        {search ? (
          <div className="stack">
            <input
              autoFocus
              placeholder="Buscá un ejercicio"
              value={q}
              onChange={(e) => query(e.target.value)}
            />
            <div className="grid2">
              <Select
                options={["Músculos", ...groups]}
                offset={-1}
                value={group}
                set={groupBy}
              />
              <Select
                options={["Equipo", ...gear]}
                offset={-1}
                value={equip}
                set={equipment}
              />
            </div>
            <Select
              options={["Categorías", ...cats]}
              offset={-1}
              value={cat}
              set={category}
            />
            {results}
          </div>
        ) : (
          <>
            {!tab && (
              <Anatomy
                group={group}
                set={(i) => {
                  groupBy(i);
                  category(-1);
                  touch(true);
                }}
              />
            )}
            {!tab && touched && results}
            {tab !== 1 && (
              <>
                <Heading
                  onClick={() => {
                    open(true);
                    groupBy(-1);
                    category(-1);
                  }}
                >
                  Categorías
                </Heading>
                <div className="grid4 categories">
                  {[Dumbbell, HeartPulse, Leaf, Flame].map((I, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        category(i);
                        groupBy(-1);
                        open(true);
                      }}
                      style={{
                        backgroundImage:
                          "linear-gradient(transparent 42%,#121214 78%),url(./" +
                          ["strength", "run", "mobility", "bell"][i] +
                          ".png)",
                      }}
                    >
                      <I />
                      {cats[i]}
                    </button>
                  ))}
                </div>
              </>
            )}
            <Heading onClick={() => go(member("entrenar"))} label="Mi rutina">
              Rutinas rápidas
            </Heading>
            {(tab ? quick : [quick[3]]).map((item) => (
              <button
                className="row card popular"
                key={item.name}
                onClick={() => go(member("entrenar/" + quick.indexOf(item)))}
              >
                <img
                  alt=""
                  src={
                    "./" +
                    ["body", "hiit", "stretch", "push"][quick.indexOf(item)] +
                    ".png"
                  }
                />
                <span className="grow">
                  <small>🔥 Popular</small>
                  <h3>{item.name}</h3>
                  <small>
                    {[20, 15, 10, 20][quick.indexOf(item)]} min · Media
                  </small>
                </span>
                <i className="round lime">
                  <Play fill="currentColor" />
                </i>
              </button>
            ))}
            {!touched && !tab && results}
          </>
        )}
      </>
    );
  return (
    <div className="stack">
      <button className="btn" onClick={() => go(member("biblioteca"))}>
        <BookOpen /> Biblioteca y mapa muscular
      </button>
      <div className="card stack">
        <Heading icon={Dumbbell}>{r.name}</Heading>
        <p>
          {isQuick ? "Rutina rápida" : coaches[me.coach]} ·{" "}
          {isQuick ? [20, 15, 10, 20][+param] : r.days[day].length * 10 + 5} min
        </p>
        {!isQuick && (
          <Tabs
            items={r.days.map((_, i) => "Día " + (i + 1))}
            at={day}
            set={(i) => save((x) => (x.day = i))}
          />
        )}
        <Track
          value={
            d.work
              ? (100 * d.work.entries.length) /
                d.work.steps.reduce((n, s) => n + s.sets, 0)
              : 0
          }
        />
        <button
          className="btn lime"
          onClick={() => {
            save((x) => start(x, r, day));
            go(member("sesion"));
          }}
        >
          <Play />
          {d.work ? "Continuar · " + d.work.name : "Empezar entrenamiento"}
        </button>
      </div>
      <div className="card">
        {r.days[day].map((s, i) => (
          <Line
            key={i}
            img={library[s.id].img}
            title={library[s.id].name}
            sub={
              <>
                {s.sets} × {s.reps} rep · {s.rest} s<br />
                {s.note}
              </>
            }
            onClick={() => detail(s.id)}
          />
        ))}
      </div>
      <button className="btn" onClick={() => go(member("lab"))}>
        Escanear máquina y más
      </button>
    </div>
  );
}
export function Exercise() {
  const { param, go, d } = useDemo(),
    e = library[+param] || library[0],
    entries = d.sessions.flatMap((s) => s.entries.filter((r) => r.id === e.id));
  return (
    <div className="stack">
      <div className="card stack">
        <img className="guide" alt="" src={"./" + e.img + ".png"} />
        <h2>{e.name}</h2>
        <p>{e.note}</p>
        <Line
          title={groups[e.group]}
          sub={"Secundario · " + groups[e.secondary]}
          action={e.equip}
        />
        <h3>Últimas cargas</h3>
        <p>
          {entries
            .slice(0, 3)
            .map((r) => r.kg + " kg × " + r.reps)
            .join(" · ") || "Sin registros propios"}
        </p>
      </div>
      <div className="card">
        <h3>Variantes y ejercicios relacionados</h3>
        {library
          .filter((x) => x.group === e.group && x.id !== e.id)
          .map((x) => (
            <Line
              key={x.id}
              img={x.img}
              title={x.name}
              onClick={() => go(member("ejercicio/" + x.id))}
            />
          ))}
      </div>
      <button
        className="btn lime"
        onClick={() => go(member(d.work ? "sesion" : "entrenar"))}
      >
        Volver al entrenamiento
      </button>
    </div>
  );
}
function Counter({
  value,
  unit,
  set,
}: {
  value: number;
  unit: string;
  set: (n: number) => void;
}) {
  const inc = unit === "kg" ? 2.5 : 1;
  const update = (n: number) =>
    set(
      Math.min(999, Math.max(inc === 1 ? 1 : 0, inc === 1 ? Math.round(n) : n)),
    );
  return (
    <div className="counter">
      <input
        type="number"
        aria-label={unit}
        value={value}
        onChange={(e) => update(+e.target.value)}
        step={inc}
      />
      {unit}
      <div>
        {[1, -1].map((i) => (
          <button
            key={i}
            onClick={() => update(value + i * inc)}
            aria-label={(i > 0 ? "Aumentar " : "Reducir ") + unit}
          >
            {i > 0 ? <ChevronUp /> : <ChevronDown />}
          </button>
        ))}
      </div>
    </div>
  );
}
function Rest({ w }: { w: Session }) {
  const { save } = useDemo(),
    [now, set] = useState(Date.now),
    time = w.until ? Math.max(0, Math.ceil((w.until - now) / 1000)) : w.left;
  useEffect(() => {
    if (!w.until || !time) return;
    const t = setInterval(() => set(Date.now()), 300);
    return () => clearInterval(t);
  }, [w.until, !!time]);
  if (!time) return null;
  return (
    <div className="dock rest">
      <Timer />
      <span className="grow">
        Descanso
        <h1>
          {String(Math.floor(time / 60)).padStart(2, "0")}:
          {String(time % 60).padStart(2, "0")}
        </h1>
      </span>
      <Round
        icon={w.until ? Pause : Play}
        label={w.until ? "Pausar descanso" : "Reanudar descanso"}
        onClick={() =>
          save((x) => {
            x.work!.left = time;
            x.work!.until = w.until ? 0 : Date.now() + time * 1000;
          })
        }
      />
      <Round
        icon={SkipForward}
        green
        label="Omitir descanso"
        onClick={() =>
          save((x) => {
            x.work!.until = x.work!.left = 0;
          })
        }
      />
    </div>
  );
}
export function Workout() {
  const { d, save, go, ask, toast } = useDemo(),
    w = d.work,
    [edit, setEdit] = useState(-1),
    [options, show] = useState(false),
    [tip, hide] = useState(true),
    [swap, replace] = useState(false);
  if (!w)
    return (
      <button className="btn lime" onClick={() => go(member("entrenar"))}>
        Ir a la rutina
      </button>
    );
  const { i, steps, entries } = w,
    s = steps[i],
    e = library[s.id],
    done = entries.filter((r) => r.i === i).length,
    total = steps.reduce((a, b) => a + b.sets, 0),
    last = d.sessions.flatMap((t) => t.entries).find((a) => a.id === e.id);
  const patch = (fn: (u: Session) => void) => save((x) => fn(x.work!));
  const advance = (u: Session) => {
    const j = u.steps.findIndex(
      (v, k) => k > u.i && entries.filter((r) => r.i === k).length < v.sets,
    );
    if (j >= 0) changeStep(u, j);
  };
  function register() {
    if (!w || w.paused) return;
    patch((u) => {
      if (edit >= 0) {
        Object.assign(u.entries[edit], { kg: w.kg, reps: w.reps });
        setEdit(-1);
        return;
      }
      if (u.entries.filter((r) => r.i === i).length >= s.sets) return;
      u.entries.push({ id: s.id, i, kg: u.kg, reps: u.reps });
      u.until = Date.now() + s.rest * 1000;
      u.left = 0;
      if (done + 1 === s.sets) advance(u);
    });
    toast(edit >= 0 ? "Serie corregida" : "Serie registrada");
  }
  const finish = () =>
    ask(
      "Finalizar sesión",
      entries.length +
        " de " +
        total +
        " series. " +
        (total > entries.length
          ? "Las restantes quedarán omitidas."
          : "Completaste todo el plan."),
      () => {
        save((x) => {
          x.sessions.unshift({
            name: w.name,
            day: 0,
            minutes: Math.max(
              1,
              Math.round(((w.paused || Date.now()) - w.started) / 60000),
            ),
            entries: w.entries,
            omitted: total - entries.length,
          });
          x.work = null;
        });
        go(member("resumen"));
      },
      "Finalizar",
    );
  return (
    <>
      <div className="row between mhead">
        <Round
          label="Volver"
          icon={ChevronLeft}
          onClick={() => go(member("entrenar"))}
        />
        <div className="center">
          <h3>Entrenamiento</h3>
          <small>{w.name}</small>
        </div>
        <Round
          label="Opciones de sesión"
          icon={Ellipsis}
          onClick={() => show(!options)}
        />
      </div>
      {options && (
        <div className="card">
          <Line
            icon={Sparkles}
            title="Consultar al coach"
            onClick={() => go(member("coach"))}
          />
          <Line
            icon={Camera}
            title="Analizar técnica"
            onClick={() => go(member("lab/1"))}
          />
          <Line
            icon={Mic}
            title="Simular registro por voz"
            onClick={() =>
              ask(
                "Voz simulada",
                "Interpreté " +
                  w.kg +
                  " kg × " +
                  w.reps +
                  " repeticiones. ¿Confirmás estos valores?",
                register,
                "Registrar serie",
              )
            }
          />
          <Line
            title="Descartar sesión"
            onClick={() =>
              ask(
                "Descartar sesión",
                "Se perderán las series de esta sesión.",
                () => {
                  save((x) => (x.work = null));
                  go(member());
                },
              )
            }
          />
        </div>
      )}
      {tip && (
        <section className="coachBanner">
          <img alt="" src="./coach.png" />
          <button className="pill dark" onClick={() => go(member("coach"))}>
            <Sparkles /> Coach IA
          </button>
          <h3>
            Buen ritmo.
            <br />
            ¿Mantenemos la carga
            <br />
            en la próxima serie?
          </h3>
          <div className="row">
            <button className="btn lime" onClick={() => hide(false)}>
              Mantener
            </button>
            <button
              className="btn dark"
              onClick={() => {
                hide(false);
                document
                  .querySelector<HTMLInputElement>(".counter input")
                  ?.focus();
              }}
            >
              Ajustar
            </button>
          </div>
        </section>
      )}
      <Heading
        action={
          <span>
            {i + 1} de {steps.length}
          </span>
        }
      >
        Plan de hoy
      </Heading>
      <div className="segments row">
        {steps.map((v, k) => (
          <button
            key={k}
            title={library[v.id].name}
            className={
              k === i || entries.filter((r) => r.i === k).length === v.sets
                ? "lime"
                : ""
            }
            onClick={() => {
              patch((u) => changeStep(u, k));
              setEdit(-1);
            }}
          />
        ))}
      </div>
      <div className="current card">
        <div className="row">
          <button
            className="shot"
            onClick={() => go(member("ejercicio/" + e.id))}
          >
            <img src={"./" + e.img + ".png"} alt={"Guía de " + e.name} />
          </button>
          <div className="grow">
            <Heading action={<CircleCheck />}>{e.name}</Heading>
            <small>
              {edit >= 0
                ? "Corregir serie"
                : "Serie " + Math.min(done + 1, s.sets) + " de " + s.sets}{" "}
              · Meta {s.reps}
            </small>
            <div className="row counters">
              <Counter
                value={w.kg}
                unit="kg"
                set={(v) => patch((u) => (u.kg = v))}
              />
              <Counter
                value={w.reps}
                unit="rep"
                set={(v) => patch((u) => (u.reps = v))}
              />
            </div>
          </div>
        </div>
        <small>
          {w.original[i].id !== s.id && (
            <>En lugar de {library[w.original[i].id].name} · </>
          )}
          Anterior · {last ? last.kg + " kg × " + last.reps : "Sin registro"}{" "}
          &nbsp; / &nbsp; {s.note}
        </small>
        <div className="row">
          {w.paused ? (
            <button
              className="btn lime grow"
              onClick={() =>
                patch((u) => {
                  u.started += Date.now() - u.paused;
                  u.paused = 0;
                })
              }
            >
              Reanudar sesión
            </button>
          ) : (
            <>
              <button
                className="btn lime grow"
                disabled={done >= s.sets && edit < 0}
                onClick={register}
              >
                <Check />
                {edit >= 0
                  ? "Guardar corrección"
                  : done >= s.sets
                    ? "Completado"
                    : "Registrar serie"}
              </button>
              <Round
                icon={Pause}
                label="Pausar sesión"
                onClick={() => patch((u) => (u.paused = Date.now()))}
              />
            </>
          )}
          <Round
            icon={Repeat2}
            label="Sustituir ejercicio"
            onClick={() => replace(!swap)}
          />
        </div>
      </div>
      {swap && (
        <div className="card">
          <h3>Alternativas aprobadas</h3>
          {library
            .filter((a) => a.group === e.group && a.id !== e.id)
            .map((a) => (
              <Line
                key={a.id}
                title={a.name}
                img={a.img}
                onClick={() => {
                  patch((u) => {
                    u.steps[i].id = a.id;
                    changeStep(u, i);
                  });
                  replace(false);
                  setEdit(-1);
                }}
              />
            ))}
        </div>
      )}
      <div className="steps">
        {steps.map(
          (v, k) =>
            k !== i && (
              <button
                key={k}
                className="card row"
                onClick={() => {
                  patch((u) => changeStep(u, k));
                  setEdit(-1);
                  replace(false);
                }}
              >
                <img alt="" src={"./" + library[v.id].img + ".png"} />
                <span className="grow">
                  <h3>{library[v.id].name}</h3>
                  <small>
                    {v.sets} series × {v.reps} rep
                  </small>
                </span>
                <i className="round">
                  {entries.filter((r) => r.i === k).length || ""}
                </i>
              </button>
            ),
        )}
      </div>
      <div className="row finish">
        <button
          className="btn grow"
          disabled={i === steps.length - 1}
          onClick={() => {
            patch(advance);
            setEdit(-1);
          }}
        >
          Siguiente
        </button>
        <button
          className="btn lime grow"
          disabled={!entries.length}
          onClick={finish}
        >
          Finalizar
        </button>
      </div>
      {entries.length > 0 && (
        <div className="card">
          <h3>
            Series registradas · {entries.length}/{total}
          </h3>
          {entries.map((a, k) => (
            <Line
              key={k}
              title={library[a.id].name}
              sub={a.kg + " kg × " + a.reps}
              action={<Pencil />}
              onClick={() => {
                patch((u) => {
                  u.i = a.i;
                  u.kg = a.kg;
                  u.reps = a.reps;
                });
                setEdit(k);
                document.querySelector(".current")?.scrollIntoView();
              }}
            />
          ))}
        </div>
      )}
      <Rest key={w.until} w={w} />
    </>
  );
}
export function Summary() {
  const { go, d } = useDemo(),
    s = d.sessions[0];
  return (
    <div className="stack">
      <div className="card center stack">
        <img className="guide" src="./cup.png" alt="" />
        <h2>¡Sesión registrada!</h2>
        <p>
          {s.name} · {s.minutes} min · {s.entries.length} series
          <br />
          {s.omitted} omitidas ·{" "}
          {s.entries.reduce((v, e) => v + e.kg * e.reps, 0)} kg de volumen
        </p>
        <button className="btn lime" onClick={() => go(member("progreso"))}>
          Ver progreso
        </button>
      </div>
      <div className="card">
        {s.entries.map((e, i) => (
          <Line
            key={i}
            title={library[e.id].name}
            action={e.kg + " kg × " + e.reps}
          />
        ))}
      </div>
    </div>
  );
}
