import type { Phase } from "@/features/pomodoro/machine";

/**
 * Notificação do sistema no fim de uma fase do pomodoro. Só aparece com o Nova fora de
 * vista (outra aba, outra janela): com ele na tela, o próprio timer e o alarme bastam.
 */
export const notificationsSupported = () =>
  typeof window !== "undefined" && "Notification" in window;

export const notificationsBlocked = () =>
  notificationsSupported() && Notification.permission === "denied";

/** Pede a permissão (precisa vir de um gesto). Devolve se pode notificar. */
export async function askForNotifications(): Promise<boolean> {
  if (!notificationsSupported()) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  return (await Notification.requestPermission()) === "granted";
}

const UP_NEXT: Record<Phase, string> = {
  focus: "Ready to focus again?",
  shortBreak: "Time for a short break.",
  longBreak: "Time for a long break.",
};

const STARTED: Record<Phase, string> = {
  focus: "Focus has started.",
  shortBreak: "Your short break has started.",
  longBreak: "Your long break has started.",
};

export function notifyPhaseEnd(finished: Phase, next: Phase, autoStart: boolean) {
  if (!notificationsSupported() || Notification.permission !== "granted") return;
  if (document.visibilityState === "visible" && document.hasFocus()) return;
  const title = finished === "focus" ? "Focus session done" : "Break's over";
  // A mesma tag substitui a anterior: nunca uma pilha de avisos do Nova.
  const options = {
    body: autoStart ? STARTED[next] : UP_NEXT[next],
    tag: "nova-pomodoro",
    icon: "/apple-touch-icon.png",
  };
  // No Android só o service worker pode notificar; no computador, direto.
  const viaWorker = navigator.serviceWorker?.controller
    ? navigator.serviceWorker.ready.then((r) => r.showNotification(title, options))
    : Promise.reject();
  viaWorker.catch(() => {
    try {
      new Notification(title, options);
    } catch {
      // Sem service worker e sem notificação direta: fica só o alarme.
    }
  });
}
