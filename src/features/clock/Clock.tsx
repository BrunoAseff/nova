import { useRef } from "react";
import { getAtmosphere } from "@/content/atmospheres";
import { Moon } from "@/features/pomodoro/Moon";
import { moonPhase } from "@/lib/moonPhase";
import { useSceneTone } from "@/lib/sceneTone";
import { useNow } from "@/lib/useNow";
import { cn } from "@/lib/utils";
import { sized } from "@/lib/widgetSize";
import { usePreferencesStore } from "@/stores/preferences";
import { DayRuler } from "./DayRuler";

/** L1 · Ambiente. Texto direto na cena; o grande é lido do outro lado da mesa. */
// No celular, nunca mais largo que a coluna (`--fit` só existe lá).
const TIME = {
  fontSize: `min(${sized("3.5rem", "clamp(4.5rem,8vw,7.5rem)", "clamp(7rem,15vw,15rem)")}, calc(var(--fit, 100vw) * 0.34))`,
};
const RULER = {
  width: sized("11rem", "15rem", "22rem"),
  marginTop: sized("0.75rem", "0.875rem", "1.25rem"),
};
const DATE = {
  fontSize: sized("0.9375rem", "1rem", "1.125rem"),
  marginTop: sized("0.5rem", "0.75rem", "1.25rem"),
  lineHeight: 1.5,
};

/** Semana do ano (ISO 8601: começa na segunda; a semana 1 tem a primeira quinta-feira). */
export function isoWeek(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
}

export function Clock({
  format,
  align,
}: {
  format: "12h" | "24h";
  align: "start" | "center" | "end";
}) {
  const now = useNow();
  const { week, moon, ruler } = getAtmosphere(usePreferencesStore((s) => s.atmosphere));
  const ref = useRef<HTMLDivElement>(null);
  useSceneTone(ref);
  const time = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    hour12: format === "12h",
  })
    .format(now)
    .replace(/\s?[AP]M$/i, "");
  const date = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(now);

  return (
    <div
      ref={ref}
      className={cn(
        "clock on-scene fade flex flex-col",
        align === "center" && "items-center text-center",
        align === "end" && "items-end text-right",
        align === "start" && "items-start text-left",
      )}
    >
      <time dateTime={now.toISOString()} className="glance whitespace-nowrap" style={TIME}>
        {/* Os dois-pontos numa célula estreita, como no timer: em fontes com dois-pontos
            tabular (a da Étude) eles abririam um buraco no meio da hora. */}
        {time.split(/(:)/).map((part, i) =>
          part === ":" ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: posição fixa
            <span key={i} className="clock-colon">
              :
            </span>
          ) : (
            part
          ),
        )}
      </time>
      <p className="clock-date font-medium text-scene-ink-soft" style={DATE}>
        {date}
        {week && (
          <span className="clock-week ml-[0.6em] border-l border-current/40 pl-[0.6em]">
            Week {isoWeek(now)}
          </span>
        )}
        {moon && <TodayMoon now={now} />}
      </p>
      {ruler && <DayRuler now={now} style={RULER} />}
    </div>
  );
}

/** A lua de hoje, do tamanho da letra da data, com o nome da fase para leitores de tela. */
function TodayMoon({ now }: { now: Date }) {
  const phase = moonPhase(now);
  return (
    <span className="clock-moon" title={phase.name}>
      <Moon lit={phase.lit} waning={phase.waning} />
      <span className="sr-only">, {phase.name.toLowerCase()}</span>
    </span>
  );
}
