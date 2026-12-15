// KIT2D GESTURES S4b — core/motion.js: long motions through update(dt), replay-exact (§5.9, §3.2 C1).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { MOTION_MAX, attachMotion, ease, micro, motionDriver, settle, tween } from '../core/motion';
import { createHand } from '../core/session';

/**
 * What world2d + resume.js do with motion (resume.js:396-408 and :321-327): live, every frame's dt is summed in ms into
 * the current `w` token (written in whole µs); a taped event closes the token. At replay, each token's total is played
 * as steps of 50 ms, then what is left.
 */
function tapeOf(frames) {
  let ms = 0;
  for (const dt of frames) ms += dt * 1000;
  return Math.round(ms * 1000); // the token, in µs
}
function replaySteps(us) {
  const total = Math.min(MOTION_MAX, us / 1e6);
  const whole = Math.floor(total / 0.05);
  const steps = Array.from({ length: whole }, () => 0.05);
  if (total - whole * 0.05 > 1e-9) steps.push(total - whole * 0.05);
  return steps;
}

/** A seeded generator for frame lengths (the test's own; the library has no chance). */
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

describe('motion — pure parts', () => {
  it('easings are exact at 0 and 1', () => {
    for (const f of Object.values(ease)) {
      expect(f(0)).toBe(0);
      expect(f(1)).toBe(1);
    }
    expect(ease.inOutQuad(0.5)).toBe(0.5);
  });

  it('tween lands on `to` itself, numbers and arrays', () => {
    const t = tween(0.7, 0.1);
    expect(t(1)).toBe(0.1);
    expect(t(2)).toBe(0.1);
    expect(t(0)).toBe(0.7);
    const p = tween([0, 0], [10, 20], ease.linear);
    expect(p(0.5)).toEqual([5, 10]);
    expect(p(1)).toEqual([10, 20]);
  });

  it('settle snaps by an integer index, never a float product', () => {
    expect(settle(0.30000000000000004, 0.1)).toBe(0.3);
    expect(settle(2.9999999, 1)).toBe(3);
    expect(settle(1237.4, 15)).toBe(1230);
    expect(settle(0.26, 0.25, 0.05)).toBe(0.3);
    expect(settle(-0.04, 0.1)).toBe(0);
    expect(Object.is(settle(-0.04, 0.1), -0)).toBe(false);
  });

  it('micro: whole microseconds', () => {
    expect(micro(0.05 * 3)).toBe(150000);
    expect(micro(1 / 60)).toBe(16667);
  });
});

describe('motion — the driver', () => {
  it('a closed-form state, clamped at its end, onDone once', () => {
    const d = motionDriver();
    const frames = [];
    const done = [];
    const m = d.run({ duration: 1, at: (t) => 100 * t, onFrame: (s) => frames.push(s), onDone: (s) => done.push(s) });
    expect(d.running()).toBe(true);
    expect(d.still()).toBe(false);
    d.update(0.25);
    d.update(0.5);
    expect(m.state()).toBe(75);
    d.update(10);
    expect(frames).toEqual([25, 75, 100]);
    expect(done).toEqual([100]);
    d.update(1);
    expect(done).toEqual([100]);
    expect(m.running()).toBe(false);
    expect(d.still()).toBe(true);
    expect(m.elapsed()).toBe(1);
  });

  it('from / to / ease without at()', () => {
    const d = motionDriver();
    const m = d.run({ duration: 2, from: 0, to: 360, ease: ease.linear });
    d.update(0.5);
    expect(m.state()).toBe(90);
    m.finish();
    expect(m.state()).toBe(360);
  });

  it('refuses a duration it cannot replay', () => {
    const d = motionDriver();
    for (const duration of [0, -1, Infinity, Number.NaN, MOTION_MAX + 0.001, undefined])
      expect(() => d.run({ duration, at: (t) => t })).toThrow();
    expect(() => d.run({ duration: MOTION_MAX, at: (t) => t })).not.toThrow();
  });

  it('stop leaves it where it is (no onDone); finish lands it; a key replaces a running motion', () => {
    const d = motionDriver();
    const done = [];
    const a = d.run({ duration: 1, at: (t) => t, onDone: () => done.push('a'), key: 'wheel' });
    d.update(0.4);
    a.stop();
    expect(a.state()).toBeCloseTo(0.4, 12);
    expect(done).toEqual([]);
    const b = d.run({ duration: 1, at: (t) => t, onDone: () => done.push('b'), key: 'wheel' });
    const c = d.run({ duration: 1, at: (t) => t, onDone: () => done.push('c'), key: 'wheel' });
    expect(b.running()).toBe(false);
    expect(d.count()).toBe(1);
    c.finish();
    expect(done).toEqual(['c']);
    d.run({ duration: 1, at: (t) => t, onDone: () => done.push('d') });
    d.run({ duration: 1, at: (t) => t, onDone: () => done.push('e') });
    d.finishAll();
    expect(done).toEqual(['c', 'd', 'e']);
    d.run({ duration: 1, at: (t) => t, onDone: () => done.push('f') });
    d.stopAll();
    expect(d.running()).toBe(false);
    expect(done).toHaveLength(3);
  });

  it('ignores a dt that is not a positive number', () => {
    const d = motionDriver();
    const m = d.run({ duration: 1, at: (t) => t });
    d.update(0);
    d.update(-1);
    d.update(Number.NaN);
    d.update(Infinity);
    expect(m.elapsed()).toBe(0);
  });

  it('a chain started in onDone gets the time the first one overshot', () => {
    const d = motionDriver();
    let second = null;
    d.run({ duration: 1, at: (t) => t, onDone: () => (second = d.run({ duration: 1, at: (t) => t })) });
    d.update(1.3);
    expect(second.elapsed()).toBeCloseTo(0.3, 9);
    d.update(0.7);
    expect(second.running()).toBe(false);
  });
});

describe('motion — live frames and replay steps reach the same state', () => {
  /** Runs a scenario: a spin of `D` s, then (in its onDone) a reflow of `D2` s; logs every end with the µs at it. */
  function scenario(steps, { D = 2.345678, D2 = 0.75 } = {}) {
    const d = motionDriver();
    const log = [];
    let clockUs = 0;
    let el = 0;
    const spin = d.run({
      duration: D,
      at: (t) => settle(720 * ease.outCubic(t / D), 1e-6),
      onDone: (s) => {
        log.push(['spin', s]);
        d.run({ duration: D2, at: (t) => 100 * (t / D2), onDone: (s2) => log.push(['reflow', s2]) });
      },
    });
    const states = [];
    for (const dt of steps) {
      el += dt;
      clockUs = micro(el);
      d.update(dt);
      states.push([clockUs, spin.state()]);
    }
    return { log, final: spin.state(), running: d.running(), states };
  }

  it('600 random-ish frames vs the recorded total in 50 ms steps', () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const rand = seeded(seed);
      const frames = [];
      let s = 0;
      // frames between 8 ms and 50 ms (world2d caps dt at 0.05), for 0.5 s to 4 s
      const want = 0.5 + 3.5 * rand();
      while (s < want) {
        const dt = 0.008 + 0.042 * rand();
        frames.push(dt);
        s += dt;
      }
      const live = scenario(frames);
      const replay = scenario(replaySteps(tapeOf(frames)));
      expect(replay.log).toEqual(live.log);
      expect(replay.final).toBe(live.final);
      expect(replay.running).toBe(live.running);
    }
  });

  it('the end state is exact (at(duration) itself), and so is the chained one', () => {
    const frames = Array.from({ length: 300 }, () => 1 / 60);
    const live = scenario(frames);
    expect(live.log).toEqual([
      ['spin', 720],
      ['reflow', 100],
    ]);
    expect(scenario(replaySteps(tapeOf(frames))).log).toEqual(live.log);
  });
});

describe('motion — on a session', () => {
  it('hand.update drives it; hand.busy is true while a motion runs; dispose gives the hand back', () => {
    const svg = {
      isConnected: true,
      addEventListener() {},
      removeEventListener() {},
      classList: { add() {}, remove() {} },
    };
    const env = {
      prefix: 'mo',
      svg,
      tape: null,
      units: () => null,
      toSvg: () => [0, 0],
      on: () => () => {},
      later: () => {},
      replaying: () => false,
      sfx: {},
      layer() {},
      announce() {},
      dispose() {},
    };
    const h = createHand(env);
    const d = attachMotion(h);
    expect(h.motion).toBeDefined();
    expect(h.busy()).toBe(false);
    const m = d.run({ duration: 0.5, at: (t) => t });
    expect(h.busy()).toBe(true);
    h.update(0.25);
    expect(m.elapsed()).toBe(0.25);
    h.update(0.25);
    expect(h.busy()).toBe(false);
    d.run({ duration: 1, at: (t) => t });
    d.dispose();
    expect(h.busy()).toBe(false);
    expect(h.motion).toBeUndefined();
  });
});

describe('S4b files — no clock, no chance, no dispatched event (C1, C7)', () => {
  it('core/keys, a11y, overlay, motion read no clock and dispatch nothing', () => {
    const here = dirname(fileURLToPath(import.meta.url));
    for (const f of ['keys', 'a11y', 'overlay', 'motion']) {
      const src = readFileSync(join(here, '..', 'core', `${f}.js`), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      for (const bad of [
        'setTimeout',
        'setInterval',
        'Math.random',
        'Date.now',
        'new Date',
        'performance.now',
        'requestAnimationFrame',
        'dispatchEvent',
        '.click(',
        'elementFromPoint',
        'hasPointerCapture',
        'lostpointercapture',
        'timeStamp',
      ])
        expect(src.includes(bad), `${f}.js uses ${bad}`).toBe(false);
    }
  });
});
