import { useRef } from "react";
import { getAtmosphere } from "@/content/atmospheres";
import { quoteOfTheDay } from "@/content/quotes";
import { useSceneTone } from "@/lib/sceneTone";
import { cn } from "@/lib/utils";
import { sized } from "@/lib/widgetSize";
import { usePreferencesStore } from "@/stores/preferences";

export const QUOTE_TEXT = {
  // `--fit` só existe no celular: lá a citação nunca passa da largura da coluna.
  maxWidth: `min(var(--fit, 100vw), ${sized("22rem", "26rem", "34rem")})`,
  fontSize: sized("1.125rem", "1.375rem", "1.875rem"),
};

/** A citação do dia. Tamanho de leitura (lido quando se olha), não de display. */
export function QuoteFigure({ align }: { align: "start" | "end" | "center" }) {
  const quote = quoteOfTheDay();
  const footnote = getAtmosphere(usePreferencesStore((s) => s.atmosphere)).footnote;
  const ref = useRef<HTMLElement>(null);
  useSceneTone(ref);
  return (
    <figure
      ref={ref}
      style={QUOTE_TEXT}
      className={cn(
        "quote on-scene fade",
        align === "end" && "text-right",
        align === "center" && "text-center",
      )}
    >
      <blockquote className="font-display leading-snug font-normal tracking-[-0.01em] text-balance">
        “{quote.text}”
        {footnote && (
          <sup className="quote-call" aria-hidden="true">
            1
          </sup>
        )}
      </blockquote>
      <figcaption className="quote-author mt-3 text-[0.9375rem] font-medium text-scene-ink-soft">
        {footnote && (
          <sup className="quote-call" aria-hidden="true">
            1
          </sup>
        )}
        {quote.author}
      </figcaption>
    </figure>
  );
}
