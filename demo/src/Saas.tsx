import { useState } from "react";
import {
  LayoutDashboard,
  Building2,
  CreditCard,
  Cpu,
  Headphones,
  History,
  Users,
  Cloud,
  Wallet,
  Activity,
  Server,
  Database,
  ArrowUpRight,
} from "lucide-react";
import { Shell, type MenuItem } from "./Shell";
import { useDemo, Heading, Curve, Track, Line } from "./ui";
import { money } from "./data";
const menu: MenuItem[] = [
  ["", "Panorama", LayoutDashboard],
  ["organizaciones", "Organizaciones", Building2],
  ["planes", "Suscripciones", CreditCard],
  ["tecnologia", "Consumo y costos", Cpu],
  ["soporte", "Estado y soporte", Headphones],
  ["auditoria", "Auditoría", History],
];
export default function Saas() {
  const { d, go, page, save, ask } = useDemo(),
    [q, set] = useState("");
  const orgs = d.orgs.map((a, i) =>
    i
      ? a
      : {
          ...a,
          name: d.gym,
          users: d.members.length,
          active: d.members.filter((m) => m.days > 0).length,
        },
  );
  const stats = orgs.map((o) => ({
      ...o,
      cost: Math.round(o.gb * 0.4 + o.ai * 0.003 + o.users * 0.012 + 9),
    })),
    org = stats[d.org],
    sum = (key: "cost" | "price" | "users" | "active" | "ai" | "gb") =>
      stats.reduce((v, o) => v + o[key], 0);
  const billed = sum("price"),
    cost = sum("cost"),
    margin = billed - cost;
  function open(i: number) {
    save((x) => (x.org = i));
    go("/saas/organizaciones");
  }
  const list = (
    <div className="card">
      <Heading icon={Building2}>Organizaciones contratadas</Heading>
      <input
        placeholder="Buscar gimnasio"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      {stats.map(
        (o, i) =>
          o.name.toLowerCase().includes(q.toLowerCase()) && (
            <Line
              key={i}
              icon={Building2}
              title={o.name + " · " + o.plan}
              sub={
                o.branches +
                (o.branches === 1 ? " sede · " : " sedes · ") +
                o.active +
                " de " +
                o.users +
                " usuarios activos"
              }
              action={
                <b>
                  US{money(o.price)} <ArrowUpRight />
                </b>
              }
              onClick={() => open(i)}
            />
          ),
      )}
    </div>
  );
  const economics = (
    <div className="card">
      <Heading icon={Wallet}>Economía mensual · USD</Heading>
      {[
        "Facturación simulada",
        "Costos tecnológicos estimados",
        "Margen tecnológico",
        "Soporte y comercial estimados",
        "Contribución comercial",
      ].map((s, i) => (
        <Line
          key={s}
          title={s}
          action={
            <b className={i === 4 ? "accent" : ""}>
              {money([billed, cost, margin, 95, margin - 95][i])}
            </b>
          }
        />
      ))}
    </div>
  );
  const usage = (
    <div className="card stack">
      <Heading icon={Cpu}>Consumo medido simulado</Heading>
      {stats.map((o, i) => (
        <button key={i} onClick={() => open(i)}>
          <div className="row between">
            <b>{o.name}</b>
            <small>
              {o.ai} / {o.limit} IA · {o.gb} GB · US{money(o.cost)} est.
            </small>
          </div>
          <Track value={(100 * o.ai) / o.limit} />
        </button>
      ))}
    </div>
  );
  return (
    <Shell
      saas
      menu={menu}
      title={menu.find((a) => a[0] === page)?.[1] || "Plataforma"}
      sub="Operación privada · Diciembre 2026 · Datos ficticios"
    >
      {!page ? (
        <div className="stack">
          <div className="grid4 kpis">
            {[Building2, Users, Cloud, Wallet].map((I, i) => (
              <button
                key={i}
                className="card kpi"
                onClick={() =>
                  go(
                    "/saas/" +
                      [
                        "organizaciones",
                        "organizaciones",
                        "tecnologia",
                        "planes",
                      ][i],
                  )
                }
              >
                <Heading icon={I}>
                  {
                    [
                      "Organizaciones",
                      "Usuarios activos",
                      "Consultas IA",
                      "Contribución",
                    ][i]
                  }
                </Heading>
                <h1>
                  {
                    [
                      orgs.length,
                      sum("active"),
                      sum("ai"),
                      "US" + money(margin - 95),
                    ][i]
                  }
                </h1>
                <small>
                  {
                    [
                      "11 sucursales",
                      sum("users") + " registrados",
                      sum("gb") + " GB usados",
                      "Mensual estimada",
                    ][i]
                  }
                </small>
                <Curve />
              </button>
            ))}
          </div>
          <div className="grid2">
            {list}
            <div className="stack">
              {economics}
              <button className="card" onClick={() => go("/saas/soporte")}>
                <Heading
                  icon={Activity}
                  action={<span className="pill lime">Ver estado</span>}
                >
                  Servicios e incidentes
                </Heading>
                <p>
                  {d.tickets.filter((t) => !t.includes("Resuelto")).length}{" "}
                  casos abiertos · Simulación
                </p>
              </button>
            </div>
          </div>
        </div>
      ) : page === "organizaciones" ? (
        <div className="grid2">
          {list}
          <form
            key={d.org}
            className="card stack"
            onSubmit={(e) => {
              e.preventDefault();
              const limit = Number(new FormData(e.currentTarget).get("limit"));
              save((x) => {
                x.orgs[d.org].limit = limit;
                x.audit.unshift("Cuota IA · " + org.name + " · " + limit);
              }, "Cuota guardada");
            }}
          >
            <Heading icon={Building2}>{org.name}</Heading>
            <h1>US{money(org.price)} / mes</h1>
            <p>
              Suscripción {org.plan} activa · Próximo cobro 01/01/27
              <br />
              {org.branches} sedes · {org.active} activos · {org.users}{" "}
              registrados
            </p>
            <Line
              title="Almacenamiento"
              icon={Database}
              action={org.gb + " GB"}
            />
            <Line title="Consultas IA" action={org.ai} />
            <Track value={(100 * org.ai) / org.limit} />
            <label>
              Cuota mensual de IA
              <input
                type="number"
                name="limit"
                min={org.ai}
                max={100000}
                required
                defaultValue={org.limit}
              />
            </label>
            <button className="btn lime">Guardar cuota</button>
            <label className="row">
              <input
                type="checkbox"
                checked={org.enabled}
                onChange={() =>
                  ask(
                    "Cambiar función",
                    org.name + " · Reportes avanzados",
                    () =>
                      save((x) => {
                        x.orgs[d.org].enabled = !org.enabled;
                        x.audit.unshift(
                          org.name +
                            " · Reportes " +
                            (org.enabled ? "desactivados" : "activados"),
                        );
                      }, "Función actualizada"),
                  )
                }
              />
              Reportes avanzados
            </label>
          </form>
        </div>
      ) : page === "planes" ? (
        <div className="grid2">
          {economics}
          <div className="card">
            <h3>Planes SaaS · Facturación mensual</h3>
            {stats.map((o, i) => (
              <Line
                key={i}
                title={o.plan + " · " + o.name}
                sub={"Activa · " + o.limit + " consultas IA"}
                action={"US" + money(o.price)}
                onClick={() => open(i)}
              />
            ))}
          </div>
        </div>
      ) : page === "tecnologia" ? (
        <div className="grid2">
          {usage}
          {economics}
        </div>
      ) : page === "soporte" ? (
        <div className="grid2">
          <div className="card">
            <Heading icon={Server}>Estado de servicios</Heading>
            {[
              "Acceso",
              "Entrenamiento",
              "Cobros",
              "Analítica",
              "Asistente",
            ].map((s, i) => (
              <Line
                key={i}
                title={s}
                action={
                  i === 3 && !d.tickets[0].includes("Resuelto")
                    ? "Degradado"
                    : "Operativo"
                }
              />
            ))}
          </div>
          <div className="card">
            <Heading icon={Headphones}>Incidentes y soporte</Heading>
            {d.tickets.map((t, i) => (
              <Line
                key={i}
                title={t}
                action={
                  !t.includes("Resuelto") && (
                    <button
                      className="btn"
                      onClick={() =>
                        save((x) => {
                          x.tickets[i] = t.split(" · ")[0] + " · Resuelto";
                          x.audit.unshift(x.tickets[i]);
                        })
                      }
                    >
                      Resolver
                    </button>
                  )
                }
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="card">
          {d.audit.map((a, i) => (
            <Line
              key={i}
              icon={History}
              title={a}
              sub="Operador SaaS · 12/12/26"
            />
          ))}
        </div>
      )}
    </Shell>
  );
}
