interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: (event: {
    results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
  }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
  start(): void;
  abort(): void;
}
type Recognizer = new () => Recognition;
export function recognition() {
  const api = window as Window & {
    SpeechRecognition?: Recognizer;
    webkitSpeechRecognition?: Recognizer;
  };
  return api.SpeechRecognition ?? api.webkitSpeechRecognition;
}
const errors: Record<string, string> = {
  "not-allowed":
    "Permiso denegado. Habilitá el micrófono en el navegador o escribí.",
  "service-not-allowed":
    "El navegador bloqueó el servicio de voz. Podés escribir.",
  "no-speech": "No escuché nada. Probá de nuevo o escribí.",
  "audio-capture":
    "No pude acceder al micrófono. Revisá el dispositivo o escribí.",
  network: "Falló la conexión de voz. Podés seguir por teclado.",
  "language-not-supported": "Español argentino no disponible. Podés escribir.",
};
export function listen(
  report: (text: string) => void,
  submit: (text: string) => void,
  fail: (message: string, code?: string) => void,
  accept?: (text: string) => boolean,
) {
  const Engine = recognition();
  if (!Engine) {
    fail("Este navegador no reconoce voz. Usá el teclado.");
    return;
  }
  let rec: Recognition | undefined,
    active = true,
    final = "";
  const abort = () => {
    active = false;
    try {
      rec?.abort();
    } catch {
      /* Already stopped */
    }
  };
  try {
    rec = new Engine();
    rec.lang = "es-AR";
    rec.continuous = !!accept;
    let cursor = 0;
    rec.interimResults = true;
    rec.onresult = (event) => {
      if (!active) return;
      const results = Array.from(event.results);
      if (accept) {
        const fresh = results.slice(cursor);
        const completed = fresh.filter((r) => r.isFinal);
        cursor += completed.length;
        if (completed.length) {
          const text = completed
            .map((r) => r[0].transcript.trim())
            .join(" ")
            .trim();
          if (text && accept(text)) {
            abort();
            submit(text);
            return;
          }
        }
        report(
          fresh
            .filter((r) => !r.isFinal)
            .map((r) => r[0].transcript)
            .join(" "),
        );
        return;
      }
      report(
        results
          .map((r) => r[0].transcript)
          .join(" ")
          .trim(),
      );
      // The API reports a cumulative list. Dispatch only once, after capture ends.
      final = results
        .filter((r) => r.isFinal)
        .map((r) => r[0].transcript.trim())
        .filter((s, i, list) => s !== list[i - 1])
        .join(" ")
        .trim();
    };
    rec.onerror = (event) => {
      if (active) {
        abort();
        fail(
          errors[event.error] ?? "Se interrumpió la escucha. Probá de nuevo.",
          event.error,
        );
      }
    };
    rec.onend = () => {
      if (!active) return;
      active = false;
      if (final) submit(final);
      else fail(errors["no-speech"], "no-speech");
    };
    rec.start();
    return abort;
  } catch (error) {
    abort();
    if (error instanceof DOMException && error.name === "NotAllowedError") {
      fail(errors["not-allowed"], "not-allowed");
      return;
    }
    fail("No se pudo activar el micrófono. Revisá los permisos o escribí.");
  }
}

export const synthesis = () =>
  window.speechSynthesis && typeof SpeechSynthesisUtterance !== "undefined"
    ? window.speechSynthesis
    : undefined;
export function voiceList() {
  const rank = (v: SpeechSynthesisVoice) =>
    (/^es[-_]ar/i.test(v.lang) ? 8 : /^es/i.test(v.lang) ? 4 : 0) +
    (/natural|neural|premium/i.test(v.name) ? 2 : 0) +
    Number(v.localService);
  return (synthesis()?.getVoices() ?? [])
    .slice()
    .sort((a, b) => rank(b) - rank(a));
}
import type { Preferences } from "./preferences";
export type { Preferences } from "./preferences";
export function speak(
  message: string,
  p: Preferences,
  done: () => void,
  fail: (error: string) => void,
) {
  const api = synthesis();
  if (!api) {
    fail("No hay salida de voz. Seguí por texto.");
    return;
  }
  let active = true;
  const cancel = () => {
    if (active) {
      active = false;
      api.cancel();
    }
  };
  const error = () => {
    if (active) {
      cancel();
      fail("No pude leer la respuesta. Podés seguir por texto.");
    }
  };
  try {
    const u = new SpeechSynthesisUtterance(message),
      voices = voiceList();
    u.voice =
      voices.find((v) => v.voiceURI === p.voice) ??
      voices.find((v) => /^es/i.test(v.lang)) ??
      null;
    u.lang = u.voice?.lang ?? "es-AR";
    u.rate = p.rate;
    u.volume = p.volume;
    u.onend = () => {
      if (active) {
        active = false;
        done();
      }
    };
    u.onerror = error;
    api.speak(u);
    return cancel;
  } catch {
    error();
  }
}
