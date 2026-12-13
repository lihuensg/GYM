export const groups = [
  "Pecho",
  "Espalda",
  "Hombros",
  "Brazos",
  "Core",
  "Piernas",
];
export const cats = ["Fuerza", "Cardio", "Movilidad", "HIIT"];
export const coaches = ["Sara Molina", "David Luna", "María Kuri"];
export const money = (n: number) => "$" + n.toLocaleString("es-AR");
export const date = (days = 0) =>
  new Date(2026, 11, 12 + days).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
export const exercises = [
  [
    "Press de banca",
    "bench",
    0,
    "Barra",
    3,
    "Bajá la barra en forma controlada y extendé los brazos.",
    80,
  ],
  [
    "Remo inclinado",
    "row",
    1,
    "Mancuernas",
    3,
    "Llevá los codos hacia atrás con el torso estable.",
    36,
  ],
  [
    "Press de hombros",
    "press",
    2,
    "Mancuernas",
    3,
    "Elevá ambas mancuernas desde los hombros.",
    24,
  ],
  [
    "Curl de bíceps",
    "curl",
    3,
    "Mancuernas",
    2,
    "Flexioná los codos sin balancear el tronco.",
    16,
  ],
  [
    "Sentadilla",
    "bell",
    5,
    "Barra",
    4,
    "Flexioná las rodillas y la cadera y volvé a subir.",
    100,
  ],
  [
    "Estocada",
    "mobility",
    5,
    "Peso corporal",
    4,
    "Da un paso largo y descendé con control.",
    0,
    2,
  ],
  [
    "Plancha con toques",
    "body",
    4,
    "Peso corporal",
    2,
    "Tocá cada hombro alternando las manos.",
    0,
  ],
  [
    "Flexiones",
    "push",
    0,
    "Peso corporal",
    4,
    "Bajá el pecho y empujá el suelo.",
    0,
  ],
  [
    "Remo unilateral",
    "row",
    1,
    "Mancuernas",
    4,
    "Acercá la carga a la cadera. Alterná lados.",
    18,
  ],
  [
    "Press sentado",
    "press",
    2,
    "Mancuernas",
    3,
    "Con apoyo en el banco, extendé los codos.",
    20,
  ],
  [
    "Curl martillo",
    "strength",
    3,
    "Mancuernas",
    2,
    "Mantené un agarre neutro y flexioná los brazos.",
    18,
  ],
  [
    "Escaladores",
    "body",
    4,
    "Peso corporal",
    5,
    "Alterná rodillas hacia el pecho en posición de plancha.",
    0,
    3,
  ],
  [
    "Rodillas altas",
    "run",
    5,
    "Peso corporal",
    4,
    "Alterná rodillas elevadas en el lugar.",
    0,
    1,
  ],
  [
    "Rotación de tronco",
    "stretch",
    4,
    "Peso corporal",
    1,
    "Girá el torso suavemente a cada lado.",
    0,
    2,
  ],
  [
    "Arranques",
    "hiit",
    5,
    "Peso corporal",
    4,
    "Practicá la salida desde una postura inclinada.",
    0,
    3,
  ],
  [
    "Press cerrado",
    "bench",
    3,
    "Barra",
    0,
    "Empujá la barra con los codos junto al torso.",
    45,
  ],
  [
    "Sentadilla goblet",
    "bell",
    5,
    "Pesa rusa",
    4,
    "Sostené la pesa cerca del pecho durante la sentadilla.",
    18,
  ],
  [
    "Flexiones abiertas",
    "push",
    0,
    "Peso corporal",
    2,
    "Separá las manos un poco más que los hombros.",
    0,
  ],
] as const;
export const library = exercises.map(
  ([name, img, group, equip, secondary, note, kg, cat], id) => ({
    name,
    img,
    group,
    equip,
    secondary,
    note,
    kg,
    cat: cat ?? 0,
    id,
  }),
);
export const step = (id: number, sets = 3, reps = 10) => ({
  id,
  sets,
  reps,
  rest: 45,
  note: "Mantené el ritmo y controlá la bajada.",
});
export type Step = ReturnType<typeof step>;
export type Routine = { name: string; days: Step[][] };
export const routine: Routine = {
  name: "Fuerza superior",
  days: [
    [step(0, 4, 8), step(1, 4), step(2, 3, 12), step(3, 3, 15)],
    [step(4), step(5), step(16), step(6)],
    [step(7), step(8), step(10), step(11)],
  ],
};
export const quick: Routine[] = [
  { name: "Cuerpo entero", days: [[step(7), step(4), step(1)]] },
  { name: "HIIT", days: [[step(11), step(14)]] },
  { name: "Movilidad", days: [[step(5, 2), step(13, 2)]] },
  { name: "Pectorales", days: [[step(7), step(0), step(17)]] },
];
export type Entry = { kg: number; reps: number; id: number; i: number };
export type Session = {
  edit?: number;
  name: string;
  steps: Step[];
  original: Step[];
  entries: Entry[];
  i: number;
  started: number;
  until: number;
  left: number;
  paused: number;
  kg: number;
  reps: number;
};
export const plans = [
  {
    name: "Premium",
    price: 24980,
    days: 30,
    visits: 0,
    coverage: "Todas",
    hours: "06 a 22",
    freeze: 7,
    grace: 0,
  },
  {
    name: "Estándar",
    price: 18000,
    days: 30,
    visits: 12,
    coverage: "Centro",
    hours: "08 a 18",
    freeze: 0,
    grace: 0,
  },
  {
    name: "Pase libre",
    price: 60000,
    days: 90,
    visits: 0,
    coverage: "Todas",
    hours: "06 a 22",
    freeze: 14,
    grace: 2,
  },
];
export type Plan = (typeof plans)[number];
export function person(
  id: number,
  name: string,
  branch = 0,
  plan = plans[0],
  days = 7,
) {
  return {
    id,
    name,
    branch,
    plan,
    days,
    visits: plan.visits,
    debt: 0,
    coach: id % 3,
    coins: id === 0 ? 2480 : 350,
    risk: false,
    training: routine,
  };
}
export type Member = ReturnType<typeof person>;
export type Payment = {
  id: number;
  amount: number;
  method: string;
  date: string;
  renew: boolean;
  returned: boolean;
  plan: string;
};
export const status = (m: Member) =>
  m.days <= 0 ? "Vencido" : m.days <= 7 ? "Por vencer" : "Activo";
export const balance = (m: Member) =>
  m.plan.visits ? m.visits + " visitas" : "Acceso libre";
export const valid = (m: Member, b: number, s: string[]) =>
  m.days <= 0
    ? "Abono vencido"
    : m.plan.coverage !== "Todas" && m.plan.coverage !== s[b]
      ? "Sede sin cobertura"
      : m.plan.visits && m.visits <= 0
        ? "Sin visitas disponibles"
        : "Acceso habilitado";
export const sites = ["Centro", "Palermo", "Núñez"];
export const hours = [
  8, 15, 21, 33, 38, 40, 33, 41, 46, 58, 63, 76, 73, 86, 72, 50,
];
export const initial = () => {
  const members = Array.from({ length: 1320 }, (_, id) => {
    const name =
      ["Alex Vega", "Emma Ríos", "Daniel Paz", "Sofía Rey", "Marcos Elías"][
        id
      ] ??
      [
        "Eva",
        "Santi",
        "Lucas",
        "Lucía",
        "Luna",
        "Bruno",
        "Mora",
        "Alan",
        "Lautaro",
        "Ana",
        "Isa",
        "Max",
        "Leo",
        "Vera",
        "Ciro",
        "Julieta",
        "Sergio",
      ][id % 17] +
        " " +
        [
          "Lago",
          "Cruz",
          "Vidal",
          "Linares",
          "Rivero",
          "Costa",
          "Ramos",
          "Díaz",
          "López",
          "Paz",
          "Vivas",
          "Vera",
          "León",
          "Sosa",
          "Frías",
          "Solís",
          "Lara",
          "Alba",
          "Gómez",
          "Roca",
          "Navas",
          "Lima",
          "Sala",
        ][id % 23] +
        " " +
        String.fromCharCode(65 + Math.floor(id / 391)) +
        ".";
    const b = id < 5 ? 0 : id % 3;
    const m = person(
      id,
      name,
      b,
      plans[b ? 0 : id % 3],
      id >= 1248 ? -3 : id < 56 ? [7, 3, 5, 7][id % 4] : 8 + (id % 23),
    );
    m.coach = Math.floor(id / 3) % 3;
    m.risk = id >= 1100 && id < 1192;
    return m;
  });
  const sessions = Array.from({ length: 32 }, (_, i) => {
    const counts = [6, 5, 5, 4, 3, 4, 3, 2];
    let week = 0,
      k = i;
    while (k >= counts[week]) k -= counts[week++];
    const day = -1 - week * 7 - Math.floor((k * 6) / counts[week]);
    const steps = routine.days[i % 3];
    const entries = steps.flatMap((s, j) =>
      Array.from({ length: s.sets }, (_, k) => ({
        i: j,
        id: s.id,
        kg: Math.max(
          0,
          library[s.id].kg -
            Math.floor(i / 6) * 2.5 +
            (i === 3 && j === 0 && k === 0
              ? 20
              : i === 4 && j === 0 && k === 0
                ? 40
                : 0),
        ),
        reps: s.reps - (i > 18 ? 1 : 0),
      })),
    );
    return {
      day,
      minutes: i % 2 ? 38 : i < 8 ? 40 : 41,
      name: routine.name + " · Día " + ((i % 3) + 1),
      entries,
      omitted: 0,
    };
  });
  return {
    members,
    plans,
    sites,
    branch: -1,
    member: 0,
    site: 0,
    period: 30,
    theme: false,
    gym: "Riverside Gym",
    prefs: {} as Record<string, boolean>,
    config: {} as Record<string, string>,
    day: 0,
    classes: [
      ["07:00", "HIIT Blast", 24, 28],
      ["09:00", "Yoga Flow", 18, 20],
      ["12:00", "Fuerza Lab", 27, 28],
      ["18:00", "Spinning", 22, 25],
      ["19:30", "Movilidad", 15, 20],
    ] as [string, string, number, number][],
    work: null as Session | null,
    sessions,
    draft: routine as Routine,
    visits: Array.from({ length: 551 }, (_, i) => ({
      id: i < 286 ? i + 6 : i === 286 ? 0 : i - 286,
      branch: i < 286 ? members[i + 6].branch : members[i - 286].branch,
      time:
        18 -
        Math.floor((i % 286) / 24) +
        ":" +
        String(59 - (i % 60)).padStart(2, "0"),
      date: date(i < 286 ? 0 : -1),
    })),
    payments: members.map((m, i): Payment => ({
      id: i,
      amount: m.plan.price,
      method: i % 2 ? "Tarjeta" : "Efectivo",
      date: date(m.days - m.plan.days),
      renew: true,
      returned: false,
      plan: m.plan.name,
    })),
    rewards: [
      {
        name: "20% en suplementos",
        store: "Nativa Sport",
        cost: 650,
        stock: 32,
      },
      {
        name: "10% en indumentaria",
        store: "Riverside Shop",
        cost: 500,
        stock: 80,
      },
      {
        name: "Kit de entrenamiento",
        store: "Recepción",
        cost: 2540,
        stock: 4,
      },
    ],
    moves: [
      { id: 0, title: "Desafío de fuerza", amount: 240, code: "" },
      { id: 0, title: "Saldo inicial", amount: 2240, code: "" },
    ],
    news: [
      {
        title: "Nueva clase de HIIT",
        body: "Lunes a las 19 · Sala 2",
        audience: "Todos",
        site: -1,
        when: "",
      },
      {
        title: "Desafío de diciembre",
        body: "Sumate y ganá FitCoins",
        audience: "Todos",
        site: -1,
        when: "",
      },
      {
        title: "Horarios especiales",
        body: "24 de diciembre · 8 a 14",
        audience: "Todos",
        site: -1,
        when: "",
      },
    ],
    log: ["Apertura de recepción · Centro"],
    issues: [] as string[],
    read: [] as string[],
    measurement: 76.2 as number | null,
    orgs: [
      "Riverside Gym",
      "Forma Club",
      "Base Norte",
      "Pulso Fitness",
      "Delta Studio",
    ].map((name, i) => ({
      name,
      branches: [3, 2, 1, 4, 1][i],
      users: [1320, 864, 364, 2061, 233][i],
      active: [1248, 652, 261, 1823, 185][i],
      ai: [8130, 4420, 890, 9512, 425][i],
      gb: [23, 16, 8, 37, 4][i],
      price: [189, 119, 79, 249, 79][i],
      enabled: true,
      limit: i === 3 ? 15000 : 10000,
      plan: ["Pro", "Plus", "Base", "Max", "Base"][i],
    })),
    audit: ["Revisión de cuotas · Forma Club"],
    tickets: [
      "Latencia en estadísticas · En revisión",
      "Alta de sede · Solicitud abierta",
    ],
    org: 0,
  };
};
export type Data = ReturnType<typeof initial>;
export function alternate(): Data {
  const d = initial();
  d.gym = "Forma Club";
  d.sites = ["Belgrano", "Caballito"];
  const m = person(0, "Alex Vega", 0, d.plans[0], 24);
  m.coins = 700;
  m.training = {
    name: "Circuito funcional",
    days: [quick[0].days[0], quick[1].days[0]],
  };
  d.members = [m];
  d.moves = [{ id: 0, title: "Saldo inicial", amount: 700, code: "" }];
  d.visits = [];
  d.payments = [
    {
      id: 0,
      date: date(-6),
      amount: m.plan.price,
      renew: true,
      returned: false,
      plan: m.plan.name,
      method: "Transferencia",
    },
  ];
  d.news = [
    {
      site: -1,
      title: "Bienvenido a Forma Club",
      body: "Pasá por recepción para conocer la sede.",
      when: "",
      audience: "Todos",
    },
  ];
  d.rewards[1].store = "Forma Shop";
  d.sessions = d.sessions.slice(0, 12);
  return d;
}
export const find = (d: Data, id = d.member) => d.members[id];
export const selected = (d: Data) =>
  d.members.filter((m) => d.branch < 0 || m.branch === d.branch);
export const notices = (d: Data) =>
  d.news.filter(
    (n) =>
      !n.when &&
      n.audience !== "Personal" &&
      (n.site === -1 || n.site === d.site) &&
      (n.audience !== "Por vencer" || status(d.members[0]) === "Por vencer"),
  );
export function enter(d: Data, id: number, b: number) {
  const m = find(d, id),
    check = valid(m, b, d.sites);
  if (check !== "Acceso habilitado") return check;
  if (d.visits.some((v) => v.id === id && v.date === date()))
    return "Ingreso ya registrado hoy";
  if (m.plan.visits) m.visits--;
  d.visits.unshift({ id, branch: b, date: date(), time: "18:59" });
  return "Ingreso autorizado";
}
export function pay(
  d: Data,
  id: number,
  plan: Plan,
  total: number,
  amount: number,
  method: string,
  renew: boolean,
) {
  const m = find(d, id);
  if (
    amount <= 0 ||
    amount > total ||
    (renew && m.debt > 0) ||
    (!renew && total !== m.debt)
  )
    return "Revisá el importe pendiente";
  m.debt = total - amount;
  if (renew) {
    m.days = Math.max(0, m.days) + plan.days;
    m.plan = plan;
    m.visits = plan.visits;
  }
  d.payments.unshift({
    id,
    plan: plan.name,
    date: date(),
    amount,
    method,
    renew,
    returned: false,
  });
  return renew ? "Abono renovado" : "Pago registrado";
}
export function redeem(d: Data, i: number) {
  const r = d.rewards[i],
    m = d.members[0];
  if (!r.stock || r.cost > m.coins) return "Canje no disponible";
  m.coins -= r.cost;
  r.stock--;
  d.moves.unshift({
    id: 0,
    title: r.name,
    amount: -r.cost,
    code: "GYM-" + (8200 + d.moves.length),
  });
  return "Cupón generado";
}
export const trend = (d: Data) => {
  const ms = selected(d),
    active = ms.filter((m) => m.days > 0),
    risk = active.filter((m) => m.risk),
    due = active.filter((m) => m.days <= 7).sort((a, b) => a.days - b.days);
  const visits = d.visits.filter((v) => d.branch < 0 || v.branch === d.branch);
  const range = new Set(Array.from({ length: d.period }, (_, i) => date(-i)));
  const revenue = d.payments.reduce(
    (sum, p) =>
      sum +
      (!p.returned &&
      (d.branch < 0 || find(d, p.id).branch === d.branch) &&
      range.has(p.date)
        ? p.amount
        : 0),
    0,
  );
  return {
    ms,
    active,
    risk,
    due,
    visits,
    revenue,
    today: visits.filter((v) => v.date === date()).length,
    pct: ((risk.length * 100) / active.length || 0).toFixed(1),
    growth: d.period === 30 ? 12.8 : d.period === 7 ? 3.2 : 21.6,
  };
};
