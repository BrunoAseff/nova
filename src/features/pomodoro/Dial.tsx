import { cn } from "@/lib/utils";

/**
 * Disco de tempo (Étude): o que falta aparece como área, como nos timers de sala de aula.
 * O disco inteiro é a fase; a fatia some no sentido anti-horário até o zero, no topo, e o
 * ponteiro marca na escala quantos minutos faltam. Desenhado em 200 × 200 e escalado.
 *
 * A fatia é um círculo de traço grosso (raio r/2, traço r) cortado pelo dasharray, e o
 * ponteiro gira com `transform`: os dois andam por transição de CSS, em linha reta a
 * cada segundo, sem recalcular caminho.
 */
const R = 74;
const C = 100;

function scale(minutes: number) {
  // Escala legível em qualquer duração: pausas curtas numeram cada minuto (com meia marca
  // entre eles); até meia hora, marca por minuto e número a cada cinco.
  const minor = minutes <= 10 ? 0.5 : minutes <= 30 ? 1 : minutes <= 60 ? 2 : 5;
  const major = minutes <= 10 ? 1 : minutes <= 30 ? 5 : minutes <= 60 ? 10 : 15;
  return { minor, major };
}

export function Dial({
  remaining,
  minutes,
  className,
  style,
}: {
  /** Fração que falta, de 0 a 1. */
  remaining: number;
  /** Duração da fase, para a escala. */
  minutes: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const { minor, major } = scale(minutes);
  const ticks: { m: number; major: boolean }[] = [];
  for (let m = 0; m < minutes; m += minor) ticks.push({ m, major: m % major === 0 });
  const labels = ticks.filter((t) => t.major).map((t) => t.m);
  const angle = (m: number) => (m / minutes) * Math.PI * 2 - Math.PI / 2;
  const fraction = Math.min(1, Math.max(0, remaining));

  return (
    <svg
      viewBox="0 0 200 200"
      className={cn("dial overflow-visible", className)}
      style={style}
      aria-hidden="true"
    >
      <circle className="dial-face" cx={C} cy={C} r={R} />
      <circle
        className="dial-wedge"
        cx={C}
        cy={C}
        r={R / 2}
        pathLength={1}
        strokeWidth={R}
        strokeDasharray={`${fraction} 1`}
        transform={`rotate(-90 ${C} ${C})`}
      />
      {ticks.map(({ m, major: isMajor }) => {
        const a = angle(m);
        const r1 = isMajor ? 79 : 81;
        return (
          <line
            key={m}
            className={isMajor ? "dial-tick dial-tick-major" : "dial-tick"}
            x1={C + Math.cos(a) * r1}
            y1={C + Math.sin(a) * r1}
            x2={C + Math.cos(a) * 86}
            y2={C + Math.sin(a) * 86}
          />
        );
      })}
      {labels.map((m) => {
        const a = angle(m);
        return (
          <text
            key={m}
            className="dial-label"
            x={C + Math.cos(a) * 97}
            y={C + Math.sin(a) * 97}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {m}
          </text>
        );
      })}
      <g className="dial-hand" style={{ transform: `rotate(${fraction * 360}deg)` }}>
        <line x1={C} y1={C} x2={C} y2={C - R} />
      </g>
      <circle className="dial-hub" cx={C} cy={C} r={4.5} />
    </svg>
  );
}
