import { useEffect, useState } from "react";

export function useScreen(enabled: boolean) {
  const [status, set] = useState("");
  useEffect(() => {
    if (!enabled) {
      set("");
      return;
    }
    if (!navigator.wakeLock) {
      set("Pantalla activa no disponible");
      return;
    }
    let token = 0,
      lock: WakeLockSentinel | undefined;
    function release() {
      token++;
      const old = lock;
      lock = undefined;
      if (old && !old.released) void old.release().catch(() => {});
    }
    async function refresh() {
      release();
      if (document.hidden) return;
      const request = token;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (request !== token || document.hidden) {
          await next.release();
          return;
        }
        lock = next;
        set("Pantalla activa");
        next.addEventListener(
          "release",
          () => {
            if (lock === next) {
              lock = undefined;
              set("El sistema liberó la pantalla");
            }
          },
          { once: true },
        );
      } catch {
        if (request === token) set("No se pudo mantener la pantalla encendida");
      }
    }
    void refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      release();
    };
  }, [enabled]);
  return enabled ? status : "";
}
