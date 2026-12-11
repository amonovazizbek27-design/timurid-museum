"use client";
/**
 * Tiny synthesized sound effects (Web Audio API) — no audio files to download.
 * Every sound is short and soft; nothing plays unless the player enabled sound.
 */
import { useSettings } from "@/lib/store/settings";

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!useSettings.getState().sound) return null;
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx ??= new Ctor();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, duration: number, opts: { type?: OscillatorType; gain?: number; delay?: number; slideTo?: number } = {}) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + (opts.delay ?? 0);
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(freq, t0);
  if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(opts.slideTo, t0 + duration);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(opts.gain ?? 0.08, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

export const sfx = {
  reveal: () => tone(520, 0.12, { slideTo: 780, gain: 0.05 }),
  correct: () => {
    tone(660, 0.14, { gain: 0.07 });
    tone(880, 0.22, { gain: 0.07, delay: 0.1 });
  },
  wrong: () => tone(260, 0.2, { type: "triangle", slideTo: 200, gain: 0.05 }),
  hint: () => tone(700, 0.1, { gain: 0.04 }),
  tick: () => tone(900, 0.05, { gain: 0.03 }),
};
