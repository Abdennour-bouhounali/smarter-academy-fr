// « Le service des eaux »: the scene box and the pale decors (A2), the maths of the places — the strip cut at its
// ticks, the plan's scale, the water poured by a wound clock, the flows' units, the sweeps' exponents, the cage drawn in
// cavalier perspective — and the benches of the fiche, re-computed by an oracle of the test's own (seconds, litres,
// counted unit squares and cubes).
import { describe, expect, it } from 'vitest';
import {
  CAGE,
  H,
  LOUPE,
  PLAN,
  STRIP,
  UNITS,
  W,
  cav,
  clockAngle,
  cutStrip,
  perMinOf,
  planPx,
  pompesDecor,
  pisteDecor,
  pourFor,
  reserveDecor,
  stepsOf,
  sweep,
  texN,
  tickAt,
  txtN,
  unitTex,
  windHand,
} from './field';
import { benchOf, partOf } from './labs';
import { proveBench } from '../../../../test/benchProof';

const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
const close = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;
/** The oracle's own count: the small cubes (or squares, or segments) in one big one, counted one by one. */
const countIn = (n, d) => {
  let c = 0;
  const per = Array.from({ length: d }, () => n);
  const walk = (k) => {
    if (k === per.length) {
      c += 1;
      return;
    }
    for (let i = 0; i < per[k]; i += 1) walk(k + 1);
  };
  walk(0);
  return c;
};

describe('water-service: the scene box and the decors', () => {
  it('one box for every place, pale decors (A2)', () => {
    expect([W, H]).toEqual([960, 712]);
    for (const decor of [pisteDecor(), pompesDecor(), reserveDecor()]) {
      const fill = decor.match(/<rect width="960" height="712" fill="(#[0-9a-f]{6})"/)[1];
      expect(lightness(fill), fill).toBeGreaterThan(90);
    }
  });
  it('numbers are written the French way', () => {
    expect(txtN(43200)).toBe('43\u202f200');
    expect(txtN(12.6)).toBe('12,6');
    expect(texN(43200)).toBe('43\\,200');
    expect(texN(3.5)).toBe('3{,}5');
    // a unit's exponent never inside \\text (KaTeX would print it raw)
    expect(unitTex('m³/h')).toBe('\\text{ m}^{3}\\text{/h}');
    expect(unitTex('cm²')).toBe('\\text{ cm}^{2}');
    expect(unitTex('L/min')).toBe('\\text{ L/min}');
  });
});

describe('water-service: la piste', () => {
  it('the strip of one hour: 60 minute ticks over 840 px', () => {
    expect(STRIP.step * STRIP.n).toBe(STRIP.len);
    expect(tickAt(STRIP.x0 + 14 * 30 + 4, STRIP.x0, STRIP.step, STRIP.n)).toBe(30);
    expect(tickAt(-50, STRIP.x0, STRIP.step, STRIP.n)).toBe(0);
    expect(tickAt(2000, STRIP.x0, STRIP.step, STRIP.n)).toBe(60);
  });
  it('a cut leaves parts whose distances add up to the strip', () => {
    const { parts, whole } = cutStrip(43200, 60, 1);
    expect(whole).toBe(false);
    expect(cutStrip(720, 60, 60).whole).toBe(true);
    expect(parts.map((p) => p.dist)).toEqual([720, 42480]);
    expect(
      close(
        parts.reduce((s, p) => s + p.dist, 0),
        43200,
      ),
    ).toBe(true);
    // the minute strip cut at one second: 720 ÷ 60 = 12 m
    expect(cutStrip(720, 60, 1).parts[0].dist).toBe(12);
  });
  it('the plan: 84 m at 10 px a metre fills the strip’s width', () => {
    expect(planPx(PLAN.len)).toBe(STRIP.len);
    expect(planPx(12)).toBe(120);
    expect(planPx(17.5)).toBe(175);
  });
});

describe('water-service: le banc des pompes', () => {
  it('a hand wound: angles from 12 o’clock, never beyond its turn, 6° a second', () => {
    expect(clockAngle(0, 0, 0, -10)).toBe(0);
    expect(close(clockAngle(0, 0, 10, 0), 90)).toBe(true);
    expect(windHand(0, 0, 30).acc).toBe(30);
    expect(windHand(350, 350, 20).acc).toBe(360);
    expect(windHand(10, 10, 350).acc).toBe(0);
    expect(stepsOf(360)).toBe(60);
  });
  it('water poured: 450 L/min for one second is 7,5 L, for an hour 27 cages', () => {
    expect(pourFor(450, 1).litres).toBe(7.5);
    const hour = pourFor(450, 3600, { bucket: false });
    expect(hour).toMatchObject({ litres: 27000, cages: 27, part: 0 });
    expect(pourFor(450, 60)).toMatchObject({ litres: 450, bucket: 10, cages: 0, part: 440 });
  });
  it('a flow’s unit, brought back to litres a minute', () => {
    expect(perMinOf(7.5, 'L/s')).toBe(450);
    expect(perMinOf(27, 'm³/h')).toBe(450);
    expect(perMinOf(0.6, 'm³/min')).toBe(600);
    expect(perMinOf(600, 'L/h')).toBe(10);
  });
});

describe('water-service: la réserve', () => {
  it('a sweep: the length’s exponent times the directions', () => {
    for (const [big, small] of [
      ['m', 'cm'],
      ['m', 'dm'],
      ['km', 'm'],
      ['cm', 'mm'],
    ])
      for (const d of [1, 2, 3]) {
        const n = 10 ** (UNITS[big] - UNITS[small]);
        if (n ** d <= 1e6) expect(10 ** sweep(big, small, d).exp).toBe(countIn(n, d));
        else expect(sweep(big, small, d).exp).toBe((UNITS[big] - UNITS[small]) * d);
      }
    expect(sweep('dm', 'dm', 3).exp).toBe(0);
  });
  it('the cage in cavalier perspective: 10 dm a side, its depth at 45° halved, inside the scene', () => {
    const [x0, y0] = cav(CAGE, 0, 0, 0);
    const [x1] = cav(CAGE, 10, 0, 0);
    expect(x1 - x0).toBe(300);
    const [dx, dy] = cav(CAGE, 0, 1, 0);
    expect(close(Math.hypot(dx - x0, dy - y0), 15, 1e-3)).toBe(true);
    for (const C of [CAGE, LOUPE]) {
      const [xa, ya] = cav(C, C.n, C.n, C.n);
      expect(xa).toBeLessThanOrEqual(W);
      expect(ya).toBeGreaterThanOrEqual(0);
      expect(cav(C, 0, 0, 0)[1]).toBeLessThanOrEqual(H);
    }
    // the cage and the loupe never overlap
    expect(cav(CAGE, 10, 10, 0)[0]).toBeLessThan(LOUPE.x);
  });
});

describe('water-service: the benches of the fiche', () => {
  it('bande: the strip of one hour cut to a minute, then to a second', () => {
    expect(partOf(43.2, 2)).toEqual({ m: 12, s: 1, unit: 'm/s' });
    expect(partOf(43.2, 1).m).toBe(720);
    expect(partOf(57.6, 2).m).toBe(16);
    expect(partOf(28.8, 2).m).toBe(8);
    const S = benchOf({ kind: 'bande', first: 43.2 });
    expect(S.prefix).toBe('ws');
    expect(S.draw(S.first).formula).toContain('12 \\text{ m/s}');
    expect(S.draw({ v: 43.2, cut: 1 }).tone).toBe('no');
    // the drag snaps every 0,9 km/h: the challenges and the strip's ends fall on a snap; 12 km/h (the allure) is typed
    for (const v of [43.2, 3.6, 57.6, 28.8, 129.6]) expect(close(v / 0.9, Math.round(v / 0.9))).toBe(true);
    expect(S.settle({ v: 12 }).v).toBe(12);
    expect(S.drag.end([10 + 700 * (57.6 / 129.6)], S.first).v).toBe(57.6);
    proveBench(
      S,
      [{ v: 57.6 }, { v: 28.8 }],
      [
        { v: 0.9, cut: 0 },
        { v: 129.6, cut: 1 },
        { v: 3.6, cut: 2 },
      ],
    );
  });
  it('horloge: the clock wound, the water of those seconds', () => {
    const S = benchOf({ kind: 'horloge', first: 450 });
    expect(S.draw(S.first).formula).toBe('$\\dfrac{450 \\text{ L}}{60 \\text{ s}} = 7{,}5 \\text{ L/s}$');
    expect(S.draw({ q: 27, u: 'm³/h', t: 1 }).formula).toContain('7{,}5 \\text{ L/s}');
    // a cage of 1 m³ in 8 min: 1 000 ÷ 8 = 125 L/min
    expect(1000 / 8).toBe(125);
    expect(S.drag.hand([140 + 100, 170], S.first).t).toBe(15);
    expect(S.drag.hand([140, 170 - 100], S.first).t).toBe(60);
    proveBench(
      S,
      [{ q: 125 }, { q: 10, u: 'L/s' }],
      [
        { q: 27000, u: 'L/s', t: 1 },
        { q: 0.1, u: 'L/s', t: 1 },
        { q: 99999, u: 'm³/h', t: 60 },
      ],
    );
  });
  it('cube: a row, a floor, a cube of small units', () => {
    const S = benchOf({ kind: 'cube', first: ['m', 'cm', 2] });
    expect(S.draw(S.first).formula).toBe('$1 \\text{ m}^{2} = 10^{4} \\text{ cm}^{2}$');
    expect(S.draw({ ...S.first, d: 3 }).formula).toContain('10^{6}');
    expect(S.draw({ big: 'm', small: 'cm', d: 1, x: 40 }).svg).toContain(`40 m = ${txtN(4000)} cm`);
    expect(S.draw({ big: 'dm', small: 'dm', d: 3, x: 1 }).formula).toContain('10^{0}');
    expect(S.press.small({ big: 'cm', small: 'mm' }, 'm')).toEqual({});
    expect(S.drag.sweep([140 + 170 + 60, 300 - 170 - 60], S.first).d).toBe(3);
    expect(S.drag.sweep([140 + 170, 300], S.first).d).toBe(1);
    proveBench(
      S,
      [
        { big: 'km', small: 'm', d: 2 },
        { big: 'cm', small: 'mm', d: 3 },
      ],
      [
        { big: 'km', small: 'mm', d: 3, x: 9999 },
        { big: 'm', small: 'cm', d: 1, x: 0.001 },
      ],
    );
  });
});
