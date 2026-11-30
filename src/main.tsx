import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/app/App";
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
const fonts = loadAtmosphereFonts(getAtmosphere(usePreferencesStore.getState().atmosphere));
void Promise.race([fonts, new Promise((resolve) => setTimeout(resolve, 500))]).then(() =>
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
);
