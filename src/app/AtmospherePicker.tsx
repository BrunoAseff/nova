import { Check } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type CSSProperties, useEffect } from "react";
import { useRovingGroup } from "@/components/ui/useRovingGroup";
import { type Atmosphere, atmospheres, loadAtmosphereFonts } from "@/content/atmospheres";
import { getBackground } from "@/content/backgrounds";
import { Dial } from "@/features/pomodoro/Dial";
import { changeAtmosphere } from "@/lib/atmosphere";
import { duration, ease } from "@/lib/motion";
import { usePreferencesStore } from "@/stores/preferences";
import { useActiveSpace } from "@/stores/spaces";

/**
 * Seletor de atmosfera: três ladrilhos pequenos com a atmosfera de verdade e só o nome. Nada de
 * frase explicando: a miniatura tem que bastar.
 *
 * Cada ladrilho é a foto deste espaço com o tratamento da atmosfera (no tema atual) e o
 * pomodoro dela em miniatura: o material, a fonte, a forma do botão e do progresso. Tudo
 * medido em `cqw` (largura do ladrilho), então a miniatura é a mesma composição em
 * qualquer tamanho, centrada, sem nada torto.
 *
 * Os tokens são os reais: o ladrilho leva `data-atmosphere` e `data-theme`, e os seletores
 * de `atmospheres.css` valem em qualquer elemento. A forma dos controles (contorno da
 * Étude, a sessão com o disco) é desenhada aqui, porque as regras de componente
 * seguem a atmosfera da página, não a do ladrilho.
 * (O botão usa `--primary-*`: na Nocturne escura ele é tinta, não cor.)
 */
const surface: CSSProperties = {
  background: "var(--glass-bg)",
  backdropFilter: "var(--glass-filter)",
  WebkitBackdropFilter: "var(--glass-filter)",
  color: "var(--ink)",
};

function HazeCard() {
  return (
    <span
      className="flex w-[74cqw] flex-col items-center rounded-[9cqw] px-[6cqw] pt-[5cqw] pb-[6cqw]"
      style={{
        ...surface,
        border: "1px solid var(--glass-border)",
        boxShadow: "var(--glass-highlight), var(--glass-shadow)",
      }}
    >
      <span className="flex items-center gap-[1.6cqw] text-[3.6cqw] font-medium">
        Focus
        <span className="flex gap-[0.8cqw]">
          {[1, 0.3, 0.3, 0.3].map((o, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: posições fixas
            <i key={i} className="size-[1.4cqw] rounded-full bg-current" style={{ opacity: o }} />
          ))}
        </span>
      </span>
      <span className="glance mt-[2.5cqw] text-[19cqw] leading-none">18:24</span>
      <span className="mt-[4cqw] h-[0.9cqw] w-[44cqw] overflow-hidden rounded-full bg-[var(--fill-active)]">
        <span className="block h-full w-[30%] rounded-full bg-[var(--accent)]" />
      </span>
      <span
        className="mt-[5cqw] grid h-[9cqw] w-[30cqw] place-items-center rounded-full text-[3.6cqw] font-medium"
        style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
      >
        Pause
      </span>
    </span>
  );
}

function NocturneCard() {
  const line = "color-mix(in oklab, var(--ink) 24%, transparent)";
  return (
    <span
      className="flex w-[74cqw] flex-col items-center rounded-[5.5cqw] px-[6cqw] pt-[5cqw] pb-[6cqw]"
      style={{ ...surface, border: `1px solid ${line}`, boxShadow: "var(--glass-shadow)" }}
    >
      <span className="[font-family:var(--font-ui)] text-[2.8cqw] tracking-[0.14em] uppercase">
        Focus
      </span>
      <span className="glance mt-[2cqw] text-[21cqw] leading-[1.05]">18:24</span>
      <span className="mt-[3cqw] h-px w-[48cqw]" style={{ background: line }} />
      <span
        className="mt-[5cqw] grid h-[8.5cqw] w-[30cqw] place-items-center rounded-[2.4cqw] [font-family:var(--font-ui)] text-[3.4cqw]"
        style={{ background: "var(--primary-bg)", color: "var(--primary-ink)" }}
      >
        Pause
      </span>
    </span>
  );
}

function EtudeCard() {
  return (
    <span
      className="flex w-[82cqw] flex-col rounded-[4.5cqw] px-[5.5cqw] pt-[5cqw] pb-[5.5cqw]"
      style={{ ...surface, boxShadow: "var(--glass-shadow)" }}
    >
      <span className="flex justify-between text-[2.6cqw] font-semibold tracking-[0.08em] uppercase">
        <span style={{ color: "var(--accent)" }}>Focus</span>
        <span style={{ color: "var(--ink-3)" }}>1 of 4</span>
      </span>
      <span className="mt-[2cqw] text-[5cqw] leading-tight font-semibold">Chapter 3</span>
      <span className="mt-[3.5cqw] flex items-center gap-[4cqw]">
        <Dial remaining={0.72} minutes={25} className="dial-mini w-[24cqw] shrink-0" />
        <span className="flex flex-col items-start">
          <span className="glance text-[13cqw] leading-none [font-variant-numeric:proportional-nums]">
            18:24
          </span>
          <span
            className="mt-[3cqw] grid h-[7.5cqw] w-[22cqw] place-items-center rounded-[2cqw] text-[3.2cqw] font-medium"
            style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
          >
            Pause
          </span>
        </span>
      </span>
    </span>
  );
}

const CARD: Record<string, () => React.JSX.Element> = {
  haze: HazeCard,
  nocturne: NocturneCard,
  etude: EtudeCard,
};

function Tile({ atmosphere, theme, src }: { atmosphere: Atmosphere; theme: string; src: string }) {
  const Card = CARD[atmosphere.id] ?? HazeCard;
  return (
    <span
      data-atmosphere={atmosphere.id}
      data-theme={theme}
      className="[container-type:inline-size] relative isolate grid aspect-[4/5] w-full place-items-center overflow-hidden rounded-[0.75rem]"
    >
      <img
        src={src}
        alt=""
        className="absolute inset-0 -z-10 size-full object-cover [filter:var(--scene-filter)]"
      />
      <Card />
    </span>
  );
}

export function AtmospherePicker() {
  const atmosphere = usePreferencesStore((s) => s.atmosphere);
  const theme = usePreferencesStore((s) => s.theme);
  const background = getBackground(useActiveSpace().backgroundId);
  const roving = useRovingGroup(
    atmospheres.map((a) => a.id),
    atmosphere,
    (id) => void changeAtmosphere(id),
  );

  // As miniaturas precisam das fontes de todas: baixa ao abrir (são pequenas e locais).
  useEffect(() => {
    for (const item of atmospheres) void loadAtmosphereFonts(item);
  }, []);

  return (
    <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Atmosphere">
      {atmospheres.map((item) => {
        const selected = item.id === atmosphere;
        return (
          // biome-ignore lint/a11y/useSemanticElements: opção visual de um radiogroup (padrão ARIA)
          <button
            key={item.id}
            {...roving(item.id)}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={item.name}
            onClick={() => void changeAtmosphere(item.id)}
            className="group flex flex-col items-center gap-2 rounded-[0.875rem]"
          >
            <span className="relative w-full">
              <span className="block transition-transform duration-200 ease-out group-hover:scale-[1.01]">
                <Tile atmosphere={item} theme={theme} src={background.thumb} />
              </span>
              {/* O anel e a marca de escolhido são da atmosfera atual, por cima da miniatura;
                  a marca fica no canto para o nome embaixo nunca mudar de lugar. */}
              <AnimatePresence initial={false}>
                {selected && (
                  <motion.span
                    key="ring"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[0.75rem] shadow-[inset_0_0_0_2px_var(--accent),inset_0_0_0_4px_var(--glass-bg-strong)]"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: duration.base, ease: ease.out }}
                  >
                    <span className="absolute top-[0.375rem] right-[0.375rem] grid size-4 place-items-center rounded-full bg-accent text-accent-ink shadow-[0_1px_3px_oklch(0%_0_0/0.25)]">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
            <span className="flex h-4 items-center text-[0.9375rem] leading-none text-ink">
              {/* O nome na fonte da própria atmosfera (só a fonte; a cor é a do painel). */}
              <span>{item.name}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
