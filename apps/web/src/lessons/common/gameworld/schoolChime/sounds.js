/**
 * « La nouvelle sonnerie » — the world's own sounds (`spec.sfx` of kit2d's world: `ctx.sfx.<name>` in the places). No
 * recording of a xylophone bar or a hand bell per pitch is in the repository yet, so the notes are SYNTHESISED in tune
 * (a wooden bar's short triangle, a bell's sine with its partial) — the design asks for CC0 recordings per note (owed).
 * PURE but for the `tone` it is given.
 */
import { freqOf } from './field';

/** A pitch (semitones from do3) is a bell's from 24 on (octave 5), else a wooden bar's. */
const isBell = (p) => p >= 24;

/** The world's own sounds, in tune: a note, a chime (two notes, one after the other), the dice, the wheel, the felt. */
export function worldSfx({ tone }) {
  const note = (p, when = 0) => {
    const f = freqOf(p);
    if (isBell(p)) {
      tone(f, 0.9, 'sine', 0.06, when);
      tone(f * 2.76, 0.35, 'sine', 0.015, when);
    } else {
      tone(f, 0.45, 'triangle', 0.09, when);
      tone(f * 4, 0.08, 'sine', 0.02, when);
    }
  };
  return {
    note: (p) => note(p),
    chime: (p1, p2) => {
      note(p1);
      note(p2, 0.42);
    },
    // a measure of the minuet: three notes of the stand's own chord (the sum sets its root)
    measure: (s) => [0, 4, 7].forEach((d, i) => note(12 + ((s * 2) % 12) + d, i * 0.16)),
    dice: () => [0, 0.07, 0.15, 0.26].forEach((w) => tone(180 + w * 600, 0.05, 'square', 0.03, w)),
    ratchet: () => [0, 0.06, 0.12, 0.2, 0.3].forEach((w) => tone(900, 0.02, 'square', 0.025, w)),
    thud: () => tone(110, 0.12, 'sine', 0.08, 0, -30),
    rustle: () => tone(2400, 0.12, 'sawtooth', 0.012, 0, -800),
  };
}
