import {
  lazy,
  Suspense,
  useState,
  useRef,
  useEffect,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, useLocation, useNavigate } from "react-router";
import {
  ArrowUpRight,
  Building2,
  Dumbbell,
  Layers,
  RotateCcw,
} from "lucide-react";
import "@fontsource-variable/dm-sans/index.css";
import { Store, Brand, Theme, useDemo } from "./ui";
import { initial, alternate, routine, type Data } from "./data";
import "./base.css";
const Member = lazy(() => import("./Member")),
  Admin = lazy(() => import("./Admin")),
  Saas = lazy(() => import("./Saas"));
const key = "GYM.demo01.v1";
type Question = {
  title: string;
  body: ReactNode;
  ok: () => void;
  label: string;
};
function Portal() {
  const { d, save, ask, go } = useDemo();
  return (
    <div className="portal">
      <header className="row between">
        <Brand />
        <div className="row">
          <small>DEMO · Datos ficticios</small>
          <Theme />
        </div>
      </header>
      <main>
        <section>
          <span className="eyebrow">
            {d.gym.toUpperCase()} &nbsp; / &nbsp; BUENOS AIRES
          </span>
          <h1>
            Elegí tu
            <br />
            <em>experiencia.</em>
          </h1>
          <p>Entrenamiento, comunidad y gestión en un solo lugar.</p>
          <div className="stack">
            {["App del socio", "Panel del gimnasio", "Plataforma SaaS"].map(
              (title, i) => {
                const I = [Dumbbell, Building2, Layers][i];
                return (
                  <button
                    key={title}
                    className="card row"
                    onClick={() => go(["socio", "admin", "saas"][i])}
                  >
                    <i className="tile">
                      <I />
                    </i>
                    <span className="grow">
                      <b>{title}</b>
                      <small>
                        {
                          [
                            "Entrená y seguí tu progreso",
                            "Administrá tu operación diaria",
                            "Explorá el panel privado",
                          ][i]
                        }
                      </small>
                    </span>
                    <ArrowUpRight />
                  </button>
                );
              },
            )}
          </div>
        </section>
        <div className="showcase" aria-hidden>
          <div className="poster">
            <div>GYM</div>
            <img src="./hero.png" alt="" />
          </div>
          <div className="float card">
            <Dumbbell /> Fuerza superior
            <small>45 min &nbsp; / &nbsp; 4 ejercicios</small>
          </div>
          <div className="float second card">
            <b>+12,8%</b>
            <small>Crecimiento de socios</small>
          </div>
        </div>
      </main>
      <footer className="row between">
        <small>GYM &nbsp; / &nbsp; DEMO-01</small>
        <button
          className="link row"
          onClick={() =>
            ask(
              "Restablecer demo",
              "Se van a descartar todos los cambios locales de la demostración.",
              () =>
                save((x) => Object.assign(x, initial()), "Demo restablecida"),
              "Restablecer",
            )
          }
        >
          <RotateCcw /> Restablecer datos
        </button>
      </footer>
    </div>
  );
}
function restore(id: string, seed: () => Data): Data {
  try {
    const s = JSON.parse(localStorage.getItem(id) || "null") as Data;
    if (s?.members?.[0] && s.orgs && s.sessions && s.classes) {
      for (const m of s.members) m.training ??= routine;
      return s;
    }
  } catch {}
  return seed();
}
const encode = (state: Data) =>
  JSON.stringify(state, (name, v) =>
    name === "training" && v === routine ? undefined : v,
  );
function App() {
  const path = useLocation().pathname,
    nav = useNavigate(),
    [, area, page = "", param = ""] = path.split("/");
  const [primary, set] = useState(() => restore(key, initial)),
    [secondary, setAlt] = useState(() => restore(key + ".forma", alternate));
  const other = area === "socio" && !!primary.prefs.other;
  const d = other ? { ...secondary, theme: primary.theme } : primary;
  const current = useRef(primary),
    alt = useRef(secondary),
    timer = useRef(0),
    [msg, show] = useState(""),
    [q, question] = useState<Question | null>(null),
    modal = useRef<HTMLDialogElement>(null);
  const toast = (s: string) => {
    show(s);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => show(""), 2800);
  };
  function save(fn: (x: Data) => unknown, msg?: string) {
    const source = other ? alt.current : current.current;
    const next = structuredClone({ ...source, members: [] }) as Data;
    next.members = source.members.map((m) => ({ ...m }));
    if (other) next.theme = current.current.theme;
    const result = fn(next);
    if (msg && area === "admin") next.log.unshift(msg + " · Administración");
    if (other) {
      alt.current = next;
      setAlt(next);
      if (next.theme !== primary.theme) {
        current.current = { ...primary, theme: next.theme };
        set(current.current);
      }
    } else {
      current.current = next;
      set(next);
    }
    if (msg === "Demo restablecida") {
      alt.current = alternate();
      setAlt(alt.current);
    }
    if (msg || typeof result === "string") toast(msg || String(result));
    try {
      if (!other || primary.theme !== next.theme)
        localStorage.setItem(key, encode(current.current));
      if (other || msg === "Demo restablecida")
        localStorage.setItem(key + ".forma", encode(alt.current));
    } catch {
      toast("No se pudo guardar. Cambios solo en esta pestaña.");
    }
  }
  useEffect(() => {
    if (q) modal.current?.showModal();
    else modal.current?.close();
  }, [q]);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector(".scroll")?.scrollTo(0, 0);
    question(null);
    document.title = "GYM · " + (page || area || "Demo comercial");
  }, [path]);
  return (
    <Store.Provider
      value={{
        d,
        other,
        switchGym: () => {
          const x = { ...primary, prefs: { ...primary.prefs, other: !other } };
          current.current = x;
          set(x);
          try {
            localStorage.setItem(key, encode(x));
          } catch {
            toast("Cambio solo en memoria");
          }
          nav("/socio");
        },
        save,
        toast,
        page,
        param,
        go: (to) => nav(to.startsWith("/") ? to : "/" + to),
        ask: (title, body, ok, label = "Confirmar") =>
          question({ title, body, ok, label }),
      }}
    >
      <div className={"app " + (d.theme ? "light " : "") + area}>
        <Suspense fallback={<p role="status">Cargando GYM…</p>}>
          {area === "socio" ? (
            <Member />
          ) : area === "admin" ? (
            <Admin />
          ) : area === "saas" ? (
            <Saas />
          ) : (
            <Portal />
          )}
        </Suspense>
        {msg && (
          <div role="status" className="toast">
            {msg}
          </div>
        )}
        <dialog ref={modal} onCancel={() => question(null)}>
          <h2>{q?.title}</h2>
          <div>{q?.body}</div>
          <div className="row end">
            <button className="btn" onClick={() => question(null)}>
              Cancelar
            </button>
            <button
              className="btn lime"
              onClick={() => {
                question(null);
                q?.ok();
              }}
            >
              {q?.label}
            </button>
          </div>
        </dialog>
      </div>
    </Store.Provider>
  );
}
createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <App />
  </HashRouter>,
);
