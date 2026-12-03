import { useEffect } from "react";
import { useAttentionStore } from "@/stores/attention";
import { usePomodoroStore } from "@/stores/pomodoro";

/**
 * Modo imersivo: os controles somem e só voltam com um gesto de propósito (clique, toque
 * ou Esc), e a página vai para a tela cheia onde o navegador deixa. No iPhone não há
 * tela cheia para páginas: lá fica só o "esconder".
 */
export function enterImmersive() {
  useAttentionStore.getState().setImmersive(true);
  const root = document.documentElement;
  if (document.fullscreenEnabled && !document.fullscreenElement) {
    root.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
  }
}

export function exitImmersive() {
  useAttentionStore.getState().setImmersive(false);
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

export function toggleImmersive() {
  if (useAttentionStore.getState().immersive) exitImmersive();
  else enterImmersive();
}

/**
 * Monta uma vez, no App. Sai do modo imersivo com um clique ou toque na página, e quando
 * a tela cheia acaba por fora (o Esc do navegador, F11).
 */
export function useImmersiveExit() {
  useEffect(() => {
    const onPointer = () => {
      if (!useAttentionStore.getState().immersive) return;
      exitImmersive();
      // O clique que traz os controles de volta não aperta o que estava embaixo dele.
      const swallow = (event: Event) => {
        event.preventDefault();
        event.stopPropagation();
      };
      window.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 600);
    };
    const onFullscreen = () => {
      if (!document.fullscreenElement && useAttentionStore.getState().immersive) exitImmersive();
    };
    window.addEventListener("pointerdown", onPointer, { capture: true });
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      window.removeEventListener("pointerdown", onPointer, { capture: true });
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  }, []);
}

/**
 * Mantém a tela acesa enquanto faz sentido olhar para ela: no modo imersivo e com o
 * pomodoro correndo. O navegador solta o bloqueio quando a aba some; volta ao reaparecer.
 */
export function useScreenWakeLock() {
  const immersive = useAttentionStore((s) => s.immersive);
  const running = usePomodoroStore((s) => s.session.status === "running");
  const wanted = immersive || running;

  useEffect(() => {
    if (!wanted || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const acquire = async () => {
      if (document.visibilityState !== "visible" || (lock && !lock.released)) return;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (cancelled) void next.release();
        else lock = next;
      } catch {
        // Sem permissão, bateria fraca ou aba em segundo plano: tenta de novo ao voltar.
      }
    };
    void acquire();
    document.addEventListener("visibilitychange", acquire);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", acquire);
      void lock?.release();
    };
  }, [wanted]);
}
