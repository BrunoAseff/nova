import { ambientSounds, getSoundSrc } from "@/content/sounds";
import { useAmbientStore } from "@/stores/ambient";

/**
 * Motor do som ambiente. Os elementos de áudio vivem aqui, fora do estado: o store diz o
 * que tocar e em que volume, e este módulo obedece.
 *
 * - Loop sem corte: duas "vozes" (um `<audio>` cada). Perto do fim de uma, a outra começa
 *   do zero e as duas se cruzam em potência constante (o volume não afunda no meio).
 * - Trocar de som também cruza, em vez de cortar seco.
 * - O volume passa por Web Audio (`GainNode`): muda sem estalo e funciona no iOS, onde o
 *   `volume` do elemento é só leitura.
 * - O som salvo já começa a baixar alguns segundos depois de o app abrir (fora de conexão
 *   lenta ou com economia de dados), para o play responder na hora.
 */

/** Cruzamento no fim do loop (s). */
const LOOP_FADE = 4;
/** Cruzamento ao trocar de som (s). */
const SWITCH_FADE = 1.2;
/** Entrada e saída ao dar play e pausar (s). */
const PLAY_FADE = 0.6;

interface Voice {
  el: HTMLAudioElement;
  gain: GainNode | null;
}

let context: AudioContext | null = null;
let master: GainNode | null = null;
const voices: Voice[] = [];
/** A voz que está tocando (ou que vai tocar). */
let current = 0;
/** Fim do cruzamento em andamento (tempo do AudioContext), para não começar outro. */
let crossingUntil = 0;
let pauseTimer = 0;
let started = false;

function voice(index: number): Voice {
  voices[index] ??= {
    el: Object.assign(new Audio(), { preload: "auto", loop: false }),
    gain: null,
  };
  return voices[index];
}

/** O AudioContext só pode nascer num gesto do usuário (o play). */
function connect() {
  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
  }
  for (const index of [0, 1]) {
    const v = voice(index);
    if (!v.gain && master) {
      v.gain = context.createGain();
      v.gain.gain.value = index === current ? 1 : 0;
      context.createMediaElementSource(v.el).connect(v.gain).connect(master);
    }
  }
  if (context.state === "suspended") void context.resume();
  return context;
}

const level = (volume: number) => (volume / 100) ** 2; // o ouvido percebe volume em escala

function rampMaster(target: number, seconds: number) {
  if (!context || !master) return;
  const now = context.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  master.gain.linearRampToValueAtTime(target, now + seconds);
}

/** Curvas de potência constante: seno sobe, cosseno desce. */
function curves() {
  const steps = 64;
  const up = new Float32Array(steps);
  const down = new Float32Array(steps);
  for (let i = 0; i < steps; i++) {
    const t = (i / (steps - 1)) * (Math.PI / 2);
    up[i] = Math.sin(t);
    down[i] = Math.cos(t);
  }
  return { up, down };
}

/** Faz a voz `next` entrar por cima da atual e a atual sair. */
function crossTo(next: number, seconds: number) {
  const ctx = connect();
  const from = voice(current);
  const to = voice(next);
  if (!from.gain || !to.gain) return;
  const now = ctx.currentTime;
  const { up, down } = curves();
  to.gain.gain.cancelScheduledValues(now);
  from.gain.gain.cancelScheduledValues(now);
  to.gain.gain.setValueCurveAtTime(up, now, seconds);
  from.gain.gain.setValueCurveAtTime(down, now, seconds);
  crossingUntil = now + seconds;
  const old = from.el;
  window.setTimeout(
    () => {
      if (voices[current]?.el !== old) old.pause();
    },
    seconds * 1000 + 100,
  );
  current = next;
  void to.el.play().catch(stopOnError);
}

function stopOnError() {
  useAmbientStore.getState().pause();
}

/** Perto do fim da voz atual, começa a outra do zero. */
function watchLoop(this: HTMLAudioElement) {
  if (this !== voices[current]?.el || !context) return;
  if (!Number.isFinite(this.duration) || context.currentTime < crossingUntil) return;
  // Meio segundo de folga: o timeupdate chega a cada ~250 ms, e o cruzamento precisa
  // terminar antes de o arquivo acabar.
  if (this.duration - this.currentTime > LOOP_FADE + 0.5) return;
  const next = 1 - current;
  const n = voice(next).el;
  if (n.getAttribute("src") !== this.getAttribute("src")) n.src = this.src;
  n.currentTime = 0;
  crossTo(next, LOOP_FADE);
}

function load(index: number, src: string) {
  const el = voice(index).el;
  if (el.getAttribute("src") !== src) el.src = src;
}

function apply(state = useAmbientStore.getState(), prev?: typeof state) {
  const src = getSoundSrc(ambientSounds, state.soundId);
  window.clearTimeout(pauseTimer);

  if (!state.isPlaying) {
    // Trocou o som com o player parado: só deixa o novo baixando.
    if (!prev?.isPlaying) {
      if (src) load(current, src);
      return;
    }
    rampMaster(0, PLAY_FADE);
    pauseTimer = window.setTimeout(() => {
      for (const v of voices) v.el.pause();
    }, PLAY_FADE * 1000);
    return;
  }

  if (!src) {
    stopOnError();
    return;
  }

  connect();
  const target = level(state.volume);

  const soundChanged = prev && prev.soundId !== state.soundId && prev.isPlaying;
  if (soundChanged) {
    // Já tocando: o som novo entra na outra voz e cruza com o atual.
    const next = 1 - current;
    load(next, src);
    voice(next).el.currentTime = 0;
    crossTo(next, SWITCH_FADE);
    return;
  }

  const v = voice(current);
  load(current, src);
  if (v.gain && context) {
    v.gain.gain.cancelScheduledValues(context.currentTime);
    v.gain.gain.setValueAtTime(1, context.currentTime);
  }
  void v.el.play().catch(stopOnError);
  rampMaster(target, PLAY_FADE);
}

export function startAmbientEngine() {
  if (started) return;
  started = true;

  for (const index of [0, 1]) voice(index).el.addEventListener("timeupdate", watchLoop);

  // O som salvo já começa a baixar: o primeiro play não espera a rede.
  const preload = () => {
    const src = getSoundSrc(ambientSounds, useAmbientStore.getState().soundId);
    if (src) load(current, src);
  };
  // Depois que a tela assentou (não disputa banda com o fundo e o código), e não em
  // conexão lenta ou com economia de dados: lá o som só baixa quando a pessoa der play.
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
  ).connection;
  const constrained = connection?.saveData || /2g|3g/.test(connection?.effectiveType ?? "");
  if (!constrained) window.setTimeout(preload, 4000);

  useAmbientStore.subscribe((state, prev) => {
    if (state.volume !== prev.volume && state.isPlaying) rampMaster(level(state.volume), 0.08);
    if (state.isPlaying !== prev.isPlaying || state.soundId !== prev.soundId) apply(state, prev);
  });
}
