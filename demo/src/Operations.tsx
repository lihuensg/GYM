import { useState } from "react";
import {
  UserPlus,
  Users,
  Calendar,
  Wallet,
  ScanQrCode,
  History,
  Check,
  TriangleAlert,
  Plus,
  Pencil,
} from "lucide-react";
import { useDemo, Line, Select, Tabs, Field, Heading, Empty, Bars } from "./ui";
import { admin, aforo } from "./Dashboards";
import {
  coaches,
  selected,
  enter,
  find,
  valid,
  balance,
  status,
  date,
  money,
  pay,
  person,
  plans,
  trend,
  type Plan,
  type Member,
} from "./data";
export function Picker({
  set,
  all = false,
}: {
  set?: (id: number) => void;
  all?: boolean;
}) {
  const { d, save } = useDemo(),
    [q, type] = useState(""),
    list = selected(d).filter((m) =>
      (m.name + " #" + m.id).toLowerCase().includes(q.toLowerCase()),
    );
  return (
    <div className="stack">
      <input
        placeholder="Buscar por nombre o #número"
        aria-label="Buscar socio"
        value={q}
        onChange={(e) => type(e.target.value)}
      />
      {(q || all) && (
        <div>
          {list.slice(0, 6).map((m) => (
            <Line
              key={m.id}
              title={m.name}
              img={m.id ? "face" + ((m.id + 6) % 7) : "alex"}
              sub={"#" + m.id + " · " + d.sites[m.branch]}
              action={
                d.member === m.id ? <Check /> : <small>{status(m)}</small>
              }
              onClick={() => {
                if (set) set(m.id);
                else save((x) => (x.member = m.id));
                type("");
              }}
            />
          ))}
          {!list.length && <Empty>Sin coincidencias</Empty>}
        </div>
      )}
    </div>
  );
}
function MemberForm({ edit, close }: { edit?: Member; close: () => void }) {
  const { save, d, go } = useDemo(),
    [name, set] = useState(edit?.name || ""),
    [b, site] = useState(edit?.branch ?? Math.max(0, d.branch)),
    [i, plan] = useState(0),
    [c, coach] = useState(edit?.coach || 0);
  return (
    <form
      className="card stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        save(
          (x) => {
            const m = edit
              ? find(x)
              : person(x.members.length, name.trim(), b, x.plans[i], 0);
            m.name = name.trim();
            m.coach = c;
            m.branch = b;
            if (!edit) x.members.push(m);
            x.member = m.id;
            if (x.branch !== -1) x.branch = b;
          },
          edit ? "Ficha actualizada" : "Socio creado",
        );
        close();
        go(admin("ficha"));
      }}
    >
      <h3>{edit ? "Editar ficha" : "Alta rápida"}</h3>
      <Field label="Nombre y apellido ficticios" value={name} onChange={set} />
      <label>
        Sucursal
        <Select value={b} set={site} options={d.sites} />
      </label>
      <label>
        Profesor
        <Select value={c} set={coach} options={coaches} />
      </label>
      {!edit && (
        <label>
          Plan a activar en caja
          <Select value={i} set={plan} options={d.plans.map((p) => p.name)} />
        </label>
      )}
      <div className="row">
        <button className="btn lime">
          {edit ? "Guardar cambios" : "Crear socio"}
        </button>
        <button type="button" className="btn" onClick={close}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
function Members() {
  const { d, go, save, param } = useDemo(),
    [q, type] = useState(""),
    [filter, choose] = useState(
      param === "riesgo" ? 4 : param === "vencer" ? 2 : 0,
    ),
    [p, jump] = useState(0),
    [form, open] = useState(param === "nuevo");
  const options = ["Todos", "Activo", "Por vencer", "Vencido", "Seguimiento"],
    list = selected(d)
      .filter(
        (m) =>
          (!filter ||
            (filter === 4 ? m.risk : status(m) === options[filter])) &&
          (m.name + " #" + m.id).toLowerCase().includes(q.toLowerCase()),
      )
      .sort((a, b) =>
        a.id >= 1320 || b.id >= 1320 ? b.id - a.id : a.id - b.id,
      ),
    pages = Math.max(1, Math.ceil(list.length / 9)),
    cur = Math.min(pages - 1, p);
  return (
    <div className={form ? "split" : "stack"}>
      <div className="card stack">
        <div className="row wrap">
          <input
            className="grow searchMember"
            placeholder="Buscar socios"
            value={q}
            onChange={(e) => {
              jump(0);
              type(e.target.value);
            }}
          />
          <Select
            label="Estado"
            options={options}
            value={filter}
            set={(v) => {
              choose(v);
              jump(0);
            }}
          />
          <button className="btn lime" onClick={() => open(true)}>
            <UserPlus /> Alta rápida
          </button>
        </div>
        <div>
          {list.slice(cur * 9, cur * 9 + 9).map((m) => (
            <Line
              key={m.id}
              img={m.id ? "face" + ((m.id + 6) % 7) : "alex"}
              title={m.name + " · #" + m.id}
              sub={d.sites[m.branch] + " · " + m.plan.name}
              action={
                <span className={"pill " + (m.days <= 0 ? "bad" : "accent")}>
                  {status(m)}
                </span>
              }
              onClick={() => {
                save((x) => (x.member = m.id));
                go(admin("ficha"));
              }}
            />
          ))}
          {!list.length && <Empty>No encontramos socios con ese filtro.</Empty>}
        </div>
        <div className="row wrap between">
          <small>
            {list.length} socios · {cur + 1} / {pages}
          </small>
          <div className="row">
            <button
              className="btn"
              disabled={!cur}
              onClick={() => jump(cur - 1)}
            >
              Anterior
            </button>
            <button
              className="btn"
              disabled={cur >= pages - 1}
              onClick={() => jump(cur + 1)}
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>
      {form && <MemberForm close={() => open(false)} />}
    </div>
  );
}
function Transactions({ only = false }: { only?: boolean }) {
  const { d, save, ask } = useDemo(),
    [limit, more] = useState(6);
  const list = d.payments
    .map((p, i) => ({ p, i }))
    .filter(({ p }) =>
      only
        ? p.id === d.member
        : d.branch === -1 || find(d, p.id).branch === d.branch,
    );
  return (
    <div className="card">
      <Heading icon={History}>Historial de pagos</Heading>
      {list.slice(0, limit).map(({ p, i }) => (
        <Line
          key={i}
          title={find(d, p.id).name + " · " + money(p.amount)}
          sub={p.date + " · " + p.method + " · " + p.plan}
          action={
            p.returned ? (
              <small>Devuelto</small>
            ) : (
              <button
                className="btn"
                onClick={() =>
                  ask(
                    "Simular devolución",
                    money(p.amount) +
                      " · Se conserva el cobro y se reabre el saldo. La vigencia no cambia.",
                    () =>
                      save((x) => {
                        if (x.payments[i].returned) return;
                        x.payments[i].returned = true;
                        find(x, p.id).debt += p.amount;
                      }, "Devolución registrada"),
                    "Devolver",
                  )
                }
              >
                Devolver
              </button>
            )
          }
        />
      ))}
      {!list.length ? (
        <Empty />
      ) : (
        limit < list.length && (
          <button className="link" onClick={() => more(limit + 8)}>
            Ver más
          </button>
        )
      )}
    </div>
  );
}
function Visits({ only = false }: { only?: boolean }) {
  const { d } = useDemo(),
    [q, type] = useState(""),
    [limit, more] = useState(8);
  const list = d.visits.filter(
    (v) =>
      (only ? v.id === d.member : d.branch === -1 || v.branch === d.branch) &&
      (find(d, v.id).name + " " + v.date)
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <div className="card">
      <Heading icon={Calendar}>Últimos ingresos</Heading>
      {!only && (
        <input
          placeholder="Nombre o fecha"
          value={q}
          onChange={(e) => type(e.target.value)}
        />
      )}
      {list.slice(0, limit).map((v, i) => (
        <Line
          key={i}
          title={find(d, v.id).name}
          sub={d.sites[v.branch]}
          action={v.date + " · " + v.time}
        />
      ))}
      {!list.length ? (
        <Empty />
      ) : (
        limit < list.length && (
          <button className="link" onClick={() => more(limit + 10)}>
            Ver más
          </button>
        )
      )}
    </div>
  );
}
function Desk() {
  const { d, page, save, go } = useDemo(),
    m = find(d),
    b = d.branch === -1 ? m.branch : d.branch,
    check = valid(m, b, d.sites);
  const [tab, set] = useState(0),
    [edit, open] = useState(false),
    [issue, write] = useState("");
  return (
    <div className="split">
      <div className="stack">
        <div className="card stack">
          <Heading
            icon={Users}
            action={
              <button
                className="btn lime"
                onClick={() => go(admin("socios/nuevo"))}
              >
                <UserPlus /> Alta rápida
              </button>
            }
          >
            Buscar socio
          </Heading>
          <Picker all />
        </div>
        <button className="btn" onClick={() => go(admin("socios"))}>
          Listado completo
        </button>
      </div>
      <div className="stack">
        {edit ? (
          <MemberForm edit={m} close={() => open(false)} />
        ) : (
          <div className="card stack">
            <div className="row">
              <img
                className="avatar"
                src={m.id ? "./face" + ((m.id + 6) % 7) + ".png" : "./alex.png"}
                alt=""
              />
              <div className="grow">
                <h2>{m.name}</h2>
                <small>
                  #{m.id} · {d.sites[m.branch]} · {m.plan.name}
                </small>
              </div>
              <button className="btn" onClick={() => open(true)}>
                <Pencil /> Editar
              </button>
            </div>
            <div className="access">
              <h2 className={check === "Acceso habilitado" ? "accent" : "bad"}>
                {check}
              </h2>
              <p>
                {m.days
                  ? status(m) + " · Hasta " + date(m.days - 1)
                  : "Pendiente de activación"}{" "}
                · {balance(m)}
              </p>
              <p>Saldo pendiente · {money(m.debt)}</p>
            </div>
            <div className="row wrap">
              <button
                className="btn lime"
                onClick={() => save((x) => enter(x, m.id, b))}
              >
                <ScanQrCode /> Registrar ingreso
              </button>
              <button className="btn" onClick={() => go(admin("cobros"))}>
                <Wallet /> Registrar cobro
              </button>
              <button
                className="btn"
                onClick={() => go(admin("cobros/renovar"))}
              >
                Renovar abono
              </button>
            </div>
          </div>
        )}
        {page === "recepcion" ? (
          <form
            className="card stack"
            onSubmit={(e) => {
              e.preventDefault();
              save(
                (x) => x.issues.unshift(m.name + " · " + issue),
                "Incidencia registrada",
              );
              write("");
            }}
          >
            <Heading icon={TriangleAlert}>Incidencias</Heading>
            <Field label="Motivo" value={issue} onChange={write} />
            <button className="btn">Registrar incidencia</button>
            {d.issues.slice(0, 3).map((a, i) => (
              <p key={i}>{a}</p>
            ))}
          </form>
        ) : (
          <>
            <Tabs
              items={["Abono", "Pagos", "Ingresos", "Rutina", "Premios"]}
              at={tab}
              set={set}
            />
            {tab === 1 ? (
              <Transactions only />
            ) : tab === 2 ? (
              <Visits only />
            ) : (
              <div className="card">
                {tab === 0 ? (
                  <>
                    <Line
                      title={m.plan.name}
                      sub={m.plan.coverage + " · " + m.plan.hours + " h"}
                      action={money(m.plan.price)}
                    />
                    <Line
                      title={coaches[m.coach]}
                      sub="Profesor asignado"
                      onClick={() => go(admin("profesores/" + m.coach))}
                    />
                  </>
                ) : tab === 3 ? (
                  <Line
                    title={m.training.name}
                    sub={m.training.days.length + " días"}
                    onClick={() => go(admin("rutinas"))}
                  />
                ) : (
                  <Line
                    title={m.coins + " FitCoins"}
                    sub={
                      d.moves.filter((r) => r.id === m.id && r.code).length +
                      " canjes"
                    }
                    onClick={() => go(admin("premios"))}
                  />
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
function Plans() {
  const { d, save, param, toast } = useDemo(),
    [i, choose] = useState(param === "nuevo" ? -1 : 0),
    [p, set] = useState<Plan>(
      i === -1 ? { ...plans[0], name: "" } : d.plans[i],
    );
  function pick(k: number) {
    choose(k);
    set(k < 0 ? { ...plans[0], name: "" } : d.plans[k]);
  }
  return (
    <div className="grid2">
      <div className="stack">
        <button className="btn lime" onClick={() => pick(-1)}>
          <Plus /> Crear plan
        </button>
        {d.plans.map((a, j) => (
          <button
            className={"card stack " + (i === j ? "outline" : "")}
            key={j}
            onClick={() => pick(j)}
          >
            <Heading icon={Calendar} action={<Pencil />}>
              {a.name}
            </Heading>
            <h1>{money(a.price)}</h1>
            <p>
              {a.days} días ·{" "}
              {a.visits ? a.visits + " visitas" : "Acceso libre"} · {a.coverage}
            </p>
          </button>
        ))}
      </div>
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault();
          if (
            d.plans.some(
              (a, j) =>
                j !== i && a.name.toLowerCase() === p.name.trim().toLowerCase(),
            )
          )
            return toast("El nombre ya existe");
          const k = i < 0 ? d.plans.length : i;
          save(
            (x) => (x.plans[k] = p),
            "Plan guardado · Aplica a nuevas ventas",
          );
          choose(k);
        }}
      >
        <h2>{i < 0 ? "Nuevo plan" : "Editar plan"}</h2>
        <Field
          label="Nombre del plan"
          value={p.name}
          onChange={(name) => set({ ...p, name })}
        />
        <div className="grid2">
          {(["price", "days", "visits", "freeze", "grace"] as const).map(
            (key, j) => (
              <Field
                key={key}
                label={
                  [
                    "Precio ARS",
                    "Duración en días",
                    "Visitas · 0 libre",
                    "Congelamiento en días",
                    "Gracia en días",
                  ][j]
                }
                value={p[key]}
                min={j < 2 ? 1 : 0}
                max={j ? 365 : 9999999}
                onChange={(v) => set({ ...p, [key]: +v })}
              />
            ),
          )}
          <Field
            label="Horarios"
            value={p.hours}
            onChange={(hours) => set({ ...p, hours })}
          />
        </div>
        <label>
          Cobertura
          <Select
            options={["Todas", ...d.sites]}
            value={d.sites.indexOf(p.coverage) + 1}
            set={(v) => set({ ...p, coverage: d.sites[v - 1] || "Todas" })}
          />
        </label>
        <div className="access">
          <b>Vista previa · {p.name}</b>
          <p>
            {p.days} días por {money(p.price)} · {p.hours} h · {p.coverage}
          </p>
        </div>
        <button className="btn lime">Guardar plan</button>
      </form>
    </div>
  );
}
function Checkout() {
  const { d, save, ask, go } = useDemo(),
    m = find(d),
    [idx, choose] = useState(-1),
    [discount, set] = useState(0),
    [partial, part] = useState(""),
    [method, change] = useState(0),
    methods = ["Efectivo", "Transferencia", "Tarjeta"];
  const plan =
      d.plans[idx] || d.plans.find((a) => a.name === m.plan.name) || m.plan,
    total = m.debt || Math.round(plan.price * (1 - discount / 100)),
    amount = partial ? Number(partial) : total;
  return (
    <div className="grid2">
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault();
          ask(
            "Confirmar cobro",
            m.name +
              " · " +
              money(amount) +
              " · " +
              methods[method] +
              (m.debt
                ? " · Cancelación de saldo"
                : " · Activar " + plan.name + " por " + plan.days + " días") +
              ". Saldo posterior " +
              money(total - amount) +
              ". Simulación sin efecto fiscal.",
            () => {
              save((x) =>
                pay(x, m.id, plan, total, amount, methods[method], !m.debt),
              );
              part("");
              set(0);
              choose(-1);
            },
            "Confirmar cobro",
          );
        }}
      >
        <Heading icon={Wallet}>
          {m.debt ? "Cobrar saldo" : "Cobro y renovación"}
        </Heading>
        <Picker
          set={(id) => {
            save((x) => (x.member = id));
            choose(-1);
            part("");
            set(0);
          }}
        />
        <Line
          title={m.name}
          sub={m.plan.name + " · " + status(m)}
          img={m.id ? "face" + ((m.id + 6) % 7) : "alex"}
          onClick={() => go(admin("ficha"))}
        />
        {!m.debt && (
          <>
            <label>
              Plan
              <Select
                value={d.plans.indexOf(plan)}
                options={d.plans.map((p) => p.name + " · " + money(p.price))}
                set={choose}
              />
            </label>
            <Field
              label="Descuento (%)"
              value={discount}
              max={95}
              onChange={(v) => set(+v)}
            />
          </>
        )}
        <label>
          Medio de pago
          <Select value={method} set={change} options={methods} />
        </label>
        <label>
          Pago parcial opcional
          <input
            type="number"
            min="1"
            max={total}
            value={partial}
            onChange={(e) => part(e.target.value)}
            placeholder={String(total)}
          />
        </label>
        <div className="access">
          <small>Total a cobrar · {money(total)}</small>
          <h1>{money(amount)}</h1>
          <small>Saldo pendiente · {money(total - amount)}</small>
        </div>
        <button className="btn lime">Registrar cobro</button>
      </form>
      <div className="stack">
        <Transactions />
        <div className="card">
          <Heading onClick={() => go(admin("reportes"))} label="Ver reportes">
            Obligaciones pendientes
          </Heading>
          {selected(d)
            .filter((a) => a.debt)
            .map((a) => (
              <Line
                key={a.id}
                title={a.name}
                action={money(a.debt)}
                onClick={() => {
                  save((x) => (x.member = a.id));
                  part("");
                  choose(-1);
                }}
              />
            ))}
          {!selected(d).some((a) => a.debt) && (
            <Empty>Sin saldos pendientes</Empty>
          )}
        </div>
      </div>
    </div>
  );
}
export function Operations() {
  const { page, d, go } = useDemo();
  if (page === "socios") return <Members />;
  if (page === "planes") return <Plans />;
  if (page === "cobros") return <Checkout />;
  if (page === "asistencias")
    return (
      <div className="grid2">
        <div className="stack">
          <div className="card">
            <Heading>
              Ocupación estimada · {trend(d).today} ingresos hoy
            </Heading>
            <Bars values={aforo(d)} />
            <small>Promedios horarios simulados · {d.period} días</small>
          </div>
          <div className="card stack center">
            <ScanQrCode className="largeIcon" />
            <h2>
              QR conceptual · {d.sites[d.branch] || "Seleccioná una sede"}
            </h2>
            <small>Simulación sin código de acceso real</small>
            <button className="btn lime" onClick={() => go(admin("recepcion"))}>
              Registro manual e incidencias
            </button>
            {d.issues.map((a, i) => (
              <p key={i}>{a}</p>
            ))}
          </div>
        </div>
        <Visits />
      </div>
    );
  return <Desk />;
}
