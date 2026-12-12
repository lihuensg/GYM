import { useState } from "react";
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Dumbbell,
  UserRound,
  Gift,
  Coins,
  Send,
  Settings,
  ShieldCheck,
  History,
  Trophy,
  Eye,
  Save,
} from "lucide-react";
import {
  useDemo,
  Select,
  Field,
  Line,
  Heading,
  Track,
  Theme,
  Empty,
  CheckList,
} from "./ui";
import {
  coaches,
  step,
  library,
  selected,
  find,
  groups,
  type Routine,
} from "./data";
import { Picker } from "./Operations";
import { Schedule, admin } from "./Dashboards";
function Trainers() {
  const { d, go, save, param } = useDemo(),
    [coach, set] = useState(coaches[+param] ? +param : 0),
    [q, type] = useState("");
  const list = selected(d).filter((m) => m.coach === coach);
  return (
    <div className="grid2">
      <div className="stack">
        <div className="card">
          {coaches.map((name, i) => (
            <Line
              key={i}
              title={name}
              sub={
                [
                  "Lun a vie · 07 a 14",
                  "Mar a sáb · 13 a 20",
                  "Lun a vie · 15 a 22",
                ][i]
              }
              img={"face" + (4 + i)}
              action={
                i === coach ? (
                  <span className="pill lime">Seleccionado</span>
                ) : null
              }
              onClick={() => set(i)}
            />
          ))}
        </div>
        <div className="card stack">
          <Heading icon={UserRound}>Asignar alumno</Heading>
          <Picker />
          <Line
            title={find(d).name}
            sub={"Actual · " + coaches[find(d).coach]}
          />
          <button
            className="btn lime"
            onClick={() =>
              save((x) => (find(x).coach = coach), "Profesor asignado")
            }
          >
            Asignar a {coaches[coach]}
          </button>
          <button className="btn" onClick={() => go(admin("rutinas"))}>
            Editor de rutinas
          </button>
        </div>
      </div>
      <div className="card stack">
        <h2>{coaches[coach]}</h2>
        <p>
          {list.length} alumnos · {list.filter((m) => m.risk).length} para
          seguimiento
        </p>
        <input
          value={q}
          placeholder="Buscar alumno"
          onChange={(e) => type(e.target.value)}
        />
        <div>
          {list
            .filter((m) => m.name.toLowerCase().includes(q.toLowerCase()))
            .slice(0, 9)
            .map((m) => (
              <Line
                key={m.id}
                title={m.name}
                sub={m.training.name + (m.risk ? " · Baja asistencia" : "")}
                onClick={() => {
                  save((x) => (x.member = m.id));
                  go(admin("ficha"));
                }}
              />
            ))}
        </div>
      </div>
    </div>
  );
}
function Editor() {
  const { d, go, save, ask, toast } = useDemo(),
    [r, set] = useState<Routine>(d.draft),
    [day, choose] = useState(0),
    [q, type] = useState(""),
    [preview, show] = useState(false),
    [group, filter] = useState(-1);
  const exercises = r.days[day],
    m = find(d);
  function update(fn: (s: typeof exercises) => void) {
    const n = structuredClone(r);
    fn(n.days[day]);
    set(n);
  }
  function valid() {
    if (
      !r.name.trim() ||
      r.days.some(
        (a) =>
          !a.length ||
          a.some(
            (s) =>
              ![s.sets, s.reps, s.rest].every(Number.isInteger) ||
              s.sets < 1 ||
              s.sets > 20 ||
              s.reps < 1 ||
              s.reps > 100 ||
              s.rest < 0 ||
              s.rest > 600,
          ),
      )
    ) {
      toast("Revisá el nombre, los días y los valores de las series.");
      return false;
    }
    return true;
  }
  return (
    <div className="stack">
      <div className="row wrap">
        <button
          className="btn"
          onClick={() => {
            choose(0);
            set({ name: "", days: [[]] });
            show(false);
          }}
        >
          <Plus /> Nueva rutina
        </button>
        <button
          className="btn"
          onClick={() => save((x) => (x.draft = r), "Borrador guardado")}
        >
          <Save /> Guardar borrador
        </button>
        <button className="btn" onClick={() => show(!preview)}>
          <Eye />
          {preview ? "Editar" : "Vista previa"}
        </button>
      </div>
      <div className="editor">
        <div className="card stack">
          <Heading icon={Dumbbell}>Biblioteca</Heading>
          <input
            value={q}
            placeholder="Buscar ejercicio"
            onChange={(e) => type(e.target.value)}
          />
          <Select
            value={group}
            set={filter}
            options={["Todos los músculos", ...groups]}
            offset={-1}
          />
          <div className="catalog">
            {library
              .filter(
                (e) =>
                  (group === -1 || group === e.group) &&
                  e.name.toLowerCase().includes(q.toLowerCase()),
              )
              .map((e) => (
                <Line
                  img={e.img}
                  key={e.id}
                  title={e.name}
                  sub={e.equip}
                  action={<Plus />}
                  onClick={() => {
                    update((a) => a.push(step(e.id)));
                    show(false);
                  }}
                />
              ))}
          </div>
        </div>
        {preview ? (
          <div className="card stack">
            <h2>{r.name}</h2>
            {r.days.map((a, i) => (
              <div key={i}>
                <h3>Día {i + 1}</h3>
                {a.map((s, j) => (
                  <Line
                    key={j}
                    img={library[s.id].img}
                    title={library[s.id].name}
                    sub={
                      s.sets +
                      " × " +
                      s.reps +
                      " · " +
                      s.rest +
                      " s · " +
                      s.note
                    }
                  />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="stack">
            <Field
              label="Nombre de la rutina"
              value={r.name}
              onChange={(v) => set({ ...r, name: v })}
            />
            <div className="row wrap">
              {r.days.map((_, i) => (
                <button
                  className={"pill " + (i === day ? "lime" : "")}
                  key={i}
                  onClick={() => choose(i)}
                >
                  Día {i + 1}
                </button>
              ))}
              <button
                className="btn"
                disabled={r.days.length >= 7}
                onClick={() => {
                  choose(r.days.length);
                  set({ ...r, days: [...r.days, []] });
                }}
              >
                + Día
              </button>
              {r.days.length > 1 && (
                <button
                  className="link"
                  onClick={() => {
                    set({ ...r, days: r.days.filter((_, i) => i !== day) });
                    choose(0);
                  }}
                >
                  Quitar día
                </button>
              )}
            </div>
            {!exercises.length && (
              <Empty>Agregá ejercicios desde la biblioteca.</Empty>
            )}
            {exercises.map((s, i) => (
              <div className="card stack" key={i}>
                <div className="row">
                  <h3 className="grow">
                    {i + 1}. {library[s.id].name}
                  </h3>
                  {[ArrowUp, ArrowDown, Trash2].map((I, j) => (
                    <button
                      key={j}
                      aria-label={["Subir", "Bajar", "Eliminar"][j]}
                      className="tile"
                      disabled={
                        (j === 0 && !i) ||
                        (j === 1 && i === exercises.length - 1)
                      }
                      onClick={() =>
                        update((a) => {
                          const [v] = a.splice(i, 1);
                          if (j < 2) a.splice(i + (j ? 1 : -1), 0, v);
                        })
                      }
                    >
                      <I />
                    </button>
                  ))}
                </div>
                <div className="grid3">
                  {(["sets", "reps", "rest"] as const).map((key, j) => (
                    <Field
                      key={key}
                      label={["Series", "Reps", "Pausa (s)"][j]}
                      min={j === 2 ? 0 : 1}
                      max={[20, 100, 600][j]}
                      value={s[key]}
                      onChange={(v) => update((a) => (a[i][key] = +v))}
                    />
                  ))}
                </div>
                <Field
                  label="Indicaciones"
                  value={s.note}
                  onChange={(v) => update((a) => (a[i].note = v))}
                />
              </div>
            ))}
          </div>
        )}
        <div className="card stack">
          <Heading icon={UserRound}>Asignación</Heading>
          <Picker />
          <h2>{m.name}</h2>
          <p>
            {coaches[m.coach]} · {m.training.name}
          </p>
          <button
            className="btn lime"
            onClick={() =>
              valid() &&
              ask(
                "Asignar rutina",
                r.name +
                  " · " +
                  r.days.length +
                  " días para " +
                  m.name +
                  ". Las sesiones en curso conservan su versión.",
                () => {
                  save((x) => {
                    find(x).training = structuredClone(r);
                    x.draft = r;
                    if (!x.member) x.day = 0;
                  }, "Rutina asignada");
                  go(admin("ficha"));
                },
                "Asignar",
              )
            }
          >
            Asignar rutina
          </button>
        </div>
      </div>
    </div>
  );
}
function Rewards() {
  const { d, save, ask } = useDemo(),
    [name, set] = useState(""),
    [store, shop] = useState("Recepción"),
    [cost, price] = useState(400),
    [stock, count] = useState(12),
    [amount, emit] = useState(50);
  const m = find(d);
  return (
    <div className="stack">
      <div className="grid3 kpis">
        {[
          "FitCoins emitidos en demo",
          "Canjes en demo",
          "Presupuesto de premios",
        ].map((t, i) => (
          <div key={i} className="card">
            <Heading icon={[Coins, Gift, Trophy][i]}>{t}</Heading>
            <h1>
              {
                [
                  d.moves
                    .filter((v) => v.amount > 0)
                    .reduce((n, v) => n + v.amount, 0),
                  d.moves.filter((v) => v.code).length,
                  "$150.000",
                ][i]
              }
            </h1>
          </div>
        ))}
      </div>
      <div className="grid2">
        <div className="stack">
          <div className="card">
            <Heading icon={Gift}>Catálogo y comercios</Heading>
            {d.rewards.map((r, i) => (
              <Line
                key={i}
                title={r.name}
                sub={r.store + " · " + r.cost + " FitCoins"}
                action={r.stock + " u."}
              />
            ))}
          </div>
          <div className="card stack">
            <h3>Desafío · 30 días de fuerza</h3>
            <p>
              {428 - Number(!!d.prefs.out)} participantes de 600 · 8 objetivos
              otorgan 240 FitCoins. Se respetan los descansos programados.
            </p>
            <Track value={(428 - Number(!!d.prefs.out)) / 6} />
            {d.moves
              .filter((a) => a.code)
              .map((a) => (
                <Line
                  key={a.code}
                  title={a.title}
                  sub={a.code}
                  action={a.amount}
                />
              ))}
          </div>
        </div>
        <div className="stack">
          <form
            className="card stack"
            onSubmit={(e) => {
              e.preventDefault();
              save(
                (x) => x.rewards.push({ name, store, cost, stock }),
                "Recompensa creada",
              );
              set("");
            }}
          >
            <h3>Crear recompensa</h3>
            <Field label="Recompensa" value={name} onChange={set} />
            <Field label="Comercio" value={store} onChange={shop} />
            <div className="grid2">
              <Field
                label="FitCoins"
                value={cost}
                onChange={(v) => price(+v)}
                min={1}
              />
              <Field
                label="Stock"
                value={stock}
                onChange={(v) => count(+v)}
                min={1}
              />
            </div>
            <button className="btn lime">Crear recompensa</button>
          </form>
          <form
            className="card stack"
            onSubmit={(e) => {
              e.preventDefault();
              ask(
                "Emitir FitCoins",
                m.name + " · +" + amount + " FitCoins por participación",
                () =>
                  save((x) => {
                    find(x).coins += amount;
                    x.moves.unshift({
                      id: m.id,
                      title: "Participación · Emisión manual",
                      amount,
                      code: "",
                    });
                  }, "Puntos emitidos"),
              );
            }}
          >
            <Picker />
            <Field
              label={"Puntos para " + m.name}
              value={amount}
              min={1}
              onChange={(v) => emit(+v)}
            />
            <button className="btn">Emitir puntos</button>
          </form>
        </div>
      </div>
    </div>
  );
}
function News() {
  const { d, save } = useDemo(),
    [title, set] = useState(""),
    [body, write] = useState(""),
    [i, target] = useState(0),
    [site, branch] = useState(d.branch),
    [when, schedule] = useState(""),
    options = ["Todos", "Por vencer", "Personal"];
  return (
    <div className="grid2">
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault();
          save(
            (x) => {
              x.news.unshift({ title, body, audience: options[i], site, when });
              x.read = x.read.filter((t) => t !== title);
            },
            when ? "Comunicado programado" : "Comunicado publicado",
          );
          set("");
          write("");
          schedule("");
        }}
      >
        <Heading icon={Send}>Crear comunicado</Heading>
        <Field label="Título" value={title} onChange={set} />
        <label>
          Contenido
          <textarea
            required
            rows={5}
            value={body}
            onChange={(e) => write(e.target.value)}
          />
        </label>
        <div className="grid2">
          <label>
            Audiencia
            <Select options={options} value={i} set={target} />
          </label>
          <label>
            Sucursal
            <Select
              options={["Todas", ...d.sites]}
              value={site}
              offset={-1}
              set={branch}
            />
          </label>
        </div>
        <label>
          Programar · opcional
          <input
            type="datetime-local"
            value={when}
            onChange={(e) => schedule(e.target.value)}
          />
        </label>
        <button className="btn lime" disabled={!body.trim()}>
          {when ? "Programar" : "Publicar ahora"}
        </button>
      </form>
      <div className="stack">
        <div className="card stack outline">
          <h3>Vista previa</h3>
          <h2>{title || "Título del comunicado"}</h2>
          <p>{body || "Escribí un mensaje para tu comunidad."}</p>
          <small>
            {options[i]} · {d.sites[site] || "Todas las sedes"}
          </small>
        </div>
        <div className="card">
          <Heading icon={History}>Historial</Heading>
          {d.news.map((n, j) => (
            <Line
              key={j}
              title={n.title}
              sub={
                <>
                  {n.body}
                  <br />
                  {n.audience} · {d.sites[n.site] || "Todas"} ·{" "}
                  {n.when || "Publicado"}
                </>
              }
              action={
                n.when ? (
                  <button
                    className="btn"
                    onClick={() =>
                      save((x) => (x.news[j].when = ""), "Publicado en la demo")
                    }
                  >
                    Publicar
                  </button>
                ) : null
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
function Config() {
  const { d, save } = useDemo(),
    [name, set] = useState(d.gym),
    [c, config] = useState({ ...d.config }),
    [role, choose] = useState(0),
    roles = ["Administración", "Recepción", "Profesor"];
  return (
    <div className="grid2">
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault();
          save((x) => {
            x.gym = name;
            x.config = { ...x.config, ...c };
          }, "Configuración guardada");
        }}
      >
        <Heading icon={Settings}>Organización</Heading>
        <Field label="Nombre del gimnasio" value={name} onChange={set} />
        {d.sites.map((s, i) => (
          <Field
            key={s}
            label={s + " · Horario de atención"}
            value={c[s] ?? "06 a 22 h"}
            onChange={(v) => config({ ...c, [s]: v })}
          />
        ))}
        <Field
          label="Equipamiento"
          value={c.equip ?? "Banco 04, barras, mancuernas, pesas rusas"}
          onChange={(v) => config({ ...c, equip: v })}
        />
        <Field
          label="Condiciones comerciales visibles"
          value={c.com ?? "Precios en ARS · Renovación manual"}
          onChange={(v) => config({ ...c, com: v })}
        />
        <Line title="Preferencia visual" action={<Theme />} />
        <button className="btn lime">Guardar configuración</button>
      </form>
      <div className="stack">
        <div className="card stack">
          <Heading icon={ShieldCheck}>Personal y permisos</Heading>
          <Select options={roles} value={role} set={choose} />
          <p>{["Alex Rivera", "Malena Ríos", coaches.join(" · ")][role]}</p>
          <CheckList
            items={
              [
                ["Gestión de sedes", "Reportes y cobros", "Personal"],
                ["Altas", "Ingresos manuales", "Cobros autorizados"],
                ["Alumnos asignados", "Editor de rutinas"],
              ][role]
            }
          />
        </div>
        <div className="card">
          <Heading icon={History}>Auditoría simulada</Heading>
          {d.log.slice(0, 12).map((s, i) => (
            <Line title={s} key={i} sub="12/12/26 · Demo" />
          ))}
        </div>
      </div>
    </div>
  );
}
export function Management() {
  const { page } = useDemo();
  return page === "rutinas" ? (
    <Editor />
  ) : page === "profesores" ? (
    <Trainers />
  ) : page === "clases" ? (
    <Schedule />
  ) : page === "premios" ? (
    <Rewards />
  ) : page === "avisos" ? (
    <News />
  ) : (
    <Config />
  );
}
