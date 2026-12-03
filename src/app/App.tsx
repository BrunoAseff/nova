import { lazy, Suspense, useEffect } from "react";
import { getAtmosphere, loadAtmosphereFonts } from "@/content/atmospheres";
import { usePomodoroScheduler } from "@/features/pomodoro/hooks";
import { useImmersiveExit, useScreenWakeLock } from "@/lib/immersive";
import { setMotionCharacter } from "@/lib/motion";
import { applyTheme } from "@/lib/theme";
import { useAttentionStore } from "@/stores/attention";
import { usePreferencesStore } from "@/stores/preferences";
import { ArrangeBar } from "./ArrangeBar";
import { Dock } from "./Dock";
import { ImmersiveHint } from "./ImmersiveHint";
import { Scene } from "./Scene";
import { Stage } from "./Stage";
import { useAttention } from "./useAttention";
import { useShortcuts } from "./useShortcuts";

// O painel (e os seletores de fundo e atmosfera) só é preciso quando a pessoa abre: sai
// do pacote principal e chega logo depois da primeira pintura, antes de alguém clicar.
const SettingsPanel = lazy(() =>
  import("./SettingsPanel").then((m) => ({ default: m.SettingsPanel })),
);

/**
 * Camadas (fundamentos de design, seção 5):
 * L0 Scene · L1/L2 Stage (ambiente e instrumentos) · L3 Dock · L4 SettingsPanel.
 */
export function App() {
  const theme = usePreferencesStore((s) => s.theme);
  const atmosphere = usePreferencesStore((s) => s.atmosphere);
  const reduceTransparency = usePreferencesStore((s) => s.reduceTransparency);
  const attention = useAttentionStore((s) => s.attention);

  // O caráter do movimento vem da atmosfera; definido antes de os filhos renderizarem,
  // para as animações desta renderização já saírem com ele.
  setMotionCharacter(getAtmosphere(atmosphere).motion);

  // Normalmente as fontes já vieram antes da troca (lib/atmosphere.ts); isto cobre a troca
  // feita em outra aba.
  useEffect(() => {
    void loadAtmosphereFonts(getAtmosphere(atmosphere));
  }, [atmosphere]);

  usePomodoroScheduler();
  useAttention();
  useShortcuts();
  useImmersiveExit();
  useScreenWakeLock();

  useEffect(() => applyTheme(theme), [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.atmosphere = atmosphere;
    // Uma logo por atmosfera: o favicon troca junto (e segue o tema do navegador por dentro).
    document
      .querySelector<HTMLLinkElement>('link[rel="icon"]')
      ?.setAttribute("href", `/logo/${atmosphere}.svg`);
    root.dataset.attention = attention;
    if (reduceTransparency) root.dataset.transparency = "reduced";
    else delete root.dataset.transparency;
  }, [atmosphere, attention, reduceTransparency]);

  return (
    // `clip`, não `hidden`: hidden ainda deixa o navegador rolar o <main> ao focar algo
    // perto da borda (a caixa de um widget preso à direita passa da tela), e o app inteiro
    // escorregava para o lado.
    <main className="relative h-dvh w-full overflow-clip">
      <Scene />
      <Stage />
      <ArrangeBar />
      <Dock />
      <ImmersiveHint />
      <Suspense fallback={null}>
        <SettingsPanel />
      </Suspense>
    </main>
  );
}
