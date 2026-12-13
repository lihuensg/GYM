import { normalize } from "./intent.ts";

export function activation(text: string, phrase: string) {
  const hit =
    /^(oye|oi|oie|oy|hey|ey|ei|hola|che)\s*(?:coach|coachs|coch|couch|cou[ch]+|kouch|koch|coche|co ach|coash|cosh|koach)\b\s*(.*)$/.exec(
      normalize(text),
    );
  if (!hit) return null;
  const group = (s: string) =>
    /^(hey|ey|ei)$/.test(s) ? "ey" : /^o/.test(s) ? "oye" : s;
  if (
    phrase !== "Todas" &&
    group(hit[1]) !== group(normalize(phrase).split(" ")[0])
  )
    return null;
  return hit[2];
}
export function shutdown(text: string) {
  const command = activation(text, "Todas") ?? normalize(text);
  return /^(?:(?:por favor )?(?:desactiva[r]?|apaga[r]?|corta[r]?|detene[r]?|para[r]?|finaliza[r]?|termina[r]?|cerra[r]?) (?:el |la |al )?(?:escucha|microfono|micro|asistente|coach|modo manos libres|conversacion)|deja de escuchar(?:me)?|silencio coach|desactivate|apagate|no (?:me )?escuches mas)(?: por favor)?$/.test(
    command,
  );
}
export type Phase =
  | "Desactivado"
  | "Esperando activación"
  | "Escuchando"
  | "Interpretando"
  | "Esperando información adicional"
  | "Esperando confirmación"
  | "Ejecutando"
  | "Respondiendo"
  | "Conversación activa"
  | "Pausado"
  | "Error recuperable"
  | "Permiso rechazado"
  | "Navegador incompatible";
