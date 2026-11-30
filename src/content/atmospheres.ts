/**
 * Atmosferas: cada uma muda material, tipografia, forma e movimento, não só a cor
 * (fundamentos de design, seção 6). Os tokens ficam em `styles/atmospheres.css`; aqui
 * ficam o nome, o caráter do movimento, a forma do pomodoro e as fontes, carregadas só
 * quando a atmosfera é escolhida (ou quando o seletor mostra as prévias).
 *
 * Nenhuma atmosfera mexe na foto além de escurecer no tema escuro, nem no lugar dos
 * widgets: o layout é da pessoa.
 */

/** Como a atmosfera se move: fluido (desfoque e escala), seco (curto), quieto (só esmaece, devagar). */
export type MotionCharacter = "fluid" | "dry" | "still";

/**
 * Forma do pomodoro: o cartão centrado (números grandes), a página com a lua (Nocturne: a
 * fase do ciclo é a fase da lua) ou a sessão de estudo (assunto, disco).
 */
export type InstrumentForm = "card" | "moon" | "session";

/**
 * Forma da respiração: sempre uma bolha que cresce e encolhe. Na Haze e na Étude, sozinha
 * (no material de cada uma); na Nocturne, entre duas órbitas finas, o fôlego vazio e o cheio.
 */
export type BreathForm = "orb" | "orbit";

export interface Atmosphere {
  id: string;
  name: string;
  motion: MotionCharacter;
  instrument: InstrumentForm;
  breath: BreathForm;
  /** Mostra a semana do ano ao lado da data (Étude: semanas de aula, prazos). */
  week?: boolean;
  /** Mostra a lua de hoje ao lado da data (Nocturne). */
  moon?: boolean;
  /** Mostra a régua do dia embaixo da data (Étude). */
  ruler?: boolean;
  /** A citação como nota de rodapé, com chamada e fonte (Étude). */
  footnote?: boolean;
  /** Registra as fontes próprias (a Figtree da interface já vem sempre). */
  fonts?: () => Promise<unknown>;
  /** Faces para baixar antes de trocar, para a transição não mostrar a fonte trocando. */
  faces?: readonly string[];
}

const haze: Atmosphere = {
  id: "haze",
  name: "Haze",
  motion: "fluid",
  instrument: "card",
  breath: "orb",
};

const nocturne: Atmosphere = {
  id: "nocturne",
  name: "Nocturne",
  motion: "still",
  instrument: "moon",
  breath: "orbit",
  moon: true,
  fonts: () =>
    Promise.all([
      import("@fontsource-variable/eb-garamond/wght.css"),
      import("@fontsource-variable/eb-garamond/wght-italic.css"),
      import("@fontsource-variable/inter-tight"),
    ]),
  faces: [
    '400 1em "EB Garamond Variable"',
    'italic 400 1em "EB Garamond Variable"',
    '400 1em "Inter Tight Variable"',
  ],
};

const etude: Atmosphere = {
  id: "etude",
  name: "Étude",
  motion: "dry",
  instrument: "session",
  breath: "orb",
  week: true,
  ruler: true,
  footnote: true,
  fonts: () => import("@fontsource-variable/schibsted-grotesk"),
  faces: ['480 1em "Schibsted Grotesk Variable"', '600 1em "Schibsted Grotesk Variable"'],
};

export const atmospheres: readonly Atmosphere[] = [haze, nocturne, etude];

export type AtmosphereId = string;
export const atmosphereIds = atmospheres.map((a) => a.id) as [AtmosphereId, ...AtmosphereId[]];
export const DEFAULT_ATMOSPHERE: AtmosphereId = "haze";

export function getAtmosphere(id: string): Atmosphere {
  return atmospheres.find((a) => a.id === id) ?? haze;
}

/** Registra e baixa as fontes da atmosfera. Resolve mesmo se a rede falhar (a troca não trava). */
export async function loadAtmosphereFonts(atmosphere: Atmosphere): Promise<void> {
  try {
    await atmosphere.fonts?.();
    await Promise.all((atmosphere.faces ?? []).map((face) => document.fonts.load(face)));
  } catch {
    // Sem a fonte, o navegador usa a reserva da pilha; a troca segue.
  }
}
