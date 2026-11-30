import { cn } from "@/lib/utils";

/**
 * Régua do dia (Étude): as 24 horas como a régua da duração do foco no painel, com uma
 * marca a cada hora, número a cada seis, e o agora como o traço verde da luminária.
 */
const HOURS = Array.from({ length: 25 }, (_, h) => h);

export function DayRuler({
  now,
  className,
  style,
}: {
  now: Date;
  className?: string;
  style?: React.CSSProperties;
}) {
  const at = (now.getHours() + now.getMinutes() / 60) / 24;
  return (
    <div className={cn("day-ruler relative", className)} style={style} aria-hidden="true">
      <span className="day-ruler-past" style={{ width: `${at * 100}%` }} />
      {HOURS.map((h) => (
        <span
          key={h}
          className={cn("day-ruler-tick", h % 6 === 0 && "day-ruler-major")}
          style={{ left: `${(h / 24) * 100}%` }}
        />
      ))}
      {/* O número some quando o agora passa por cima dele, para não brigarem. */}
      {[6, 12, 18].map((h) => (
        <span
          key={h}
          className="day-ruler-label"
          style={{
            left: `${(h / 24) * 100}%`,
            opacity: Math.abs(at * 24 - h) < 0.9 ? 0 : undefined,
          }}
        >
          {h}
        </span>
      ))}
      <span className="day-ruler-now" style={{ left: `${at * 100}%` }} />
    </div>
  );
}
