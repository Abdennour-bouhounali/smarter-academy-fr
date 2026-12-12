// « Le jeu géant » — the world's geometry against an oracle of its own (law of cosines, distances), its laying, its
// string compass, its decor pale, its benches proven.
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import {
  GAME,
  RANK,
  TILE,
  angleAt,
  covers,
  dist,
  fromAngles,
  fromSides,
  fablabSvg,
  hallSvg,
  ludoSvg,
  meet,
  midCorners,
  sideLen,
  tiling,
} from './field';
import { benchOf, likeModel, similar } from './labs';
import { coefficient, coversBy, isRanked, layByBands, level, quotients, rankBands } from './places/common';

const near = (x, y, e = 1e-6) => Math.abs(x - y) < e;
const cosAngle = (a, b, c) => (Math.acos((b * b + c * c - a * a) / (2 * b * c)) * 180) / Math.PI;
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};

describe('the game tile and its tiling', () => {
  it('JRB has [RB] = 6, [JB] = 8, [JR] = 9, its angles those of the law of cosines', () => {
    expect([sideLen(GAME, 'J'), sideLen(GAME, 'R'), sideLen(GAME, 'B')].map((x) => Math.round(x * 1e6) / 1e6)).toEqual([
      6, 8, 9,
    ]);
    expect(near(angleAt(GAME, 'J'), cosAngle(6, 8, 9))).toBe(true);
    expect(near(angleAt(GAME, 'R'), cosAngle(8, 9, 6))).toBe(true);
    expect(near(angleAt(GAME, 'B'), cosAngle(9, 6, 8))).toBe(true);
    expect(TILE).toEqual({ J: 6, R: 8, B: 9 });
  });
  it('four tiles fill the outline × 2: each a translate of JRB or its half turn, and each mid-side meets three colours', () => {
    const { big, tiles } = tiling();
    expect([sideLen(big, 'J'), sideLen(big, 'R'), sideLen(big, 'B')].map((x) => Math.round(x * 1e6) / 1e6)).toEqual([
      12, 16, 18,
    ]);
    expect(tiles.filter((t) => t.turned)).toHaveLength(1);
    for (const t of tiles) for (const v of RANK) expect(near(sideLen(t.tri, v), TILE[v]), `${t.id} ${v}`).toBe(true);
    for (const m of midCorners()) expect(new Set(m.corners.map((c) => c.v))).toEqual(new Set(['J', 'R', 'B']));
  });
});

describe('the laying', () => {
  const A = fromSides(99, 88, 66, ['p', 'q', 'r']);
  const C = fromSides(99, 96, 72, ['p', 'q', 'r']);
  it('tile A banded rank with rank is covered by the game tile × 11, and by no other number', () => {
    const bands = rankBands(A);
    expect(isRanked(A, bands)).toBe(true);
    expect(level(quotients(A, bands))).toBe(true);
    expect(coefficient(A)).toBeCloseTo(11, 9);
    expect(coversBy(A, bands, 11)).toBe(true);
    expect(coversBy(A, bands, 10.9)).toBe(false);
  });
  it('tile A banded by position (Gaspard): three gauges at three heights, × 16,5 overhangs', () => {
    const bands = { J: 'r', R: 'p', B: 'q' };
    expect(quotients(A, bands).map((q) => Math.round(q * 100) / 100)).toEqual([16.5, 8.25, 9.78]);
    expect(level(quotients(A, bands))).toBe(false);
    expect(coversBy(A, bands, 16.5)).toBe(false);
    const laid = layByBands(A, bands, 16.5);
    // its side [RB] lies on A's 99 cm side: 16,5 × 6 = 99
    expect(near(dist(laid.R, laid.B), 99)).toBe(true);
  });
  it('tile C: two gauges level, × 12 misses the far corner by 13,4 cm', () => {
    const bands = rankBands(C);
    expect(coefficient(C)).toBeNull();
    const laid = layByBands(C, bands, 12);
    expect(covers(laid, C, 0.05)).toBe(false);
    const far = Math.min(...Object.values(C).map((q) => dist(laid.J, q)));
    expect(Math.round(far * 10) / 10).toBe(13.4);
  });
  it('the string compass: 48,6 from the red pin, 43,2 from the blue one, meet 42,35 cm above 32,4', () => {
    const p = meet([0, 0], [32.4, 0], 43.2, 48.6, [10, 10]);
    expect(Math.round(p[0] * 100) / 100).toBe(8.55);
    expect(Math.round(p[1] * 100) / 100).toBe(42.35);
    expect(meet([0, 0], [32.4, 0], 10, 10, [10, 10])).toBeNull();
  });
  it('a tile cut from 46° and 76° has a third corner of 58°, whatever its base', () => {
    for (const base of [12, 60, 84, 20, 100]) expect(near(angleAt(fromAngles(base, 46, 76), 'c'), 58, 1e-9)).toBe(true);
    expect(fromAngles(60, 34, 146)).toBeNull();
  });
});

describe('the decor', () => {
  it('is pale: every fill of the three places is light', () => {
    for (const svg of [ludoSvg(), fablabSvg(), hallSvg()])
      for (const [, hex] of svg.matchAll(/fill="(#[0-9a-f]{6})"/gi)) expect(lightness(hex), hex).toBeGreaterThan(80);
  });
});

describe('the benches of the fiche', () => {
  it('every bench draws what it is given, and every challenge is won by his hand, never at the opening', () => {
    proveBench(
      benchOf({ kind: 'cotes', first: [16.8, 22.4, 25.2] }),
      [
        { a: 10.8, b: 14.4, c: 16.2 },
        { a: 3, b: 4, c: 4.5 },
      ],
      [
        { a: 7, b: 9, c: 10 },
        { a: 8.4, b: 11.2, c: 11.7 },
        { a: 3, b: 4, c: 9 },
        { a: 30, b: 30, c: 30, lay: true },
        { a: 12, b: 16, c: 18, lay: true, turn: true, flip: true },
      ],
    );
    proveBench(
      benchOf({ kind: 'angles', first: [46, 76, 20] }),
      [{ al: 46, be: 58 }, { base: 24 }],
      [
        { al: 92, be: 152 },
        { al: 85, be: 85, base: 30 },
        { al: 10, be: 10, base: 5, snip: true },
        { al: 76, be: 46, snip: true },
      ],
    );
  });
  it('the agrandisseur judges by the sorted sides; the table de découpe by two of the model’s angles', () => {
    expect(similar({ a: 18, b: 12, c: 16 })).toBe(true);
    expect(similar({ a: 7, b: 9, c: 10 })).toBe(false);
    expect(similar({ a: 8.4, b: 11.2, c: 11.7 })).toBe(false);
    expect(likeModel({ al: 76, be: 46 })).toBe(true);
    expect(likeModel({ al: 46, be: 80 })).toBe(false);
  });
  it('the table de découpe never lets an apex leave its plane: the base stops before', () => {
    const b = benchOf({ kind: 'angles', first: [85, 85, 30] });
    const s = { ...b.first, ...b.settle(b.first) };
    expect(s.base).toBeLessThanOrEqual(5.8);
  });
});
