// « Ombres et lumière »: the scene box, the pale decors (A2), the rays of the three places against an oracle of the
// test's own (a ray followed in space, not the homothety's formula), the scales of the drawings and the benches of the
// fiche.
import { describe, expect, it } from 'vitest';
import {
  GAUGE,
  H,
  LB,
  TB,
  TH,
  W,
  barsSvg,
  castOnDrap,
  castOnTable,
  castThroughLens,
  gaugeAt,
  gaugeSvg,
  gy,
  hallDecor,
  hookSvg,
  laboAt,
  laboDecor,
  lpx,
  pinholeSvg,
  plateRatio,
  snapTo,
  tableDecor,
  tpx,
} from './field';
import { benchOf } from './labs';
import { proveBench } from '../../../../test/benchProof';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
/** The oracle: a ray from the source S through the point P, followed until its coordinate `axis` reaches `level`. */
const follow = (S, P, axis, level) => {
  const t = (level - S[axis]) / (P[axis] - S[axis]);
  return S.map((s, i) => s + t * (P[i] - s));
};
const near = (a, b) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i], 9));

describe('shadow-light: the scene box and the decors', () => {
  it('one box for every place, pale decors (A2)', () => {
    expect([W, H]).toEqual([960, 712]);
    for (const decor of [tableDecor(), laboDecor(), hallDecor()]) {
      const fill = decor.match(/<rect width="960" height="712" fill="(#[0-9a-f]{6})"/)[1];
      expect(lightness(fill), fill).toBeGreaterThan(90);
    }
    const hook = hookSvg().match(/fill="(#[0-9a-f]{6})"/)[1];
    expect(lightness(hook)).toBeGreaterThan(90);
  });
  it('no text under 13 px in the drawings', () => {
    const all = [
      tableDecor(),
      laboDecor(),
      hallDecor(),
      gaugeSvg(56, { live: true, k: 3 }),
      pinholeSvg({ d: 38, screen: 9.5, candle: 15, open: true }),
      barsSvg({ h: 28, s: 98, his: 80 }),
    ].join('');
    for (const m of all.matchAll(/font-size="(\d+)"/g)) expect(Number(m[1])).toBeGreaterThanOrEqual(13);
  });
});

describe('shadow-light: the lamp over the table', () => {
  it('every shadow is the end of the ray from the lamp through the plate’s point', () => {
    for (const h of [21, 28, 42, 56, 63])
      for (const p of [
        [12, 5],
        [-7, 3],
        [0, -9],
      ]) {
        const [x, y] = follow([0, 0, TB.lamp], [...p, h], 2, 0);
        near(castOnTable(TB.lamp, h, p), [x, y]);
      }
  });
  it('the gauge: a plate at 56 cm under the lamp at 84 cm triples, at 28 cm × 1,5; a height read back from its place', () => {
    expect(plateRatio(84, 56)).toBe(3);
    expect(plateRatio(84, 28)).toBe(1.5);
    expect(plateRatio(84, 0)).toBe(1);
    for (const h of [0, 21, 56, 84]) expect(gaugeAt(gy(h))).toBeCloseTo(h, 9);
    expect(gy(TB.lamp)).toBeGreaterThan(0);
    expect(GAUGE.y0).toBeLessThanOrEqual(H);
  });
  it('the table’s plan: the foot O, 4 px a cm, a nose 18 cm out stays inside after × 3', () => {
    expect(tpx([0, 0])).toEqual([TB.ox, TB.oy]);
    const [x] = tpx([3 * 18, 0]);
    expect(x).toBeLessThan(W);
    expect(snapTo(55.6, 1, 0, 80)).toBe(56);
  });
});

describe('shadow-light: the enlarger', () => {
  it('every point of the print is the end of the ray through the lens: the other side of O', () => {
    for (const n of [2, 3, 5])
      for (const p of [
        [12, 5],
        [-8, -15],
      ]) {
        const [x, y] = follow([...p, 4], [0, 0, 0], 2, -4 * n);
        near(castThroughLens(4, 4 * n, p), [x, y]);
        expect(Math.sign(x)).toBe(-Math.sign(p[0]));
      }
  });
  it('the darkroom’s plan: a mm is 2 px, a pin read back to the nearest mm', () => {
    expect(lpx([0, 0])).toEqual([LB.ox, LB.oy]);
    for (const p of [
      [-60, -25],
      [40, 75],
    ])
      expect(laboAt(lpx(p))).toEqual(p);
    // the paper (± 90 mm) holds the cat × −5 (eye 12 → −60)
    expect(Math.abs(-5 * 12)).toBeLessThanOrEqual(LB.photo);
  });
});

describe('shadow-light: the theatre', () => {
  it('the drap’s shadow is the end of the ray from the lamp through the puppet’s top', () => {
    for (const [D, d, h] of [
      [385, 110, 28],
      [405, 90, 19],
      [352, 64, 17],
    ]) {
      const [, y] = follow([0, 0], [d, h], 0, D);
      expect(castOnDrap(D, d, h)).toBeCloseTo(y, 9);
    }
    expect(castOnDrap(385, 110, 28)).toBe(98);
    expect(castOnDrap(405, 90, 19)).toBe(85.5);
    // the pinhole box: the screen behind the hole, the image upside down
    expect(castOnDrap(-9.5, 38, 15)).toBe(-3.75);
  });
  it('the hall’s scale holds the drap at 405 cm', () => {
    expect(TH.ox + 2 * 405).toBeLessThanOrEqual(W);
  });
});

describe('shadow-light: the benches of the fiche', () => {
  it('lampe: the triangle and its shadow from O', () => {
    const spec = benchOf({ kind: 'lampe', first: 1.5 });
    expect(spec.draw(spec.first).formula).toContain('1{,}5');
    proveBench(spec, [{ k: 0.5 }], [{ k: 0.2 }, { k: 4, cx: 6, cy: 4 }, { k: 1, cx: -4, cy: -4 }]);
    // the corner dragged: taken where it is drawn, it stays; moved right, it goes right (half-units)
    const at = spec.draw(spec.first).svg.match(/data-drag="c" transform="translate\(([\d.]+) ([\d.]+)\)"/);
    const [gx, gy0] = [Number(at[1]), Number(at[2])];
    expect(spec.drag.c([gx, gy0], spec.first, spec.first)).toEqual({ cx: 3, cy: 3 });
    expect(spec.drag.c([gx + 120, gy0], spec.first, spec.first).cx).toBeGreaterThan(3);
    // a ratio of 4 and one of 0,2: the whole drawing stays in the view
    for (const k of [0.2, 4]) {
      const svg = spec.draw({ ...spec.first, k }).svg;
      for (const m of svg.matchAll(/<path d="M([^"]+)z"/g))
        for (const [x, y] of m[1].split('L').map((p) => p.trim().split(' ').map(Number))) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(720);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(y).toBeLessThanOrEqual(370);
        }
    }
  });
  it('agrandisseur: the sign turns the image round O', () => {
    const spec = benchOf({ kind: 'agrandisseur', first: -2 });
    proveBench(spec, [{ k: -1 }], [{ k: 0 }, { k: 5 }, { k: -5, cx: 6, cy: -4 }]);
    expect(spec.draw({ ...spec.first, k: 0 }).tone).toBe('no');
    expect(spec.draw({ ...spec.first, k: -1 }).lines.join(' ')).toContain('symétrie centrale');
  });
  it('theatre: the two quotients equal, the puppet leaned is no homothety', () => {
    const spec = benchOf({ kind: 'theatre', first: 110 });
    expect(spec.draw(spec.first).lines.join(' ')).toContain('98');
    proveBench(spec, [{ h: 25, d: 100, D: 400 }], [{ tilt: 1 }, { h: 10, d: 80, D: 200 }, { h: 40, d: 400, D: 500 }]);
    expect(spec.press.tilt({ tilt: 0 })).toEqual({ tilt: 1 });
    expect(spec.draw({ ...spec.first, tilt: 1 }).tone).toBe('no');
    // the puppet never passes the drap
    expect(spec.settle({ h: 20, d: 390, D: 300 }).d).toBe(280);
  });
});
