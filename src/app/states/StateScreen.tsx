import { motion } from "motion/react";
import { type ReactNode, useEffect, useState } from "react";
import { type Background, getBackground } from "@/content/backgrounds";
import { duration, ease } from "@/lib/motion";

/**
 * Tela de estado (página não encontrada, erro inesperado): a cena de sempre, escurecida, e
 * um cartão de vidro com uma ilustração, um título curto, uma frase e uma ação.
 *
 * Não depende do resto do app, para servir também quando ele quebrou: recebe o fundo e
 * carrega a ilustração sob demanda (os SVGs do Notioly são pesados e quase nunca aparecem).
 */
export function StateScreen({
  background,
  illustration,
  title,
  children,
  action,
}: {
  background: Background;
  illustration: () => Promise<{ default: string }>;
  title: string;
  children: ReactNode;
  action: ReactNode;
}) {
  const [svg, setSvg] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    illustration().then((m) => alive && setSvg(m.default));
    return () => {
      alive = false;
    };
  }, [illustration]);

  return (
    <main className="relative grid h-dvh w-full place-items-center overflow-clip p-4">
      <div className="scene absolute inset-0" aria-hidden="true">
        <picture>
          <source type="image/avif" srcSet={background.avif} sizes="100vw" />
          <source type="image/webp" srcSet={background.webp} sizes="100vw" />
          <img
            src={background.url}
            alt=""
            className="scene-image absolute inset-0 size-full object-cover"
            style={{ backgroundImage: `url(${background.placeholder})` }}
          />
        </picture>
        <div className="absolute inset-0 bg-black/25" />
      </div>

      <motion.section
        className="glass glass-strong relative flex w-full max-w-[24rem] flex-col items-center rounded-ui-card px-8 pt-6 pb-8 text-center"
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: duration.calm, ease: ease.out }}
      >
        <div
          className="aspect-square w-48 text-ink transition-opacity duration-500 ease-out [&_svg]:size-full"
          style={{ opacity: svg ? 1 : 0 }}
          // SVG nosso (src/assets/illustrations), sem script: caminhos em currentColor.
          // biome-ignore lint/security/noDangerouslySetInnerHtml: conteúdo estático do próprio repositório
          dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
        />
        <h1 className="mt-5 font-display text-2xl leading-tight font-medium tracking-[-0.02em] text-ink">
          {title}
        </h1>
        <p className="mt-2 text-[0.9375rem] leading-normal text-ink-2">{children}</p>
        <div className="mt-6">{action}</div>
      </motion.section>
    </main>
  );
}

/** O fundo do espaço ativo, lido direto do armazenamento (sem depender da store). */
export function savedBackground(): Background {
  try {
    const raw = localStorage.getItem("nova:spaces");
    const state = raw ? JSON.parse(raw).state : null;
    const space = state?.spaces?.find((s: { id: string }) => s.id === state.activeSpaceId);
    return getBackground(space?.backgroundId ?? "");
  } catch {
    return getBackground("");
  }
}
