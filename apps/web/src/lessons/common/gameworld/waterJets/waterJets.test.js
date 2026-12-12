// « La place aux jets d’eau »: the scene box, the pale decor (A2), the factors and programs, the arch IS the graph of
// its program, the carpet's counter, the program card's moves (pull out, split, mould, cross « = »), the benches.
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import {
  B,
  CARPET,
  H,
  LAT,
  N,
  RX,
  RY,
  V,
  W,
  cardTex,
  commonTex,
  cornerSvg,
  countOf,
  crossOver,
  curveOf,
  factorTex,
  feetOf,
  fx,
  hAt,
  monoTex,
  mouldPoly,
  mouldTex,
  nozzleAt,
  polyEq,
  polyOfCard,
  polyTex,
  productOfCard,
  productTex,
  pullOut,
  snapX,
  splitPiece,
  squareSvg,
  tn,
  topOf,
  txt,
} from './field';
import { BENCH_CARDS, LB, LC, benchFeet, benchOf, factorsOf, halfOf, mouldOf } from './labs';
import { cardOf, rootsOf } from './places/grandjet';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};

describe('the scenes', () => {
  it('kit2d’s scene box: 960 × 712', () => {
    expect([W, H]).toEqual([960, 712]);
  });
  it('the decor is PALE (A2): every fill of a shape at 60 % lightness or more', () => {
    for (const art of [cornerSvg(), squareSvg()]) {
      const fills = [...art.matchAll(/<(?:rect|path|ellipse|circle)[^>]*fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
      expect(fills.length).toBeGreaterThan(2);
      for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(60);
    }
  });
  it('the square is drawn to scale, the same both ways: 50 px per metre, the ruler −8 … 8 inside the scene', () => {
    expect(RX(1) - RX(0)).toBe(RY(0) - RY(1));
    expect(RX(LAT.min)).toBeGreaterThan(0);
    expect(RX(LAT.max)).toBeLessThan(W);
    expect(snapX(RX(2.3))).toBe(2.5);
    expect(snapX(RX(-20))).toBe(-8);
  });
  it('the carpet’s nozzles stay inside the scene, the back row narrower than the front', () => {
    for (let r = 0; r < CARPET.rows; r++)
      for (let c = 0; c < CARPET.cols; c++) {
        const [x, y] = nozzleAt(r, c);
        expect(x > 0 && x < W && y > 0 && y < H).toBe(true);
      }
    expect(nozzleAt(0, 7)[0] - nozzleAt(0, 0)[0]).toBeLessThan(nozzleAt(5, 7)[0] - nozzleAt(5, 0)[0]);
  });
});

describe('numbers and factors', () => {
  it('writes numbers in French', () => {
    expect(tn(2.5)).toBe('2{,}5');
    expect(txt(-3)).toBe('−3');
    expect(txt(6.125)).toBe('6,125');
  });
  it('writes a factor as the program does', () => {
    expect(factorTex(fx(1, 1))).toBe('x + 1');
    expect(factorTex(fx(-1, 3, 'n'))).toBe('3 - x');
    expect(factorTex(fx(2, -2))).toBe('2x - 2');
    expect(factorTex(fx(-2, 5, 'n'))).toBe('5 - 2x');
    expect(productTex([fx(1, 1), fx(-1, 3, 'n')])).toBe('(x + 1)(3 - x)');
  });
  it('feet and top of an arch, re-computed by sampling', () => {
    const f = [fx(1, 1), fx(-1, 3, 'n')];
    expect(feetOf(f)).toEqual([-1, 3]);
    expect(topOf(f)).toEqual({ x: 1, h: 4 });
    // sampled: the highest point of the product over the ruler, every centimetre
    let best = { x: 0, h: -Infinity };
    for (let i = -800; i <= 800; i++) if (hAt(f, i / 100) > best.h) best = { x: i / 100, h: hAt(f, i / 100) };
    expect(best).toEqual({ x: 1, h: 4 });
    // (x + 1)(3 − x) developed: 3 + 2x − x², written highest power first
    expect(polyTex([3, 2, -1], { order: 'down' })).toBe('-x^2 + 2x + 3');
  });
  it('rootsOf finds the feet of a program of degree 2', () => {
    expect(rootsOf([0, 5, -1])).toEqual([0, 5]);
    expect(rootsOf([9, 0, -4])).toEqual([-1.5, 1.5]);
  });
});

describe('the arch IS the graph of its program', () => {
  it('its water lies on h(x) between the feet; under the floor, dashed and clipped', () => {
    const f = [fx(2, -2), fx(-1, 4, 'n')];
    const h = (x) => hAt(f, x);
    const { water, under } = curveOf(h, { feet: feetOf(f) });
    const pts = [...water.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    expect(pts.length).toBeGreaterThan(8);
    for (const [px, py] of pts) {
      const x = (px - LAT.x0) / LAT.u;
      expect(Math.abs(py - RY(Math.max(0, h(x))))).toBeLessThan(0.2);
    }
    expect(pts[0][0]).toBeCloseTo(RX(1), 0);
    expect(pts.at(-1)[0]).toBeCloseTo(RX(4), 0);
    expect(under.length).toBe(2);
    for (const d of under)
      for (const m of d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) expect(Number(m[2])).toBeLessThanOrEqual(LAT.cut + 0.1);
  });
});

describe('the carpet’s counter', () => {
  it('is rows × columns × tap: 0 as soon as one of them is 0', () => {
    for (let r = 0; r <= 6; r++)
      for (let c = 0; c <= 8; c++)
        for (const g of [0, 1]) {
          const rows = Array.from({ length: 6 }, (_, i) => i < r);
          const cols = Array.from({ length: 8 }, (_, i) => i < c);
          // counted one nozzle at a time
          let n = 0;
          for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) if (rows[i] && cols[j] && g) n += 1;
          expect(countOf({ rows, cols, g })).toBe(n);
          expect(n === 0).toBe(r === 0 || c === 0 || g === 0);
        }
  });
});

describe('the program card', () => {
  it('pulls a piece out of every term, or refuses when a term lacks it; the product develops back', () => {
    const five = cardOf({
      terms: [
        [1, [5, 'x']],
        [-1, ['x', 'x']],
      ],
    });
    expect(cardTex(five)).toBe('5x - x^2');
    const out = pullOut(five, V);
    expect(commonTex(out)).toBe('x(5 - x)');
    expect(polyEq(productOfCard(out), polyOfCard(five))).toBe(true);
    expect(pullOut(five, N(5))).toBe(null);
  });
  it('splits a square number, groups a squared bracket, fills the mould a² − b²', () => {
    const umb3 = cardOf({
      terms: [
        [1, [4]],
        [
          -1,
          [
            [1, 3],
            [1, 3],
          ],
        ],
      ],
    });
    expect(cardTex(umb3)).toBe('4 - (x + 3)^2');
    const split = splitPiece(umb3, 0, 0);
    expect(split.terms[0].pieces).toEqual([N(2), N(2)]);
    expect(splitPiece(umb3, 0, 1)).toBe(null);
    expect(mouldTex([N(2)], [B(1, 3)])).toBe('(2 - (x + 3))(2 + (x + 3))');
    expect(polyEq(mouldPoly([N(2)], [B(1, 3)]), polyOfCard(umb3))).toBe(true);
    expect(monoTex([N(2), V, V])).toBe('2x^2');
  });
  it('a term crossing « = » changes its sign, the equation stays', () => {
    const hugo = cardOf({
      terms: [
        [1, ['x', 'x']],
        [1, [2, 'x'], 'R'],
      ],
      eq: true,
    });
    expect(cardTex(hugo)).toBe('x^2 = 2x');
    const moved = crossOver(hugo, 1);
    expect(cardTex({ ...moved, eq: false })).toBe('x^2 - 2x');
    expect(polyEq(polyOfCard(moved), polyOfCard(hugo))).toBe(true);
  });
});

describe('the benches of the fiche', () => {
  const settle = (spec, s) => ({ ...s, ...(spec.settle?.(s) ?? {}) });
  const draw = (spec, patch) => spec.draw(settle(spec, { ...spec.first, ...patch }));

  it('every bench is readable at its ends, answers the hand, and each challenge can be won', () => {
    proveBench(
      benchOf({ kind: 'produit-nul' }),
      [{ g: 0 }, { r: 5, c: 0 }],
      [
        { r: 0, c: 0 },
        { r: 6, c: 8, g: 0 },
        { lid: true, r: 5, c: 0 },
        { trap: true, r: 2, c: 3 },
      ],
    );
    proveBench(
      benchOf({ kind: 'resoudre' }),
      [
        { a: 2, b: 5, c: -1, d: 1 },
        { a: 1, b: 0 },
      ],
      [
        { a: 1, b: 20, c: -1, d: 20 },
        { a: 1, b: 1, c: 1, d: 3 },
        { a: 0, c: 0 },
        { a: 1, b: 2, c: -1, d: -2 },
        { trap: true },
      ],
    );
    const nine = cardOf(BENCH_CARDS.nine);
    proveBench(
      benchOf({ kind: 'factoriser' }),
      [{ forms: ['x(10 - 4x)', '2x(5 - 2x)'] }, { id: 'nine', card: nine, moulded: { a: [N(3)], b: [N(2), V] } }],
      [{ trap: true }, { why: 'essai' }, { id: 'umb3', card: cardOf(BENCH_CARDS.umb3) }],
    );
  });

  it('the carpet: a typed count opens the rows, the counter is the product, the trap is 2 × 3', () => {
    const spec = benchOf({ kind: 'produit-nul' });
    const s = settle(spec, { ...spec.first, r: 3, c: 4 });
    expect(s.rows.filter(Boolean).length).toBe(3);
    expect(spec.draw(s).formula).toBe('$3 \\times 4 \\times 1 = 12$');
    expect(draw(spec, { r: 0 }).tone).toBe('ok');
    expect(draw(spec, { trap: true, r: 2, c: 3 }).tone).toBe('no');
    const one = spec.press.tap(spec.first);
    expect(spec.quests[0].ok({ ...spec.first, ...one })).toBe(true);
    expect(spec.press.valve(spec.first, '2').r).toBe(5);
  });

  it('the arch: a dragged lamp rewrites the program, the feet are the two small equations’ solutions', () => {
    const spec = benchOf({ kind: 'resoudre' });
    // the lamp of the first factor dragged to the disc −2,5 (a = 2): b = 5
    const moved = { ...spec.first, a: 2, ...spec.drag.l1([RX(-2.5, LB) + 3, 300], { ...spec.first, a: 2 }) };
    expect(moved.b).toBe(5);
    expect(feetOf(factorsOf({ ...moved, c: -1, d: 1 }))).toEqual([-2.5, 1]);
    expect(topOf(factorsOf({ a: 2, b: 5, c: -1, d: 1 })).h).toBeCloseTo(6.125, 9);
    expect(draw(spec, {}).formula).toBe('$x + 1 = 0 \\text{ ou } 3 - x = 0$');
    expect(draw(spec, { trap: true }).tone).toBe('no');
    // every ready case opens upward, its feet on the ruler on a half metre, its top inside the bench (≤ 7,5 m)
    for (const c of spec.cases) {
      const v = settle(spec, { ...spec.first, ...c.set });
      const F = factorsOf(v);
      expect(v.a * v.c).toBeLessThan(0);
      for (const x of feetOf(F)) expect(Number.isInteger(x * 2) && x >= -8 && x <= 8).toBe(true);
      expect(topOf(F).h).toBeLessThanOrEqual(7.5);
    }
  });

  it('the card: halves, the mould, the lamps of HIS product', () => {
    expect(halfOf([N(3), N(3)])).toEqual([N(3)]);
    expect(halfOf([N(4)])).toBe(null);
    const spec = benchOf({ kind: 'factoriser' });
    const nine = cardOf(BENCH_CARDS.nine);
    expect(mouldOf(nine)).toBe(null);
    const split = splitPiece(splitPiece(nine, 0, 0), 1, 0);
    expect(mouldOf(split)).toEqual({ a: [N(3)], b: [N(2), V] });
    expect(benchFeet({ card: split, moulded: mouldOf(split) })).toEqual([-1.5, 1.5]);
    // pulled twice: the two ways of 10x − 4x²
    let v = spec.first;
    v = { ...v, ...spec.press.piece(v, '0-2') };
    expect(v.forms).toEqual(['x(10 - 4x)']);
    v = { ...v, ...spec.press.piece(v, '0-0') };
    expect(v.forms).toEqual(['x(10 - 4x)', '2x(5 - 2x)']);
    expect(benchFeet(v)).toEqual([0, 2.5]);
    expect(spec.quests[0].ok(v)).toBe(true);
    expect(spec.draw(v).tone).toBe('ok');
    // a piece not in every term goes back
    const back = spec.press.piece(spec.first, '0-1');
    expect(back.why).toContain('n’est pas dans tous les termes');
    expect(draw(spec, { trap: true }).formula).toContain('x^2 = 2x');
    // the small ruler fits the bench: the same unit both ways, −6 … 6 inside 720, every foot of its cards on it
    expect(RX(LC.min, LC)).toBeGreaterThan(340);
    expect(RX(LC.max, LC)).toBeLessThanOrEqual(720);
    for (const spec of Object.values(BENCH_CARDS)) {
      const p = polyOfCard(cardOf(spec));
      const feet = p[2] ? rootsOf([...p, 0, 0].slice(0, 3)) : [];
      for (const x of feet) expect(x >= LC.min && x <= LC.max).toBe(true);
    }
  });
});
