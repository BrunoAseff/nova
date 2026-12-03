import {
  AudioWaveform,
  Bell,
  Bike,
  BookOpen,
  CircleDot,
  CloudRain,
  Coffee,
  Droplets,
  Fish,
  Flame,
  Gamepad2,
  House,
  Leaf,
  type LucideIcon,
  Moon,
  Music,
  Orbit,
  Shell,
  Snowflake,
  Sprout,
  Sun,
  Sunrise,
  Target,
  TreePalm,
  Trees,
  Trophy,
  Waves,
  Wind,
} from "lucide-react";
import type { AlarmSoundId, AmbientSoundId } from "./sounds";
import type { SpaceIcon } from "./space-icons";

/**
 * Ícones provisórios (Lucide). A biblioteca própria vem da skill generate-icons, quando
 * o visual estiver aprovado; trocar aqui troca no app inteiro.
 */
export const SPACE_ICON: Record<SpaceIcon, LucideIcon> = {
  home: House,
  focus: Target,
  relax: Leaf,
  book: BookOpen,
  coffee: Coffee,
  leaf: Sprout,
  moon: Moon,
  sun: Sun,
};

export const SOUND_ICON: Record<AmbientSoundId, LucideIcon> = {
  rain: CloudRain,
  tropical: TreePalm,
  "ocean-waves": Waves,
  beach: Shell,
  river: Droplets,
  forest: Trees,
  fire: Flame,
  "crowded-cafe": Coffee,
  underwater: Fish,
  wind: Wind,
  space: Orbit,
  "brown-noise": AudioWaveform,
};

export const ALARM_ICON: Record<AlarmSoundId, LucideIcon> = {
  "soft-bell": Bell,
  achievement: Trophy,
  chimes: Gamepad2,
  "bike-bell": Bike,
  "sleigh-bells": Snowflake,
  gong: CircleDot,
  harp: Music,
  rooster: Sunrise,
};
