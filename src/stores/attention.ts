import { create } from "zustand";

/**
 * Estado de atenção (runtime, nunca persistido). Ver fundamentos de design, seção 5.
 * - rest: ninguém mexe. Só cena, ambiente e instrumentos recolhidos.
 * - active: mouse, teclado ou toque recentes. Controles e instrumentos completos.
 * - configuring: um painel está aberto, ou o palco está sendo arranjado.
 *
 * O modo imersivo prende em "rest": mexer o mouse não traz os controles de volta, só um
 * gesto de propósito (clique, toque ou Esc). Ver `lib/immersive.ts`.
 */
export type Attention = "rest" | "active" | "configuring";

interface AttentionState {
  attention: Attention;
  panelOpen: boolean;
  /** Modo de arranjar: os widgets viram arrastáveis sobre uma grade. */
  arranging: boolean;
  /** Controles escondidos até um gesto de propósito (e tela cheia, onde houver). */
  immersive: boolean;
  setAttention: (attention: Exclude<Attention, "configuring">) => void;
  setPanelOpen: (open: boolean) => void;
  setArranging: (arranging: boolean) => void;
  setImmersive: (immersive: boolean) => void;
}

export const useAttentionStore = create<AttentionState>()((set) => ({
  attention: "active",
  panelOpen: false,
  arranging: false,
  immersive: false,
  setAttention: (attention) =>
    set((s) => (s.panelOpen || s.arranging || s.immersive ? s : { attention })),
  // Abrir o painel ou arranjar sai do modo imersivo: são gestos de propósito.
  setPanelOpen: (panelOpen) =>
    set((s) => ({
      panelOpen,
      immersive: panelOpen ? false : s.immersive,
      attention: panelOpen || s.arranging ? "configuring" : "active",
    })),
  setArranging: (arranging) =>
    set((s) => ({
      arranging,
      immersive: arranging ? false : s.immersive,
      attention: arranging || s.panelOpen ? "configuring" : "active",
    })),
  setImmersive: (immersive) =>
    set((s) =>
      s.panelOpen || s.arranging ? s : { immersive, attention: immersive ? "rest" : "active" },
    ),
}));

// Em dev, editar um store recarrega a página: o HMR criaria uma segunda cópia do store
// e partes do app continuariam ligadas à antiga.
import.meta.hot?.accept(() => window.location.reload());
