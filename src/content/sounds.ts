/**
 * Catálogos de sons. O estado guarda só o `id`; o arquivo sai daqui.
 * Os arquivos são gerados por `pnpm sounds` a partir dos originais em `media/sounds/`
 * (volume igualado, Opus em WebM e AAC de reserva).
 */
interface Sound {
  id: string;
  name: string;
}

export const ambientSounds = [
  { id: "rain", name: "Rain" },
  { id: "tropical", name: "Tropical Rain" },
  { id: "ocean-waves", name: "Ocean Waves" },
  { id: "beach", name: "Beach" },
  { id: "river", name: "River" },
  { id: "forest", name: "Forest" },
  { id: "fire", name: "Fireplace" },
  { id: "crowded-cafe", name: "Café" },
  { id: "underwater", name: "Underwater" },
  { id: "wind", name: "Wind & Snow" },
  { id: "space", name: "Space" },
  { id: "brown-noise", name: "Brown Noise" },
] as const satisfies readonly Sound[];

export const alarmSounds = [
  { id: "soft-bell", name: "Soft Bell" },
  { id: "achievement", name: "Achievement" },
  { id: "chimes", name: "Chimes" },
  { id: "bike-bell", name: "Bike Bell" },
  { id: "sleigh-bells", name: "Sleigh Bells" },
  { id: "gong", name: "Gong" },
  { id: "harp", name: "Harp" },
  { id: "rooster", name: "Rooster" },
] as const satisfies readonly Sound[];

export type AmbientSoundId = (typeof ambientSounds)[number]["id"];
export type AlarmSoundId = (typeof alarmSounds)[number]["id"];

export const ambientSoundIds = ambientSounds.map((s) => s.id) as [
  AmbientSoundId,
  ...AmbientSoundId[],
];
export const alarmSoundIds = alarmSounds.map((s) => s.id) as [AlarmSoundId, ...AlarmSoundId[]];

export const DEFAULT_AMBIENT_SOUND_ID: AmbientSoundId = "ocean-waves";
export const DEFAULT_ALARM_SOUND_ID: AlarmSoundId = "soft-bell";

const files = import.meta.glob<string>("../assets/sounds/*.{webm,m4a}", {
  eager: true,
  query: "?url",
  import: "default",
});

/** Opus em WebM onde der (menor e melhor); AAC no Safari que não toca WebM. */
let format: "webm" | "m4a" | undefined;
function preferredFormat() {
  format ??=
    typeof Audio !== "undefined" && new Audio().canPlayType('audio/webm; codecs="opus"') !== ""
      ? "webm"
      : "m4a";
  return format;
}

export function getSoundSrc(sounds: readonly Sound[], id: string): string | undefined {
  if (!sounds.some((s) => s.id === id)) return undefined;
  const name = sounds === (alarmSounds as readonly Sound[]) ? `alarm-${id}` : id;
  return files[`../assets/sounds/${name}.${preferredFormat()}`];
}
