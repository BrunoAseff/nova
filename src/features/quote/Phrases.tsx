import { PopoverAnchor } from "@radix-ui/react-popover";
import { ArrowRight, Pencil, Plus } from "lucide-react";
import { AnimatePresence, type HTMLMotionProps, motion } from "motion/react";
import { forwardRef, useEffect, useRef, useState } from "react";
import { Popover, PopoverContent } from "@/components/arc/popover/popover";
import { Tooltip } from "@/components/arc/tooltip/tooltip";
import { AutoHeight } from "@/components/ui/AutoHeight";
import { Sheet } from "@/components/ui/Sheet";
import { REMINDER_TYPE_LABEL } from "@/content/reminders";
import { blurOf, duration, ease } from "@/lib/motion";
import { useSceneTone } from "@/lib/sceneTone";
import { useLayoutMode, useTouch } from "@/lib/useLayoutMode";
import { cn } from "@/lib/utils";
import { useAttentionStore } from "@/stores/attention";
import { usePomodoroStore } from "@/stores/pomodoro";
import { useRemindersStore } from "@/stores/reminders";
import { usePhraseEditRequest } from "./editRequest";
import { PhraseEditor } from "./PhraseEditor";
import { QUOTE_TEXT, QuoteFigure } from "./QuoteFigure";

/** Sem pomodoro mudando de fase, a frase troca sozinha a cada 10 minutos. */
const ROTATE_EVERY_MS = 10 * 60 * 1000;

/** Botões que só aparecem no hover: a opacidade é a do próprio vidro (`--self-fade`). */
const REVEAL =
  "[transition:--self-fade_300ms,color_150ms] group-hover/reminders:[--self-fade:1] group-focus-within/reminders:[--self-fade:1]";

/**
 * Botão pequeno sobre a foto: uma pílula de vidro, como o dock (L3). Texto branco direto
 * na cena some em fotos claras; o vidro lê em qualquer fundo.
 */
const SceneButton = forwardRef<HTMLButtonElement, HTMLMotionProps<"button">>(function SceneButton(
  { className, ...props },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type="button"
      className={cn(
        "glass fade inline-flex h-8 items-center justify-center gap-1.5 rounded-ui-control text-[0.8125rem] font-medium text-ink-2 transition-colors duration-150 hover:text-ink [&_svg]:size-4",
        className,
      )}
      {...props}
    />
  );
});

/**
 * As frases da própria pessoa, dentro da citação: uma por vez, direto na cena. É algo
 * para ter em mente, nunca um alerta. Troca devagar a cada fase do pomodoro (ou a cada
 * 10 min), e com `withQuote` a citação do dia entra na roda. No hover aparecem "próxima"
 * e "editar"; editar abre a lista ali mesmo, sem ir às configurações.
 */

/** A citação do dia como mais um item da roda (modo "both"). */
const QUOTE_ITEM = { id: "quote-of-the-day", kind: "quote" } as const;

export function Phrases({
  align,
  withQuote,
}: {
  align: "start" | "end" | "center";
  withQuote: boolean;
}) {
  const reminders = useRemindersStore((s) => s.reminders);
  const resting = useAttentionStore((s) => s.attention === "rest");
  const phaseKey = usePomodoroStore((s) =>
    s.session.status === "idle" ? "idle" : `${s.session.phase}-${s.session.completedFocus}`,
  );
  const [index, setIndex] = useState(0);
  const [editing, setEditing] = useState(false);
  const [newId, setNewId] = useState<string | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  useSceneTone(text);
  const compact = useLayoutMode() !== "grid";
  const touch = useTouch();

  const phrases = reminders.filter((r) => r.text.trim());
  const shown = withQuote ? [QUOTE_ITEM, ...phrases] : phrases;
  const current = shown.length > 0 ? shown[index % shown.length] : undefined;
  const next = () => setIndex((i) => i + 1);

  useEffect(() => {
    const timer = window.setInterval(() => setIndex((i) => i + 1), ROTATE_EVERY_MS);
    return () => window.clearInterval(timer);
  }, []);

  // Fase nova do pomodoro, lembrete novo. A primeira leitura não conta.
  const lastPhase = useRef(phaseKey);
  useEffect(() => {
    if (lastPhase.current === phaseKey) return;
    const wasIdle = lastPhase.current === "idle";
    lastPhase.current = phaseKey;
    if (!wasIdle && phaseKey !== "idle") setIndex((i) => i + 1);
  }, [phaseKey]);

  const openEditor = (withNew: boolean) => {
    setNewId(withNew ? useRemindersStore.getState().addReminder("", "motivation") : null);
    setEditing(true);
  };

  // Pedido do painel: abre o editor aqui, na frase escolhida (que passa a ser a da tela)
  // ou numa nova em branco.
  const request = usePhraseEditRequest((s) => s.request);
  // biome-ignore lint/correctness/useExhaustiveDependencies: atende só quando chega um pedido
  useEffect(() => {
    if (!request) return;
    usePhraseEditRequest.getState().clear();
    if (request.id === null) return openEditor(true);
    const at = shown.findIndex((item) => item.id === request.id);
    if (at >= 0) setIndex(at);
    setNewId(request.id);
    setEditing(true);
  }, [request]);

  // Fechar o editor leva junto os lembretes que ficaram vazios.
  const setOpen = (open: boolean) => {
    setEditing(open);
    if (open) return;
    useRemindersStore.getState().removeEmpty();
  };

  const alignClass =
    align === "end"
      ? "items-end text-right"
      : align === "center"
        ? "items-center text-center"
        : "items-start";

  // No toque não há hover: os botões aparecem quando a tela está acordada (um toque).
  const showActions = editing || (touch && !resting);

  const widget = (
    <div
      ref={container}
      className={cn("group/reminders relative flex flex-col", alignClass)}
      style={{ maxWidth: withQuote ? QUOTE_TEXT.maxWidth : "min(var(--fit, 100vw), 24rem)" }}
      data-keep-awake
    >
      {/* O que sai deixa o fluxo (popLayout) e esmaece no lugar; a altura vai da frase
              antiga à nova animando (AutoHeight), e o que está embaixo desliza junto, em vez
              de pular. */}
      <AutoHeight>
        <div
          ref={text}
          className={cn(
            "on-scene flex flex-col",
            align === "end" ? "items-end" : align === "center" ? "items-center" : "items-start",
          )}
        >
          <AnimatePresence
            initial={false}
            mode="popLayout"
            anchorX={align === "end" ? "right" : "left"}
          >
            {current && "kind" in current ? (
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 6, filter: blurOf(1.5) }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: blurOf(1.5) }}
                transition={{ duration: duration.calm, ease: ease.out }}
              >
                <QuoteFigure align={align} />
              </motion.div>
            ) : current ? (
              <motion.figure
                key={current.id}
                className={cn("reminder flex flex-col", alignClass)}
                initial={{ opacity: 0, y: 6, filter: blurOf(1.5) }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: blurOf(1.5) }}
                transition={{ duration: duration.calm, ease: ease.out }}
              >
                <figcaption className="reminder-type fade text-[0.8125rem] font-medium text-scene-ink-soft">
                  {REMINDER_TYPE_LABEL[current.type]}
                </figcaption>
                <p
                  className="fade mt-1.5 font-display leading-snug tracking-[-0.005em] text-balance"
                  style={{ fontSize: QUOTE_TEXT.fontSize }}
                >
                  {current.text}
                </p>
              </motion.figure>
            ) : (
              <SceneButton
                key="empty"
                className="px-3.5"
                initial={{ "--self-fade": 0 }}
                animate={{ "--self-fade": resting ? 0 : 1 }}
                exit={{ "--self-fade": 0 }}
                transition={{ duration: duration.calm, ease: ease.out }}
                aria-expanded={editing}
                onClick={() => (editing ? setOpen(false) : openEditor(true))}
              >
                <Plus aria-hidden="true" />
                Add a phrase
              </SceneButton>
            )}
          </AnimatePresence>
        </div>
      </AutoHeight>

      {/* Os botões ficam fora do fluxo, logo abaixo do texto: aparecer ou sumir nunca
          muda a altura do widget. Preso pela borda de baixo, ele subiria 44px a cada vez
          (e ao trocar a citação do dia pelas frases). */}
      <AnimatePresence initial={false}>
        {current && (
          <motion.div
            key="actions"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.calm, ease: ease.out }}
            className={cn(
              "absolute top-full flex gap-1.5 pt-3",
              align === "end"
                ? "right-0"
                : align === "center"
                  ? "left-1/2 -translate-x-1/2"
                  : "left-0",
            )}
          >
            {shown.length > 1 && (
              <Tooltip content="Next">
                <SceneButton
                  className={cn("w-8", REVEAL, showActions ? "[--self-fade:1]" : "[--self-fade:0]")}
                  aria-label="Next phrase"
                  onClick={next}
                >
                  <ArrowRight aria-hidden="true" />
                </SceneButton>
              </Tooltip>
            )}
            <Tooltip content="Your phrases">
              <SceneButton
                className={cn("w-8", REVEAL, showActions ? "[--self-fade:1]" : "[--self-fade:0]")}
                aria-label="Edit your phrases"
                aria-expanded={editing}
                onClick={() => (editing ? setOpen(false) : openEditor(false))}
              >
                <Pencil aria-hidden="true" />
              </SceneButton>
            </Tooltip>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  // No celular, o editor sobe de baixo (inteiro, e o teclado não o cobre).
  if (compact) {
    return (
      <>
        {widget}
        <Sheet open={editing} onOpenChange={setOpen} title="Your phrases">
          <div className="px-4 pb-6">
            <PhraseEditor initialFocusId={newId} heading={false} />
          </div>
        </Sheet>
      </>
    );
  }

  return (
    <Popover open={editing} onOpenChange={setOpen}>
      <PopoverAnchor asChild>{widget}</PopoverAnchor>

      <PopoverContent
        side="bottom"
        align={align === "end" ? "end" : align === "center" ? "center" : "start"}
        // Abaixo dos botões, que ficam fora da caixa do widget.
        sideOffset={current ? 54 : 10}
        className="w-[23rem] !max-w-[calc(100vw-20px)] !p-3"
        onOpenAutoFocus={(event) => event.preventDefault()}
        // Os botões do próprio lembrete abrem e fecham: clicar neles não conta como "fora".
        onInteractOutside={(event) => {
          if (container.current?.contains(event.target as Node)) event.preventDefault();
        }}
      >
        <PhraseEditor initialFocusId={newId} />
      </PopoverContent>
    </Popover>
  );
}
