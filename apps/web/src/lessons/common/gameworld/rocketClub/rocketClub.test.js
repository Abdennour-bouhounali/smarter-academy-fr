// « Le club fusée »: the field's grid inside the scene and orthonormal, the pale decor (A2), the flights, the fiche's lab.
import { describe, expect, it } from 'vitest';
import { FLOOR, FRAME_G, H, W, fieldSvg, gridOf, heightAt, landAt, tableSvg } from './field';
import { proveBench } from '../../../../test/benchProof';
import { benchOf, labLines, momentsAt, readOf, valueOf } from './labs';

const PLAN = { kind: 'plain', a: 6 };
const CHUTE = { kind: 'chute', a: 6, top: 3, rate: 1 };

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};

describe('the field', () => {
  it('kit2d’s scene box: 960 × 712; the grass near the bottom; the grid stands on it', () => {
    expect([W, H]).toEqual([960, 712]);
    expect(FLOOR).toBeGreaterThan(H * 0.8);
    expect(FRAME_G.gy).toBe(FLOOR);
  });
  it('the grid is orthonormal and inside the scene, left of the gym; the antenna (10 m) still fits above it', () => {
    const G = gridOf('t');
    expect(G.px(1) - G.px(0)).toBe(G.py(0) - G.py(1));
    expect(G.px(0)).toBeGreaterThan(0);
    expect(G.px(FRAME_G.xMax)).toBeLessThan(850);
    expect(G.py(10)).toBeGreaterThan(0);
  });
  it('the decor is PALE (A2): every large fill of the field at 60 % lightness or more', () => {
    const svg = fieldSvg(gridOf('t'));
    const fills = [...svg.matchAll(/<rect[^>]*fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
    expect(fills.length).toBeGreaterThan(5);
    for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(60);
  });
  it('a table keeps its columns: a column he can carry is a piece', () => {
    const svg = tableSvg(0, 0, { xs: [0, 1, 2], ys: [0, 5, null], pick: [1] });
    expect(svg).toContain('data-rc-piece="col1"');
    expect(svg).not.toContain('data-rc-piece="col2"');
    expect(svg).toContain('data-rc-cell="2"></text>');
  });
});

describe('the flights', () => {
  it('the planned flight lands at 6 s; the parachute one at 12 s, its top 9 m at 3 s', () => {
    expect([landAt(PLAN), landAt(CHUTE)]).toEqual([6, 12]);
    expect(heightAt(CHUTE, 3)).toBe(9);
    expect(heightAt(PLAN, 7)).toBe(0); // never under the ground
    expect(heightAt(CHUTE, 13)).toBe(0);
  });
  it('the lab finds every moment the parachute flight is at a height: two, one or none', () => {
    expect(momentsAt(8)).toEqual([2, 4]);
    expect(momentsAt(5)).toEqual([1, 7]);
    expect(momentsAt(9)).toEqual([3]);
    expect(momentsAt(10)).toEqual([]);
    expect(momentsAt(0)).toEqual([0, 12]);
    for (const y of [1, 2, 3, 4, 6, 7, 8.5]) for (const t of momentsAt(y)) expect(heightAt(CHUTE, t)).toBeCloseTo(y, 9);
  });
});

describe('the fiche’s lab', () => {
  it('writes what its window names, for any whole number he types', () => {
    expect(labLines(2, 'table')).toEqual([
      '$h(2) = 2 \\times (6 - 2) = 8$',
      'Le point $(2\\,;\\,8)$ est sur la courbe.',
    ]);
    expect(labLines(10, 'image')[1]).toBe('$h(10) = 2$');
    expect(labLines(4, 'say')[1]).toBe('Au bout de 4 s, la fusée est à 8 m de haut.');
    expect(labLines(8, 'level')).toEqual(['La ligne à 8 m touche la courbe 2 fois.', 'Ses antécédents : 2 et 4.']);
    expect(labLines(9, 'level')[1]).toBe('Son antécédent : 3.');
    expect(labLines(10, 'level')[1]).toBe('10 n’a aucun antécédent par $h$.');
    expect(labLines(7, 'level')[1]).toBe('Ses antécédents : environ 1,6 et 5.');
  });
  it('the windows « tableau » and « image » come before the antecedents: their lab never names them', () => {
    for (let n = 0; n <= 12; n++) {
      expect(labLines(Math.min(n, 6), 'table').join(' ')).not.toMatch(/antécédent/);
      expect(labLines(n, 'image').join(' ')).not.toMatch(/antécédent/);
    }
  });
});

describe('the benches of the fiche', () => {
  it('the table: each column carried to its point, all of them make the curve', () => {
    proveBench(
      benchOf({ kind: 'table' }),
      [
        { t: 2, x: 2, y: 8 },
        { t: 6, x: 6, y: 0, placed: [0, 1, 2, 3, 4, 5] },
      ],
      [{ t: 0 }, { t: 6, x: 9, y: 9 }, { f: 'f', t: 4, x: 4, y: 0 }, { t: 3, x: 3, y: 9 }],
    );
    const spec = benchOf({ kind: 'table' });
    const at = (patch) => spec.settle({ ...spec.first, ...patch });
    expect(at({ t: 2, x: 2, y: 8 }).placed).toEqual([2]);
    expect(at({ t: 2, x: 8, y: 2 }).placed).toEqual([]); // the two numbers exchanged: not its point
    expect(at({ f: 'f', of: 'h', placed: [1, 2], t: 6 })).toMatchObject({ t: 4, placed: [] }); // another table
  });
  it('the reading: from the moment to the mast, and the trap from the other axis', () => {
    proveBench(
      benchOf({ kind: 'image' }),
      [{ t: 10 }, { t: 3 }],
      [{ t: 0 }, { t: 12 }, { t: 2.3 }, { t: 9, side: true }, { t: 12, side: true }],
    );
  });
  it('the line: two points, one, none; only the marked ones are read', () => {
    proveBench(
      benchOf({ kind: 'level' }),
      [
        { y: 6, of: 6, marks: [0, 1] },
        { y: 9, of: 9, marks: [0] },
      ],
      [{ y: 0, of: 0, marks: [0, 1] }, { y: 10 }, { y: 8.9, of: 8.9, marks: [0, 1] }, { y: 9.1 }],
    );
    const spec = benchOf({ kind: 'level' });
    expect(spec.settle({ y: 7, of: 8, marks: [0, 1] }).marks).toEqual([]); // another line: nothing is marked yet
    expect(spec.press.mark({ y: 8, of: 8, marks: [1] }, '0')).toEqual({ marks: [0, 1] });
  });
  it('the sentence: the stopwatch, the rocket and the two units', () => {
    proveBench(
      benchOf({ kind: 'say' }),
      [{ t: 9 }, { t: 6 }],
      [{ t: 0, swap: true }, { t: 12 }, { t: 12, swap: true }],
    );
    const { drag } = benchOf({ kind: 'say' });
    expect(drag.t([312, 60], { t: 1 }).t).toBe(0); // the top of the dial: 0 s from the start, 12 s at the end of the turn
    expect(drag.t([312, 60], { t: 11 }).t).toBe(12);
    expect(drag.t([420, 196], { t: 2 }).t).toBe(3);
  });
  it('the mathematics of the benches, computed another way', () => {
    for (let x = 0; x <= 6; x += 1) expect(valueOf(6, x)).toBe(9 - (x - 3) ** 2);
    expect([0, 1, 2, 3, 4].map((x) => valueOf(4, x))).toEqual([0, 3, 4, 3, 0]);
    expect([2, 2.5, 1.5858].map((t) => readOf(t).exact)).toEqual([true, true, false]);
    expect(readOf(1.5858).value).toBe(1.6);
  });
});
