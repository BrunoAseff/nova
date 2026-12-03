import { useActiveSpace } from "@/stores/spaces";
import { Phrases } from "./Phrases";
import { QuoteFigure } from "./QuoteFigure";

/**
 * L1 · Ambiente. Palavras na cena: a citação do dia, as frases da própria pessoa, ou as
 * duas alternando (`quote.source`). Só a citação do dia não tem botões; com frases, o
 * widget ganha "próxima" e "editar" no hover.
 */
export function Quote({ align }: { align: "start" | "end" | "center" }) {
  const source = useActiveSpace().widgets.quote.source;
  if (source === "quotes") return <QuoteFigure align={align} />;
  return <Phrases align={align} withQuote={source === "both"} />;
}
