import { describe, expect, it } from 'vitest';
import { createRun, step } from './sim.js';
import { playSounds } from './sounds.js';

/** An audio that only writes down what it is asked to play. */
function recorder() {
  const calls = [];
  const audio = new Proxy({}, { get: (_, name) => (...args) => calls.push({ name, args }) });
  return { audio, calls };
}

describe('« Les rails de Zéro » — the sounds', () => {
  it('no footstep: long runs at every speed emit no stride, and no event plays a step or a tick', () => {
    const { audio, calls } = recorder();
    const types = new Set();
    for (const seed of [1, 2, 3, 4]) {
      // from a slow start to the top speed: 240 s of a bot that runs, jumps, rolls, flies
      const game = createRun(seed, { start: 20, bot: true });
      for (let t = 0; t < 240 && game.status === 'run'; t += 1 / 60) {
        for (const e of step(game, 1 / 60)) {
          types.add(e.type);
          playSounds(audio, e);
        }
      }
      expect(game.z).toBeGreaterThan(3000);
    }
    expect(types.has('step')).toBe(false);
    const played = new Set(calls.map((c) => c.name));
    expect(played.has('step')).toBe(false);
    expect(played.has('tap')).toBe(false);
    // the other sounds are kept
    for (const kept of ['whoosh', 'pick', 'good']) expect(played.has(kept), kept).toBe(true);
  });

  it('a stride, were one ever emitted, would still sound like nothing', () => {
    const { audio, calls } = recorder();
    for (let n = 0; n < 8; n += 1) playSounds(audio, { type: 'step', n });
    expect(calls).toEqual([]);
  });
});
