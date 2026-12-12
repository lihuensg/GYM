import { useState, type ReactNode } from "react";
import {
  Menu,
  Search,
  ChevronDown,
  HelpCircle,
  Building2,
  PanelLeft,
  CalendarDays,
  X,
  LayoutGrid,
} from "lucide-react";
import {
  useDemo,
  Brand,
  Round,
  Bell,
  Theme,
  Line,
  Select,
  type Icon,
} from "./ui";
import { selected } from "./data";
import "./panel.css";
export type MenuItem = [string, string, Icon];
export function Shell({
  menu,
  children,
  sub,
  title,
  saas = false,
  actions,
}: {
  menu: MenuItem[];
  children: ReactNode;
  sub: string;
  title: string;
  saas?: boolean;
  actions?: ReactNode;
}) {
  const { d, page, save, go, ask } = useDemo(),
    [open, toggle] = useState(false),
    [compact, fold] = useState(false),
    [q, type] = useState(""),
    [profile, drop] = useState(false);
  const base = saas ? "/saas" : "/admin",
    report = page === "reportes",
    daily = page === "operacion",
    matches = (s: string) => s.toLowerCase().includes(q.trim().toLowerCase());
  function visit(k: string) {
    toggle(false);
    type("");
    drop(false);
    go(base + (k ? "/" + k : ""));
  }
  const links = (items: MenuItem[]) =>
    items.map(([k, t, I]) => (
      <button
        key={k}
        aria-label={t}
        title={t}
        className={k === page ? "selected" : ""}
        onClick={() => visit(k)}
      >
        <I />
        <span>
          {report || daily
            ? (
                {
                  clases: "Clases",
                  avisos: "Avisos",
                  reportes: "Reportes",
                } as Record<string, string>
              )[k] || t
            : t}
        </span>
      </button>
    ));
  const top = report
    ? ["", "socios", "clases", "profesores", "cobros", "avisos", "reportes"]
    : ["", "socios", "profesores", "reportes"];
  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          drop(false);
          toggle(false);
          type("");
        }
      }}
      className={
        "shell " +
        (report ? "report " : "") +
        (daily ? "daily " : "") +
        (open ? "open " : "") +
        (compact ? "compact " : "")
      }
    >
      <header className="bar">
        <button
          className="hamb"
          aria-label="Abrir menú"
          onClick={() => toggle(true)}
        >
          <Menu />
        </button>
        <div className="brandSlot">
          <Brand />
          {saas && <span className="pill">SaaS</span>}
          {daily && <small>Admin</small>}
          <button title="Plegar menú" onClick={() => fold(!compact)}>
            <PanelLeft />
          </button>
        </div>
        {(report || daily) && (
          <nav>{links(top.map((k) => menu.find((m) => m[0] === k)!))}</nav>
        )}
        <div className="search">
          <Search />
          <input
            aria-label="Búsqueda general"
            value={q}
            placeholder={
              saas
                ? "Buscar organizaciones…"
                : report
                  ? "Buscar socios…"
                  : "Buscar socios, planes, reportes…"
            }
            onFocus={() => drop(false)}
            onChange={(e) => type(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") type("");
            }}
          />
          {q && (
            <div className="card pop">
              <button className="link" onClick={() => type("")}>
                Cerrar <X />
              </button>
              {links(menu.filter((m) => matches(m[1])))}
              {saas ? (
                d.orgs.map(
                  (o, i) =>
                    matches(o.name) && (
                      <Line
                        key={i}
                        title={o.name}
                        onClick={() => {
                          save((x) => (x.org = i));
                          visit("organizaciones");
                        }}
                      />
                    ),
                )
              ) : (
                <>
                  {selected(d)
                    .filter((m) => matches(m.name))
                    .slice(0, 5)
                    .map((m) => (
                      <Line
                        key={m.id}
                        title={m.name}
                        sub={"#" + m.id}
                        onClick={() => {
                          save((x) => (x.member = m.id));
                          visit("ficha");
                        }}
                      />
                    ))}
                  {d.plans
                    .filter((p) => matches(p.name))
                    .map((p) => (
                      <Line
                        key={p.name}
                        title={p.name}
                        onClick={() => visit("planes")}
                      />
                    ))}
                </>
              )}
              <small>Fin de los resultados</small>
            </div>
          )}
        </div>
        <div className="tools row">
          <Round
            label="Notificaciones"
            icon={Bell}
            dot
            onClick={() => visit(saas ? "soporte" : "avisos")}
          />
          <Round
            label="Ayuda"
            icon={HelpCircle}
            onClick={() =>
              ask(
                "Modo demostración",
                "Elegí un módulo en el menú o usá la búsqueda. Los datos son ficticios. Para cambiar de experiencia o restablecerlos, tocá la marca GYM.",
                () => {},
                "Entendido",
              )
            }
          />
          <button
            className="row who"
            aria-label="Perfil del operador"
            onClick={() => drop(!profile)}
          >
            <img className="avatar" alt="" src="./boss.png" />
            <span>
              <b>Alex Rivera</b>
              <small>{saas ? "Operador SaaS" : "Administrador"} · Demo</small>
            </span>
            <ChevronDown />
          </button>
        </div>
        {profile && (
          <div className="pop card profile">
            <Line title="Tema" action={<Theme />} />
            <Line
              title={saas ? "Auditoría" : "Configuración"}
              onClick={() => visit(saas ? "auditoria" : "config")}
            />
            <Line title="Cambiar experiencia" onClick={() => go("/")} />
          </div>
        )}
      </header>
      {open && (
        <button
          className="veil"
          aria-label="Cerrar menú"
          onClick={() => toggle(false)}
        />
      )}
      <aside>
        <div className="row between mobileBrand">
          <Brand />
          <Round icon={X} label="Cerrar" onClick={() => toggle(false)} />
        </div>
        <nav>{links(menu)}</nav>
        {!saas ? (
          <label className="branch row">
            <i className="tile">
              <Building2 />
            </i>
            <span className="grow">
              <b>{d.gym}</b>
              <select
                aria-label="Sucursal"
                value={d.branch}
                onChange={(e) =>
                  save((x) => {
                    x.branch = +e.target.value;
                    x.member = selected(x)[0]?.id ?? 0;
                  })
                }
              >
                {["Todas las sedes", ...d.sites].map((s, i) => (
                  <option key={s} value={i - 1}>
                    {s}
                  </option>
                ))}
              </select>
              <small>
                <em>● Abierto</em> ·{" "}
                {d.config[d.sites[d.branch]] || "06 a 22 h"}
              </small>
            </span>
          </label>
        ) : (
          <button className="btn" onClick={() => go("/")}>
            <LayoutGrid /> Portal demo
          </button>
        )}
      </aside>
      <main key={page}>
        <div className="pageTitle row between wrap">
          <div>
            <h1>
              {title}
              {daily && (
                <span>
                  {" "}
                  <em>/</em> Vista general
                </span>
              )}
            </h1>
            <p>{sub}</p>
          </div>
          <div className="row wrap">
            {report && (
              <Select
                label="Filtrar sede"
                value={d.branch}
                offset={-1}
                set={(v) =>
                  save((x) => {
                    x.branch = v;
                    x.member = selected(x)[0]?.id ?? 0;
                  })
                }
                options={["Todas las sedes", ...d.sites]}
              />
            )}
            {actions}
            {!saas && ["", "operacion", "reportes"].includes(page) && (
              <label className="row period">
                <CalendarDays />
                <Select
                  label="Período"
                  options={[
                    "Últimos 7 días",
                    "Últimos 30 días",
                    "Últimos 90 días",
                  ]}
                  value={[7, 30, 90].indexOf(d.period)}
                  set={(i) => save((x) => (x.period = [7, 30, 90][i]))}
                />
              </label>
            )}
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
