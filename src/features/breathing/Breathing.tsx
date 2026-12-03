import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { getAtmosphere } from "@/content/atmospheres";
import { type BreathStep, breathingTechniques } from "@/content/breathing";
import { blurOf, duration, ease } from "@/lib/motion";
import { useSceneTone } from "@/lib/sceneTone";
import { cn } from "@/lib/utils";
import { sized } from "@/lib/widgetSize";
import { usePreferencesStore } from "@/stores/preferences";
import type { Space } from "@/stores/spaces";

const KIND_LABEL: Record<BreathStep["kind"], string> = {
  in: "Breathe in",
  hold: "Hold",
  out: "Breathe out",
};

/**
 * L2 · Instrumento. A única coisa que se move o tempo todo, porque o movimento é o
 * conteúdo (P5): o orbe cresce ao inspirar, para ao segurar e encolhe ao expirar,
 * na duração exata de cada etapa.
 *
 * Na Nocturne a bolha respira entre duas órbitas finas: o fôlego vazio e o cheio.
 */
const ORB_SIZE = sized("11rem", "15rem", "min(24rem,42vh)");
// `--fit` só existe no celular: lá o orbe nunca passa da largura da coluna.
const ORB = { width: `min(var(--fit, 100vw), ${ORB_SIZE})`, aspectRatio: "1" };

export function Breathing({
  technique,
}: {
  technique: Space["widgets"]["breathing"]["technique"];
}) {
  const current = breathingTechniques.find((t) => t.id === technique) ?? breathingTechniques[0];
  const steps: readonly BreathStep[] = current.steps;
  const reduced = useReducedMotion();
  const form = getAtmosphere(usePreferencesStore((s) => s.atmosphere)).breath;
  const dial = useRef<HTMLDivElement>(null);
  useSceneTone(dial);
  const [index, setIndex] = useState(0);
  const label = useRef<HTMLParagraphElement>(null);
  useSceneTone(label);
  const [left, setLeft] = useState(steps[0]?.seconds ?? 4);
  const step = steps[index] ?? steps[0];

  // biome-ignore lint/correctness/useExhaustiveDependencies: reinicia ao trocar de técnica
  useEffect(() => {
    setIndex(0);
    setLeft(steps[0]?.seconds ?? 4);
  }, [technique]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (left > 1) return setLeft(left - 1);
      const next = (index + 1) % steps.length;
      setIndex(next);
      setLeft(steps[next]?.seconds ?? 4);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [left, index, steps]);

  if (!step) return null;
  const previous = steps[(index - 1 + steps.length) % steps.length];
  const expanded = step.kind === "in" || (step.kind === "hold" && previous?.kind === "in");
  // Tamanho vazio. Na órbita, o disco vazio encosta na órbita de dentro (52% do todo).
  const empty = form === "orbit" ? 0.47 : 0.58;

  return (
    <section aria-label="Breathing exercise" className="breathing flex flex-col items-center gap-7">
      <div
        ref={dial}
        className={cn("relative grid place-items-center", form !== "orb" && "breath-dial on-scene")}
        style={ORB}
      >
        {/* As duas órbitas: o fôlego cheio (fora) e o vazio (dentro). O disco vai de uma à outra. */}
        {form === "orbit" && (
          <>
            <span aria-hidden="true" className="breath-orbit fade absolute inset-0 rounded-full" />
            <span
              aria-hidden="true"
              className="breath-orbit breath-orbit-inner fade absolute inset-[26%] rounded-full"
            />
          </>
        )}
        <motion.div
          aria-hidden="true"
          className={cn(
            "breath-orb fade absolute rounded-full",
            form === "orbit" ? "inset-[6%]" : "inset-0",
          )}
          // A bolha nasce vazia: a primeira inspiração cresce de verdade (antes ela já
          // começava cheia e ficava parada a inspiração e a pausa inteiras, ~8s).
          initial={{ scale: reduced ? 1 : empty }}
          animate={{
            scale: reduced ? 1 : expanded ? 1 : empty,
          }}
          transition={{
            duration: step.kind === "hold" ? 0.4 : step.seconds,
            ease: [0.37, 0, 0.63, 1],
          }}
        />
        <div className="breath-text fade relative flex flex-col items-center gap-1 text-ink">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={`${index}-${step.kind}`}
              initial={{ opacity: 0, filter: blurOf(1.5) }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: blurOf(1.5) }}
              transition={{ duration: duration.calm, ease: ease.out }}
              className="breath-step text-lg font-medium"
              aria-live="polite"
            >
              {step.label ?? KIND_LABEL[step.kind]}
            </motion.span>
          </AnimatePresence>
          <span
            className="breath-count glance text-base text-ink-2 tabular-nums"
            aria-hidden="true"
          >
            {left}
          </span>
        </div>
      </div>
      <p ref={label} className="breathing-label on-scene fade text-[0.9375rem] font-medium">
        {current.name}
      </p>
    </section>
  );
}
