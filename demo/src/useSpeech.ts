import { useLayoutEffect, useRef, useState } from "react";
import {
  listen,
  speak,
  recognition,
  synthesis,
  type Preferences,
} from "./speech";
import { activation, shutdown, type Phase } from "./activation";

type Client = {
  prefs: Preferences;
  handle: (text: string) => { answer: string; valid: boolean };
  expire: () => void;
  pending?: Phase;
  version: string;
};
type Status = {
  phase: Phase;
  mic: boolean;
  enabled: boolean;
  partial: string;
  error: string;
};
const idle: Status = {
  phase: "Desactivado",
  mic: false,
  enabled: false,
  partial: "",
  error: "",
};

// All callbacks, including automatic workout cues, use the same audio owner.
// Only start() grants a new listening session. Generation checks retire late callbacks.
function coordinator(client: () => Client, render: (s: Status) => void) {
  let state = idle,
    generation = 0,
    timer = 0,
    expiry = 0,
    retries = 0,
    deadline = 0;
  let cancel: (() => void) | undefined,
    waiting = false,
    cue = "";
  function transition(phase: Phase, patch: Partial<Status> = {}) {
    state = { ...state, phase, partial: "", mic: false, ...patch };
    render(state);
  }
  function clearAudio() {
    generation++;
    clearTimeout(timer);
    const previous = cancel;
    cancel = undefined;
    previous?.();
  }
  function stop(phase: Phase = "Pausado", error = "") {
    clearAudio();
    clearTimeout(expiry);
    deadline = 0;
    cue = "";
    waiting = false;
    transition(phase, { enabled: false, error });
  }
  function visible() {
    if (document.hidden || document.querySelector("dialog[open]")) {
      stop();
      return false;
    }
    return true;
  }
  const hands = () => client().prefs.mode === "hands";
  function expire() {
    if (!state.enabled) return;
    client().expire();
    if (!hands()) {
      stop();
      return;
    }
    waiting = true;
    deadline = 0;
    if (state.phase === "Respondiendo") return;
    clearAudio();
    transition("Esperando activación");
    timer = window.setTimeout(capture, 250);
  }
  function arm() {
    clearTimeout(expiry);
    if (!waiting && deadline)
      expiry = window.setTimeout(expire, Math.max(0, deadline - Date.now()));
  }
  function resume() {
    cancel = undefined;
    if (cue) {
      const message = cue;
      cue = "";
      respond(message);
      return;
    }
    if (!state.enabled || client().prefs.mode === "tap") {
      stop();
      return;
    }
    if (!visible()) return;
    if (!waiting && !deadline)
      deadline = Date.now() + client().prefs.seconds * 1000;
    arm();
    transition(waiting ? "Esperando activación" : "Conversación activa");
    timer = window.setTimeout(capture, 450);
  }
  function respond(message: string) {
    clearAudio();
    if (!client().prefs.sound || !synthesis()) {
      resume();
      return;
    }
    transition("Respondiendo");
    const turn = generation;
    cancel = speak(
      message,
      client().prefs,
      () => {
        if (turn === generation) resume();
      },
      (error) => {
        if (turn === generation) stop("Error recuperable", error);
      },
    );
  }
  function send(text: string, spoken = false) {
    if (!text.trim() || !visible()) return;
    if (shutdown(text)) {
      stop("Desactivado");
      client().expire();
      return;
    }
    if (!spoken) stop();
    clearAudio();
    clearTimeout(expiry);
    const turn = generation;
    transition("Interpretando", { partial: text, error: "" });
    timer = window.setTimeout(() => {
      if (turn !== generation || !visible()) return;
      transition("Ejecutando", { partial: text });
      timer = window.setTimeout(() => {
        if (turn !== generation || !visible()) return;
        const result = client().handle(text);
        if (result.valid) deadline = 0;
        respond(result.answer);
      }, 35);
    }, 70);
  }
  function accept(text: string) {
    if (shutdown(text)) return true;
    return !waiting || activation(text, client().prefs.phrase) !== null;
  }
  function heard(text: string) {
    cancel = undefined;
    if (shutdown(text)) {
      stop("Desactivado");
      client().expire();
      return;
    }
    const command = activation(text, client().prefs.phrase);
    if (waiting && command === null) {
      resume();
      return;
    }
    retries = 0;
    waiting = false;
    if (command === "") {
      clearTimeout(expiry);
      deadline = 0;
      respond("Te escucho.");
      return;
    }
    send(command ?? text, true);
  }
  function fail(error: string, code?: string) {
    cancel = undefined;
    if (code === "not-allowed" || code === "service-not-allowed") {
      stop("Permiso rechazado", error);
      return;
    }
    const silent = code === "no-speech";
    if (
      state.enabled &&
      client().prefs.mode !== "tap" &&
      navigator.onLine &&
      (silent || code === "aborted" || code === "network") &&
      retries < 3
    ) {
      transition(
        silent
          ? waiting
            ? "Esperando activación"
            : "Conversación activa"
          : "Error recuperable",
        { error: silent ? "" : error + " Reintentando…" },
      );
      timer = window.setTimeout(capture, 500 * 2 ** retries++);
      return;
    }
    stop("Error recuperable", error);
  }
  function capture() {
    if (!state.enabled || !visible()) return;
    if (!navigator.onLine) {
      stop("Error recuperable", "Sin conexión. Podés seguir por teclado.");
      return;
    }
    clearAudio();
    const turn = generation;
    transition(
      waiting ? "Esperando activación" : (client().pending ?? "Escuchando"),
      { mic: true, error: "" },
    );
    cancel = listen(
      (text) => {
        if (turn !== generation) return;
        const partial = waiting
          ? (activation(text, client().prefs.phrase) ?? "")
          : text;
        transition(state.phase, { partial, mic: true });
      },
      (text) => {
        if (turn === generation) heard(text);
      },
      (msg, code) => {
        if (turn === generation) fail(msg, code);
      },
      hands() ? accept : undefined,
    );
  }
  function start(intro?: string) {
    stop();
    if (!recognition()) {
      stop("Navegador incompatible", "Usá el teclado.");
      return;
    }
    if (!visible()) return;
    waiting = hands();
    retries = 0;
    transition(waiting ? "Esperando activación" : "Escuchando", {
      enabled: true,
    });
    if (client().prefs.mode === "auto") {
      deadline = Date.now() + client().prefs.seconds * 1000;
      arm();
    }
    if (intro) {
      respond(intro);
      return;
    }
    capture();
  }
  function announce(message: string) {
    if (!message || !state.enabled || !hands() || !visible()) return;
    if (
      ["Interpretando", "Ejecutando", "Respondiendo"].includes(state.phase) ||
      state.partial
    ) {
      cue = message;
      return;
    }
    respond(message);
  }
  function changed() {
    if (
      !state.mic &&
      state.phase !== "Interpretando" &&
      state.phase !== "Ejecutando"
    )
      return;
    if (state.enabled && hands()) {
      clearAudio();
      transition("Conversación activa");
      timer = window.setTimeout(capture, 300);
    } else stop();
  }
  return { start, send, stop, announce, changed, active: () => state.enabled };
}
export function useSpeech(client: Client) {
  const [status, set] = useState<Status>(() =>
    recognition() ? idle : { ...idle, phase: "Navegador incompatible" },
  );
  const latest = useRef(client);
  const [audio] = useState(() => coordinator(() => latest.current, set));
  useLayoutEffect(() => {
    const previous = latest.current;
    latest.current = client;
    if (previous.version !== client.version) audio.changed();
  });
  useLayoutEffect(() => {
    const pause = () => audio.stop();
    const visibility = () => {
      if (document.hidden) pause();
    };
    const offline = () =>
      audio.stop(
        "Error recuperable",
        "Sin conexión. Podés seguir por teclado.",
      );
    const modal = new MutationObserver(() => {
      if (document.querySelector("dialog[open]")) pause();
    });
    modal.observe(document.body, {
      attributes: true,
      attributeFilter: ["open"],
      subtree: true,
    });
    let permission: PermissionStatus | undefined,
      alive = true;
    function check() {
      if (permission?.state === "denied" && audio.active())
        audio.stop(
          "Permiso rechazado",
          "Permiso denegado. Podés seguir por teclado.",
        );
    }
    navigator.permissions
      ?.query({ name: "microphone" as PermissionName })
      .then((value) => {
        if (!alive) return;
        permission = value;
        permission.addEventListener("change", check);
      })
      .catch(() => {});
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("offline", offline);
    window.addEventListener("pagehide", pause);
    window.addEventListener("blur", pause);
    return () => {
      alive = false;
      permission?.removeEventListener("change", check);
      pause();
      modal.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("offline", offline);
      window.removeEventListener("pagehide", pause);
      window.removeEventListener("blur", pause);
    };
  }, [audio]);
  return { ...status, ...audio };
}
