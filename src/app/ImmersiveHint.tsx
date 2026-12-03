import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { calm } from "@/lib/motion";
import { useTouch } from "@/lib/useLayoutMode";
import { useAttentionStore } from "@/stores/attention";

/** Quanto o aviso fica na tela ao entrar no modo imersivo. */
const SHOW_MS = 2600;

/**
 * Ao esconder os controles, diz uma vez como trazê-los de volta, onde o dock estava, e
 * some sozinho. Sem isso, quem esconde sem querer fica sem saída.
 */
export function ImmersiveHint() {
  const immersive = useAttentionStore((s) => s.immersive);
  const touch = useTouch();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!immersive) return setShow(false);
    setShow(true);
    const timer = window.setTimeout(() => setShow(false), SHOW_MS);
    return () => window.clearTimeout(timer);
  }, [immersive]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={calm}
          className="glass pointer-events-none absolute inset-x-0 bottom-[clamp(1rem,3vh,2rem)] z-20 mx-auto w-fit rounded-ui-control px-4 py-2.5 text-[0.875rem] text-ink-2"
        >
          {touch
            ? "Tap anywhere to bring the controls back"
            : "Click or press Esc to bring the controls back"}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
