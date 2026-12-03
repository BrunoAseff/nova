/**
 * Fase da lua de verdade, para a data da Nocturne. Conta o tempo desde uma lua nova de
 * referência (6/1/2000, 18:14 UTC) em meses sinódicos; o erro fica em poucas horas, o que
 * não muda o desenho nem o nome da fase.
 */
const SYNODIC_DAYS = 29.530588853;
const REFERENCE_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);

export interface MoonPhase {
  /** Idade no ciclo, de 0 (nova) a 1 (nova de novo); 0,5 é a cheia. */
  age: number;
  /** Fração iluminada do disco, de 0 a 1. */
  lit: number;
  waning: boolean;
  name: string;
}

const NAMES = [
  "New moon",
  "Waxing crescent",
  "First quarter",
  "Waxing gibbous",
  "Full moon",
  "Waning gibbous",
  "Last quarter",
  "Waning crescent",
] as const;

export function moonPhase(date: Date): MoonPhase {
  const days = (date.getTime() - REFERENCE_NEW_MOON) / 86_400_000;
  const age = (((days / SYNODIC_DAYS) % 1) + 1) % 1;
  const lit = (1 - Math.cos(2 * Math.PI * age)) / 2;
  // Oito nomes, cada um centrado na sua fase (a cheia vai de 7/16 a 9/16 do ciclo).
  const name = NAMES[Math.floor(age * 8 + 0.5) % 8] as string;
  return { age, lit, waning: age > 0.5, name };
}
