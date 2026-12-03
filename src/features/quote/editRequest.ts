import { create } from "zustand";

/**
 * O painel pede para editar uma frase na tela: a frase escolhida na lista (id) ou uma
 * nova em branco (null). As frases se escrevem onde aparecem; o painel só leva até lá.
 * O widget atende o pedido e o limpa.
 */
interface PhraseEditRequest {
  request: { id: string | null } | null;
  ask: (id: string | null) => void;
  clear: () => void;
}

export const usePhraseEditRequest = create<PhraseEditRequest>()((set) => ({
  request: null,
  ask: (id) => set({ request: { id } }),
  clear: () => set({ request: null }),
}));
