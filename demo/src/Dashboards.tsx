import { useState } from "react";
import {
  Users,
  Coins,
  CalendarCheck,
  RefreshCw,
  TriangleAlert,
  ChartNoAxesColumn,
  Bot,
  Megaphone,
  Trophy,
  Sparkles,
  Info,
  Calendar,
  ArrowRight,
  PlusCircle,
  Tag,
  UserPlus,
  TrendingUp,
  Lightbulb,
  Gift,
  Flame,
  UserRound,
  CreditCard,
  Dumbbell,
  Download,
  Send,
  Diamond,
} from "lucide-react";
import {
  useDemo,
  Heading,
  Line,
  Track,
  Ring,
  Curve,
  Bars,
  CheckList,
  Select,
  type Icon,
} from "./ui";
import { coaches, date, hours, trend, money, type Data } from "./data";
export const admin = (p = "") => "/admin/" + p;
const nf = (n: number) => n.toLocaleString("es-AR");
const cash = (n: number) =>
  n >= 1000000
    ? "$" + (n / 1000000).toFixed(2).replace(".", ",") + " M"
    : money(n);
export function aforo(d: Data) {
  const peak = [86, 86, 70, 62][d.branch + 1];
  return hours.map((n, i) =>
    Math.max(
      2,
      Math.round((n * peak) / 86) +
        (i % 3) * (d.period === 30 ? 0 : d.period === 7 ? 2 : -4),
    ),
  );
}
function KPI({
  icon: I,
  title,
  value,
  sub,
  to,
  j = 0,
}: {
  icon: Icon;
  title: string;
  value: string | number;
  sub: string;
  to: string;
  j?: number;
}) {
  const { go, d } = useDemo();
  return (
    <button className="card kpi" onClick={() => go(admin(to))}>
      <h3>
        <I />
        {title}
      </h3>
      <h1>{value}</h1>
      <small>{sub}</small>
      <Curve
        values={[
          6,
          11 + j,
          10,
          21 + j * 2,
          22,
          18 + j,
          30,
          28,
          38 + d.period / 12,
        ]}
      />
    </button>
  );
}
function Stories({ mini = false }: { mini?: boolean }) {
  const { go, ask } = useDemo(),
    [a, set] = useState(0);
  const names = ["Emma R.", "Marcos E.", "Sofía R."],
    photos = [
      ["before", "after"],
      ["man1", "man2"],
      ["girl1", "girl2"],
    ];
  return (
    <div className={"card stories " + (mini ? "mini" : "")}>
      <Heading
        icon={mini ? undefined : Users}
        onClick={() => (mini ? go(admin("socios")) : set((a + 1) % 3))}
        label={mini ? "Ver todo" : "Siguiente"}
      >
        Progreso destacado
      </Heading>
      {(mini ? [0, 1, 2] : [a]).map((i) => (
        <button
          key={i}
          className="row story"
          onClick={() =>
            ask(
              "Progreso destacado",
              <>
                <div className="row">
                  <img src={"./" + photos[i][0] + ".png"} alt="Antes" />
                  <img src={"./" + photos[i][1] + ".png"} alt="Ahora" />
                </div>
                <p>
                  {names[i]} · {[12, 8, 6][i]} semanas. Modelos ilustrativos con
                  autorización simulada para esta vista.
                </p>
              </>,
              () => {},
              "Listo",
            )
          }
        >
          <span className="photos">
            {photos[i].map((p) => (
              <img key={p} src={"./" + p + ".png"} alt="Modelo ilustrativo" />
            ))}
            <ArrowRight />
            {!mini && (
              <>
                <b>Antes</b>
                <b>Ahora</b>
              </>
            )}
          </span>
          <span className="grow">
            <b>{names[i]}</b>
            <small>{[12, 8, 6][i]} semanas</small>
            <span className="outcomes">
              <span>↑ +{[8, 5, 6][i]} series</span>
              <span>↑ +{[7, 4, 5][i]} kg</span>
              {!mini && <span>↑ +12% vol.</span>}
            </span>
          </span>
        </button>
      ))}
      {!mini && (
        <div className="dots">
          {names.map((n, i) => (
            <button
              key={n}
              aria-label={n}
              className={a === i ? "lime" : ""}
              onClick={() => set(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
export function Dashboard() {
  const { d, go } = useDemo(),
    t = trend(d),
    n = t.active.length,
    growth = t.growth,
    delta = n - Math.round(n / (1 + growth / 100)),
    count =
      Math.round((428 * n) / 1248) - (d.prefs.out && d.branch <= 0 ? 1 : 0),
    target = d.branch < 0 ? 600 : 200;
  return (
    <div className="dash stack">
      <div className="grid4 kpis">
        <KPI
          icon={Users}
          title="Crecimiento de socios"
          value={"+" + growth + "%"}
          sub={nf(n) + " activos (+" + delta + ")"}
          to="socios"
        />
        <KPI
          j={1}
          icon={CalendarCheck}
          title="Ingresos de hoy"
          value={t.today}
          sub={
            "↑ " +
            Math.round(
              (t.today / t.visits.filter((v) => v.date === date(-1)).length -
                1) *
                100,
            ) +
            "% vs. ayer"
          }
          to="asistencias"
        />
        <KPI
          j={2}
          icon={RefreshCw}
          title="Renovaciones"
          value={t.due.length}
          sub="Próximos 7 días"
          to="socios/vencer"
        />
        <KPI
          j={3}
          icon={Coins}
          title="Cobros"
          value={cash(t.revenue)}
          sub={"↑ " + (growth + 3.6).toFixed(1) + "% vs. anterior"}
          to="cobros"
        />
      </div>
      <div className="grid2 riskRow">
        <div className="card row between">
          <div className="risk">
            <h3>
              <TriangleAlert /> Riesgo de baja <Info />
            </h3>
            <h1>{t.pct}%</h1>
            <p>{t.risk.length} socios en seguimiento</p>
            <button className="btn" onClick={() => go(admin("socios/riesgo"))}>
              Ver socios
            </button>
          </div>
          <Ring value={+t.pct}>{t.pct}%</Ring>
        </div>
        <div className="card occupancy">
          <Heading icon={ChartNoAxesColumn}>Ocupación por hora</Heading>
          <Bars values={aforo(d)} />
        </div>
      </div>
      <div className="grid3 lower">
        <div className="card assistant">
          <Heading icon={Bot} action={<span className="pill">Beta</span>}>
            Asistente IA <Sparkles />
          </Heading>
          <p>Resumen de tu gimnasio</p>
          <CheckList
            items={[
              "Socios en alza · +" + growth + "% (+" + delta + ")",
              "Hoy se registraron " + t.today + " ingresos.",
              t.due.length + " renovaciones esta semana.",
              t.risk.length + " socios con baja frecuencia (" + t.pct + "%).",
              "Evaluá un desafío de 4 semanas para mejorar la participación.",
            ]}
          />
          <button className="btn lime" onClick={() => go(admin("ia"))}>
            <Sparkles /> Ver recomendaciones
          </button>
        </div>
        <div className="card bulletins">
          <Heading icon={Megaphone} onClick={() => go(admin("avisos"))}>
            Comunicados
          </Heading>
          {d.news
            .filter(
              (a) =>
                !a.when &&
                (a.site === -1 || d.branch < 0 || a.site === d.branch),
            )
            .slice(0, 3)
            .map((a, i) => (
              <Line
                key={i}
                icon={[Calendar, Trophy, Info][i]}
                title={a.title}
                sub={a.body}
                action="•••"
                onClick={() => go(admin("avisos"))}
              />
            ))}
        </div>
        <Stories />
      </div>
      <button
        className="card row challenge"
        onClick={() => go(admin("premios"))}
      >
        <span>
          <h3>
            <Trophy />
            Participación
          </h3>
          <p>30 días de fuerza</p>
        </span>
        <span>
          <h2>{count}</h2>
          <small>Participantes</small>
        </span>
        <span>
          <h2>{Math.round((count * 100) / target)}%</h2>
          <small>Del objetivo</small>
        </span>
        <span className="grow">
          <small>
            {count} / {target}
          </small>
          <Track value={(count * 100) / target} />
        </span>
        <img src="./challenge.png" alt="" />
      </button>
    </div>
  );
}
function Trainers({ report = false }: { report?: boolean }) {
  const { go, d } = useDemo(),
    [at, set] = useState(0);
  return (
    <div className="card trainers">
      <Heading
        icon={report ? UserRound : undefined}
        action={
          report ? (
            <small>Hoy</small>
          ) : (
            <Select value={at} set={set} options={["Semana", "Mes"]} />
          )
        }
      >
        {report ? "Asignaciones" : "Profesores"}
      </Heading>
      {coaches.map((name, i) => (
        <button
          key={i}
          className="line"
          onClick={() => go(admin("profesores/" + i))}
        >
          <img className="avatar" alt="" src={"./face" + (i + 4) + ".png"} />
          <span className="grow">
            <span className="row between">
              <b>{name}</b>
              {!report && <small>{[24, 20, 18][i] * (at + 1)} sesiones</small>}
            </span>
            {report ? (
              <small>
                {[3, 2, 2][i]} clases ·{" "}
                {
                  d.members.filter(
                    (m) =>
                      m.coach === i && (d.branch < 0 || d.branch === m.branch),
                  ).length
                }{" "}
                socios
              </small>
            ) : (
              <Track value={96 - i * 4} />
            )}
          </span>
          {report ? <Track value={86 - i * 7} /> : <small>{96 - i * 4}%</small>}
        </button>
      ))}
    </div>
  );
}
export function Daily() {
  const { go, d, save } = useDemo(),
    t = trend(d),
    [at, set] = useState(0),
    [peak, point] = useState(6);
  const vals = [62, 138, 115, 214, 158, 244, 212, 265, 237, 286].map((n, i) =>
    i === 9 && !at
      ? t.today
      : Math.round(
          n *
            (at ? 5 : 1) *
            (d.branch < 0 ? 1 : 0.34) *
            (d.period === 30 ? 1 : 0.87),
        ),
  );
  return (
    <div className="dailyGrid">
      <div className="stack">
        <div className="grid2 kpis">
          <KPI
            icon={Users}
            title="Socios activos"
            value={nf(t.active.length)}
            sub={"▲ +" + t.growth + "% vs. anterior"}
            to="socios"
          />
          <KPI
            icon={Coins}
            title="Cobros"
            value={cash(t.revenue)}
            sub={"▲ +" + (t.growth + 3.6).toFixed(1) + "% vs. anterior"}
            to="cobros"
          />
        </div>
        <div className="card attendance">
          <Heading
            action={
              <div className="row">
                <small>
                  <em>●</em> Ingresos &nbsp; ● Clases
                </small>
                <Select value={at} set={set} options={["Diario", "Semanal"]} />
              </div>
            }
          >
            Tendencia de asistencia
          </Heading>
          <div className="chartArea">
            <Curve values={vals} />
            <Curve
              values={vals.map((n, i) => n - (i % 2) * 15)}
              color="#89f9d0"
            />
            <div className="axis">
              {[400, 300, 200, 100, 0].map((n) => (
                <span key={n}>{n * (at ? 5 : 1)}</span>
              ))}
            </div>
            <div className="chartFocus">
              {vals.map((n, i) => (
                <button
                  key={i}
                  onClick={() => point(i)}
                  onPointerEnter={() => point(i)}
                  aria-label={"Período " + (i + 1)}
                >
                  {i === peak && <span className="pill">{n} ingresos</span>}
                  <small>
                    {date(-Math.round(((9 - i) * (d.period - 1)) / 9)).slice(
                      0,
                      5,
                    )}
                  </small>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="grid2">
          <div className="card expiry">
            <Heading onClick={() => go(admin("socios/vencer"))}>
              Por vencer
            </Heading>
            {t.due.slice(0, 4).map((m) => (
              <Line
                key={m.id}
                img={"face" + ((m.id + 6) % 7)}
                title={m.name}
                sub={m.plan.name}
                action={<span className="pill lime">{m.days} días</span>}
                onClick={() => {
                  save((x) => (x.member = m.id));
                  go(admin("ficha"));
                }}
              />
            ))}
          </div>
          <Trainers />
        </div>
      </div>
      <div className="stack">
        <div className="card">
          <Heading>Acciones rápidas</Heading>
          <div className="grid4 shortcuts">
            {[PlusCircle, Calendar, UserPlus, Tag].map((I, i) => (
              <button
                key={i}
                className={"btn " + (!i ? "lime" : "")}
                onClick={() =>
                  go(
                    admin(
                      ["socios/nuevo", "clases", "profesores", "planes/nuevo"][
                        i
                      ],
                    ),
                  )
                }
              >
                <I />
                {["Alta socio", "Clases", "Asignar", "Crear plan"][i]}
              </button>
            ))}
          </div>
        </div>
        <div className="card alerts">
          <Heading
            icon={Sparkles}
            action={<span className="pill lime">3 nuevas</span>}
          >
            Alertas IA
          </Heading>
          {[TriangleAlert, TrendingUp, Lightbulb].map((I, i) => (
            <Line
              key={i}
              icon={I}
              title={
                [
                  t.risk.length + " socios en seguimiento",
                  "Demanda de clases en alza",
                  t.due.length + " renovaciones pendientes",
                ][i]
              }
              sub={
                [
                  "Hasta dos visitas en 14 días",
                  "Revisá horarios y disponibilidad",
                  "Ver próximos vencimientos",
                ][i]
              }
              onClick={() =>
                go(admin(["socios/riesgo", "clases", "socios/vencer"][i]))
              }
            />
          ))}
        </div>
        <Stories mini />
      </div>
    </div>
  );
}
export function Schedule({ short = false }: { short?: boolean }) {
  const { go, d, ask, save } = useDemo();
  return (
    <div className="card schedule">
      <Heading
        icon={Calendar}
        onClick={short ? () => go(admin("clases")) : undefined}
        label="Ver agenda"
      >
        Clases de hoy
      </Heading>
      {d.classes.map(([time, name, n, max], i) => (
        <button
          className={"line " + (i === 2 ? "highlight" : "")}
          key={i}
          onClick={() =>
            short
              ? go(admin("clases"))
              : ask(
                  name,
                  time +
                    " h · " +
                    coaches[i % 3] +
                    " · " +
                    n +
                    " de " +
                    max +
                    " lugares. Se simula una reserva de mostrador.",
                  () =>
                    save(
                      (x) => {
                        if (n < max) x.classes[i][2]++;
                      },
                      n < max ? "Lugar reservado" : "Cupo completo",
                    ),
                  "Reservar lugar",
                )
          }
        >
          <span className="pill">{time}</span>
          <b className="grow">{name}</b>
          <small>
            {n} / {max}
          </small>
          <Ring value={(n * 100) / max} />
        </button>
      ))}
    </div>
  );
}
export function Reports() {
  const { d, go } = useDemo(),
    t = trend(d),
    [period, set] = useState(1),
    used = 912 + d.moves.filter((m) => m.code).length,
    active = t.active.length,
    all = t.ms.length;
  const rows = d.sites.map((site, i) => {
    const v = trend({ ...d, branch: i });
    return [
      site,
      v.ms.length,
      v.active.length,
      v.due.length,
      v.today,
      v.revenue,
      (100 - Number(v.pct)).toFixed(1) + "%",
      Math.round(v.active.length * 1.7),
    ];
  });
  const range = new Set(Array.from({ length: d.period }, (_, i) => date(-i)));
  const columns = [
    "Sede",
    "Socios",
    "Activos",
    "Vencen",
    "Ingresos hoy",
    "Cobros",
    "Sin alerta",
    "Sesiones",
  ];
  function csv() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([[columns, ...rows].map((r) => r.join(";")).join("\n")], {
        type: "text/csv",
      }),
    );
    a.download = "GYM-demo.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const streak = Math.round(active * [0.32, 0.68, 0.83][period]),
    per = [
      t.due.length,
      ...[14, 21, 30].map(
        (n) =>
          t.active.filter(
            (m) => m.days <= n && m.days > (n === 30 ? 21 : n - 7),
          ).length,
      ),
    ];
  return (
    <div className="stack reports">
      <div className="grid4 kpis">
        <KPI
          title="Total de socios"
          value={nf(all)}
          sub={"↑ +" + t.growth + "% vs. anterior"}
          icon={Users}
          to="socios"
        />
        <KPI
          title="Socios activos"
          value={nf(active)}
          sub="↑ +8,1%"
          icon={Dumbbell}
          to="socios"
        />
        <KPI
          title="Asistencia a clases"
          value="88%"
          sub="↑ +4,2 pp"
          icon={CalendarCheck}
          to="clases"
        />
        <KPI
          title="Cobros"
          value={cash(t.revenue)}
          sub="↑ +7,5%"
          icon={Coins}
          to="cobros"
        />
      </div>
      <div className="grid3">
        <Schedule short />
        <Trainers report />
        <div className="card streakChart">
          <Heading
            icon={Flame}
            action={
              <Select
                value={period}
                set={set}
                options={["Semana", "Mes", "Trimestre"]}
              />
            }
          >
            Constancia
          </Heading>
          <h1>{nf(streak)}</h1>
          <p>Socios con rachas activas</p>
          <span className="pill lime">↑ +12,9%</span>
          <div className="spark">
            <Curve
              dots
              values={[1, 5, 6, 9, 8, 14, 13, 17, 21, 19, 24, 27 + period]}
            />
          </div>
          <div className="row between bins">
            {[46, 33, 21].map((n, i) => (
              <span key={i}>
                <b>
                  <Flame /> {["4–7", "8–11", "12+"][i]} sem
                </b>
                <small>
                  {Math.round((streak * n) / 100)} ({n}%)
                </small>
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="grid3">
        <div className="card segmentsCard">
          <Heading icon={Users}>Segmentación</Heading>
          <div className="row">
            <Ring
              multi={[
                (Math.round(active * 0.56) * 100) / all,
                ((active - t.risk.length) * 100) / all,
                (active * 100) / all,
              ]}
              value={56}
            >
              {nf(all)}
            </Ring>
            <div className="grow">
              {["Constantes", "En alza", "En riesgo", "Inactivos"].map(
                (v, i) => (
                  <Line
                    key={i}
                    title={v}
                    action={
                      [
                        Math.round(active * 0.56),
                        active - t.risk.length - Math.round(active * 0.56),
                        t.risk.length,
                        all - active,
                      ][i]
                    }
                  />
                ),
              )}
            </div>
          </div>
        </div>
        <div className="card">
          <Heading icon={CreditCard} action={<small>30 días</small>}>
            Vencimientos
          </Heading>
          <div className="row">
            <div>
              <h1>{per.reduce((a, b) => a + b, 0)}</h1>
              <p>Abonos</p>
              <button
                className="pill lime"
                onClick={() => go(admin("socios/vencer"))}
              >
                Ver lista
              </button>
            </div>
            <div className="dueBars">
              {per.map((n, i) => (
                <div
                  key={i}
                  style={{ height: (n * 80) / Math.max(1, ...per) + "%" }}
                >
                  <b>{n}</b>
                  <small>{["1–7", "8–14", "15–21", "22–30"][i]}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="card segmentsCard">
          <Heading icon={Gift}>Uso de recompensas</Heading>
          <div className="row">
            <Ring value={used / 12}>{Math.round(used / 12)}%</Ring>
            <div className="grow">
              <Line title="Canjes" action={used} />
              <Line title="Emitidas" action="1.200" />
              <Line title="Tasa de uso" action={Math.round(used / 12) + "%"} />
            </div>
          </div>
        </div>
      </div>
      <div className="card grid4 recs">
        <h3>
          <Sparkles />
          Recomendaciones IA
        </h3>
        {[Users, Send, Diamond].map((I, i) => (
          <div key={i} className="row">
            <I />
            <div>
              <b>
                {
                  [
                    "Reactivar socios",
                    "Mejorar la asistencia",
                    "Aumentar la retención",
                  ][i]
                }
              </b>
              <small>
                {
                  [
                    "Revisá " + t.risk.length + " casos de baja frecuencia.",
                    "Invitá a las clases de menor demanda.",
                    "Ofrecé un beneficio al renovar.",
                  ][i]
                }
              </small>
              <button
                className="pill lime"
                onClick={() =>
                  go(admin(["socios/riesgo", "avisos", "premios"][i]))
                }
              >
                {["Revisar", "Crear aviso", "Ver premios"][i]} <ArrowRight />
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="card">
        <Heading
          action={
            <button className="btn" onClick={csv}>
              <Download /> CSV
            </button>
          }
        >
          Comparación entre sedes
        </Heading>
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  {r.map((v, j) => (
                    <td key={j}>{j === 5 ? money(+v) : v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="grid2">
        <div className="card">
          <Heading>Evolución de socios · {d.period} días</Heading>
          <div className="historyGraph">
            <Curve
              values={[0.7, 0.76, 0.72, 0.85, 0.95, 1].map((n) =>
                Math.round(active * n),
              )}
              dots
            />
          </div>
        </div>
        <div className="card">
          <Heading>Cobros acumulados · {money(t.revenue)}</Heading>
          <div className="historyGraph">
            <Curve
              values={[0.1, 0.3, 0.35, 0.56, 0.66, 0.8, 1].map((n) =>
                Math.round(t.revenue * n),
              )}
              dots
            />
          </div>
        </div>
      </div>
      <div className="grid3">
        {[
          "Renovaciones confirmadas",
          "Retención estimada",
          "Sesiones de entrenamiento",
        ].map((name, i) => (
          <div className="card stack" key={name}>
            <Heading icon={[RefreshCw, Users, Dumbbell][i]}>{name}</Heading>
            <h2>
              {
                [
                  d.payments.filter(
                    (p) =>
                      p.renew &&
                      !p.returned &&
                      (d.branch === -1 ||
                        d.members[p.id].branch === d.branch) &&
                      range.has(p.date),
                  ).length,
                  ((active * 100) / all).toFixed(1) + "%",
                  Math.round(active * 1.7),
                ][i]
              }
            </h2>
            <small>
              {
                [
                  "Pagos del período",
                  "Proporción de fichas activas",
                  "Muestra proyectada",
                ][i]
              }
            </small>
          </div>
        ))}
      </div>
      <button className="btn" onClick={() => go(admin("operacion"))}>
        Ver tendencia de asistencia
      </button>
    </div>
  );
}
