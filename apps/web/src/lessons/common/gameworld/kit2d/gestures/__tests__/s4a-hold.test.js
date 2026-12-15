// KIT2D GESTURES S4a — core/hold.js: a held − / + repeats, tape-safe (§5.7, P1, §10.1 hold.test).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dial } from '../core/dial';
import { HOLD, SPEC_ACCEL, attachHold, delayOf, holdDial, multOf, pressesTo, stepperRow } from '../core/hold';
import { list, step } from '../geom/snapset';
import { el, installDom, pointerEvent, stageRun } from './s3-tape-harness';

let undo;
beforeAll(() => {
  undo = installDom();
});
afterAll(() => undo());

/** A fake env with a manual `later` queue (the delays it was asked for are kept). */
function fakeEnv() {
  const svg = el('svg');
  const root = el('div', {}, svg);
  root.connectedRoot = true;
  const q = [];
  const added = [];
  const env = {
    prefix: 'fk',
    svg,
    on(target, type, fn, opts) {
      added.push(type);
      const h = (e) => svg.isConnected && fn(e);
      target.addEventListener(type, h, opts);
      return () => target.removeEventListener(type, h, opts);
    },
    later: (fn, ms) => q.push({ fn, ms }),
    touch: () => {},
  };
  return {
    env,
    root,
    q,
    added,
    step: () => q.shift()?.fn(),
    steps: (n) => {
      for (let i = 0; i < n; i += 1) q.shift()?.fn();
    },
  };
}

const press = (node, init = {}) => node.dispatchEvent(pointerEvent('pointerdown', init));
const releaseOn = (node, init = {}) => node.dispatchEvent(pointerEvent('pointerup', init));

describe('hold — timing by tick count', () => {
  it('delays ease like holdRepeat (380 → 130 → … → 26), computed from the count', () => {
    expect(delayOf(1)).toBe(HOLD.delay);
    expect(delayOf(2)).toBe(HOLD.first);
    expect(delayOf(3)).toBeCloseTo(HOLD.first * HOLD.ease, 9);
    expect(delayOf(200)).toBe(HOLD.fastest);
  });

  it('acceleration counts ticks, not milliseconds', () => {
    expect([1, 6, 7, 14, 15, 99].map((k) => multOf(k, SPEC_ACCEL))).toEqual([1, 1, 2, 2, 5, 5]);
    expect(multOf(50)).toBe(1);
  });
});

describe('hold — a press, a chain, a release', () => {
  it('one step at once, then one per planned tick; the count is deterministic', () => {
    const f = fakeEnv();
    const plus = el('button');
    const minus = el('button');
    f.root.append(plus, minus);
    const log = [];
    const h = attachHold(f.env, { minus, plus, step: (dir, mult) => log.push([dir, mult]) });
    press(plus);
    expect(log).toEqual([[1, 1]]);
    expect(f.q.map((x) => x.ms)).toEqual([HOLD.delay]);
    f.steps(4);
    expect(log).toHaveLength(5);
    expect(h.ticks()).toBe(5);
    releaseOn(plus);
    expect(h.held()).toBe(0);
    f.steps(5); // the tick planned before the release runs as a no-op
    expect(log).toHaveLength(5);
    expect(f.q).toHaveLength(0);
  });

  it('flush runs before the first step (P2), the release is told its tick count', () => {
    const f = fakeEnv();
    const plus = el('button');
    f.root.append(plus);
    const order = [];
    attachHold(f.env, {
      plus,
      flush: () => order.push('flush'),
      step: () => order.push('step'),
      release: (dir, k) => order.push(['release', dir, k]),
    });
    press(plus);
    f.step();
    releaseOn(plus);
    expect(order).toEqual(['flush', 'step', 'step', ['release', 1, 2]]);
  });

  it('the trailing click is inert: no click listener exists', () => {
    const f = fakeEnv();
    const plus = el('button');
    f.root.append(plus);
    const log = [];
    attachHold(f.env, { plus, step: () => log.push(1) });
    expect(f.added).not.toContain('click');
    press(plus);
    releaseOn(plus);
    plus.dispatchEvent(pointerEvent('click'));
    expect(log).toHaveLength(1);
  });

  it('right button, a second pointer and another pointer’s release are ignored', () => {
    const f = fakeEnv();
    const plus = el('button');
    const minus = el('button');
    f.root.append(plus, minus);
    const log = [];
    attachHold(f.env, { plus, minus, step: (d) => log.push(d) });
    press(plus, { button: 2 });
    press(plus, { isPrimary: false });
    expect(log).toEqual([]);
    press(plus, { pointerId: 1 });
    press(minus, { pointerId: 2 });
    releaseOn(minus, { pointerId: 2 });
    f.step();
    expect(log).toEqual([1, 1]);
  });

  it('a bound ends the chain: one bump, not one per tick', () => {
    const f = fakeEnv();
    const plus = el('button');
    f.root.append(plus);
    const bumps = [];
    const d = dial({ value: 8, min: 0, max: 10, step: 1, sound: { refuse: () => bumps.push(1), tick: () => {} } });
    holdDial(f.env, d, { plus });
    press(plus);
    f.steps(10);
    expect(d.get()).toBe(10);
    expect(bumps).toEqual([1]);
    expect(f.q).toHaveLength(0);
  });

  it('holdDial commits on release; with SPEC_ACCEL the steps grow after 6 and 14 ticks', () => {
    const f = fakeEnv();
    const plus = el('button');
    f.root.append(plus);
    const commits = [];
    const d = dial({ value: 0, min: 0, max: 1000, step: 1, onCommit: (v, i) => commits.push([v, i.source]) });
    holdDial(f.env, d, { plus, accel: SPEC_ACCEL });
    press(plus);
    f.steps(15); // ticks 2..16
    expect(d.get()).toBe(6 * 1 + 8 * 2 + 2 * 5);
    releaseOn(plus);
    expect(commits).toEqual([[32, 'step']]);
  });

  it('buttons get tabindex -1 and a mousedown never takes the focus', () => {
    const f = fakeEnv();
    const plus = el('button');
    f.root.append(plus);
    attachHold(f.env, { plus, step: () => {} });
    expect(plus.getAttribute('tabindex')).toBe('-1');
    const e = pointerEvent('mousedown');
    plus.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(true);
  });

  it('dispose removes every listener and stops the chain', () => {
    const f = fakeEnv();
    const plus = el('button');
    f.root.append(plus);
    const log = [];
    const h = attachHold(f.env, { plus, step: () => log.push(1) });
    press(plus);
    h.dispose();
    f.steps(3);
    press(plus);
    expect(log).toHaveLength(1);
  });

  it('stepperRow makes the two buttons, bound to the dial, disabled while it is locked', () => {
    const f = fakeEnv();
    const d = dial({ value: 5, min: 0, max: 9, step: 1 });
    const s = stepperRow(f.env, d, { id: 'n' });
    f.root.appendChild(s.node);
    expect(s.node.children).toHaveLength(2);
    expect(s.plus.getAttribute('data-fk-btn')).toBe('n-plus');
    press(s.minus);
    releaseOn(s.minus);
    expect(d.get()).toBe(4);
    d.lock(true);
    expect(s.plus.disabled).toBe(true);
    press(s.plus);
    expect(d.get()).toBe(4);
  });
});

describe('hold — on the real tape: live and replay give the same press count', () => {
  const build = ({ env, dom }) => {
    const d = dial({ value: 0, min: 0, max: 500, step: 1 });
    const plus = el('button', { 'data-tq-btn': 'n-plus' });
    plus.textContent = '+';
    dom.stage.children[0].appendChild(plus);
    holdDial(env, d, { plus });
    return { state: () => d.get(), plus };
  };

  it('a hold of 9 ticks, its stale tick and the trailing click replay to the same value', () => {
    const live = stageRun({ rect: { left: 0, top: 0, width: 960 }, build });
    const { plus } = live.probe;
    live.point('d', [100, 100], plus);
    for (let i = 0; i < 8; i += 1) live.queue.shift()();
    live.point('r', [100, 100], plus);
    plus.dispatchEvent(pointerEvent('click'));
    live.drain();
    expect(live.probe.state()).toBe(9);
    const saved = JSON.parse(JSON.stringify(live.tape));
    live.rec.stop();
    const again = stageRun({ rect: { left: 7, top: 3, width: 1280 }, build, tape: saved });
    again.replay();
    expect(again.probe.state()).toBe(9);
  });
});

describe('pressesTo — the founder’s « never press by press » as a number (pure)', () => {
  it('counts single presses and the shortest hold', () => {
    const r = pressesTo(0, 150, step(1));
    expect(r.presses).toBe(150);
    expect(r.holdTicks).toBe(150);
    expect(r.back).toBe(0);
    expect(r.gestures).toBe(1);
    expect(r.ms).toBeGreaterThan(0);
  });

  it('with acceleration a hold may pass the answer: the clicks back are counted', () => {
    const r = pressesTo(0, 33, step(1), SPEC_ACCEL);
    // ×1 for 6 ticks (6), ×2 for 8 (22), then ×5: 27, 32, 37
    expect(r.landed).toBe(37);
    expect(r.back).toBe(4);
    expect(r.gestures).toBe(5);
    expect(r.holdTicks).toBe(17);
  });

  it('downwards, lists, bounds and unreachable answers', () => {
    expect(pressesTo(2, -1, list([-2, -1, -0.5, 0.5, 1, 2])).presses).toBe(4);
    expect(pressesTo(5, 5, step(1)).gestures).toBe(0);
    expect(pressesTo(0, 2.5, step(1)).presses).toBe(Infinity);
    expect(pressesTo(0, 20, step(1), [], { max: 10 }).holdTicks).toBe(Infinity);
  });

  it('a budget: the longest answers of the S4a controls stay within a dozen gestures', () => {
    const cases = [
      [0, 150, step(1)],
      [0, 360, step(15)],
      [0, 12.5, step(0.1)],
      [-50, 50, step(1), SPEC_ACCEL],
    ];
    for (const [a, b, s, acc] of cases) expect(pressesTo(a, b, s, acc).gestures).toBeLessThanOrEqual(12);
  });
});
