import { RotateCcw, SkipForward } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Tooltip } from "@/components/arc/tooltip/tooltip";
import { Button } from "@/components/ui/Button";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Digits } from "@/components/ui/Digits";
import { getAtmosphere } from "@/content/atmospheres";
import { blurOf, duration, ease } from "@/lib/motion";
import { useSceneTone } from "@/lib/sceneTone";
import { cn } from "@/lib/utils";
import { sized } from "@/lib/widgetSize";
import { usePomodoroStore } from "@/stores/pomodoro";
import { usePreferencesStore } from "@/stores/preferences";
import { useActiveSpace } from "@/stores/spaces";
import { Dial } from "./Dial";
import { useRemainingMs } from "./hooks";
import { Moon } from "./Moon";
import { LONG_BREAK_EVERY, type Phase, phaseDurationMs } from "./machine";

const PHASE_LABEL: Record<Phase, string> = {
  focus: "Focus",
  shortBreak: "Short break",
  longBreak: "Long break",
};

function formatClock(ms: number) {
  const total = Math.ceil(ms / 1000);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/**
 * L2 · Instrumento. Fica inteiro mesmo em repouso: quando a pessoa para de mexer, só o
 * dock some; o tempo, a tarefa e os controles continuam onde estão.
 */
// `--fit` só existe no celular: lá o widget nunca passa da largura da coluna.
const WIDTH = { width: `min(var(--fit, 100vw), ${sized("20rem", "24rem", "30rem")})` };
const PADDING = {
  paddingInline: sized("1.5rem", "1.75rem", "2.5rem"),
  paddingBlock: sized("1.25rem", "1.5rem", "2rem"),
};
// No celular a coluna pode ser mais estreita que o tamanho pedido: os dígitos encolhem
// para caber (no computador, `--fit` não existe e o limite fica bem acima do tamanho).
const DIGITS = {
  fontSize: `min(${sized("3.75rem", "5rem", "7.5rem")}, calc(var(--fit, 100vw) * 0.3))`,
};

/* Sessão de estudo (Étude): mais largo, o assunto no topo, o disco ao lado da leitura. */
const SESSION_WIDTH = { width: `min(var(--fit, 100vw), ${sized("21rem", "27rem", "33rem")})` };
const SESSION_TITLE = { fontSize: sized("1.0625rem", "1.25rem", "1.4375rem") };
const SESSION_DIAL = {
  width: `min(${sized("5rem", "7rem", "9.5rem")}, calc(var(--fit, 100vw) * 0.3))`,
};
const SESSION_DIGITS = {
  fontSize: `min(${sized("2.75rem", "3.75rem", "4.75rem")}, calc(var(--fit, 100vw) * 0.16))`,
};

/* Página com a lua (Nocturne). */
const MOON = { width: sized("2.25rem", "2.75rem", "3.75rem") };
const VERSE = { fontSize: sized("0.9375rem", "1.0625rem", "1.3125rem") };

export function Pomodoro() {
  const session = usePomodoroStore((s) => s.session);
  const { start, pause, resume, skip, reset, setTask } = usePomodoroStore.getState();
  const config = useActiveSpace().widgets.pomodoro;
  const remaining = useRemainingMs();
  const [draft, setDraft] = useState("");
  const form = getAtmosphere(usePreferencesStore((s) => s.atmosphere)).instrument;

  const idle = session.status === "idle";
  const phase: Phase = idle ? "focus" : session.phase;
  const total = idle ? config.focusMin * 60_000 : phaseDurationMs(phase, session.config);
  const shown = idle ? total : remaining;
  const progress = idle ? 0 : 1 - shown / total;
  const completed = idle ? 0 : session.completedFocus;
  const ref = useRef<HTMLElement>(null);
  useSceneTone(ref);
  const freshPhase = session.status === "paused" && session.remainingMs === total;
  const task = idle ? draft : session.task;

  useEffect(() => {
    document.title = idle ? "Nova" : `${formatClock(shown)} · ${PHASE_LABEL[phase]}`;
  }, [idle, shown, phase]);

  const onTask = (value: string) => (idle ? setDraft(value) : setTask(value));
  const minutes = Math.round(total / 60_000);

  const primary = idle
    ? { label: "Start focus", action: () => start(draft.trim()) }
    : session.status === "running"
      ? { label: "Pause", action: pause }
      : {
          label: freshPhase ? `Start ${PHASE_LABEL[phase].toLowerCase()}` : "Resume",
          action: resume,
        };

  // A largura da célula anda até a do rótulo novo, e a linha centrada do cartão acompanha
  // sem pular. Medida com ResizeObserver: a fonte da atmosfera pode chegar depois da
  // montagem (medir só ao montar deixava a célula estreita e os pontos colavam no texto).
  const [labelWidth, setLabelWidth] = useState<number | null>(null);
  const measureLabel = (element: HTMLSpanElement | null) => {
    if (!element) return;
    const observer = new ResizeObserver(() => setLabelWidth(element.offsetWidth));
    observer.observe(element);
    return () => observer.disconnect();
  };
  // O rótulo que sai e o que entra dividem a mesma célula da grade: trocam no mesmo lugar.
  // (Com popLayout, o que saía virava `absolute` em relação ao cartão e voava para o lado.)
  const phaseLabel = (
    <motion.span
      className="phase-label inline-grid"
      initial={false}
      animate={labelWidth === null ? undefined : { width: labelWidth }}
      transition={{ duration: duration.base, ease: ease.out }}
    >
      <AnimatePresence initial={false}>
        <motion.span
          key={phase}
          ref={measureLabel}
          className="justify-self-start whitespace-nowrap [grid-area:1/1]"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: duration.base, ease: ease.out }}
        >
          {PHASE_LABEL[phase]}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );

  const buttons = (
    <>
      <Button
        variant="primary"
        size="lg"
        onClick={primary.action}
        className={form === "session" ? "min-w-0 flex-1" : "min-w-[min(9.5rem,100%)] shrink"}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={primary.label}
            initial={{ opacity: 0, filter: blurOf() }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: blurOf() }}
            transition={{ duration: duration.quick }}
          >
            {primary.label}
          </motion.span>
        </AnimatePresence>
      </Button>
      <AnimatePresence initial={false}>
        {!idle && (
          <motion.div
            key="secondary"
            className="flex items-center gap-2"
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "auto" }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: duration.base, ease: ease.out }}
          >
            <Tooltip content="Skip to next phase">
              <Button size="lg" icon aria-label="Skip to next phase" onClick={skip}>
                <SkipForward />
              </Button>
            </Tooltip>
            <ConfirmButton
              size="lg"
              icon
              aria-label="Reset timer"
              confirmLabel="Reset?"
              onConfirm={reset}
            >
              <RotateCcw />
            </ConfirmButton>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );

  return (
    <section
      ref={ref}
      aria-label="Pomodoro"
      data-form={form}
      style={form === "session" ? SESSION_WIDTH : WIDTH}
      className={cn(
        "pomodoro relative flex flex-col",
        form === "card" && "items-center text-center",
      )}
    >
      {/* O vidro é uma camada própria, para esmaecer sem afetar o conteúdo. */}
      <div
        aria-hidden="true"
        className="pomodoro-surface glass glass-instrument fade absolute inset-0 rounded-ui-card"
      />

      {form === "session" ? (
        <div className="pomodoro-content fade relative flex w-full flex-col" style={PADDING}>
          <div className="pomodoro-ink pomodoro-meta session-aux flex h-5 items-center justify-between gap-3 text-[0.875rem] font-medium">
            <span className="pomodoro-phase">{phaseLabel}</span>
            <span className="text-[color:var(--meta-ink,currentColor)]">
              {phase === "focus"
                ? `Session ${Math.min(completed + 1, LONG_BREAK_EVERY)} of ${LONG_BREAK_EVERY}`
                : `${completed} of ${LONG_BREAK_EVERY} done`}
            </span>
          </div>
          <input
            value={task}
            maxLength={80}
            onChange={(event) => onTask(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
            placeholder="What are you studying?"
            aria-label="What are you studying?"
            style={SESSION_TITLE}
            className="pomodoro-ink pomodoro-title -mx-2 mt-2 h-[1.9em] w-[calc(100%+1rem)] truncate rounded-ui-field bg-transparent px-2 font-semibold tracking-[-0.01em] outline-none placeholder:font-medium hover:bg-[var(--fill-hover)] focus-visible:bg-[var(--fill-hover)] focus-visible:shadow-none"
          />
          {/* O disco à esquerda; à direita, a leitura, na mesma altura dele. */}
          <div className="mt-5 flex items-center gap-[clamp(1rem,7%,2rem)]">
            <Dial
              remaining={idle ? 1 : shown / total}
              minutes={minutes}
              className="pomodoro-ink shrink-0"
              style={SESSION_DIAL}
            />
            <div className="flex min-w-0 flex-1 flex-col items-start">
              <Digits
                value={formatClock(shown)}
                className="pomodoro-ink glance block whitespace-nowrap"
                style={SESSION_DIGITS}
              />
              <span className="pomodoro-ink pomodoro-caption session-aux mt-2 text-sm">
                {idle ? `${minutes}-minute session` : `left of ${minutes} min`}
              </span>
            </div>
          </div>
          {/* Os controles ocupam a largura toda, embaixo: ao lado do disco não cabiam no
              tamanho pequeno nem com rótulos longos ("Start short break"). */}
          <div className="mt-6 flex h-12 w-full items-center gap-2" data-keep-awake>
            {buttons}
          </div>
        </div>
      ) : form === "moon" ? (
        <div
          className="pomodoro-content fade relative flex w-full flex-col items-center"
          style={PADDING}
        >
          {/* A lua mostra o que falta, como o disco da Étude: cheia ao começar o foco,
              minguando até a nova; na pausa ela volta a crescer. */}
          <Moon
            lit={phase === "focus" ? 1 - progress : progress}
            waning={phase === "focus"}
            className="pomodoro-ink pomodoro-moon"
            style={MOON}
          />
          <Digits
            value={formatClock(shown)}
            className="pomodoro-ink pomodoro-digits glance block whitespace-nowrap"
            style={DIGITS}
          />
          <p className="pomodoro-ink pomodoro-verse session-aux" style={VERSE}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={phase}
                className="inline-block"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: duration.base, ease: ease.out }}
              >
                {PHASE_LABEL[phase]}
              </motion.span>
            </AnimatePresence>
            <span className="text-[color:var(--meta-ink,currentColor)]">
              {phase === "focus"
                ? ` · ${Math.min(completed + 1, LONG_BREAK_EVERY)} of ${LONG_BREAK_EVERY}`
                : ` · ${completed} of ${LONG_BREAK_EVERY} done`}
            </span>
          </p>
          <div className="pomodoro-controls flex w-full flex-col items-center" data-keep-awake>
            <input
              value={task}
              maxLength={80}
              onChange={(event) => onTask(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
              placeholder="What are you focusing on?"
              aria-label="What are you focusing on?"
              className="pomodoro-task pomodoro-ruled h-10 w-full max-w-[17rem] truncate bg-transparent px-1 text-center text-ink outline-none placeholder:text-ink-3 focus-visible:shadow-none"
            />
            <div className="mt-5 flex h-12 items-center justify-center gap-2">{buttons}</div>
          </div>
        </div>
      ) : (
        <div
          className="pomodoro-content fade relative flex w-full flex-col items-center"
          style={PADDING}
        >
          <div className="pomodoro-ink pomodoro-head relative flex h-6 items-center gap-3 text-sm font-medium">
            {phaseLabel}
            <span
              className="flex gap-1"
              role="img"
              aria-label={`${completed} of ${LONG_BREAK_EVERY} focus sessions done`}
            >
              {Array.from({ length: LONG_BREAK_EVERY }, (_, i) => (
                <motion.span
                  // biome-ignore lint/suspicious/noArrayIndexKey: posições fixas do ciclo
                  key={i}
                  className="size-1.5 rounded-full bg-current"
                  animate={{ opacity: i < completed ? 1 : 0.28 }}
                  transition={{ duration: duration.base }}
                />
              ))}
            </span>
          </div>

          <Digits
            value={formatClock(shown)}
            className="pomodoro-ink pomodoro-digits glance mt-3 mb-5 block whitespace-nowrap"
            style={DIGITS}
          />

          <div className="pomodoro-track h-[3px] w-full max-w-[16rem] overflow-hidden rounded-full">
            <motion.div
              className="h-full origin-left rounded-full bg-current"
              initial={false}
              animate={{ scaleX: progress }}
              transition={{ duration: 1, ease: "linear" }}
            />
          </div>

          <div className="pomodoro-controls flex w-full flex-col items-center" data-keep-awake>
            <input
              value={task}
              maxLength={80}
              onChange={(event) => onTask(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
              placeholder="What are you focusing on?"
              aria-label="What are you focusing on?"
              className="pomodoro-task mt-6 h-10 w-full max-w-[20rem] truncate rounded-ui-control bg-transparent px-4 text-center text-[0.9375rem] text-ink-2 transition-colors duration-200 outline-none placeholder:text-ink-3 hover:bg-[var(--fill-hover)] focus-visible:bg-[var(--fill-hover)] focus-visible:text-ink focus-visible:shadow-none"
            />
            <div className="mt-5 flex h-12 items-center justify-center gap-2">{buttons}</div>
          </div>
        </div>
      )}
    </section>
  );
}
