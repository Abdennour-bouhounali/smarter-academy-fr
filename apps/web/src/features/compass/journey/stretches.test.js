import { describe, it, expect } from 'vitest';
import { DESIGNS, STRETCH_LEN, designFor, layStretch, rampArc, comboStep, duskOf } from './stretches';

const G = 620;
const V = 430;

describe('the stretches between two stops', () => {
  it('rotate so two consecutive stretches always differ, and a round of 8 shows every design', () => {
    let prev = null;
    const seen = new Set();
    for (let n = 0; n < 40; n += 1) {
      const d = designFor(n, prev);
      expect(d).not.toBe(prev);
      if (n < 8) seen.add(d);
      prev = d;
    }
    expect([...seen].sort()).toEqual([...DESIGNS].sort());
  });

  it('last about 6 to 9 seconds at cruising speed', () => {
    expect(STRETCH_LEN / V).toBeGreaterThanOrEqual(6);
    expect(STRETCH_LEN / V).toBeLessThanOrEqual(9);
  });

  it('lay their things inside the stretch, sorted, each design with its own toy', () => {
    const toy = { turbo: 'turbos', ramp: 'ramps', balloons: 'balloons', cones: 'cones', bunting: 'buntings', parade: 'passers' };
    for (const d of DESIGNS) {
      const L = layStretch(d, 1000, 1000 + STRETCH_LEN, G);
      expect(L.design).toBe(d);
      expect(L[toy[d]].length).toBeGreaterThan(0);
      for (const k of ['stars', 'balloons', 'cones', 'passers']) {
        const xs = L[k].map((o) => o.x);
        expect(xs).toEqual([...xs].sort((a, b) => a - b));
        expect(xs.every((x) => x >= 1000 && x < 1000 + STRETCH_LEN)).toBe(true);
      }
      expect(L.stars.length + L.balloons.length).toBeGreaterThan(8); // things to take on every stretch
    }
  });

  it('put every star where a ride, a jump or a held jump reaches (never higher than G − 440, never under the road)', () => {
    for (const d of DESIGNS) {
      const L = layStretch(d, 0, STRETCH_LEN, G);
      for (const s of [...L.stars, ...L.balloons]) {
        expect(s.y).toBeGreaterThanOrEqual(G - 470);
        expect(s.y).toBeLessThanOrEqual(G - 90);
      }
    }
  });

  it('draw a ramp arc along his flight: it rises then falls back toward the road', () => {
    const a = rampArc(500, G);
    expect(a.length).toBeGreaterThan(6);
    const ys = a.map((p) => p.y);
    const top = Math.min(...ys);
    expect(ys[0]).toBeGreaterThan(top);
    expect(ys.at(-1)).toBeGreaterThan(top);
    expect(G - 118 - top).toBeGreaterThan(300); // a throw higher than a plain jump
  });

  it('bunting: stars under it (the duck line) and stars over it (a held jump), never across the rope', () => {
    const L = layStretch('bunting', 0, STRETCH_LEN, G);
    for (const b of L.buntings) {
      const inside = L.stars.filter((s) => s.x >= b.x0 && s.x <= b.x1);
      expect(inside.some((s) => s.y === G - 100)).toBe(true);
      expect(inside.some((s) => s.y === G - 400)).toBe(true);
      expect(inside.every((s) => s.y === G - 100 || s.y === G - 400)).toBe(true);
    }
  });
});

describe('the combo', () => {
  it('grows while he collects, pops at ×5, a firework at ×10, and resets quietly on a miss', () => {
    let n = 0;
    const pops = [];
    for (let i = 0; i < 10; i += 1) {
      const r = comboStep(n, 'got');
      n = r.n;
      pops.push(r.pop);
    }
    expect(n).toBe(10);
    expect(pops[4]).toBe('pop');
    expect(pops[9]).toBe('firework');
    expect(pops.filter(Boolean)).toHaveLength(2);
    expect(comboStep(n, 'miss')).toEqual({ n: 0, pop: null });
  });
});

describe('the sky', () => {
  it('drifts from day (first stop) to sunset (last stop of the round), and starts again', () => {
    expect(duskOf(0, 8)).toBe(0);
    expect(duskOf(7, 8)).toBe(1);
    expect(duskOf(8, 8)).toBe(0);
    expect(duskOf(3, 8)).toBeGreaterThan(duskOf(2, 8));
  });
});
