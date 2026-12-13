import { useState } from "react";
import {
  Home as House,
  Gift,
  Flame,
  Coins,
  CreditCard,
  ChartNoAxesColumn,
  Dumbbell,
  ScanQrCode,
  Clock,
  Play,
  Footprints,
  Leaf,
  Zap,
  Ellipsis,
  ArrowLeft,
  Settings,
  Users,
  Sparkles,
  Calendar,
  MapPin,
  BookOpen,
  Ticket,
  Trophy,
  Crown,
  Layers,
  Activity,
  History,
  CheckCheck,
  ClipboardCheck,
} from "lucide-react";
import {
  useDemo,
  Brand,
  Theme,
  Round,
  Heading,
  Line,
  ArrowRight,
  Bell,
  ChevronLeft,
  Check,
  Tabs,
  Select,
  Track,
  Bars,
  Empty,
  CheckList,
  type Icon,
} from "./ui";
import {
  balance,
  date,
  enter,
  hours,
  money,
  notices,
  pay,
  redeem,
  status,
  valid,
  type Data,
} from "./data";
import { Training, Exercise, Workout, Summary } from "./Training";
import { start } from "./workout";
import { VoiceHost, VoiceButton, HandsStart } from "./Voice";
import { Progress, Lab, Wrapped } from "./Personal";
import "./member.css";
const paths = ["", "entrenar", "ingreso", "progreso", "beneficios"];
const titles: Record<string, string> = {
  progreso: "Mi progreso",
  entrenar: "Mi rutina",
  perfil: "Mi perfil",
  beneficios: "Mis beneficios",
  avisos: "Notificaciones",
  abono: "Mi abono",
  catalogo: "Recompensas",
  canjes: "Mis FitCoins",
  coach: "Coach IA",
  resumen: "Tu sesión",
  lab: "Experiencias",
  actividad: "Ocupación estimada",
  wrapped: "FitWrapped",
  historial: "Mis ingresos",
  ejercicio: "Guía del ejercicio",
  escanear: "Simular ingreso",
  ajustes: "Configuración",
  gimnasio: "Mi gimnasio",
  reto: "Desafío de fuerza",
};
export const member = (path = "") => "/socio" + (path ? "/" + path : "");
export function Avatar() {
  const { go } = useDemo();
  return (
    <button onClick={() => go(member("perfil"))} aria-label="Perfil">
      <img className="avatar" alt="" src="./alex.png" />
    </button>
  );
}
export function Alerts() {
  const { d, go } = useDemo();
  return (
    <Round
      icon={Bell}
      label="Notificaciones"
      dot={notices(d).some((n) => !d.read.includes(n.title))}
      onClick={() => go(member("avisos"))}
    />
  );
}
function Records() {
  const { d, go } = useDemo();
  return (
    <div className="grid3 records">
      {[0, 4, 1].map((id, i) => {
        const values = d.sessions.flatMap((s) =>
          s.entries.filter((e) => e.id === id).map((e) => e.kg),
        );
        const I = [Dumbbell, Activity, Footprints][i];
        return (
          <button
            className="card"
            key={id}
            onClick={() => go(member("progreso/" + id))}
          >
            <span className="row">
              <I />
              {["Banca", "Sentadilla", "Remo"][i]}
            </span>
            <h2>{Math.max(...values)} kg</h2>
            <small className="accent">
              ▲ +
              {Math.max(...values) -
                (values.find((n) => n < Math.max(...values)) ??
                  Math.max(...values))}{" "}
              kg
            </small>
          </button>
        );
      })}
    </div>
  );
}
function Home() {
  const { d, go, save } = useDemo(),
    me = d.members[0],
    plan = me.training;
  return (
    <>
      <div className="row between mhead">
        <Brand />
        <div className="grow" />
        <VoiceButton />
        <Alerts />
      </div>
      <div className="row hello">
        <Avatar />
        <div>
          <h2>¡Hola, {me.name.split(" ")[0]}! 👋</h2>
          <button className="link" onClick={() => go(member("gimnasio"))}>
            {d.gym} · {d.sites[d.site]}
          </button>
        </div>
      </div>
      <section className="hero">
        <img alt="" src="./hero.png" />
        <h1>
          Tu rutina
          <br />
          de hoy
        </h1>
        <b>{d.work?.name || plan.name}</b>
        <div className="row">
          <Clock />{" "}
          {d.work
            ? d.work.steps.length * 10 + 5
            : plan.days[d.day].length * 10 + 5}{" "}
          min &nbsp; <Dumbbell /> Media
        </div>
        <div className="row startActions">
          <button
            className="btn dark"
            onClick={() => {
              if (!d.work) save((x) => start(x, plan, d.day));
              go(member("sesion"));
            }}
          >
            <Play fill="currentColor" />
            {d.work ? "Continuar" : "Empezar a entrenar"}
          </button>
          <HandsStart routine={plan} day={d.day} small />
        </div>
      </section>
      <div className="grid3 stats">
        {[Flame, Coins, CreditCard].map((I, i) => (
          <button
            key={i}
            className={"card " + (i === 2 && me.days <= 7 ? "outlined" : "")}
            onClick={() => go(member(["progreso", "beneficios", "abono"][i]))}
          >
            <I />
            <h2>
              {
                [
                  "12 días",
                  me.coins.toLocaleString("es-AR"),
                  me.days > 0 ? me.days + " días" : "Vencido",
                ][i]
              }
            </h2>
            <small>{["Constancia", "FitCoins", "Mi abono"][i]}</small>
          </button>
        ))}
      </div>
      <Heading onClick={() => go(member("biblioteca"))}>Entrená ahora</Heading>
      <div className="grid3 quick">
        {[Dumbbell, Zap, Leaf].map((I, i) => (
          <button
            key={i}
            onClick={() => go(member("entrenar/" + i))}
            style={{
              backgroundImage:
                "linear-gradient(transparent 30%,#1112 52%,#141414 94%),url(./" +
                ["body", "hiit", "stretch"][i] +
                ".png)",
            }}
          >
            <I />
            <b>{["Full body", "HIIT", "Movilidad"][i]}</b>
            <small>{[20, 15, 10][i]} min</small>
          </button>
        ))}
      </div>
      <Heading onClick={() => go(member("progreso"))}>
        Récords recientes
      </Heading>
      <Records />
      <div className="extras stack">
        <button className="card" onClick={() => go(member("coach"))}>
          <Heading icon={Sparkles} action={<ArrowRight />}>
            Coach IA
          </Heading>
          <p>Consultá tu rutina y tus avances.</p>
        </button>
        <div className="card">
          <Line
            icon={Calendar}
            title="Actividad semanal"
            sub={
              d.sessions.filter((s) => s.day >= -6).length +
              " sesiones · Objetivo de 4"
            }
            onClick={() => go(member("progreso"))}
          />
          <Line
            icon={Users}
            title="Ocupación estimada"
            sub={occupancy(d) + "% · " + d.sites[d.site]}
            onClick={() => go(member("actividad"))}
          />
          {notices(d)
            .slice(0, 1)
            .map((n) => (
              <Line
                key={n.title}
                icon={Bell}
                title={n.title}
                sub={n.body}
                onClick={() => go(member("avisos"))}
              />
            ))}
        </div>
        <button className="btn" onClick={() => go(member("lab"))}>
          Explorar experiencias <Sparkles />
        </button>
      </div>
    </>
  );
}
function occupancy(d: Data) {
  return (
    [86, 70, 62][d.site] +
    d.visits.filter((v) => v.branch === d.site && v.time === "18:59").length
  );
}
function CheckIn() {
  const { go, d } = useDemo(),
    me = d.members[0];
  return (
    <>
      <div className="row mhead">
        <Avatar />
        <div className="grow">
          <h2>¡Hola, {me.name.split(" ")[0]}! 👋</h2>
          <button className="link" onClick={() => go(member("gimnasio"))}>
            {d.gym} · {d.sites[d.site]}
          </button>
        </div>
        <VoiceButton />
        <Alerts />
      </div>
      <button className="card motivate" onClick={() => go(member("coach"))}>
        <img src="./robot.png" alt="" />
        <span>
          <h2>Motivación IA</h2>
          <p>“Cada sesión suma. También hay lugar para descansar.”</p>
        </span>
        <i className="round lime">
          <Play fill="currentColor" />
        </i>
        <svg viewBox="0 0 300 45">
          <path
            d="M0 20Q25 0 55 24T103 29T150 30T198 37T250 37T300 40"
            fill="none"
            stroke="#b9fc44"
            strokeWidth="1.6"
          />
        </svg>
      </button>
      <div className="grid2 entry">
        <button className="card lime" onClick={() => go(member("escanear"))}>
          <ScanQrCode />
          <h3>Ingresar al gym</h3>
          <small>Simular escaneo QR</small>
        </button>
        <button className="card stack" onClick={() => go(member("abono"))}>
          <Heading
            icon={CreditCard}
            action={
              <span className="pill lime">
                {me.days > 0 ? "Activo" : "Vencido"}
              </span>
            }
          >
            Abono
          </Heading>
          <div>
            <small>Vence en</small>
            <h1>{Math.max(0, me.days)} días</h1>
          </div>
          <Track value={(me.days * 100) / me.plan.days} />
        </button>
      </div>
      <div className="card">
        <Heading icon={Trophy} onClick={() => go(member("progreso"))}>
          Mis récords
        </Heading>
        <Records />
      </div>
      <button
        className="card award row"
        onClick={() => go(member("progreso/4"))}
      >
        <img src="./cup.png" alt="" />
        <span>
          <h3>¡Récord personal!</h3>
          <small>Revisá tu mejor marca en sentadilla.</small>
        </span>
        <ArrowRight />
      </button>
      <div className="extras">
        <Line
          icon={History}
          title="Historial de ingresos"
          onClick={() => go(member("historial"))}
        />
      </div>
    </>
  );
}
function Scan() {
  const { go, d, save } = useDemo(),
    [result, set] = useState(""),
    [mode, choose] = useState(0),
    m = d.members[0];
  return (
    <div className="stack">
      <div className="card stack center">
        <ScanQrCode className="largeIcon" />
        <h2>{d.gym}</h2>
        <Select
          label="Sucursal"
          options={d.sites}
          value={d.site}
          set={(v) => {
            set("");
            save((x) => (x.site = v));
          }}
        />
        <p>
          {m.plan.name} · {status(m)} · {Math.max(0, m.days)} días
          <br />
          {balance(m)} · Cobertura {m.plan.coverage}
        </p>
      </div>
      <Select
        label="Escenario QR"
        options={[
          "QR válido",
          "Ingreso rechazado",
          "QR vencido",
          "Sin conexión",
        ]}
        value={mode}
        set={(i) => {
          choose(i);
          set("");
        }}
      />
      <button
        className="btn lime"
        onClick={() => {
          if (mode) {
            set(
              [
                "",
                "Acceso rechazado · Consultá en recepción",
                "QR vencido · Solicitá otro código",
                "Sin conexión · Acercate a recepción",
              ][mode],
            );
            return;
          }
          save((x) => {
            set(enter(x, 0, x.site));
          }, undefined);
        }}
      >
        Simular escaneo
      </button>
      {result && (
        <div role="status" className="card center">
          <h2>{result}</h2>
          <small>
            {d.sites[d.site]} · {date()} · 18:59
          </small>
        </div>
      )}
      <button className="btn" onClick={() => go(member("historial"))}>
        Historial de asistencias
      </button>
    </div>
  );
}
function Benefits() {
  const { d, go } = useDemo(),
    me = d.members[0];
  return (
    <>
      <Tabs
        items={["Mi progreso", "Premios"]}
        at={0}
        set={(i) => i && go(member("catalogo"))}
        icons={[ChartNoAxesColumn, Gift]}
      />
      <button className="card streak" onClick={() => go(member("reto"))}>
        <img src="./streak.png" alt="" />
        <h3>
          <Flame /> Racha de objetivos
        </h3>
        <h1>12 días</h1>
        <p>
          Faltan 3 objetivos
          <br />
          para el próximo premio.
        </p>
        <div className="row">
          {Array.from({ length: 8 }, (_, i) => (
            <i className={"round " + (i < 5 ? "lime" : "")} key={i}>
              {i < 5 && <Check />}
            </i>
          ))}
          <i className="round">
            <Gift />
          </i>
        </div>
      </button>
      <div className="grid2 benefitStats">
        <button className="card" onClick={() => go(member("progreso"))}>
          <div className="row">
            <ClipboardCheck /> Sesiones
          </div>
          <h1>{d.sessions.filter((s) => !s.omitted).length}</h1>
          <small>Últimas 8 semanas</small>
        </button>
        <button className="card" onClick={() => go(member("canjes"))}>
          <div className="row">
            <Coins /> Tus FitCoins
          </div>
          <h1>{me.coins.toLocaleString("es-AR")}</h1>
          <small className="accent">Ver movimientos</small>
        </button>
      </div>
      <Heading onClick={() => go(member("catalogo"))}>
        Descuentos disponibles
      </Heading>
      <button className="ticket row" onClick={() => go(member("catalogo"))}>
        <Ticket />
        <span>
          <b>20% OFF</b>
          <small>Suplementos</small>
        </span>
        <span>
          <b>10% OFF</b>
          <small>Indumentaria</small>
        </span>
      </button>
      <button className="card premium" onClick={() => go(member("abono"))}>
        <div className="row">
          <Crown /> Abono{" "}
          <span className="pill dark">
            {me.days > 0 ? "Activo" : "Vencido"}
          </span>
        </div>
        <h2>Plan {me.plan.name}</h2>
        <CheckList items={["Rutinas", "Coach IA", "Beneficios"]} />
      </button>
    </>
  );
}
function Rewards() {
  const { page, d, save, ask, go } = useDemo(),
    me = d.members[0];
  return (
    <div className="stack">
      <div className="card stack">
        <Heading icon={Coins}>Saldo disponible</Heading>
        <h1>{me.coins.toLocaleString("es-AR")} FitCoins</h1>
        <small>Sin pendientes ni reservas · Vigentes hasta el 31/12/27</small>
        <Tabs
          items={["Catálogo", "Movimientos"]}
          at={page === "canjes" ? 1 : 0}
          set={(i) => go(member(i ? "canjes" : "catalogo"))}
        />
      </div>
      {page === "canjes"
        ? d.moves
            .filter((x) => x.id === 0)
            .map((m, i) => (
              <div className="card" key={i}>
                <Line
                  icon={m.code ? Ticket : Coins}
                  title={m.title}
                  sub={
                    m.code
                      ? "Cupón " + m.code + " · Hasta el 31/12/26"
                      : "Acreditado"
                  }
                  action={<b>{m.amount}</b>}
                />
              </div>
            ))
        : d.rewards.map((r, i) => (
            <div className="card stack" key={i}>
              <Heading icon={Gift}>{r.name}</Heading>
              <p>
                {r.store} · {r.stock} disponibles
              </p>
              <button
                className="btn lime"
                disabled={!r.stock || me.coins < r.cost}
                onClick={() =>
                  ask(
                    "Confirmá el canje",
                    r.name +
                      " · " +
                      r.cost +
                      " FitCoins. Te quedan " +
                      (me.coins - r.cost) +
                      ". Un uso por cupón hasta el 31/12/26.",
                    () => {
                      save((x) => redeem(x, i));
                      go(member("canjes"));
                    },
                    "Canjear",
                  )
                }
              >
                {!r.stock
                  ? "Agotado"
                  : me.coins < r.cost
                    ? "Saldo insuficiente"
                    : "Canjear"}{" "}
                · {r.cost} FitCoins
              </button>
            </div>
          ))}
    </div>
  );
}
function Subscription() {
  const { d, save, ask } = useDemo(),
    m = d.members[0],
    p = m.plan,
    total = m.debt || p.price;
  return (
    <div className="stack">
      <div className="card stack">
        <Heading
          icon={CreditCard}
          action={<span className="pill lime">{status(m)}</span>}
        >
          {p.name}
        </Heading>
        <h1>{Math.max(0, m.days)} días</h1>
        <Track value={(m.days * 100) / p.days} />
        <p>
          Vigencia hasta {date(m.days - 1)} inclusive · {balance(m)}
          <br />
          Sedes · {p.coverage === "Todas" ? d.sites.join(", ") : p.coverage}
          <br />
          Horario · {p.hours} h
        </p>
        <CheckList
          items={["Rutinas personalizadas", "Coach IA y beneficios"]}
        />
        <button
          className="btn lime"
          onClick={() =>
            ask(
              "Pago simulado",
              money(total) +
                (m.debt
                  ? " para cancelar saldo"
                  : " por " + p.days + " días · " + p.name) +
                " · Sin cargo real",
              () => save((x) => pay(x, 0, p, total, total, "Demo", !m.debt)),
            )
          }
        >
          {m.debt ? "Saldar deuda" : "Renovar"} · {money(total)}
        </button>
      </div>
      <label>
        Simular estado del abono
        <Select
          value={m.days <= 0 ? 2 : m.days <= 7 ? 1 : 0}
          options={["Activo", "Próximo a vencer", "Vencido"]}
          set={(i) => save((x) => (x.members[0].days = [24, 7, -1][i]))}
        />
      </label>
      <div className="card">
        <h3>Pagos</h3>
        {d.payments
          .filter((p) => p.id === 0)
          .map((p, i) => (
            <Line
              key={i}
              title={p.date + " · " + p.method}
              sub={p.returned ? "Devuelto" : "Confirmado · " + p.plan}
              action={money(p.amount)}
            />
          ))}
      </div>
    </div>
  );
}
function Profile() {
  const { page, d, save, go, switchGym, other } = useDemo(),
    me = d.members[0];
  if (page === "historial")
    return (
      <div className="card">
        {!d.visits.some((v) => !v.id) && (
          <Empty>Sin ingresos en este gimnasio</Empty>
        )}
        {d.visits
          .filter((v) => !v.id)
          .map((v, i) => (
            <Line
              key={i}
              title={d.sites[v.branch]}
              icon={MapPin}
              sub={v.date + " · " + v.time}
            />
          ))}
      </div>
    );
  if (page === "actividad")
    return (
      <div className="card stack">
        <h3>{d.sites[d.site]} · 18:59</h3>
        <h1>{occupancy(d)}%</h1>
        <p>Ingresos y salidas simulados · Confianza media</p>
        <Bars values={hours.map((n) => Math.round((n * occupancy(d)) / 86))} />
        <small>Promedio horario de referencia · Hoy</small>
      </div>
    );
  if (page === "reto")
    return (
      <div className="card stack">
        <Trophy className="largeIcon" />
        <h2>30 días de fuerza</h2>
        <p>
          5 de 8 objetivos · Respetá los descansos de tu rutina. Al cumplir tu
          meta podés ganar 240 FitCoins.
        </p>
        <Track value={62.5} />
        <button
          className="btn"
          onClick={() => save((x) => (x.prefs.out = !x.prefs.out))}
        >
          {d.prefs.out ? "Volver a participar" : "Dejar el desafío"}
        </button>
      </div>
    );
  if (page === "avisos")
    return (
      <div className="stack">
        {notices(d).map((n, i) => (
          <button
            className="card"
            key={i}
            onClick={() =>
              save((x) => x.read.push(n.title), "Marcado como leído")
            }
          >
            <Heading icon={d.read.includes(n.title) ? CheckCheck : Bell}>
              {n.title}
            </Heading>
            <p>{n.body}</p>
          </button>
        ))}
      </div>
    );
  if (page === "ajustes")
    return (
      <div className="card">
        <Line title="Tema" action={<Theme />} />
        {[
          "Avisos por correo",
          "Recordatorios",
          "Horario silencioso",
          "Privacidad · compartir logros",
          "Ocultar mediciones",
        ].map((k) => (
          <label className="line" key={k}>
            {k}
            <input
              type="checkbox"
              checked={!!d.prefs[k]}
              onChange={() => save((x) => (x.prefs[k] = !x.prefs[k]))}
            />
          </label>
        ))}
      </div>
    );
  if (page === "gimnasio")
    return (
      <div className="card stack">
        <h2>{d.gym}</h2>
        <button className="btn lime" onClick={switchGym}>
          Cambiar a {other ? "gimnasio principal" : "Forma Club"}
        </button>
        <p>Elegí tu sede activa.</p>
        {d.sites.map((s, i) => (
          <Line
            key={i}
            title={s}
            sub={valid(me, i, d.sites)}
            action={d.site === i ? <Check /> : null}
            onClick={() => save((x) => (x.site = i), "Sede seleccionada")}
          />
        ))}
      </div>
    );
  const rows: [string, Icon][] = [
    ["gimnasio", MapPin],
    ["abono", CreditCard],
    ["avisos", Bell],
    ["biblioteca", BookOpen],
    ["coach", Sparkles],
    ["lab", Layers],
    ["wrapped", Trophy],
    ["historial", History],
    ["ajustes", Settings],
  ];
  return (
    <div className="card">
      <Line img="alex" title={me.name} sub={d.gym + " · " + d.sites[d.site]} />
      {rows.map(([k, I]) => (
        <Line
          key={k}
          title={titles[k] || "Biblioteca"}
          icon={I}
          onClick={() => go(member(k))}
        />
      ))}
      <Line title="Volver al portal" icon={ArrowLeft} onClick={() => go("/")} />
    </div>
  );
}
export default function Member() {
  const { page: p, param, go, d } = useDemo(),
    view: Record<string, () => React.ReactNode> = {
      "": Home,
      entrenar: Training,
      biblioteca: Training,
      ejercicio: Exercise,
      sesion: Workout,
      resumen: Summary,
      ingreso: CheckIn,
      escanear: Scan,
      abono: Subscription,
      progreso: Progress,
      beneficios: Benefits,
      catalogo: Rewards,
      canjes: Rewards,
      coach: () => null,
      lab: Lab,
      wrapped: Wrapped,
    };
  const Screen = view[p] || Profile,
    active =
      paths.indexOf(p) >= 0
        ? paths.indexOf(p)
        : ["biblioteca", "ejercicio", "resumen"].includes(p)
          ? 1
          : ["catalogo", "canjes", "reto"].includes(p)
            ? 4
            : ["historial", "escanear", "abono"].includes(p)
              ? 2
              : -1;
  const back = () => {
    if (history.state?.idx) history.back();
    else go(member());
  };
  return (
    <div className="stage">
      <div className="desk row between">
        <Brand />
        <span>DEMO · Datos ficticios</span>
        <Theme />
      </div>
      <div className="phone">
        <main className={"mobile " + (p || "home")}>
          <VoiceHost
            key={JSON.stringify([d.gym, d.members[0].id, d.members[0].name])}
          >
            <div className="scroll" key={p + param}>
              {p && !["ingreso", "biblioteca", "sesion"].includes(p) && (
                <div className="row between mhead">
                  {p === "beneficios" ? (
                    <Avatar />
                  ) : (
                    <Round label="Volver" icon={ChevronLeft} onClick={back} />
                  )}
                  <h3 className="grow">{titles[p] || "GYM"}</h3>
                  <VoiceButton />
                  {p === "beneficios" ? (
                    <Alerts />
                  ) : (
                    <Round
                      label="Perfil y opciones"
                      icon={Ellipsis}
                      onClick={() => go(member("perfil"))}
                    />
                  )}
                </div>
              )}
              <Screen />
              <button className="demoLink" onClick={() => go("/")}>
                GYM &nbsp; / &nbsp; Demo · Cambiar experiencia
              </button>
            </div>
            {p !== "sesion" && (
              <nav className="dock">
                {[House, Dumbbell, ScanQrCode, ChartNoAxesColumn, Gift].map(
                  (I, i) => (
                    <button
                      className={active === i ? "lime" : ""}
                      aria-current={active === i ? "page" : undefined}
                      key={i}
                      title={
                        [
                          "Inicio",
                          "Entrenar",
                          "Ingreso",
                          "Progreso",
                          "Beneficios",
                        ][i]
                      }
                      aria-label={
                        [
                          "Inicio",
                          "Entrenar",
                          "Ingreso",
                          "Progreso",
                          "Beneficios",
                        ][i]
                      }
                      onClick={() => go(member(paths[i]))}
                    >
                      <I />
                    </button>
                  ),
                )}
              </nav>
            )}
          </VoiceHost>
        </main>
      </div>
    </div>
  );
}
