import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/app/App";
import { ErrorBoundary, NotFound } from "@/app/states/screens";
import { getAtmosphere, loadAtmosphereFonts } from "@/content/atmospheres";
import { startAmbientEngine } from "@/lib/audio/ambient";
import "@fontsource-variable/figtree";
import "@/styles/globals.css";
import { usePreferencesStore } from "@/stores/preferences";

startAmbientEngine();

const root = document.getElementById("root");
if (!root) throw new Error("#root não encontrado");

// A atmosfera salva pode ter fontes próprias: espera um instante por elas, para a primeira
// pintura não sair com a letra de reserva e trocar logo depois.
const preferences = usePreferencesStore.getState();
const fonts = loadAtmosphereFonts(getAtmosphere(preferences.atmosphere));
// Tema e atmosfera já no <html> antes da primeira pintura: as telas de estado (página não
// encontrada, erro) não montam o App, que é quem os mantém depois.
document.documentElement.dataset.theme = preferences.theme;
document.documentElement.dataset.atmosphere = preferences.atmosphere;

/** Só no desenvolvimento: `?crash` quebra a renderização, para ver a tela de erro. */
function CrashTest(): never {
  throw new Error("Teste da tela de erro (?crash)");
}
const crashTest = import.meta.env.DEV && new URLSearchParams(location.search).has("crash");
void Promise.race([fonts, new Promise((resolve) => setTimeout(resolve, 500))]).then(() =>
  createRoot(root).render(
    <StrictMode>
      <ErrorBoundary>
        {crashTest ? <CrashTest /> : location.pathname === "/" ? <App /> : <NotFound />}
      </ErrorBoundary>
    </StrictMode>,
  ),
);

// Instalável e offline (PWA). Só no build: no dev o cache atrapalharia o HMR.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
