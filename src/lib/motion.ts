import type { Transition } from "motion/react";
import type { MotionCharacter } from "@/content/atmospheres";

/**
 * Movimento do Nova (P5: lento, com propósito, sem overshoot).
 * Tudo que aparece ou some passa por aqui, para o app inteiro se mover do mesmo jeito.
 *
 * Cada atmosfera tem um caráter (fundamentos de design, seção 6): a Haze é fluida (com
 * desfoque), a Étude é seca (curta, sem desfoque) e a Nocturne é quieta (só esmaece, e
 * um pouco mais devagar: de noite nada chega com pressa). Os valores abaixo são lidos na hora (getters), então a troca de
 * atmosfera vale para o que for animado dali em diante.
 */
let character: MotionCharacter = "fluid";

/** Chamado pelo App, antes de renderizar, quando a atmosfera muda. */
export function setMotionCharacter(next: MotionCharacter) {
  character = next;
}

const TIME: Record<MotionCharacter, number> = { fluid: 1, dry: 0.7, still: 1.15 };
const BLUR: Record<MotionCharacter, number> = { fluid: 4, dry: 0, still: 0 };

export const ease = {
  /** Entradas e mudanças de estado: começa rápido e pousa devagar. */
  out: [0.22, 1, 0.36, 1],
  /** Elementos que já estão na tela e mudam de lugar. */
  inOut: [0.65, 0, 0.35, 1],
} as const;

export const duration = {
  /** Hover, pressionar, toggles. */
  get quick() {
    return 0.18 * TIME[character];
  },
  /** Painéis, popovers, conteúdo que entra. */
  get base() {
    return 0.32 * TIME[character];
  },
  /** Camadas inteiras (dock aparecendo, troca de espaço). */
  get calm() {
    return 0.6 * TIME[character];
  },
};

/** Mola sem quique, para indicadores que deslizam (aba ativa, toggle). */
export const glide: Transition = { type: "spring", stiffness: 420, damping: 40, mass: 0.9 };

export const enter: Transition = {
  get duration() {
    return duration.base;
  },
  ease: ease.out,
};
export const calm: Transition = {
  get duration() {
    return duration.calm;
  },
  ease: ease.out,
};

/** Desfoque das entradas e saídas, em px (zero nas atmosferas secas e quietas). */
export function blurOf(scale = 1) {
  return `blur(${BLUR[character] * scale}px)`;
}

/** Conteúdo que aparece dentro de um painel: altura, opacidade e (na Haze) um leve desfoque. */
export const reveal = {
  get initial() {
    return { opacity: 0, height: 0, filter: blurOf() };
  },
  animate: { opacity: 1, height: "auto", filter: "blur(0px)" },
  get exit() {
    return { opacity: 0, height: 0, filter: blurOf() };
  },
  transition: enter,
};
