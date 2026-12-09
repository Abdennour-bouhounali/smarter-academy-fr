// « Le food-truck de Léa »: the world's pure helpers, the till's order, the pale decor (A2), every piece in the scene.
import { describe, expect, it } from 'vitest';
import { labLines } from './labs';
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
