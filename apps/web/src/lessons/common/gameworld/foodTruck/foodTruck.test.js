// « Le food-truck de Léa »: the world's pure helpers, the till's order, the pale decor (A2), every piece in the scene.
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import { antecedentsIn, benchOf, CARDS, labLines, priceOf, rowTop } from './labs';
import { opLabel, programmeFault, runOf } from './places/comptoir';
import { LINE, writingOf } from './places/ecran';
import { benchXs, squareRoots } from './places/ticket';
import { FLOOR, H, TILL_AT, W, squareSvg } from './truck';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};

describe('the scene', () => {
  it('kit2d’s scene box: 960 × 712; the pavement near the bottom', () => {
    expect([W, H]).toEqual([960, 712]);
    expect(FLOOR).toBeGreaterThan(H * 0.8);
    expect(FLOOR).toBeLessThan(H);
  });
  it('the decor is PALE (A2): sky and pavement at 60 % lightness or more, by day and at night', () => {
    for (const night of [false, true]) {
      const fills = [...squareSvg({ night }).matchAll(/<rect[^>]*fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
      expect(fills.length).toBeGreaterThan(0);
      for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(60);
    }
  });
  it('the till reads left to right: slot, post 1, post 2, screen — the order of the programme', () => {
    const xs = [TILL_AT.slot[0], TILL_AT.posts[0][0], TILL_AT.posts[1][0], TILL_AT.screen[0]];
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
    expect(TILL_AT.x).toBeGreaterThanOrEqual(0);
    expect(TILL_AT.x + TILL_AT.w).toBeLessThanOrEqual(W);
  });
  it('the screen’s holes and the bench stay inside the scene', () => {
    for (const form of Object.values(LINE))
      for (const [x, y] of form.holes) {
        expect(x - 46).toBeGreaterThanOrEqual(0);
        expect(x + 46).toBeLessThanOrEqual(W);
        expect(y - 32).toBeGreaterThanOrEqual(0);
      }
    for (const n of [1, 3, 4]) for (const x of benchXs(n)) expect(x + 44).toBeLessThanOrEqual(W);
  });
});

describe('the pure helpers', () => {
  it('a number rides through the posts, value after value', () => {
    expect(
      runOf(5, [
        { op: 'times', n: 4 },
        { op: 'plus', n: 3 },
      ]),
    ).toEqual([5, 20, 23]);
    expect(
      runOf(5, [
        { op: 'plus', n: 3 },
        { op: 'times', n: 4 },
      ]),
    ).toEqual([5, 8, 32]);
    expect(opLabel({ op: 'times', n: 4 })).toBe('× 4');
    expect(opLabel({ op: 'plus', n: 3 })).toBe('+ 3');
  });
  it('a wrong programme is told by its own fault', () => {
    const t = (op, n) => ({ op, n });
    expect(programmeFault([t('times', 4), t('plus', 3)])).toBe('other'); // the right one is judged by its price
    expect(programmeFault([t('plus', 3), t('times', 4)])).toBe('once');
    expect(programmeFault([t('times', 4), t('plus', 4)])).toBe('noFee');
    expect(programmeFault([t('plus', 3), t('plus', 4)])).toBe('other');
  });
  it('the screen reads HIS holes: right, swapped, or other', () => {
    expect(writingOf([6, 27], 6, 27)).toBe('right');
    expect(writingOf([27, 6], 6, 27)).toBe('swap');
    expect(writingOf([6, 6], 6, 27)).toBe('other');
  });
  it('the squares machine finds every card that gives the target', () => {
    expect(squareRoots([-3, 1, 3, 9], 9)).toEqual([-3, 3]);
    expect(squareRoots([2, 5], 9)).toEqual([]);
  });
  it('the fiche’s lab writes what its window names, for any whole number of wraps', () => {
    expect(labLines(6, 'till')[1]).toBe('L’image de 6 est 27.');
    expect(labLines(2, 'note').slice(1)).toEqual(['$g(2) = 11$', '$g : 2 \\longmapsto 11$']);
    expect(labLines(5, 'words').slice(1)).toEqual([
      '23 est l’image de 5 par $g$.',
      '5 est un antécédent de 23 par $g$.',
    ]);
    // the window « image » comes before the notation and the words: its lab uses neither
    expect(labLines(6, 'till').join(' ')).not.toMatch(/g\(|antécédent/);
  });
});

describe('the benches of the fiche', () => {
  it('the till: wraps pulled, steps exchanged; the challenges are his to win', () => {
    proveBench(
      benchOf({ kind: 'till' }),
      [{ x: 10 }, { x: 5, m: 3, p: 2 }],
      [
        { x: 0 },
        { x: 0, swap: true },
        { x: 99, m: 9, p: 20 },
        { x: 99, m: 9, p: 20, swap: true },
        { p: 0, swap: true },
      ],
    );
  });
  it('the writing: each card in its hole, with = then with the arrow; a card laid elsewhere goes home', () => {
    proveBench(
      benchOf({ kind: 'note' }),
      [{ holes: ['in', 'out'] }, { holes: ['in', 'out'], arrow: true }],
      [
        { x: 0, holes: ['in', 'out'] },
        { x: 99, holes: ['out', 'in'] },
        { f: 's', x: -20, holes: ['in', 'out'] },
      ],
    );
    const spec = benchOf({ kind: 'note' });
    const laid = (hold, holes = [null, null]) => spec.settle({ ...spec.first, holes, hold }).holes;
    expect(laid({ role: 'in', x: 290, y: 100 })).toEqual(['in', null]);
    expect(laid({ role: 'in', x: 530, y: 80 }, ['in', null])).toEqual([null, 'in']);
    expect(laid({ role: 'in', x: 110, y: 300 }, ['in', 'out'])).toEqual([null, 'out']);
    expect(spec.press.hole({ ...spec.first, holes: ['in', null] }, '1')).toEqual({ holes: ['in', 'out'] });
  });
  it('the arrows: one leaves each number, two may arrive on the same image', () => {
    proveBench(
      benchOf({ kind: 'words' }),
      [{ x: 5 }, { f: 'k', of: 'k', lo: -5, seen: [-4, 4] }],
      [{ x: -99, f: 'k' }, { x: 99, f: 'k', y: 9801 }, { x: 99 }, { x: 0, y: -9999 }],
    );
    const spec = benchOf({ kind: 'words' });
    const then = spec.settle({ ...spec.first, x: 30 });
    expect([then.lo, then.lo + CARDS - 1]).toEqual([19, 30]); // the cards follow a typed number
    expect(then.seen).toEqual([30]);
  });
  it('the mathematics of the benches, computed another way', () => {
    for (let x = 0; x <= 99; x += 1) {
      let price = 3;
      for (let i = 0; i < x; i += 1) price += 4;
      expect(priceOf({ x, m: 4, p: 3 })).toBe(price);
      // the delivery inside the product is paid 4 times instead of once
      expect(priceOf({ x, m: 4, p: 3, swap: true }) - price).toBe(3 * 3);
      expect(rowTop(x)).toBeGreaterThanOrEqual(x);
    }
    expect(antecedentsIn('k', 9, -5)).toEqual([-3, 3]);
    expect(antecedentsIn('k', 0, -5)).toEqual([0]);
    expect(antecedentsIn('k', -4, -5)).toEqual([]);
    expect(antecedentsIn('g', 23, -3)).toEqual([5]);
    expect(antecedentsIn('g', 24, -3)).toEqual([]);
  });
});
