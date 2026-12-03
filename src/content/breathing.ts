export type BreathStep = { kind: "in" | "hold" | "out"; seconds: number; label?: string };

/**
 * Técnicas de respiração e o ritmo de cada uma (um ciclo; o widget repete). No painel, cada
 * uma mostra o nome curto e o pra quê (`purpose`), numa palavra.
 */
export const breathingTechniques = [
  {
    id: "box",
    name: "Box breathing",
    short: "Box",
    purpose: "Steady",
    steps: [
      { kind: "in", seconds: 4 },
      { kind: "hold", seconds: 4 },
      { kind: "out", seconds: 4 },
      { kind: "hold", seconds: 4 },
    ],
  },
  {
    id: "4-7-8",
    name: "4-7-8",
    short: "4-7-8",
    purpose: "Sleep",
    steps: [
      { kind: "in", seconds: 4 },
      { kind: "hold", seconds: 7 },
      { kind: "out", seconds: 8 },
    ],
  },
  {
    id: "alternate-nostril",
    name: "Alternate nostril",
    short: "Nostril",
    purpose: "Balance",
    steps: [
      { kind: "in", seconds: 4, label: "Breathe in, left" },
      { kind: "out", seconds: 4, label: "Breathe out, right" },
      { kind: "in", seconds: 4, label: "Breathe in, right" },
      { kind: "out", seconds: 4, label: "Breathe out, left" },
    ],
  },
  {
    id: "wim-hof",
    name: "Wim Hof",
    short: "Wim Hof",
    purpose: "Energy",
    steps: [
      { kind: "in", seconds: 2 },
      { kind: "out", seconds: 2 },
    ],
  },
] as const satisfies readonly {
  id: string;
  name: string;
  short: string;
  purpose: string;
  steps: readonly BreathStep[];
}[];

export type BreathingTechniqueId = (typeof breathingTechniques)[number]["id"];

export const breathingTechniqueIds = breathingTechniques.map((t) => t.id) as [
  BreathingTechniqueId,
  ...BreathingTechniqueId[],
];
