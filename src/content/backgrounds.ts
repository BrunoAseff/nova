import placeholders from "./background-placeholders.json";

/**
 * Catálogo de fundos. O estado guarda só o `id`; as URLs saem daqui.
 *
 * Fotos do Pexels (licença Pexels: uso comercial livre, sem crédito obrigatório), escolhidas
 * pela atmosfera. Os originais ficam em `media/backgrounds/` (fora do git) e as versões são
 * geradas por `pnpm backgrounds`: AVIF em três larguras, WebP de reserva, miniatura e uma
 * prévia minúscula em base64. O Vite as importa com hash no nome, então o cache é imutável.
 */
export interface Background {
  id: string;
  name: string;
  /** `srcset` em AVIF (1280, 1920, 2560 px). */
  avif: string;
  /** `srcset` em WebP (1280, 1920 px), para navegador sem AVIF. */
  webp: string;
  /** WebP de 1920 px: o `src` de reserva. */
  url: string;
  /** 320 px, na proporção original: seletor e medida de tom da cena. */
  thumb: string;
  /** ~24 px em base64: aparece na hora enquanto a foto carrega. */
  placeholder: string;
}

const CATALOG: [id: string, name: string][] = [
  ["hawarden-library", "Hawarden Library"], // https://www.pexels.com/photo/31376701/
  ["garden-cafe", "Garden Café"], // https://www.pexels.com/photo/12913665/
  ["lantern-hall", "Lantern Hall"], // https://www.pexels.com/photo/36158467/
  ["string-light-cafe", "String Light Café"], // https://www.pexels.com/photo/37157250/
  ["night-cafe", "Night Café"], // https://www.pexels.com/photo/1658112/
  ["cobblestone-dusk", "Cobblestone Dusk"], // https://www.pexels.com/photo/18720262/
  ["bookstore-at-dusk", "Bookstore at Dusk"], // https://www.pexels.com/photo/18243966/
  ["rijksmuseum-library", "Rijksmuseum Library"], // https://www.pexels.com/photo/31267820/
  ["reading-room", "Reading Room"], // https://www.pexels.com/photo/38543249/
  ["dark-bookshelves", "Dark Bookshelves"], // https://www.pexels.com/photo/14493661/
  ["desk-lamp", "Desk Lamp"], // https://www.pexels.com/photo/568290/
  ["fairy-light-bedroom", "Fairy Light Bedroom"], // https://www.pexels.com/photo/1879061/
  ["bedside-lamp", "Bedside Lamp"], // https://www.pexels.com/photo/26546548/
  ["arched-window", "Arched Window"], // https://www.pexels.com/photo/34282675/
  ["evening-bedroom", "Evening Bedroom"], // https://www.pexels.com/photo/35321609/
  ["tea-and-study", "Tea and Study"], // https://www.pexels.com/photo/37397517/
  ["candle-desk", "Candle Desk"], // https://www.pexels.com/photo/19075730/
  ["rainy-kyoto", "Rainy Kyoto"], // https://www.pexels.com/photo/32022948/
  ["kyoto-lanterns", "Kyoto Lanterns"], // https://www.pexels.com/photo/30491451/
  ["winter-kyoto", "Winter Kyoto"], // https://www.pexels.com/photo/40925564/
  ["garden-cottage", "Garden Cottage"], // https://www.pexels.com/photo/33454102/
  ["tea-house", "Tea House"], // https://www.pexels.com/photo/34938012/
  ["kyoto-garden", "Kyoto Garden"], // https://www.pexels.com/photo/36659304/
  ["log-cabin", "Log Cabin"], // https://www.pexels.com/photo/9056659/
  ["cabin-lounge", "Cabin Lounge"], // https://www.pexels.com/photo/9056661/
  ["lodge-hearth", "Lodge Hearth"], // https://www.pexels.com/photo/9890656/
  ["aurora-village", "Aurora Village"], // https://www.pexels.com/photo/9995892/
  ["forest-hut", "Forest Hut"], // https://www.pexels.com/photo/15888621/
  ["hobbit-door", "Hobbit Door"], // https://www.pexels.com/photo/17824134/
  ["snowy-village-night", "Snowy Village Night"], // https://www.pexels.com/photo/161254/
  ["winter-lakeside", "Winter Lakeside"], // https://www.pexels.com/photo/10171300/
  ["snowy-town-lights", "Snowy Town Lights"], // https://www.pexels.com/photo/35044942/
  ["aurora-cabin", "Aurora Cabin"], // https://www.pexels.com/photo/91216/
  ["aurora-roof", "Aurora Roof"], // https://www.pexels.com/photo/597667/
  ["red-cabins-aurora", "Red Cabins Aurora"], // https://www.pexels.com/photo/27852579/
  ["hilltop-aurora", "Hilltop Aurora"], // https://www.pexels.com/photo/29537930/
  ["snowy-cabins-aurora", "Snowy Cabins Aurora"], // https://www.pexels.com/photo/31126199/
  ["crimson-aurora", "Crimson Aurora"], // https://www.pexels.com/photo/33889594/
  ["milky-way-peaks", "Milky Way Peaks"], // https://www.pexels.com/photo/36575404/
  ["misty-laurisilva", "Misty Laurisilva"], // https://www.pexels.com/photo/29762030/
  ["forest-light", "Forest Light"], // https://www.pexels.com/photo/34070596/
  ["cloud-forest", "Cloud Forest"], // https://www.pexels.com/photo/39040625/
  ["cherry-tunnel", "Cherry Tunnel"], // https://www.pexels.com/photo/14978029/
  ["cherry-canal", "Cherry Canal"], // https://www.pexels.com/photo/16154015/
];

const files = import.meta.glob<string>("../assets/backgrounds/*/*.{avif,webp}", {
  eager: true,
  query: "?url",
  import: "default",
});

function file(id: string, name: string): string {
  const url = files[`../assets/backgrounds/${id}/${name}`];
  if (!url) throw new Error(`Fundo sem arquivo: ${id}/${name} (rode \`pnpm backgrounds\`)`);
  return url;
}

const srcset = (id: string, format: string, widths: number[]) =>
  widths.map((w) => `${file(id, `${w}.${format}`)} ${w}w`).join(", ");

export const backgrounds: readonly Background[] = CATALOG.map(([id, name]) => ({
  id,
  name,
  avif: srcset(id, "avif", [1280, 1920, 2560]),
  webp: srcset(id, "webp", [1280, 1920]),
  url: file(id, "1920.webp"),
  thumb: file(id, "thumb.webp"),
  placeholder: (placeholders as Record<string, string>)[id] ?? "",
}));

export type BackgroundId = string;

export const backgroundIds = backgrounds.map((b) => b.id) as [BackgroundId, ...BackgroundId[]];
export const DEFAULT_BACKGROUND_ID: BackgroundId = "bedside-lamp";

/** O fundo pedido, se existir no catálogo; senão o padrão (ids antigos salvos caem aqui). */
export function backgroundOr(id: string): BackgroundId {
  return backgrounds.some((b) => b.id === id) ? id : DEFAULT_BACKGROUND_ID;
}

export function getBackground(id: string): Background {
  // biome-ignore lint/style/noNonNullAssertion: o catálogo de produção nunca é vazio
  return backgrounds.find((b) => b.id === id) ?? backgrounds[0]!;
}
