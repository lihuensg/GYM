import {
  createContext,
  useContext,
  useId,
  useState,
  type ReactNode as N,
  type ComponentType,
} from "react";
import {
  ArrowRight,
  Bell,
  ChevronRight,
  Moon,
  Sun,
  Check,
  ChevronLeft,
} from "lucide-react";
import { hours, type Data } from "./data";
export type Icon = ComponentType<{ size?: number | string }>;
export const Store = createContext<{
  other: boolean;
  switchGym: () => void;
  d: Data;
  save: (fn: (data: Data) => unknown, msg?: string) => void;
  go: (to: string) => void;
  toast: (msg: string) => void;
  ask: (title: string, body: N, ok: () => void, label?: string) => void;
  page: string;
  param: string;
}>(null!);
export const useDemo = () => useContext(Store);
export function Brand() {
  const { go } = useDemo();
  return (
    <button
      className="brand"
      onClick={() => go("/")}
      aria-label="GYM · Volver al portal"
    >
      <svg viewBox="0 0 42 25" width="38">
        <path
          fill="currentColor"
          d="M0 21Q7 7 20 15Q27 21 35 16Q29 27 16 20Q9 16 3 23Z M8 9Q14 -3 26 5Q33 11 41 3Q39 17 24 12Q16 5 8 9"
        />
      </svg>
      GYM
    </button>
  );
}
export function Theme() {
  const { d, save } = useDemo();
  return (
    <Round
      label="Cambiar tema"
      icon={d.theme ? Moon : Sun}
      onClick={() => save((x) => (x.theme = !x.theme))}
    />
  );
}
export function Round({
  label,
  icon: I,
  onClick,
  dot = false,
  green = false,
}: {
  label: string;
  icon: Icon;
  onClick: () => void;
  dot?: boolean;
  green?: boolean;
}) {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={onClick}
      className={"round " + (dot ? "dot " : "") + (green ? "lime" : "")}
    >
      <I />
    </button>
  );
}
export function Heading({
  children,
  action,
  icon: I,
  onClick,
  label = "Ver todo",
}: {
  children: N;
  action?: N;
  icon?: Icon;
  onClick?: () => void;
  label?: string;
}) {
  return (
    <div className="row between heading">
      <h3>
        {I && <I />}
        {children}
      </h3>
      {action}
      {onClick && (
        <button className="link" onClick={onClick}>
          {label}
        </button>
      )}
    </div>
  );
}
export function Tabs({
  items,
  at,
  set,
  icons,
}: {
  items: string[];
  at: number;
  set: (i: number) => void;
  icons?: Icon[];
}) {
  return (
    <div className="tabs">
      {items.map((it, i) => {
        const I = icons?.[i];
        return (
          <button
            key={i}
            aria-pressed={at === i}
            onClick={() => set(i)}
            className={at === i ? "lime" : ""}
          >
            {I && <I />}
            {it}
          </button>
        );
      })}
    </div>
  );
}
export function Select({
  options,
  value,
  set,
  label = "Seleccioná",
  offset = 0,
}: {
  options: string[];
  value: number;
  set: (i: number) => void;
  label?: string;
  offset?: number;
}) {
  return (
    <select
      value={value}
      aria-label={label}
      onChange={(e) => set(+e.target.value)}
    >
      {options.map((o, i) => (
        <option key={i} value={i + offset}>
          {o}
        </option>
      ))}
    </select>
  );
}
export function Field({
  label,
  value,
  onChange,
  min = 0,
  max = 9999999,
  step = 1,
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <label>
      {label}
      <input
        required
        pattern={typeof value === "string" ? ".*\\S.*" : undefined}
        maxLength={90}
        type={typeof value === "string" ? "text" : "number"}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
export function Line({
  title,
  sub,
  action,
  onClick,
  img,
  icon: I,
}: {
  title: N;
  sub?: N;
  action?: N;
  onClick?: () => void;
  img?: string;
  icon?: Icon;
}) {
  const content = (
    <>
      {img && <img className="avatar" alt="" src={"./" + img + ".png"} />}
      {I && (
        <i className="tile">
          <I />
        </i>
      )}
      <span className="grow">
        <b>{title}</b>
        {sub && <small>{sub}</small>}
      </span>
      {action}
      {onClick && !action && <ChevronRight />}
    </>
  );
  return onClick ? (
    <button className="line" onClick={onClick}>
      {content}
    </button>
  ) : (
    <div className="line">{content}</div>
  );
}
export function Track({ value }: { value: number }) {
  return (
    <div className="track">
      <div style={{ width: Math.min(100, Math.max(0, value)) + "%" }} />
    </div>
  );
}
export function Ring({
  value,
  children,
  multi,
}: {
  value: number;
  children?: N;
  multi?: number[];
}) {
  return (
    <div
      className="ring"
      style={{
        background: multi
          ? "conic-gradient(#b2fa41 " +
            multi[0] +
            "%,#9addad " +
            multi[0] +
            "% " +
            multi[1] +
            "%,#b39aa9 " +
            multi[1] +
            "% " +
            multi[2] +
            "%,#777 " +
            multi[2] +
            "%)"
          : "conic-gradient(var(--bright) " + value + "%,var(--rail) 0)",
      }}
    >
      <div>{children}</div>
    </div>
  );
}
export function Curve({
  values = [10, 36, 32, 76, 84, 57, 109, 103, 140],
  color = "var(--bright)",
  dots = false,
}: {
  values?: number[];
  color?: string;
  dots?: boolean;
}) {
  const id = useId(),
    lo = Math.min(...values),
    hi = Math.max(...values),
    points = values.map((v, i) => [
      (i * 300) / Math.max(1, values.length - 1),
      84 - (74 * (v - lo)) / (hi - lo || 1),
    ]);
  const line = points
    .map(([x, y], i) =>
      i
        ? "C" +
          (x + points[i - 1][0]) / 2 +
          " " +
          points[i - 1][1] +
          "," +
          (x + points[i - 1][0]) / 2 +
          " " +
          y +
          "," +
          x +
          " " +
          y
        : "M0 " + y,
    )
    .join(" ");
  return (
    <svg
      className="curve"
      role="img"
      aria-label={"Tendencia " + values.join(", ")}
      viewBox="0 0 300 110"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".63" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={line + " L300 110 L0 110 Z"} fill={"url(#" + id + ")"} />
      <path
        d={line}
        stroke={color}
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        fill="none"
      />
      {dots &&
        points.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.5" fill={color} />
        ))}
    </svg>
  );
}
export function Bars({
  values = hours,
  work = false,
}: {
  values?: number[];
  work?: boolean;
}) {
  const [hover, set] = useState(-1),
    peak = hover < 0 ? values.indexOf(Math.max(...values)) : hover,
    top = work ? Math.max(6, ...values) : 100;
  return (
    <div className={"bars " + (work ? "weekly" : "")}>
      <div className="axis">
        {Array.from({ length: work ? 7 : 5 }, (_, i) => (
          <span key={i}>
            {Math.round(top * (1 - i / (work ? 6 : 4)))}
            {work ? "" : "%"}
          </span>
        ))}
      </div>
      <div className="plot">
        {values.map((v, i) => (
          <button
            key={i}
            onPointerEnter={() => set(i)}
            onPointerLeave={() => set(-1)}
            onFocus={() => set(i)}
            onBlur={() => set(-1)}
            onClick={() => set(i)}
            aria-label={
              work
                ? "Semana " + (i + 1) + ", " + v + " sesiones"
                : i + 5 + " h, " + v + "%"
            }
          >
            <i
              style={{ height: (v / top) * 100 + "%" }}
              className={peak === i ? "peak" : ""}
            >
              {(hover >= 0 || !work) && peak === i && (
                <b>{work ? v : i + 5 + " h · " + v + "%"}</b>
              )}
            </i>
            <span>{work ? "S" + (i + 1) : i % 2 ? i + 5 + " h" : ""}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
export function Empty({
  children = "Todavía no hay movimientos.",
}: {
  children?: N;
}) {
  return <p className="empty">{children}</p>;
}
export function CheckList({ items }: { items: string[] }) {
  return (
    <div className="checklist">
      {items.map((s, i) => (
        <div key={i}>
          <Check />
          {s}
        </div>
      ))}
    </div>
  );
}
export { ArrowRight, Bell, ChevronRight, Check, ChevronLeft };
