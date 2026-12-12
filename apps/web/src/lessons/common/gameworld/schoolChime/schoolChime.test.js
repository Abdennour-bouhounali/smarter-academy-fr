// « La nouvelle sonnerie » — the world's drawings and their maths, against an oracle of their own: the tables' square
// cells, the sums on the anti-diagonals, the brush's hit rule, the felt's snapping, the wheel's pointer, the notes in
// tune, the layouts inside one screen, and the three benches of the fiche (proveBench).
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import {
  BARS,
  BELLS,
  BOARD,
  EASEL,
  H,
  PEG,
  SCORE,
  W,
  arrowOf,
  barX,
  bellX,
  boardGrid,
  brushHits,
  cellCentre,
  cellsWhere,
  exactlyOf,
  feltAt,
  freqOf,
  leastOf,
  logeDecor,
  noneOf,
  pegGrid,
  pitchOf,
  roomDecor,
  salleDecor,
  sameFraction,
  simplest,
  stackAt,
  standX,
  sumCount,
  tableSvg,
  turnTo,
} from './field';
import { benchOf } from './labs';
import { judgeCount, judgeFraction } from './places/common';
import { worldSfx } from './sounds';

const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};

/** The oracle of the pointer: the part under it once a wheel of n parts has turned `turn` degrees (pointer at the top). */
const partUnder = (turn, n) => Math.floor((((-turn % 360) + 360) % 360) / (360 / n) + 1e-9) % n;

describe('school-chime: the scene box and the decors', () => {
  it('one box for every place, pale decors (A2)', () => {
    expect([W, H]).toEqual([960, 712]);
    for (const decor of [roomDecor(), salleDecor(), logeDecor()]) {
      const fill = decor.match(/<rect width="960" height="712" fill="(#[0-9a-f]{6})"/)[1];
      expect(lightness(fill), fill).toBeGreaterThan(90);
    }
  });
  it('every table stays on its frame, inside the scene, with SQUARE cells', () => {
    // the cork board: up to 5 rows × 7 columns of 56 px, 12 columns at 32 px
    for (const cols of [3, 5, 7, 12]) {
      const G = boardGrid(cols);
      expect(G.cell).toBe(cols > 7 ? 32 : 56);
      expect(G.gx + cols * G.cell).toBeLessThanOrEqual(BOARD.x + BOARD.w);
      expect(G.gy + 5 * G.cell).toBeLessThanOrEqual(BOARD.y + BOARD.h);
    }
    // the score: 6 × 6 of 64 px on the easel
    expect(SCORE.gx + 6 * SCORE.cell).toBeLessThanOrEqual(EASEL.x + EASEL.w);
    expect(SCORE.gy + 6 * SCORE.cell).toBeLessThanOrEqual(EASEL.y + EASEL.h);
    // the pegboard: 64 px up to 6 × 6, 48 px for 7 and 8
    for (const n of [2, 3, 4, 6, 7, 8]) {
      const G = pegGrid(n);
      expect(G.cell).toBe(n > 6 ? 48 : 64);
      expect(G.gx + n * G.cell).toBeLessThanOrEqual(PEG.x + PEG.w);
      expect(G.gy + n * G.cell).toBeLessThanOrEqual(PEG.y + PEG.h);
    }
    // the racks: 5 bars and 7 bells on the table, left of the board
    expect(barX(4) + 15).toBeLessThan(bellX(0) - 11);
    expect(bellX(6) + 11).toBeLessThan(BOARD.x);
    // the stands: 11 in a row, the stacks of 6 above the shelf, under the scene's top half
    expect(standX(12) + 17).toBeLessThan(EASEL.x);
    expect(stackAt(7, 5)[1] - 18).toBeGreaterThan(400);
  });
  it('a table names each cell by its own node (a replayed click needs no coordinates)', () => {
    const svg = tableSvg(boardGrid(3), { rows: ['do', 'sol'], cols: ['mi', 'la', 'si'] });
    expect(svg.match(/data-cr-cell="/g)).toHaveLength(6);
    expect(svg).toContain('data-cr-cell="1-2"');
    expect(svg).not.toMatch(/NaN|undefined/);
  });
});

describe('school-chime: the maths', () => {
  it('two dice: the sums lie on anti-diagonals, rows 1 to 6 down and columns 1 to 6 across', () => {
    // the oracle: every cell listed
    const cells = [];
    for (let r = 1; r <= 6; r += 1) for (let c = 1; c <= 6; c += 1) cells.push([r, c]);
    for (let s = 2; s <= 12; s += 1) expect(sumCount(s)).toBe(cells.filter(([r, c]) => r + c === s).length);
    const counts = (n) => Array.from({ length: 2 * n - 1 }, (_, i) => sumCount(i + 2, n));
    expect(counts(6)).toEqual([1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]);
    expect(counts(4)).toEqual([1, 2, 3, 4, 3, 2, 1]);
    expect(cellsWhere(6, 6, (r, c) => r === c)).toHaveLength(6);
    // the same sum: one cell down and one cell left
    for (const [r, c] of cellsWhere(6, 6, (a, b) => a + b === 7)) expect(r + c).toBe(7);
  });
  it('a wheel of n parts, k high, spun twice', () => {
    for (let n = 2; n <= 8; n += 1)
      for (let k = 1; k < n; k += 1) {
        let none = 0;
        let least = 0;
        let exactly = 0;
        for (let a = 0; a < n; a += 1)
          for (let b = 0; b < n; b += 1) {
            const ha = a >= n - k;
            const hb = b >= n - k;
            if (!ha && !hb) none += 1;
            if (ha || hb) least += 1;
            if (ha !== hb) exactly += 1;
          }
        expect([noneOf(n, k), leastOf(n, k), exactlyOf(n, k)]).toEqual([none, least, exactly]);
      }
  });
  it('fractions: equal by the cross product, irreducible by the gcd', () => {
    expect(sameFraction(6, 36, 1, 6)).toBe(true);
    expect(sameFraction(27, 36, 3, 4)).toBe(true);
    expect(sameFraction(1, 11, 6, 36)).toBe(false);
    expect(simplest(6, 36)).toEqual([1, 6]);
    expect(simplest(7, 16)).toEqual([7, 16]);
  });
  it('the notes in tune: do3 at 130,81 Hz, la a sixth above, a bell two octaves up', () => {
    expect(freqOf(pitchOf('do'))).toBe(130.81);
    expect(Math.round(freqOf(pitchOf('la', 'bell')))).toBe(880);
    expect(freqOf(pitchOf('do aigu', 'bell'))).toBeCloseTo(130.81 * 8, 0);
    expect(arrowOf(pitchOf('mi', 'bell'), pitchOf('la', 'bell'))).toBe('↗');
    expect(arrowOf(pitchOf('la', 'bell'), pitchOf('mi', 'bell'))).toBe('↘');
    expect(arrowOf(1, 1)).toBe('→');
    // every bar is lower than every bell
    for (const b of BARS) for (const c of BELLS) expect(pitchOf(b, 'bar')).toBeLessThan(pitchOf(c, 'bell'));
  });
  it('the world’s sounds are made of tones it gives: a note, a chime, the dice, the wheel, the felt', () => {
    const made = [];
    const sfx = worldSfx({ tone: (...a) => made.push(a) });
    sfx.chime(pitchOf('do'), pitchOf('mi', 'bell'));
    expect(made[0][0]).toBe(130.81);
    expect(made.some((t) => t[4] > 0.4)).toBe(true);
    for (const k of ['dice', 'ratchet', 'thud', 'rustle']) sfx[k]();
    sfx.measure(7);
    expect(made.every((t) => Number.isFinite(t[0]) && t[0] > 50)).toBe(true);
  });
});

describe('school-chime: the hand', () => {
  it('THE BRUSH: a stroke along the anti-diagonal of 7 paints its six cells and no neighbour', () => {
    const T = SCORE;
    // from the centre of (row 1, col 6) to the centre of (row 6, col 1), a hand that wobbles by 6 px
    const pts = [];
    for (let i = 0; i <= 50; i += 1) {
      const [x0, y0] = cellCentre(T, 0, 5);
      const [x1, y1] = cellCentre(T, 5, 0);
      pts.push([x0 + ((x1 - x0) * i) / 50 + (i % 2 ? 6 : -6), y0 + ((y1 - y0) * i) / 50]);
    }
    const hits = brushHits(T, pts, 6, 6);
    expect(hits).toHaveLength(6);
    for (const [r, c] of hits) expect(r + c + 2).toBe(7);
  });
  it('THE BRUSH: a stroke along a cell edge or through a corner paints nothing; 22 px from a centre does', () => {
    const T = SCORE;
    const [cx, cy] = cellCentre(T, 2, 2);
    // along the edge between two rows
    expect(
      brushHits(
        T,
        [
          [cx - 20, cy + 32],
          [cx + 20, cy + 32],
        ],
        6,
        6,
      ),
    ).toEqual([]);
    // through a corner shared by four cells
    expect(
      brushHits(
        T,
        [
          [cx + 28, cy + 28],
          [cx + 36, cy + 36],
        ],
        6,
        6,
      ),
    ).toEqual([]);
    expect(
      brushHits(
        T,
        [
          [cx + 22, cy],
          [cx + 22, cy + 1],
        ],
        6,
        6,
      ),
    ).toEqual([[2, 2]]);
    expect(
      brushHits(
        T,
        [
          [cx + 23, cy],
          [cx + 23, cy + 1],
        ],
        6,
        6,
      ),
    ).toEqual([]);
  });
  it('the felt’s corner snaps to whole cells (a half cell rounds)', () => {
    const G = pegGrid(4);
    expect(feltAt(G, [G.gx + 3 * 64 + 20, G.gy + 3 * 64 - 20], 4)).toEqual([3, 3]);
    expect(feltAt(G, [G.gx + 3.6 * 64, G.gy + 2.4 * 64], 4)).toEqual([2, 4]);
    expect(feltAt(G, [9999, 9999], 4)).toEqual([4, 4]);
    expect(feltAt(G, [0, 0], 4)).toEqual([0, 0]);
  });
  it('a wheel brought to part i stops with part i under the pointer', () => {
    for (const n of [2, 3, 4, 6, 7, 8, 11])
      for (let i = 0; i < n; i += 1) {
        expect(partUnder(turnTo(i, n, 2), n)).toBe(i);
        expect(partUnder(turnTo(i, n, 3) + 720, n)).toBe(i);
      }
  });
  it('the shared wrong answers speak of HIS numbers, never of the right one', () => {
    const T = {
      count: (n) => `Ton nombre, ${n}, n’est pas le nombre de cases : touche-les.`,
      denom: (q) => `Ton dénominateur, ${q}, n’est pas le nombre de cases du tableau.`,
      numer: (p) => `Ton numérateur, ${p}, ne compte pas les cases de l’événement : touche-les.`,
    };
    expect(judgeCount(15, { right: 15, T })).toBe(true);
    expect(judgeCount(8, { right: 15, wrongs: { 8: { say: 'somme' } }, T }).say).toBe('somme');
    expect(judgeCount(14, { right: 15, T }).say).toContain('14');
    expect(judgeCount(14, { right: 15, T }).say).not.toContain('15');
    const o = { right: [6, 36], wrongs: [{ p: 1, q: 11, say: 'pupitres', family: 'sommes-egales' }], total: 36, T };
    expect(judgeFraction(1, 6, o)).toBe(true);
    expect(judgeFraction(6, 36, o)).toBe(true);
    expect(judgeFraction(2, 22, o).family).toBe('sommes-egales');
    expect(judgeFraction(7, 30, o).say).toContain('30');
    expect(judgeFraction(5, 30, o)).toBe(true);
    expect(judgeFraction(5, 36, o).say).toContain('5');
    expect(judgeFraction(5, 36, o).say).not.toContain('6');
  });
});

describe('school-chime: the benches of the fiche', () => {
  it('tableau: the two racks and the board, one wheel twice, the trap 3 + 5', () => {
    const S = benchOf({ kind: 'tableau', first: { a: 3, b: 5 } });
    expect(S.prefix).toBe('cr');
    expect(S.draw(S.first).formula).toBe('$3 \\times 5 = 15$');
    expect(S.draw({ ...S.first, one: 1, b: 3 }).formula).toBe('$3 \\times 3 = 9$');
    expect(S.draw({ ...S.first, add: 1 }).formula).toBe('$3 + 5 = 8$');
    expect(S.press.addBell(S.first).b).toBe(6);
    expect(S.drag.corner([430 + 7 * 34, 48 + 3 * 34], S.first)).toEqual({ a: 3, b: 7 });
    proveBench(
      S,
      [
        { a: 3, b: 7 },
        { one: 1, b: 5 },
      ],
      [
        { a: 1, b: 1 },
        { a: 5, b: 7 },
        { one: 1, b: 7 },
      ],
    );
  });
  it('cases: two dice, an event on the stands, the wheel of 11 parts', () => {
    const S = benchOf({ kind: 'cases', first: { n: 6, m: 6, s: 7, t: 7 } });
    expect(S.draw(S.first).formula).toBe('$p(\\text{somme } 7) = \\dfrac{6}{36}$');
    expect(S.draw({ ...S.first, s: 10, t: 12 }).formula).toContain('\\dfrac{6}{36}');
    expect(S.draw({ ...S.first, same: 1 }).formula).toContain('\\dfrac{6}{36}');
    expect(S.draw({ ...S.first, n: 4, m: 4, s: 5, t: 5 }).formula).toContain('\\dfrac{4}{16}');
    expect(S.draw({ ...S.first, wheel: 1 }).formula).toContain('\\dfrac{1}{11}');
    proveBench(
      S,
      [
        { s: 10, t: 10 },
        { n: 4, m: 4, s: 5, t: 5 },
      ],
      [{ n: 8, m: 8, s: 16, t: 16 }, { n: 4, m: 8, s: 2, t: 12 }, { ranged: 1 }, { same: 1, n: 8 }],
    );
  });
  it('aumoins: the wheel and the felt, the films, « exactement une fois »', () => {
    const S = benchOf({ kind: 'aumoins', first: { n: 4, k: 1 } });
    expect(S.draw(S.first).formula).toBe('$1 - \\dfrac{9}{16}$ $= \\dfrac{7}{16}$');
    expect(S.draw({ ...S.first, exact: 1 }).formula).toContain('\\dfrac{6}{16}');
    expect(S.draw({ n: 6, k: 3, f: 3 }).formula).toContain('\\dfrac{27}{36}');
    expect(S.drag.felt([430 + 2 * 75 + 10, 10 + 2 * 75], S.first).f).toBe(2);
    proveBench(
      S,
      [
        { n: 3, k: 1 },
        { n: 4, k: 2 },
      ],
      [
        { n: 2, k: 1, f: 0 },
        { n: 8, k: 7, f: 8, films: 1 },
        { n: 8, k: 4, exact: 1 },
      ],
    );
  });
});
