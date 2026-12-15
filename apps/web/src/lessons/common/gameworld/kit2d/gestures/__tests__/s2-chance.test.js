// KIT2D GESTURES S2 — geom/chance.js: the outcome depends on rand only, the turns on distance only (§3.2 C1–C2, §10.1).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { bag, coin, die, draw, law, layout, pick, spinAt, spinPlan, turnsOf, weighted } from '../geom/chance';
import { frac } from '../geom/exact';
import { wrap } from '../geom/vec';

/** A seeded generator (mulberry32): the tests draw the same numbers every run. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A rand that gives the listed numbers and counts its calls. */
function script(...xs) {
  const r = () => {
    r.calls += 1;
    return xs.shift();
  };
  r.calls = 0;
  return r;
}

const wheel = [
  { weight: 3, label: 'rouge' },
  { weight: 1, label: 'bleu' },
  { weight: 4, label: 'vert' },
];

describe('chance — pick and layout', () => {
  it('pick: by weight, one call; zero weights never come out', () => {
    expect(pick(script(0), [1, 1])).toBe(0);
    expect(pick(script(0.49), [1, 1])).toBe(0);
    expect(pick(script(0.5), [1, 1])).toBe(1);
    expect(pick(script(0.2), [0, 1, 1])).toBe(1);
    expect(pick(script(0.9999999999999999), [1, 1, 0])).toBe(1);
    const r = script(0.3);
    pick(r, [2, 5]);
    expect(r.calls).toBe(1);
    expect(() => pick(script(0), [0, 0])).toThrow();
    expect(() => pick(script(0), [1, -1])).toThrow();
  });
  it('layout: shares of 360, or the sizes given', () => {
    expect(layout(wheel)).toEqual([
      { from: 0, to: 135, mid: 67.5, size: 135 },
      { from: 135, to: 180, mid: 157.5, size: 45 },
      { from: 180, to: 360, mid: 270, size: 180 },
    ]);
    expect(layout([{ size: 90 }, { size: 270 }], { start: 90 }).map((s) => s.from)).toEqual([90, 180]);
  });
});

describe('chance — spinPlan', () => {
  it('the outcome comes from rand only, drawn FIRST; the landing second', () => {
    const r = script(0.5, 0.5);
    const p = spinPlan(r, wheel);
    expect(r.calls).toBe(2);
    expect(p.index).toBe(2); // 0.5 × 8 = 4 ≥ 3 + 1
    expect(p.sector.label).toBe('vert');
    expect(p.landing).toBe(270);
    // the same two numbers give the same plan, whatever happened before
    expect(spinPlan(script(0.5, 0.5), wheel)).toEqual(p);
  });
  it('the landing stays inside its sector, away from its edges, in whole degrees', () => {
    const rand = seeded(7);
    const secs = layout(wheel);
    for (let k = 0; k < 500; k += 1) {
      const p = spinPlan(rand, wheel);
      const s = secs[p.index];
      expect(Number.isInteger(p.landing)).toBe(true);
      expect(p.landing).toBeGreaterThanOrEqual(s.from + 0.15 * s.size);
      expect(p.landing).toBeLessThanOrEqual(s.to - 0.15 * s.size);
    }
  });
  it('at the end the landing sits under the pointer, after the whole turns asked', () => {
    const rand = seeded(11);
    for (const dir of [-1, 1])
      for (let k = 0; k < 200; k += 1) {
        const from = (k * 37) % 360;
        const p = spinPlan(rand, wheel, { from, dir, minTurns: 3, extraTurns: k % 4, pointer: 90 });
        expect(wrap(p.landing + p.to, [0, 360])).toBe(90);
        expect(Math.sign(p.total)).toBe(dir);
        expect(Math.abs(p.total)).toBeGreaterThanOrEqual(p.turns * 360);
        expect(Math.abs(p.total)).toBeLessThan((p.turns + 1) * 360);
        expect(p.turns).toBe(3 + (k % 4));
      }
  });
  it('a sector too thin for a whole degree lands on its middle', () => {
    const p = spinPlan(script(0, 0.3), [
      { size: 0.5, weight: 1 },
      { size: 359.5, weight: 0 },
    ]);
    expect(p.landing).toBe(0.25);
  });
  it('the turn count depends on the drag distance only', () => {
    expect(turnsOf(0)).toBe(3);
    expect(turnsOf(239)).toBe(3);
    expect(turnsOf(240)).toBe(4);
    expect(turnsOf(5000)).toBe(8);
    expect(turnsOf(-10)).toBe(3);
    expect(turnsOf(300, { per: 100, min: 1, max: 10 })).toBe(4);
  });
  it('spinAt: a closed form of the elapsed time, the same in 50 ms steps or 16.7 ms frames', () => {
    const p = spinPlan(script(0.1, 0.9), wheel, { from: 10 });
    expect(spinAt(p, 0)).toBe(10);
    expect(spinAt(p, 3200)).toBe(p.to);
    expect(spinAt(p, 99999)).toBe(p.to);
    let live = 0;
    for (let i = 0; i < 60; i += 1) live += 1000 / 60;
    const replay = 50 * 20;
    expect(spinAt(p, live)).toBeCloseTo(spinAt(p, replay), 6);
    for (let t = 0; t < 3200; t += 100)
      expect(Math.abs(spinAt(p, t + 100) - p.from)).toBeGreaterThanOrEqual(Math.abs(spinAt(p, t) - p.from));
  });
});

describe('chance — devices and draws', () => {
  it('laws are exact fractions', () => {
    expect(law(die()).map((o) => o.p)).toEqual(Array(6).fill(frac(1, 6)));
    expect(
      law(
        bag([
          { label: 'rouge', count: 3 },
          { label: 'noire', count: 5 },
        ]),
      ),
    ).toEqual([
      { label: 'rouge', p: frac(3, 8) },
      { label: 'noire', p: frac(5, 8) },
    ]);
    expect(law(coin())[0]).toEqual({ label: 'pile', p: frac(1, 2) });
    expect(law(die(6, [1, 1, 1, 1, 1, 5]))[5].p).toEqual(frac(1, 2));
  });
  it('one rand call per draw; the results depend on rand only', () => {
    const r = script(0, 0.99, 0.5);
    const d = draw(r, die(), 3);
    expect(r.calls).toBe(3);
    expect(d.results).toEqual([1, 6, 4]);
    expect(d.counts).toEqual([1, 0, 0, 1, 0, 1]);
    expect(draw(seeded(3), coin(), 50)).toEqual(draw(seeded(3), coin(), 50));
  });
  it('a bag without replacement loses each ball drawn', () => {
    const d = draw(
      seeded(5),
      bag(
        [
          { label: 'R', count: 2 },
          { label: 'N', count: 3 },
        ],
        { replace: false },
      ),
      5,
    );
    expect(d.counts).toEqual([2, 3]);
    expect(() => draw(seeded(5), bag([{ label: 'R', count: 1 }], { replace: false }), 2)).toThrow();
  });
  it('weights are respected over 10⁴ draws (a loaded die, a wheel)', () => {
    const n = 10000;
    const loaded = draw(seeded(2024), die(6, [1, 1, 1, 1, 1, 5]), n);
    expect(loaded.counts[5] / n).toBeGreaterThan(0.48);
    expect(loaded.counts[5] / n).toBeLessThan(0.52);
    const rand = seeded(99);
    const tally = [0, 0, 0];
    for (let k = 0; k < n; k += 1) tally[spinPlan(rand, wheel).index] += 1;
    [3 / 8, 1 / 8, 4 / 8].forEach((p, i) => expect(Math.abs(tally[i] / n - p)).toBeLessThan(0.02));
    const w = draw(
      seeded(1),
      weighted([
        { label: 'a', weight: 1 },
        { label: 'b', weight: 3 },
      ]),
      n,
    );
    expect(Math.abs(w.counts[1] / n - 0.75)).toBeLessThan(0.02);
  });
  it('chance.js keeps no chance of its own', () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const code = readFileSync(join(here, '..', 'geom', 'chance.js'), 'utf8').replace(
      /\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm,
      '',
    );
    expect(code).not.toMatch(/Math\.random|Date|performance|setTimeout/);
  });
});
