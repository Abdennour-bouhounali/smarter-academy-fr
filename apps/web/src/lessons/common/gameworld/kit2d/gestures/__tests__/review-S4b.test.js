// KIT2D GESTURES — adversarial review of S4b (core/keys, a11y, overlay, motion): each test proves a defect found by the
// review, and stays as its guard.
import { describe, expect, it } from 'vitest';
import { valueText } from '../core/a11y';
import { attachKeys, valueKeys } from '../core/keys';
import { attachMotion, micro, motionDriver, settle } from '../core/motion';
import { createOverlay } from '../core/overlay';
import { createHand } from '../core/session';
import { step } from '../geom/snapset';

/** A bare env: no DOM; `layer` writes into a node the svg can lose (a place that redraws its svg). */
function bareEnv(prefix = 'rv') {
  const svg = {
    isConnected: true,
    addEventListener() {},
    removeEventListener() {},
    classList: { add() {}, remove() {} },
    handNode: null,
    querySelector(sel) {
      return sel === `[data-${prefix}-layer="hand"]` ? svg.handNode : null;
    },
  };
  const writes = [];
  return {
    svg,
    writes,
    env: {
      kind: 'place',
      prefix,
      svg,
      tape: null,
      units: () => null,
      toSvg: (e) => [e.clientX, e.clientY],
      on: () => () => {},
      later: () => {},
      replaying: () => false,
      sfx: {},
      touch() {},
      layer(name, m) {
        if (name !== 'hand') return;
        if (!svg.handNode) svg.handNode = { innerHTML: '' };
        svg.handNode.innerHTML = m;
        writes.push(m);
      },
      announce() {},
      dispose() {},
    },
  };
}

const key = (k, o = {}) => ({ key: k, shiftKey: false, repeat: false, target: { tagName: 'BODY' }, ...o });

/** The tape's motion: frames summed into a `w` token (whole µs); at replay, 50 ms steps then the rest. */
const tokenOf = (frames) => Math.round(frames.reduce((s, dt) => s + dt * 1000, 0) * 1000);
function replaySteps(us) {
  const total = us / 1e6;
  const whole = Math.floor(total / 0.05);
  const out = Array.from({ length: whole }, () => 0.05);
  if (total - whole * 0.05 > 1e-9) out.push(total - whole * 0.05);
  return out;
}

describe('review S4b — motion.settle agrees with the dial (snapset.step)', () => {
  it('a WRITTEN tie goes up as the dial does: 0,15 on a step of 0,1 is 0,2', () => {
    // 0.15 / 0.1 is 1.4999999999999998: plain Math.round gave 0.1 while the dial gives 0.2
    expect(settle(0.15, 0.1)).toBe(step(0.1).snap(0.15));
    expect(settle(0.15, 0.1)).toBe(0.2);
    expect(settle(1.15, 0.1)).toBe(1.2);
  });

  it('a step written with an exponent keeps all its decimals (1,5e-7 is not 2e-7)', () => {
    expect(settle(1.5e-7, 1.5e-7)).toBe(1.5e-7);
    expect(settle(4.4e-7, 1.5e-7)).toBe(4.5e-7);
  });

  it('a step of 0 (or negative, or not a number) is refused, never a NaN', () => {
    expect(() => settle(3, 0)).toThrow();
    expect(() => settle(3, -1)).toThrow();
    expect(() => settle(3, Number.NaN)).toThrow();
  });
});

describe('review S4b — a motion that spans two taped events replays to the same microsecond', () => {
  /** A motion of exactly the replayed total; the event between the two tokens is a key on the session. */
  function run(token1, token2, { D }) {
    const { env } = bareEnv();
    const h = createHand(env, {});
    const m = attachMotion(h);
    let doneAt = null;
    let k = 0;
    const handle = m.run({ duration: D, from: 0, to: 1000, onDone: () => (doneAt = k) });
    for (const dt of token1) {
      k += 1;
      h.update(dt);
    }
    h.key(key('x')); // a taped event: the tape closes its `w` token here
    const atEvent = { running: h.busy(), state: handle.state(), elapsed: handle.elapsed() };
    for (const dt of token2) {
      k += 1;
      h.update(dt);
    }
    return { atEvent, end: handle.state(), done: doneAt !== null };
  }

  it('7 + 7 frames of 1/60 s: live 233 333 µs, the tape 116 667 + 116 667', () => {
    const frames = Array.from({ length: 7 }, () => 1 / 60);
    const t1 = tokenOf(frames);
    const t2 = tokenOf(frames);
    expect(t1 + t2).toBe(233334);
    expect(micro(14 / 60)).toBe(233333);
    const D = 0.5;
    const live = run(frames, frames, { D });
    const replay = run(replaySteps(t1), replaySteps(t2), { D });
    // without a cut at the event, live read 233 333 µs and the replay 233 334: two different states
    expect(replay.end).toBe(live.end);
    expect(replay.atEvent.elapsed).toBe(live.atEvent.elapsed);
  });

  it('a motion that ends within that microsecond ends in the same token live and at replay', () => {
    const frames = Array.from({ length: 7 }, () => 1 / 60);
    const D = 0.233334;
    const live = run(frames, frames, { D });
    const replay = run(replaySteps(tokenOf(frames)), replaySteps(tokenOf(frames)), { D });
    expect(replay.done).toBe(live.done);
    expect(replay.end).toBe(live.end);
  });

  it('a driver cut at every token boundary: 20 seeded frame runs, many tokens, same states', () => {
    let s = 7;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 2 ** 32;
    };
    for (let seed = 0; seed < 20; seed += 1) {
      const tokens = Array.from({ length: 2 + Math.floor(rand() * 6) }, () =>
        Array.from({ length: 1 + Math.floor(rand() * 12) }, () => 0.008 + 0.042 * rand()),
      );
      const D = 0.2 + 2 * rand();
      const play = (list) => {
        const d = motionDriver();
        const h = d.run({ duration: D, at: (t) => t * 37.1 });
        const seen = [];
        for (const tk of list) {
          for (const dt of tk) d.update(dt);
          d.cut();
          seen.push([h.state(), h.running()]);
        }
        return seen;
      };
      const live = play(tokens);
      const replay = play(tokens.map((tk) => replaySteps(tokenOf(tk))));
      expect(replay).toEqual(live);
    }
  });
});

describe('review S4b — a11y words follow the number he hears', () => {
  it('the plural is decided on the WRITTEN value: 1,999° is « 2 degrés »', () => {
    expect(valueText(1.999, { kind: 'angle' })).toBe('2 degrés, sens inverse des aiguilles');
    expect(valueText(1.996, { kind: 'count', unit: ['cube', 'cubes'] })).toBe('2 cubes');
  });

  it('an angle written 0 has no sense: −0,001° is « 0 degré »', () => {
    expect(valueText(-0.001, { kind: 'angle' })).toBe('0 degré');
    expect(valueText(0.004, { kind: 'angle' })).toBe('0 degré');
  });
});

describe('review S4b — the overlay survives a redraw of the svg', () => {
  it('a place that redraws its svg (the hand layer gone) gets its marks back on the next paint', () => {
    const { env, svg } = bareEnv();
    const o = createOverlay(env);
    o.set('ring', o.ring([10, 10]));
    expect(o.paint()).toBe(true);
    const was = svg.handNode.innerHTML;
    svg.handNode = null; // the place rewrote its svg with innerHTML: the layer is gone
    expect(o.paint()).toBe(true);
    expect(svg.handNode.innerHTML).toBe(was);
    expect(o.paint()).toBe(false); // nothing changed since: no write
  });

  it('a redraw that brings back an EMPTY hand layer (place.js writes it in the art) is refilled too', () => {
    const { env, svg } = bareEnv();
    const o = createOverlay(env);
    o.set('halo', o.guide([0, 0], [5, 5]));
    o.paint();
    svg.handNode = { innerHTML: '' }; // a new, empty node
    expect(o.paint()).toBe(true);
    expect(svg.handNode.innerHTML).toContain('rv-hand-guide');
  });
});

describe('review S4b — keys never reach a LOCKED gesture through the focus hook', () => {
  it('a digit is not written into a locked gesture’s twin', () => {
    const { env } = bareEnv();
    const h = createHand(env, {});
    const field = { value: '' };
    const told = [];
    const reg = h.register({ id: 'a', twinField: () => field, twinTyped: (t) => told.push(t) });
    h.register({ id: 'b' });
    const k = attachKeys(h);
    k.focus('a');
    reg.lock(true);
    expect(h.key(key('5'))).toBe(false);
    expect(field.value).toBe('');
    expect(told).toEqual([]);
  });

  it('Escape is not offered to a locked gesture’s key(e); the focus still leaves', () => {
    const { env } = bareEnv();
    const h = createHand(env, {});
    const keys = [];
    const reg = h.register({ id: 'a', key: (e) => keys.push(e.key) && true });
    h.register({ id: 'b' });
    const k = attachKeys(h);
    k.focus('a');
    reg.lock(true);
    expect(h.key(key('Escape'))).toBe(true);
    expect(keys).toEqual([]);
    expect(k.item()).toBe(null);
  });
});

describe('review S4b — « one gesture only: the arrows act at once » counts the FOCUSABLE gestures', () => {
  it('one focusable gesture beside a non-focusable one: the first arrow steps it', () => {
    const { env } = bareEnv();
    const h = createHand(env, {});
    const c = { v: 5, nudge: (n) => (c.v += n), tangent: () => [1, 0] };
    h.register({ id: 'slider', key: valueKeys(c) });
    h.register({ id: 'decor', focusable: false });
    attachKeys(h);
    expect(h.key(key('ArrowRight'))).toBe(true);
    expect(c.v).toBe(6);
  });
});

describe('review S4b — valueKeys reads the tangent AT the value (a track’s tangent(v))', () => {
  it('on a turn whose tangent depends on the value, the arrow follows the track there', () => {
    // a circle about the origin, value in degrees, counter-clockwise on screen: at 90° (the top) the tangent points left
    const tangent = (v) => {
      if (!Number.isFinite(v)) return [Number.NaN, Number.NaN];
      const r = (v * Math.PI) / 180;
      return [-Math.sin(r), -Math.cos(r)];
    };
    const c = { v: 90, get: () => c.v, nudge: (n) => (c.v += n), tangent };
    const keyFn = valueKeys(c);
    keyFn(key('ArrowLeft'));
    expect(c.v).toBe(91);
  });
});
