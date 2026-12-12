// « La recyclerie du quartier »: the scene box, the pale decors (A2), the arithmetic of the three places (the walls'
// rows, the supports' heights and the shelf's tilt, the racks' fillings) and the fiche's benches — re-computed here by
// the test's own oracles (a sum piece by piece, a count hook by hook, the trigonometry of the shelf).
import { describe, expect, it } from 'vitest';
import {
  BANDS,
  BAND_X0,
  BAND_X1,
  CM,
  H,
  M,
  PIECES,
  RAY_M,
  RACKS,
  ROWS_MAX,
  SUP,
  W,
  aisleSvg,
  fillOf,
  fits,
  knobY,
  linTex,
  memberOf,
  pieceCm,
  pieceSvg,
  rackSvg,
  rowAB,
  rowM,
  rowTex,
  rowsAt,
  shelfSvg,
  solve,
  stockSvg,
  supportAB,
  supportCm,
  tiltDeg,
  topY,
  warehouseSvg,
} from './field';
import { solveLines } from './places/etagere';
import { benchOf, heightOf, lenOf, shareOf, sideTex, solvedSide, trueX, wallM, xMax } from './labs';
import { proveBench } from '../../../../test/benchProof';

const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};

describe('the scenes', () => {
  it('kit2d’s scene box: 960 × 712', () => {
    expect([W, H]).toEqual([960, 712]);
  });
  it('the decors are PALE (A2): every fill of a shape at 60 % lightness or more', () => {
    for (const decor of [warehouseSvg(640), aisleSvg()]) {
      const fills = [...decor.matchAll(/<(?:rect|path|ellipse|circle)[^>]*fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
      expect(fills.length).toBeGreaterThan(2);
      for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(60);
    }
  });
  it('the aisle: 21 m of band at 40 px a metre, both bands inside the scene', () => {
    expect((BAND_X1 - BAND_X0) / M).toBe(21);
    for (const b of Object.values(BANDS)) {
      expect(b.y).toBeGreaterThan(0);
      expect(b.y + b.h).toBeLessThan(H);
    }
  });
  it('a rayonnage never shows its length: x is what he looks for (no « 5 m » in place 1)', () => {
    const svg = pieceSvg('ray', 60, 200);
    expect(svg).not.toMatch(/\d\s?m</);
    expect(pieceSvg('eta', 60, 200)).toMatch(/2 m/);
  });
  it('the racks, their rows and the handle stand inside the scene', () => {
    for (const r of Object.values(RACKS)) {
      expect(r.x0).toBeGreaterThan(0);
      expect(r.x1).toBeLessThan(W);
    }
    expect(knobY(ROWS_MAX)).toBeLessThan(H - 100);
    for (let n = 1; n <= ROWS_MAX; n += 1) expect(rowsAt(knobY(n))).toBe(n);
  });
});

describe('the arithmetic of the places', () => {
  it('a row written as laid, then reduced: its length is a·x + b for every x', () => {
    const row = ['ray', 'ray', 'ray', 'eta'];
    expect(rowTex(row)).toBe('x + x + x + 2');
    expect(rowAB(row)).toEqual([3, 2]);
    // the oracle: piece by piece
    expect(rowM(row)).toBe(3 * RAY_M + 2);
    expect(rowAB(['ray', 'cpt'])).toEqual([1, 12]);
    // 3x + 2 = x + 12 at the true rayonnage: the two rows end together
    expect(rowM(row)).toBe(rowM(['ray', 'cpt']));
    expect(fits(['cpt', 'ray'], 'pre')).toBe(false);
  });
  it('linTex writes a member the way a pupil does; solve agrees with a substitution', () => {
    expect(linTex(3, 2)).toBe('3x + 2');
    expect(linTex(1, 12)).toBe('x + 12');
    expect(linTex(4, -10)).toBe('4x - 10');
    expect(linTex(0, 5)).toBe('5');
    expect(linTex(2, 0, 'n')).toBe('2n');
    for (const [a, b, c, d] of [
      [3, 10, 1, 50],
      [5, 15, 2, 60],
      [6, -10, 2, 30],
      [7, 10, 2, 75],
      [4, 5, 1, 80],
    ]) {
      const x = solve(a, b, c, d);
      expect(a * x + b, `${a},${b},${c},${d}`).toBe(c * x + d);
    }
    expect(solve(3, 10, 3, 30)).toBeNull();
  });
  it('the solving lines of the shelf: each one true at the solution', () => {
    const L = solveLines([5, 15, 2, 60]);
    expect(L).toEqual(['5x + 15 = 2x + 60', '3x + 15 = 60', '3x = 45', 'x = 15']);
    expect(solveLines([6, -10, 2, 30])).toEqual(['6x - 10 = 2x + 30', '4x - 10 = 30', '4x = 40', 'x = 10']);
  });
  it('a support’s height: its pieces, less the caniveau; a bundle is a parpaing on two lattes', () => {
    expect(pieceCm('K', 20)).toBe(40);
    expect(supportCm(['P', 'P', 'P', 'L'], 20)).toBe(70);
    expect(supportCm(['P', 'L', 'L', 'L', 'L', 'L'], 20)).toBe(70);
    expect(supportCm(['P', 'P', 'P', 'P'], 20, 10)).toBe(70);
    expect(supportAB(['K', 'K', 'K'])).toEqual([3, 60]);
    expect(supportAB(['P', 'P', 'L', 'C'], 10)).toEqual([2, 5]);
  });
  it('the shelf’s tilt is the true geometry: 0° exactly when level, its sign the lower end', () => {
    expect(tiltDeg(70, 70)).toBe(0);
    expect(tiltDeg(70, 50)).toBeGreaterThan(0);
    expect(tiltDeg(50, 70)).toBeLessThan(0);
    const d = (Math.atan2(20 * CM, SUP.r - SUP.l) * 180) / Math.PI;
    expect(tiltDeg(70, 50)).toBeCloseTo(d, 12);
    expect(shelfSvg(70, 70)).toMatch(/data-rw-shelf="level"/);
    expect(shelfSvg(70, 69)).toMatch(/data-rw-shelf="tilted"/);
    expect(topY(70)).toBeGreaterThan(0);
  });
  it('a pile of the stock is drawn where it stands, its parpaing as tall as one on a support', () => {
    const heights = (svg) => [...svg.matchAll(/height="([\d.]+)"/g)].map((m) => Number(m[1]));
    for (const x of [10, 15, 20]) {
      const pile = stockSvg('P', 850, 640, x, { count: 2, label: 'parpaings' });
      expect(Math.max(...heights(pile)), `x = ${x}`).toBeLessThanOrEqual(x * CM);
      expect(Math.max(...heights(pile))).toBeGreaterThanOrEqual(x * CM - 1);
      expect(pile).not.toMatch(/translate/);
    }
  });
  it('a rack’s filling: counted hook by hook, its total is the member', () => {
    // the oracle: hang one bike at a time
    const hang = (n, hooks, per, rest) => {
      let left = per * n + rest;
      let hung = 0;
      for (let r = 0; r < n; r += 1)
        for (let i = 0; i < Math.min(per, hooks); i += 1)
          if (left > 0 && (rest >= 0 ? i < per : true)) {
            hung += 1;
            left -= 1;
          }
      return { hung, floor: Math.max(0, left) };
    };
    for (const [n, hooks, per, rest] of [
      [5, 6, 6, 5],
      [5, 8, 8, -7],
      [6, 6, 6, 5],
      [6, 8, 8, -7],
      [5, 9, 9, 2],
      [8, 5, 5, -9],
    ]) {
      const f = fillOf(n, hooks, per, rest);
      const o = hang(n, hooks, per, rest);
      expect(f.hung.reduce((s, v) => s + v, 0) + f.floor, `${n},${per},${rest}`).toBe(o.hung + o.floor);
      expect(f.total).toBe(memberOf(per, rest, n));
    }
    // Nora's 5 rows: 35 and 33; Sami's 6: 41 and 41
    expect([memberOf(6, 5, 5), memberOf(8, -7, 5)]).toEqual([35, 33]);
    expect([memberOf(6, 5, 6), memberOf(8, -7, 6)]).toEqual([41, 41]);
    expect(fillOf(6, 8, 8, -7).empty).toBe(7);
  });
  it('a rack writes the count beside what it counts: on the floor, or the empty hooks', () => {
    expect(rackSvg('l', 5, 6, fillOf(5, 6, 6, 5))).toMatch(/data-rw-floor="l">5 par terre/);
    expect(rackSvg('r', 6, 8, fillOf(6, 8, 8, -7))).toMatch(/data-rw-emptycount="r">7 crochets vides/);
  });
});

describe('the fiche’s benches (owner, 2026-12-11): the recyclerie’s objects, moved by hand', () => {
  it('allee: a wall’s length is the sum of its pieces; the band takes 21 m at most', () => {
    const S = benchOf({ kind: 'allee' });
    const v = S.first;
    expect(wallM(v.n, 5)).toBe(17);
    expect(lenOf('ray', 4)).toBe(4);
    expect(xMax({ n: ['ray', 'ray', 'ray', 'eta'], s: [] })).toBe(6);
    // a piece that would pass the band is refused
    const full = { ...v, n: ['cpt', 'ray'], x: 5, on: 'n' };
    expect(S.press.put(full, 'cpt')).toEqual({ full: 'n' });
    expect(S.press.put({ ...v, on: 's' }, 'ray').s).toEqual(['ray']);
    expect(S.press.take(v, 'n0').n).toEqual(['ray', 'ray', 'eta']);
    proveBench(
      S,
      [{ n: ['ray', 'tab', 'ray', 'tab'], s: ['ray', 'ray', 'tab', 'tab'] }, { s: ['ray', 'cpt'] }],
      [{ x: 1 }, { x: 6 }, { n: [], s: [] }, { n: ['cpt', 'eta', 'ray'], s: ['ray'], x: 7 }],
    );
    // the trap: 3x + 1 against 3(x + 1) never end together
    const trap = S.cases.at(-1).set;
    expect(S.draw({ ...v, ...trap }).lines.join()).toMatch(/piège/);
    for (let x = 1; x <= 5; x += 1) expect(wallM(trap.n, x)).not.toBe(wallM(trap.s, x));
  });
  it('etagere: the parpaing’s height is the solution; every gesture done to both supports keeps the shelf level', () => {
    const S = benchOf({ kind: 'etagere' });
    expect(trueX(S.first.start)).toBe(20);
    expect(sideTex({ k: 3, a: 0, b: 0 })).toBe('3(x + 20)');
    expect(sideTex({ k: 0, a: 4, b: -10 })).toBe('4x - 10');
    expect(sideTex({ k: 0, a: 0, b: 40 })).toBe('40');
    // 3(x + 20) = x + 100 at its parpaing: both 120 cm
    const c3 = S.cases[2].set;
    expect(trueX(c3.start)).toBe(20);
    expect(heightOf(c3.l, 20)).toBe(120);
    expect(heightOf(c3.r, 20)).toBe(120);
    // the quest: 5x + 15 = 2x + 60 in three gestures, level after each
    let v = { ...S.first, a: 5, b: 15, c: 2, d: 60 };
    v = { ...v, ...S.settle(v) };
    const x = trueX(v.start);
    expect(x).toBe(15);
    const step = (patch) => {
      v = { ...v, ...patch };
      expect(heightOf(v.l, x)).toBe(heightOf(v.r, x));
    };
    step(S.press.xs(v));
    step({ t: 15 });
    step(S.press.cm(v));
    expect(shareOf(v)).toBe(3);
    step(S.press.share(v));
    expect(solvedSide(v)).toBe('l');
    expect(S.quests[0].ok(v)).toBe(true);
    // one support only: the trap, the shelf tilts
    const one = { ...S.first, ...S.press.one(S.first, 'lx') };
    expect(heightOf(one.l, 20)).not.toBe(heightOf(one.r, 20));
    expect(one.fair).toBe(false);
    expect(S.draw(one).lines.join()).toMatch(/piège/);
    expect(S.quests[0].ok({ ...v, fair: false })).toBe(false);
    // the trap 3x + 10 = 3x + 30: no height of parpaing
    expect(trueX(S.cases[3].set.start)).toBeNull();
    const win2 = {
      a: 1,
      b: 50,
      c: 3,
      d: 10,
      of: '1,50,3,10',
      l: { k: 0, a: 0, b: 20 },
      r: { k: 0, a: 1, b: 0 },
      start: { l: { k: 0, a: 1, b: 50 }, r: { k: 0, a: 3, b: 10 } },
      moves: 3,
      fair: true,
    };
    proveBench(
      S,
      [
        {
          a: 5,
          b: 15,
          c: 2,
          d: 60,
          of: '5,15,2,60',
          l: { k: 0, a: 1, b: 0 },
          r: { k: 0, a: 0, b: 15 },
          start: { l: { k: 0, a: 5, b: 15 }, r: { k: 0, a: 2, b: 60 } },
          moves: 3,
          fair: true,
        },
        win2,
      ],
      [{ a: 0, b: -20, c: 5, d: 100 }, { a: 5, b: 100, c: 5, d: 100 }, { a: 5, b: 100, c: 0, d: -20 }, { t: 100 }],
    );
    expect(S.draw({ ...S.first, ...win2 }).lines.join()).toMatch(/20 cm/);
  });
  it('velos: the handle’s row is the n; both counters are the members; the trap 3,5 rows has no meaning', () => {
    const S = benchOf({ kind: 'velos' });
    expect(S.drag.rows([360, 60 + 5 * 36], S.first, S.first).n).toBe(6);
    expect(S.drag.rows([360, -999], S.first, S.first).n).toBe(1);
    expect(S.drag.rows([360, 9999], S.first, S.first).n).toBe(8);
    const six = { ...S.first, n: 6 };
    expect(S.draw(six).formula).toContain('= 41 = 41 =');
    expect(S.draw(S.first).formula).toContain('35 \\neq 33');
    const trap = { ...S.first, ...S.cases[3].set };
    expect(S.draw(trap).lines.join()).toMatch(/3,5/);
    proveBench(
      S,
      [
        { a: 3, b: 7, c: 5, d: -9, n: 8 },
        { n: 6, said: 'total', saidAt: '6,5,8,-7,6' },
      ],
      [
        { n: 1, a: 1, b: -20, c: 9, d: 20 },
        { n: 8, a: 9, b: 20, c: 9, d: 20 },
        { n: 6, said: 'n', saidAt: '6,5,8,-7,6' },
        { n: 6, said: 'rows', saidAt: '6,5,8,-7,6' },
      ],
    );
    // a changed count asks the answer again
    expect(S.settle({ ...six, said: 'total', saidAt: '6,5,8,-7,5' })).toEqual({ said: null });
  });
});

describe('the benches’ French typography', () => {
  const outside = (s) =>
    String(s)
      .split(/\$[^$]*\$/)
      .join('');
  it('a no-break space before « : ; ! ? » and inside « », in every sentence a bench writes', () => {
    for (const kind of ['allee', 'etagere', 'velos']) {
      const spec = benchOf({ kind });
      const states = [spec.first, ...spec.cases.map((c) => c.set)];
      const said = states.flatMap((s) => {
        const v = { ...spec.first, ...s };
        return spec.draw({ ...v, ...(spec.settle?.(v) ?? {}) }).lines;
      });
      for (const s of [spec.tag, ...spec.quests.map((q) => q.ask), ...spec.cases.map((c) => c.label), ...said])
        expect(outside(s), s).not.toMatch(/ [:;!?»]|« /);
    }
  });
  it('no text under 13 px in a bench’s scene', () => {
    for (const kind of ['allee', 'etagere', 'velos']) {
      const spec = benchOf({ kind });
      const sizes = [...spec.draw(spec.first).svg.matchAll(/font-size="(\d+)"/g)].map((m) => Number(m[1]));
      for (const s of sizes) expect(s, kind).toBeGreaterThanOrEqual(13);
    }
  });
});

// the pieces of the aisle named in French
it('every piece has its French name', () => {
  for (const p of Object.values(PIECES)) expect(p.name).toMatch(/^[a-zéè]+$/);
});
