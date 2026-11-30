import { cn } from "@/lib/utils";

/**
 * Lua (Nocturne): a fase do pomodoro como fase da lua. No foco ela cresce, da lua nova à
 * cheia; na pausa ela mingua de volta. A parte apagada fica como um disco de tinta fraca
 * com contorno, para a lua nova (o começo) ainda ser uma forma, e não um vazio.
 *
 * Desenhada em 100 × 100: a borda iluminada é meio círculo, e o terminador é meia elipse
 * cuja largura vai de r (lua nova) a 0 (quarto) e volta a r (cheia), do outro lado.
 */
const C = 50;
const R = 46;

function litPath(fraction: number) {
  const f = Math.min(1, Math.max(0, fraction));
  if (f <= 0.001) return "";
  if (f >= 0.999)
    return `M${C},${C - R} A${R},${R} 0 1 1 ${C},${C + R} A${R},${R} 0 1 1 ${C},${C - R}Z`;
  const rx = Math.abs(1 - 2 * f) * R;
  // Do pólo de baixo ao de cima: pela direita (crescente) ou pela esquerda (gibosa).
  const sweep = f < 0.5 ? 0 : 1;
  return `M${C},${C - R} A${R},${R} 0 0 1 ${C},${C + R} A${rx.toFixed(2)},${R} 0 0 ${sweep} ${C},${C - R}Z`;
}

export function Moon({
  lit,
  waning = false,
  className,
  style,
}: {
  /** Fração iluminada, de 0 (nova) a 1 (cheia). */
  lit: number;
  /** Minguante: a luz fica do lado esquerdo. */
  waning?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const d = litPath(lit);
  return (
    <svg viewBox="0 0 100 100" className={cn("moon", className)} style={style} aria-hidden="true">
      <circle className="moon-dark" cx={C} cy={C} r={R} />
      {d && (
        <path
          className="moon-lit"
          d={d}
          transform={waning ? `translate(100 0) scale(-1 1)` : undefined}
        />
      )}
      <circle className="moon-rim" cx={C} cy={C} r={R} />
    </svg>
  );
}
