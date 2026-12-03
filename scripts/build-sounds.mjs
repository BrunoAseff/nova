#!/usr/bin/env node
/**
 * Gera os sons do app a partir dos originais.
 *
 * Entrada (fora do git): `media/sounds/ambient/<id>.wav` e `media/sounds/alarm/<id>.wav`.
 * Saída em `src/assets/sounds/`: `<id>.webm` (Opus) e `<id>.m4a` (AAC, para o Safari antigo).
 *
 * - Volume igualado: todos com a mesma loudness (os originais iam de -34 a -11 LUFS, e trocar
 *   de som dava um susto). Ambiente em -26 LUFS, alarme em -18 (precisa ser ouvido).
 * - Ambiente: os originais já vêm cortados no ponto de emenda (no máximo 3 min, sem fade no
 *   começo nem no fim, e o volume do fim batendo com o do começo; a origem e o corte de cada
 *   um estão em `media/sounds/sources.json`). O loop sem corte fica com o motor de áudio, que
 *   cruza o fim de uma cópia com o começo da outra.
 *
 * Precisa do ffmpeg com libopus. Só refaz o que mudou.
 * Uso: `pnpm sounds`
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const SOURCE = "media/sounds";
const OUT = "src/assets/sounds";

const KINDS = {
  ambient: { loudness: -26, bitrate: { opus: "64k", aac: "96k" } },
  alarm: { loudness: -18, bitrate: { opus: "64k", aac: "96k" } },
};

const ffmpeg = (...args) =>
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], {
    stdio: ["ignore", "ignore", "inherit"],
  });
const newer = (out, src) => existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs;

mkdirSync(OUT, { recursive: true });

for (const [kind, { loudness, bitrate }] of Object.entries(KINDS)) {
  const dir = join(SOURCE, kind);
  if (!existsSync(dir)) continue;
  for (const file of readdirSync(dir)
    .filter((f) => f.endsWith(".wav"))
    .sort()) {
    const id = file.replace(/\.wav$/, "");
    const src = join(dir, file);
    const name = kind === "alarm" ? `alarm-${id}` : id;

    const filter = `loudnorm=I=${loudness}:TP=-2:LRA=11,aresample=48000`;

    const webm = join(OUT, `${name}.webm`);
    if (!newer(webm, src)) {
      ffmpeg(
        "-i",
        src,
        "-vn",
        "-af",
        filter,
        "-ac",
        "2",
        "-c:a",
        "libopus",
        "-b:a",
        bitrate.opus,
        webm,
      );
    }
    const m4a = join(OUT, `${name}.m4a`);
    if (!newer(m4a, src)) {
      ffmpeg(
        "-i",
        src,
        "-vn",
        "-af",
        filter,
        "-ac",
        "2",
        "-c:a",
        "aac",
        "-b:a",
        bitrate.aac,
        "-movflags",
        "+faststart",
        m4a,
      );
    }
    process.stdout.write(`${name} `);
  }
}
console.log();
