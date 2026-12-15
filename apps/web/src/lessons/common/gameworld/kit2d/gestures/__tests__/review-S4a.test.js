// KIT2D GESTURES — adversarial review of S4a (core/dial, hold, twin, ask): each test proves a defect found by the review.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dial } from '../core/dial';
import { pressesTo, stepperRow } from '../core/hold';
import { twin } from '../core/twin';
import { step } from '../geom/snapset';
import { el, installDom, pointerEvent } from './s3-tape-harness';

let undo;
beforeAll(() => {
  undo = installDom();
});
afterAll(() => undo());

function fakeEnv() {
  const svg = el('svg');
  const root = el('div', {}, svg);
  root.connectedRoot = true;
  const q = [];
  const env = {
    prefix: 'fk',
    svg,
    on(target, type, fn, opts) {
      const h = (e) => svg.isConnected && fn(e);
      target.addEventListener(type, h, opts);
      return () => target.removeEventListener(type, h, opts);
    },
    later: (fn, ms) => q.push({ fn, ms }),
    touch: () => {},
    say: () => {},
  };
  const run = () => {
    for (let n = 0; q.length && n < 1000; n += 1) q.shift().fn();
  };
  return { env, root, q, run };
}

const type = (input, text) => {
  input.value = text;
  input.dispatchEvent(new window.MouseEvent('input', { bubbles: true }));
};

describe('review S4a — pressesTo agrees with the dial at a bound that is not a stop', () => {
  it('13 on a step of 5 with max 13 is never reached by the dial, so never by pressesTo', () => {
    const d = dial({ value: 0, min: 0, max: 13, step: 5 });
    d.nudge(1);
    d.nudge(1);
    d.nudge(1);
    expect(d.get()).toBe(10); // the dial steps back inside: 13 is not a stop
    const r = pressesTo(0, 13, step(5), [], { min: 0, max: 13 });
    expect(r.presses).toBe(Infinity);
    expect(r.gestures).toBe(Infinity);
  });

  it('the hold lands where the dial would (10), not on the bound 13', () => {
    const r = pressesTo(0, 10, step(5), [], { min: 0, max: 13 });
    expect(r.presses).toBe(2);
    expect(r.landed).toBe(10);
  });
});

describe('review S4a — a wrapped dial of notches is a circle', () => {
  const notches = () => dial({ values: [0, 90, 180, 270], wrap: [0, 360], value: 270 });

  it('350° snaps to the nearest notch on the circle (0), not 270', () => {
    const d = notches();
    d.set(350, 'key');
    expect(d.get()).toBe(0);
    expect(d.fit(-30)).toBe(0);
  });

  it('a nudge goes round the notches (§5.7 « angles wrap »)', () => {
    const d = notches();
    expect(d.nudge(1)).toBe(true);
    expect(d.get()).toBe(0);
    expect(d.nudge(-1)).toBe(true);
    expect(d.get()).toBe(270);
    expect(d.nudge(-2)).toBe(true);
    expect(d.get()).toBe(90);
  });
});

describe('review S4a — a press on the stepper flushes the twin of the same dial (P2)', () => {
  it('typed 150 then « + » before the pause: 151, and the late settle does not undo the press', () => {
    const f = fakeEnv();
    const d = dial({ value: 0, min: 0, max: 500, step: 1 });
    const input = el('input');
    input.value = '';
    const node = el('label', {}, input);
    f.root.appendChild(node);
    twin(f.env, d, { node, input });
    const s = stepperRow(f.env, d, { id: 'n' }); // no explicit flush: the dial's twin must still be flushed
    f.root.appendChild(s.node);
    type(input, '150');
    s.plus.dispatchEvent(pointerEvent('pointerdown'));
    s.plus.dispatchEvent(pointerEvent('pointerup'));
    expect(d.get()).toBe(151);
    f.run();
    expect(d.get()).toBe(151);
    expect(input.value).toBe('151');
  });
});
