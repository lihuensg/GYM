export const phrases = [
  "Todas",
  "Oye Coach",
  "Hey Coach",
  "Hola Coach",
  "Che Coach",
  "Ey Coach",
];
export const defaults = {
  mode: "tap" as "tap" | "auto" | "hands",
  phrase: "Todas",
  seconds: 20,
  sound: false,
  voice: "",
  rate: 1,
  volume: 1,
  autoRest: true,
  alerts: true,
  next: true,
  previous: true,
  records: true,
  screen: false,
};
export type Preferences = typeof defaults;
export function preferences(key: string): Preferences {
  const p = { ...defaults };
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? "{}");
    for (const k of Object.keys(p) as (keyof Preferences)[]) {
      if (typeof stored[k] === typeof p[k])
        Object.assign(p, { [k]: stored[k] });
    }
    if (!["tap", "auto", "hands"].includes(p.mode)) p.mode = "tap";
    if (!phrases.includes(p.phrase)) p.phrase = "Todas";
    if (![10, 20, 30, 45, 60].includes(p.seconds)) p.seconds = 20;
    if (p.rate < 0.6 || p.rate > 1.6) p.rate = 1;
    if (p.volume < 0 || p.volume > 1) p.volume = 1;
  } catch {
    /* Private storage may be unavailable. */
  }
  return p;
}
