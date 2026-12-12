import {
  House,
  Calendar,
  Users,
  Wallet,
  CalendarCheck,
  Building2,
  UserRoundCog,
  Dumbbell,
  Gift,
  Megaphone,
  ChartNoAxesCombined,
  Sparkles,
  Settings,
  MonitorCheck,
  DoorOpen,
} from "lucide-react";
import { Shell, type MenuItem } from "./Shell";
import { useDemo } from "./ui";
import { Coach } from "./Personal";
import { Dashboard, Daily, Reports } from "./Dashboards";
import { Operations } from "./Operations";
import { Management } from "./Management";
const menu: MenuItem[] = [
  ["", "Dashboard", House],
  ["operacion", "Operación diaria", MonitorCheck],
  ["recepcion", "Recepción", DoorOpen],
  ["socios", "Socios", Users],
  ["planes", "Planes y abonos", Calendar],
  ["cobros", "Cobros", Wallet],
  ["clases", "Clases y horarios", CalendarCheck],
  ["asistencias", "Asistencias y aforo", Building2],
  ["profesores", "Profesores", UserRoundCog],
  ["rutinas", "Rutinas", Dumbbell],
  ["premios", "Fidelización", Gift],
  ["avisos", "Comunicados", Megaphone],
  ["reportes", "Reportes y analítica", ChartNoAxesCombined],
  ["ia", "Asistente IA", Sparkles],
  ["config", "Configuración", Settings],
];
export default function Admin() {
  const { page, d } = useDemo(),
    titles: Record<string, string> = {
      reportes: "Panel de reportes",
      ficha: "Ficha del socio",
      operacion: "Operación",
    };
  return (
    <Shell
      menu={menu}
      title={
        titles[page] || menu.find((i) => i[0] === page)?.[1] || "Administración"
      }
      sub={
        !page
          ? "Tu gimnasio de un vistazo"
          : page === "reportes"
            ? "Indicadores de gestión"
            : page === "operacion"
              ? ""
              : d.gym +
                " · " +
                (d.sites[d.branch] || "Todas las sedes") +
                " · Datos ficticios"
      }
    >
      {!page ? (
        <Dashboard />
      ) : page === "reportes" ? (
        <Reports />
      ) : page === "operacion" ? (
        <Daily />
      ) : page === "ia" ? (
        <Coach admin />
      ) : [
          "socios",
          "recepcion",
          "ficha",
          "planes",
          "cobros",
          "asistencias",
        ].includes(page) ? (
        <Operations />
      ) : (
        <Management />
      )}
    </Shell>
  );
}
