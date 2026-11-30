import { flushSync } from "react-dom";
import { type AtmosphereId, getAtmosphere, loadAtmosphereFonts } from "@/content/atmospheres";
import { usePreferencesStore } from "@/stores/preferences";

/** Quanto esperar pelas fontes antes de trocar mesmo assim. */
const FONT_WAIT_MS = 1200;

let latest: AtmosphereId | null = null;

/**
 * Troca a atmosfera com um crossfade da tela inteira (View Transitions), como o tema.
 * Antes baixa as fontes da nova, para a imagem que entra já vir com a letra certa. Sem
 * suporte, ou com "reduzir movimento", troca direto.
 */
export async function changeAtmosphere(id: AtmosphereId) {
  latest = id;
  if (usePreferencesStore.getState().atmosphere === id) return;

  await Promise.race([
    loadAtmosphereFonts(getAtmosphere(id)),
    new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS)),
  ]);
  // Outra escolha chegou enquanto as fontes desta baixavam: vale a última.
  if (latest !== id) return;

  const apply = () => {
    flushSync(() => usePreferencesStore.getState().setAtmosphere(id));
    document.documentElement.dataset.atmosphere = id;
  };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion && "startViewTransition" in document) document.startViewTransition(apply);
  else apply();
}
