// « Le Grand Zoom » (`grand-zoom`) — its rules, PURE: the places of the climb never overlap and never move, and each
// machine's mathematics is right (checked against plain arithmetic) and refuses what it cannot play.
import { describe, it, expect } from 'vitest';
import {
  layout,
  starsFor,
  exponentAt,
  winchOf,
  wheelsTex,
  powerTex,
  ruleOf,
  beamOf,
  beamValue,
  cableOf,
  ticksOf,
  squareOf,
  intervalOf,
  frTex,
  frText,
  HEAD,
} from './rules';

const quiz = (n) => ({ quiz: { items: Array.from({ length: n }, () => ({})) } });
const STEPS = [quiz(4), { machine: {} }, { machine: {} }, { rounds: [] }, { rounds: [] }];

describe('the climb', () => {
  it('places every step higher than the one before, and the same on every call', () => {
    const a = layout(STEPS, { volley: true });
    expect(layout(STEPS, { volley: true })).toEqual(a);
    const walls = a.steps.map((s) => s.wall);
    expect([...walls].sort((x, y) => x - y)).toEqual(walls);
    expect(a.end).toBeGreaterThan(walls.at(-1));
  });
  it('gives the warm-up one stretch per question, its portals well above the start of each stretch', () => {
    const { steps } = layout(STEPS, { volley: true });
    const { from, gates } = steps[0].quiz;
    expect(gates).toHaveLength(4);
    gates.forEach((h, k) => expect(h - (k ? gates[k - 1] : from)).toBeGreaterThan(HEAD + 300));
    expect(steps[0].wall).toBeGreaterThan(gates.at(-1));
  });
  it('hangs the second question of each question above its portals, below the next ones and below the road’s end', () => {
    const { steps } = layout(STEPS, { volley: true });
    const { gates, second } = steps[0].quiz;
    expect(second).toHaveLength(gates.length);
    second.forEach((h, k) => {
      expect(h - gates[k]).toBeGreaterThan(HEAD + 200);
      expect((gates[k + 1] ?? steps[0].wall) - h).toBeGreaterThan(HEAD);
    });
  });
  it('hangs lanterns after a machine only, between it and the next step, never two at one height', () => {
    const { steps } = layout(STEPS, { volley: true });
    expect(steps[0].volley).toBeUndefined();
    expect(steps[3].volley).toBeUndefined();
    for (const i of [1, 2]) {
      const hs = steps[i].volley.flat().map((o) => o.h);
      expect(new Set(hs).size).toBe(hs.length);
      expect(Math.min(...hs)).toBeGreaterThan(steps[i].wall);
      expect(Math.max(...hs)).toBeLessThan(steps[i + 1].wall);
      // two neighbours are never on the same side: he can always pass beside one
      steps[i].volley.forEach((q) => q.slice(1).forEach((o, j) => expect(o.x).not.toBe(q[j].x)));
    }
    expect(layout(STEPS).steps[1].volley).toBeUndefined();
  });
  it('reads the ruler: 600 px for a power of ten, from 10⁻⁴', () => {
    expect([0, 599, 600, 2400, 2401].map(exponentAt)).toEqual([-4, -4, -3, 0, 0]);
    expect([0, 1, 2, 3].map(starsFor)).toEqual([3, 2, 2, 1]);
  });
});

describe('the winch', () => {
  it('counts the wheels that remain', () => {
    expect(winchOf({ a: 10, m: 3, n: 5 }).e).toBe(-2);
    expect(winchOf({ a: 2, m: 2, n: 5 }).e).toBe(-3);
    expect(winchOf({ a: 10, m: 4, n: 1 }).e).toBe(3);
    expect(10 ** 3 / 10 ** 5).toBeCloseTo(10 ** -2, 12);
    expect((2 * 2) / 2 ** 5).toBe(1 / 8);
  });
  it('shows floors that hold the departure, the arrival and both sides of 1', () => {
    for (const lv of [
      { a: 10, m: 3, n: 5 },
      { a: 2, m: 2, n: 5 },
      { a: 3, m: 4, n: 1 },
    ]) {
      const w = winchOf(lv);
      expect(w.floors).toContain(0);
      expect(w.floors).toContain(w.e);
      expect(w.floors).toContain(-w.e);
      expect([...w.floors].sort((x, y) => y - x)).toEqual(w.floors);
    }
  });
  it('writes what is on the wheels, and the value of a power', () => {
    expect(wheelsTex(10, 3, 5)).toBe(
      '\\dfrac{10 \\times 10 \\times 10}{10 \\times 10 \\times 10 \\times 10 \\times 10}',
    );
    expect(wheelsTex(10, 0, 2)).toBe('\\dfrac{1}{10 \\times 10}');
    expect(wheelsTex(2, 3, 0)).toBe('2 \\times 2 \\times 2');
    expect(wheelsTex(2, 0, 0)).toBe('1');
    expect(powerTex(10, -2)).toBe('\\dfrac{1}{100} = 0{,}01');
    expect(powerTex(2, -3)).toBe('\\dfrac{1}{8}');
    expect(powerTex(10, 3)).toBe('1\\,000');
    expect(winchOf({ a: 10, m: 2, n: 4, prod: true }).first).toBe('10^{2} \\times 10^{-4}');
  });
  it('refuses a level it cannot play', () => {
    for (const lv of [
      { a: 10, m: 3, n: 3 },
      { a: 10, m: 7, n: 1 },
      { a: 1, m: 2, n: 4 },
      { a: 10, m: 6, n: 1 },
      { a: 2.5, m: 1, n: 3 },
    ])
      expect(() => winchOf(lv), JSON.stringify(lv)).toThrow();
  });
});

describe('the counter', () => {
  it('adds, subtracts or multiplies the exponents', () => {
    expect(ruleOf({ a: 10, m: 12, n: -9, op: 'prod' }).e).toBe(3);
    expect(ruleOf({ a: 7, m: 5, n: 8, op: 'quot' }).e).toBe(-3);
    expect(ruleOf({ a: 2, m: 3, n: 4, op: 'pow' }).e).toBe(12);
    expect(2 ** 3 * 2 ** 3 * 2 ** 3 * 2 ** 3).toBe(2 ** 12);
    expect(ruleOf({ a: 10, m: 5, n: -3, op: 'prod' }).tex).toBe('10^{5} \\times 10^{-3}');
    expect(() => ruleOf({ a: 2, m: 3, n: 4, op: 'sum' })).toThrow();
  });
});

describe('the beam', () => {
  it('is worth a × 10ⁿ, exactly', () => {
    const moon = beamOf({ a: 3.84, e: 5 });
    expect(moon.value).toBe(384000);
    expect(beamOf({ a: 2, e: -6 }).value).toBe(0.000002);
    expect(beamValue(3.84, 3)).toBe(3840);
    expect(moon.lo).toBeLessThan(moon.start + 1);
    expect(moon.hi).toBeGreaterThan(moon.e);
    expect(moon.start).not.toBe(moon.e);
  });
  it('refuses a number that is not a mantissa', () => {
    expect(() => beamOf({ a: 38.4, e: 4 })).toThrow();
    expect(() => beamOf({ a: 0.5, e: 2 })).toThrow();
  });
});

describe('the cable', () => {
  it('4 across and 2 up: its square is 20, between 4,4 and 4,5, nearer 4,5', () => {
    const c = cableOf({ dx: 4, dy: 2 });
    expect(c.A2).toBe(20);
    expect(c.tenth).toBe(4.5);
    expect(c.other).toBe(4.4);
    expect(c.hundredth).toBe(4.47);
    expect(4.47 ** 2).toBeLessThan(20);
    expect(4.48 ** 2).toBeGreaterThan(20);
    expect(Math.abs(4.5 - c.root)).toBeLessThan(Math.abs(4.4 - c.root));
  });
  it('zooms twice on the interval where the square passes through 20', () => {
    let lo = 0;
    const seen = [];
    for (const step of [1, 0.1, 0.01]) {
      const ts = ticksOf(lo, step);
      const i = intervalOf(ts, 20);
      expect(i).toBeGreaterThanOrEqual(0);
      expect(squareOf(ts[i])).toBeLessThan(20);
      expect(squareOf(ts[i + 1])).toBeGreaterThan(20);
      lo = ts[i];
      seen.push(lo);
    }
    expect(seen).toEqual([4, 4.4, 4.47]);
  });
  it('refuses a root that is whole', () => {
    expect(() => cableOf({ dx: 3, dy: 4 })).toThrow();
  });
});

describe('numbers as the student reads them', () => {
  it('writes a comma and thin spaces', () => {
    expect(frTex(384000)).toBe('384\\,000');
    expect(frTex(0.000002)).toBe('0{,}000\\,002');
    expect(frTex(-4.47)).toBe('-4{,}47');
    expect(frText(19.9809)).toBe('19,9809');
    expect(frText(-2)).toBe('−2');
  });
});
