#!/usr/bin/env node
/**
 * Gera as versões dos fundos a partir dos originais.
 *
 * Entrada: `media/backgrounds/<id>.jpg` (originais, fora do git).
 * Saída, por fundo, em `src/assets/backgrounds/<id>/`:
 *   - AVIF em `1280`, `1920` e `2560` px de largura (o navegador escolhe pelo `srcset`);
 *   - WebP em `1280` e `1920`, só para navegador sem AVIF;
 *   - `thumb.webp`, 320 px, na proporção original (seletor e medida de tom da cena).
 * E `src/content/background-placeholders.json`: uma prévia de ~24 px por fundo, em base64,
 * que aparece na hora enquanto a foto carrega.
 *
 * Precisa do ImageMagick 7 (`magick`) com suporte a AVIF. Só refaz o que mudou.
 * Uso: `pnpm backgrounds`
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SOURCE = "media/backgrounds";
const OUT = "src/assets/backgrounds";
const PLACEHOLDERS = "src/content/background-placeholders.json";

const WIDTHS = { avif: [1280, 1920, 2560], webp: [1280, 1920] };
const QUALITY = { avif: 45, webp: 76 };

const magick = (...args) =>
  execFileSync("magick", args, { stdio: ["ignore", "ignore", "inherit"] });
const newer = (out, src) => existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs;

const placeholders = existsSync(PLACEHOLDERS) ? JSON.parse(readFileSync(PLACEHOLDERS, "utf8")) : {};
const sources = readdirSync(SOURCE)
  .filter((f) => f.endsWith(".jpg"))
  .sort();

for (const file of sources) {
  const id = file.replace(/\.jpg$/, "");
  const src = join(SOURCE, file);
  const dir = join(OUT, id);
  mkdirSync(dir, { recursive: true });

  for (const format of ["avif", "webp"]) {
    for (const width of WIDTHS[format]) {
      const out = join(dir, `${width}.${format}`);
      if (newer(out, src)) continue;
      // `>` só reduz: um original menor que a largura sai no tamanho dele.
      magick(src, "-strip", "-resize", `${width}x>`, "-quality", String(QUALITY[format]), out);
    }
  }

  const thumb = join(dir, "thumb.webp");
  if (!newer(thumb, src)) magick(src, "-strip", "-resize", "320x", "-quality", "74", thumb);

  if (!placeholders[id]) {
    const tiny = execFileSync("magick", [
      src,
      "-strip",
      "-resize",
      "24x",
      "-quality",
      "50",
      "webp:-",
    ]);
    placeholders[id] = `data:image/webp;base64,${tiny.toString("base64")}`;
  }
  process.stdout.write(".");
}

for (const id of Object.keys(placeholders)) {
  if (!sources.includes(`${id}.jpg`)) delete placeholders[id];
}
writeFileSync(PLACEHOLDERS, `${JSON.stringify(placeholders, null, 2)}\n`);
console.log(`\n${sources.length} fundos`);
