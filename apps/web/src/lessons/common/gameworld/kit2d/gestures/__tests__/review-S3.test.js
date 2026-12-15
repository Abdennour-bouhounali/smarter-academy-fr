// KIT2D GESTURES — adversarial review of step S3 (core session, timing, targets, tracks). Each test is a defect found
// by the review; it failed before the fix in the step's own file.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dropSnap } from '../../snap';
import { createHand } from '../core/session';
import { pick } from '../core/targets';
import { glideTo } from '../core/timing';
import { angle, diagonal, line, log10 } from '../tracks';
import { el, installDom } from './s3-tape-harness';

let undo;
beforeAll(() => {
  undo = installDom();
});
afterAll(() => undo());

function fakeEnv() {
  const svg = el('svg', { viewBox: '0 0 960 712' });
  const root = el('div', {}, svg);
  root.connectedRoot = true;
  const queue = [];
  const removers = [];
  const env = {
    kind: 'place',
    prefix: 'fk',
    svg,
    tape: null,
    units: () => null,
    toSvg: (e) => [e.clientX, e.clientY],
    on(target, type, fn, opts) {
      const h = (e) => svg.isConnected && fn(e);
      target.addEventListener(type, h, opts);
      const off = () => target.removeEventListener(type, h, opts);
      removers.push(off);
      return off;
    },
    later: (fn) => queue.push(fn),
    replaying: () => false,
    sfx: {},
    touch: () => {},
    layer: () => {},
    announce: () => {},
    dispose: () => removers.splice(0).forEach((f) => f()),
  };
  const run = () => {
    for (let n = 0; queue.length && n < 1000; n += 1) queue.shift()();
  };
  return { env, svg, queue, run };
}
describe('review S3 — timing.glideTo', () => {
  it('the natural last step lands EXACTLY on `to`, as finish() does (no 0.09999999999999998)', () => {
    for (const [from, to] of [
      [0.7, 0.1],
      [
        [0.7, 1e20],
        [0.1, 1],
      ],
      [3.3, 1.1],
    ]) {
      const queue = [];
      const env = { later: (fn) => queue.push(fn) };
      const seen = [];
      glideTo(env, from, to, (p) => seen.push(p));
      while (queue.length) queue.shift()();
      expect(seen).toHaveLength(8);
      expect(seen.at(-1)).toEqual(to);
    }
  });
});

describe('review S3 — session glides', () => {
  it('a one-step (or zero-step) session glide does not throw (handle read before it is made)', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    const seen = [];
    let done = 0;
    expect(() =>
      h.glide(
        'a',
        0,
        10,
        (p) => seen.push(p),
        () => (done += 1),
        { steps: 1 },
      ),
    ).not.toThrow();
    expect(() =>
      h.glide(
        'b',
        0,
        10,
        (p) => seen.push(p),
        () => (done += 1),
        { steps: 0 },
      ),
    ).not.toThrow();
    expect(seen).toEqual([10, 10]);
    expect(done).toBe(2);
    expect(h.busy()).toBe(false);
  });

  it('a glide its verb cancels no longer keeps the hand busy forever', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    const g = h.glide('p', [0, 0], [100, 0], () => {});
    expect(h.busy()).toBe(true);
    g.cancel();
    expect(h.busy()).toBe(false);
    f.run();
    expect(h.busy()).toBe(false);
  });
});

describe('review S3 — session keys', () => {
  it('a key released while the hand is locked still reaches the keyUp hooks (a held key must stop its repeat)', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    h.register({ id: 'a', zone: () => true });
    const ups = [];
    h.hook('keyUp', (e) => {
      ups.push(e.key);
      return true;
    });
    h.lockAll(true);
    h.keyUp({ key: 'ArrowRight' });
    expect(ups).toEqual(['ArrowRight']);
  });
});

describe('review S3 — targets', () => {
  it('compatibility: { c } with pad 0 catches EXACTLY what dropSnap caught, even at the 1e-9 edge', () => {
    const c = [300, 300];
    for (const dx of [90, 90 + 5e-10, 90 + 1e-12, 89.9999999995]) {
      const old = dropSnap([c[0] + dx, c[1]], [{ c }], { radius: 90 });
      const now = pick([c[0] + dx, c[1]], [{ c }], { pad: 0, radius: 90 });
      expect(now.verdict === 'miss').toBe(old.verdict === 'miss');
    }
  });
});

describe('review S3 — degenerate tracks', () => {
  it('a line of zero length is refused at once, never a NaN value', () => {
    expect(() => line({ from: [100, 100], to: [100, 100], min: 0, max: 10 })).toThrow();
  });

  it('a log10 ruler of zero length is refused at once', () => {
    expect(() => log10({ from: [0, 0], to: [0, 0], e0: 0, e1: 3 })).toThrow();
  });

  it('an angle whose zero point is its centre is refused (its 0 direction is undefined)', () => {
    expect(() => angle({ centre: [10, 10], zero: [10, 10] })).toThrow();
  });

  it('a diagonal whose sense has a 0 component is refused (a mean would read v / 2 at toPoint(v))', () => {
    expect(() => diagonal('mean', { dir: [1, 0] })).toThrow();
    expect(() => diagonal('max', { dir: [0, -1] })).toThrow();
    expect(diagonal('x', { dir: [1, 0], per: 2 }).toValue([6, 0])).toBe(3);
  });
});
