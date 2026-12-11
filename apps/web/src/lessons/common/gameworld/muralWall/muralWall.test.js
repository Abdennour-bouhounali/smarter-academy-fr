// « La fresque du préau »: the scene box, the pale decor (A2), the wall and its regroupings (the paint never moves, the
// numbers get smaller, the share is the same), the misfits of a stencil, the count always written, the prime cards, the
// easels and the rails, Euclid's sheet, Tim's marker, the lab of the fiche — re-computed by an oracle of the test's own.
import { describe, expect, it } from 'vitest';
import {
  CARDS,
  CARDS_MID,
  CATCH,
  EASEL,
  H,
  HIGH,
  LISTS,
  RACK,
  RAILS,
  SHEET,
  STENCIL,
  TWO,
  W,
  WALL,
  WALL3,
  cardAt,
  catchOf,
  commonLeft,
  contourSvg,
  countOf,
  easelAt,
  euclid,
  gcd,
  jointX,
  leftOf,
  misfits,
  onRail,
  preauSvg,
  primeFactors,
  productTex,
  rackAt,
  reduce,
  regroup,
  regroupBy,
  sameShare,
  sheetLine,
  stencilOn,
  wallStart,
  wallSvg,
} from './field';
import { dropSnap } from '../kit2d/snap';
import { proveBench } from '../../../../test/benchProof';
import {
  LAB_RANGE,
  afterSteps,
  benchOf,
  leftAfter,
  labLines,
  misfitOf,
  pairsLeft,
  rackOf,
  struckPairs,
  sumOf,
} from './labs';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
// the test's own oracle: trial division by every whole number, the PGCD by listing common divisors
const factors = (n) => {
  const out = [];
  let m = n;
  for (let d = 2; m > 1; d += 1)
    while (m % d === 0) {
      out.push(d);
      m /= d;
    }
  return out;
};
const bigCommon = (a, b) => {
  let best = 1;
  for (let d = 1; d <= Math.min(a, b); d += 1) if (a % d === 0 && b % d === 0) best = d;
  return best;
};
/** Every wall the places draw: [painted, tiles]. */
const WALLS = [
  [24, 42],
  [72, 120],
  [40, 56],
  [27, 63],
  [50, 75],
  [36, 90],
  [13, 39],
  [9, 16],
  [33, 56],
  [26, 91],
  [49, 64],
  [22, 55],
  [14, 15],
  [27, 64],
  [40, 72],
  [221, 323],
  [48, 88],
  [45, 81],
  [60, 96],
  [75, 125],
  [48, 108],
  [187, 253],
  [64, 81],
];
const perms = (xs) =>
  xs.length < 2 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r]));

describe('the scenes', () => {
  it('kit2d’s scene box: 960 × 712', () => {
    expect([W, H]).toEqual([960, 712]);
  });
  it('the decor is PALE (A2): every fill of a shape at 60 % lightness or more', () => {
    const hexes = [...preauSvg().matchAll(/fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
    expect(hexes.length).toBeGreaterThan(3);
    for (const h of hexes) expect(lightness(h), h).toBeGreaterThanOrEqual(60);
  });
  it('the rack, the walls, the cards, the easels, the rails and the sheet stand inside the scene, apart', () => {
    RACK.forEach((_, i) => {
      const [x, y] = rackAt(i);
      expect(x).toBeGreaterThan(0);
      expect(x + STENCIL.w).toBeLessThan(WALL.x - 5);
      expect(y + STENCIL.h).toBeLessThan(580); // above the people's heads
    });
    for (const box of [WALL, WALL3, TWO.top, TWO.low]) {
      expect(box.x + box.w).toBeLessThanOrEqual(W - 30);
      expect(box.y + box.h + 40).toBeLessThan(H - 120);
    }
    expect(WALL3.x + WALL3.w).toBeLessThan(SHEET.x);
    expect(SHEET.x + SHEET.w).toBeLessThan(W);
    for (let i = 0; i < 4; i += 1) expect(sheetLine(i)[1]).toBeLessThan(SHEET.y + SHEET.h - 16);
    // seven cards at most in a row, under the wall and its count
    for (const at of [CARDS, CARDS_MID])
      for (const row of ['t', 'b'])
        for (const k of [1, 5, 7]) {
          expect(cardAt(row, 0, k, at)[0] - 22).toBeGreaterThan(180);
          expect(cardAt(row, k - 1, k, at)[0] + 22).toBeLessThan(W);
        }
    expect(CARDS.top - 27).toBeGreaterThan(WALL.y + WALL.h + 40);
    // five easels side by side, never touching; the rails under them hold three walls each
    for (let i = 0; i < 5; i += 1) {
      const [x, y] = easelAt(i);
      expect(x - EASEL.w / 2).toBeGreaterThan(WALL.x - 20);
      expect(x + EASEL.w / 2).toBeLessThan(W);
      expect(y + EASEL.h / 2 + 40).toBeLessThan(RAILS.encore.y);
      if (i) expect(easelAt(i)[0] - easelAt(i - 1)[0]).toBeGreaterThan(EASEL.w);
    }
    for (const rail of ['encore', 'plus'])
      for (let i = 0; i < 3; i += 1) {
        const [x, y] = onRail(rail, i);
        expect(x - EASEL.w / 2).toBeGreaterThan(RAILS[rail].x + 200);
        expect(x + EASEL.w / 2).toBeLessThan(RAILS[rail].x + RAILS[rail].w);
        expect(y + EASEL.h / 2 + 42).toBeLessThan(RAILS[rail].y + RAILS[rail].h);
      }
    expect(LISTS.top[0] + 170).toBeLessThan(LISTS.bottom[0] - 170);
  });
  it('a count is always written with the wall, whatever its size', () => {
    for (const [k, n] of WALLS) {
      const svg = wallSvg(wallStart(n, k));
      expect(svg).toContain(`data-mw-count="${k}/${n}"`);
      expect(svg).toContain(`${k} peint`);
    }
  });
});

describe('the wall and its regroupings', () => {
  it('a new wall has its n tiles, its k painted, and cells never flatter than about 5 to 1 (253 = 11 × 23 has no squarer grid that 11 regroups)', () => {
    for (const [k, n] of WALLS) {
      const w = wallStart(n, k);
      expect(countOf(w), `${k}/${n}`).toEqual({ n, k });
      expect(w.R * w.C).toBe(n);
      const ratio = WALL.w / w.C / (WALL.h / w.R);
      expect(ratio, `${k}/${n}: ${w.R} × ${w.C}`).toBeGreaterThan(0.24);
      expect(ratio, `${k}/${n}: ${w.R} × ${w.C}`).toBeLessThan(5.1);
    }
  });
  it('every stencil that divides both numbers regroups the wall, in ANY order, down to the irreducible share', () => {
    for (const [k, n] of WALLS) {
      const g = bigCommon(k, n);
      const primes = factors(g);
      for (const order of perms(primes)) {
        const walls = order.reduce((list, p) => [...list, regroup(list.at(-1), p)], [wallStart(n, k)]);
        expect(walls.every(Boolean), `${k}/${n} by ${order}`).toBe(true);
        const end = countOf(walls.at(-1));
        expect([end.k, end.n], `${k}/${n}`).toEqual([k / g, n / g]);
        // every step says the same share
        for (const w of walls) {
          const c = countOf(w);
          expect(c.k * n, `${k}/${n}`).toBe(c.n * k);
        }
      }
      if (g > 1) {
        const c = countOf(regroupBy(wallStart(n, k), g));
        expect([c.k, c.n]).toEqual([k / g, n / g]);
      }
    }
  });
  it('a stencil that does not divide both numbers is refused, and the tiles left over are the ones that do not fit', () => {
    for (const [k, n] of WALLS) {
      const w = wallStart(n, k);
      for (const p of RACK) {
        const both = k % p === 0 && n % p === 0;
        expect(regroup(w, p) !== null, `${k}/${n} by ${p}`).toBe(both);
        expect(stencilOn(w, p) === 'ok').toBe(both);
        const left = misfits(w, p);
        if (both) expect(left).toEqual([]);
        else if (k % p) expect(left).toHaveLength(k % p);
        else expect(left).toHaveLength(n % p);
      }
      expect(regroupBy(w, 1)).toBe(null);
    }
  });
  it('the two teams’ paint is one share: regrouped to 2/3 on every wall of 12, 24, 36, 48 and 60 tiles', () => {
    for (const n of [12, 24, 36, 48, 60]) {
      const a = n / 4;
      const b = (5 * n) / 12;
      const marks = Array.from({ length: n }, (_, i) => (i < a ? 'a' : i < a + b ? 'b' : ''));
      const w = wallStart(n, marks);
      const end = countOf(regroupBy(w, gcd(a + b, n)));
      expect([end.k, end.n], `${n}`).toEqual([2, 3]);
      // the paint is drawn where it was painted: the marks never change
      expect(regroupBy(w, 2)?.marks ?? w.marks).toEqual(marks);
    }
  });
  it('the prepared wall: 24 tiles in three rows of eight; the rain leaves 2 of 6, which regroup into 1 of 3', () => {
    const prep = wallStart(
      24,
      Array.from({ length: 24 }, (_, i) => (i < 16 ? 'prep' : '')),
      { g: 8 },
    );
    expect([prep.R, prep.C]).toEqual([3, 8]);
    expect(countOf(prep)).toEqual({ n: 24, k: 0 }); // prepared is not painted
    const wet = wallStart(
      6,
      Array.from({ length: 6 }, (_, i) => (i < 5 ? 'p' : '')),
      { g: 2 },
    );
    const washed = { ...wet, marks: wet.marks.map((m, i) => (i < 2 ? m : '')) };
    expect(countOf(washed)).toEqual({ n: 6, k: 2 });
    expect(countOf(regroup(washed, 2))).toEqual({ n: 3, k: 1 });
  });
  it('Tim’s marker: the joints of a wall on one line, evenly spaced', () => {
    expect(jointX(TWO.low, 38, 0)).toBe(TWO.low.x);
    expect(jointX(TWO.low, 38, 38)).toBeCloseTo(TWO.low.x + TWO.low.w, 5);
    // 20 of 38 stops before 24 of 42: the two shares are not the same
    expect(jointX(TWO.low, 38, 20)).toBeLessThan(jointX(TWO.top, 42, 24) - 20);
  });
});

describe('the arithmetic', () => {
  it('prime factors, the PGCD and the irreducible form agree with the oracle', () => {
    for (let n = 2; n <= 700; n += 1) {
      expect(primeFactors(n), `${n}`).toEqual(factors(n));
    }
    for (const [k, n] of WALLS) {
      expect(gcd(k, n)).toBe(bigCommon(k, n));
      const [p, q] = reduce(k, n);
      expect(sameShare(p, q, k, n)).toBe(true);
      expect(bigCommon(p, q)).toBe(1);
    }
  });
  it('Euclid’s divisions: each line true, the last remainder 0, the one before it the PGCD', () => {
    for (const [a, b] of [
      [323, 221],
      [253, 187],
      [570, 342],
      [198, 132],
    ]) {
      const rows = euclid(a, b);
      for (const [x, q, y, r] of rows) {
        expect(x).toBe(q * y + r);
        expect(r).toBeLessThan(y);
      }
      expect(rows.at(-1)[3]).toBe(0);
      expect(rows.at(-1)[2]).toBe(bigCommon(a, b));
    }
    expect(euclid(323, 221).map((r) => r[3])).toEqual([102, 17, 0]);
    expect(euclid(253, 187).map((r) => r[3])).toEqual([66, 55, 11, 0]);
  });
  it('the cards: pairs struck, the product left, the common primes still there', () => {
    expect(commonLeft([2, 2, 2, 3, 3], [2, 2, 2, 3, 5], [], [])).toEqual([2, 2, 2, 3]);
    expect(commonLeft([2, 2, 2, 3, 3], [2, 2, 2, 3, 5], [0, 1, 2, 3], [0, 1, 2, 3])).toEqual([]);
    expect(leftOf([2, 2, 2, 3, 3], [0, 1, 2, 3])).toBe(3);
    expect(productTex([2, 3], [1])).toBe('2 \\times \\cancel{3}');
  });
});

describe('the lab of the fiche', () => {
  it('every fraction gets its line: the product struck, the verdict, the one division, the simplest form', () => {
    expect(LAB_RANGE).toEqual([1, 9999]);
    for (let a = 1; a <= 60; a += 1)
      for (let b = 1; b <= 60; b += 7) {
        const g = bigCommon(a, b);
        const [t, u] = struckPairs(factors(a), factors(b));
        expect(t.map((i) => factors(a)[i]).sort()).toEqual(u.map((i) => factors(b)[i]).sort());
        expect(
          factors(a)
            .filter((_, i) => !t.includes(i))
            .reduce((x, y) => x * y, 1) * g,
        ).toBe(a);
        const pgcd = labLines({ kind: 'pgcd' }, [a, b]);
        expect(pgcd[0]).toContain(`= ${g}`);
        const stays = labLines({ kind: 'stays' }, [a, b]);
        expect(stays[1].includes('n’est pas')).toBe(g > 1);
      }
    expect(labLines({ kind: 'strike' }, [72, 120])[1]).toBe('$\\dfrac{72}{120} = \\dfrac{3}{5}$');
    expect(labLines({ kind: 'stays' }, [20, 33])[1]).toBe('Aucun facteur commun : 20 sur 33 est irréductible.');
  });
});

describe('the benches of the fiche', () => {
  it('every bench draws what it is given, and every challenge is won by his hand, never at the opening', () => {
    const [t, u] = struckPairs(factors(72), factors(120));
    proveBench(
      benchOf({ kind: 'strike', first: [72, 120] }),
      [
        { pt: [0], pb: [0] },
        { pt: t, pb: u },
      ],
      [{ a: 1, b: 1 }, { a: 8192, b: 9999 }, { a: 9999, b: 9999 }, { sel: 't0' }, { no: [3, 4] }],
    );
    proveBench(
      benchOf({ kind: 'stays', first: [20, 33] }),
      [{ tried: [2, 5] }, { a: 21, b: 35, last: 7, of: '21-35' }],
      [
        { a: 1, b: 9999 },
        { a: 9973, b: 9973, last: 9973, tried: [9973], of: '9973-9973' },
        { last: 2, tried: [2] },
      ],
    );
    proveBench(
      benchOf({ kind: 'pgcd', first: [40, 72] }),
      [{ steps: [8] }, { steps: [4, 2] }],
      [
        { a: 1, b: 1 },
        { a: 9999, b: 9999, d: 9999 },
        { a: 4096, b: 8192, steps: [2, 2, 2, 2, 2, 2, 2], of: '4096-8192' },
        { d: 5 },
      ],
    );
    proveBench(
      benchOf({ kind: 'result', first: [8, 12] }),
      [{ s: 3 }, { a: 1, b: 4, c: 3, d: 4, s: 2, of: '1-4-3-4' }],
      [
        { a: 59, b: 60, c: 58, d: 59, s: 2, of: '59-60-58-59' },
        { trap: true, s: 1 },
        { a: 1, b: 2, c: 1, d: 2, s: 3, of: '1-2-1-2' },
      ],
    );
  });

  it('what the benches compute, re-computed by the test: the cards left, the stencils, the divisions, the sum', () => {
    for (let a = 1; a <= 60; a += 1)
      for (let b = a; b <= 90; b += 11) {
        const g = bigCommon(a, b);
        // every pair struck: what is left is the fraction divided by the PGCD, and nothing more can be struck
        const [st, sb] = struckPairs(factors(a), factors(b));
        expect(leftAfter(a, b, st, sb)).toEqual([a / g, b / g]);
        expect(pairsLeft(a, b, st, sb)).toBe(0);
        expect(pairsLeft(a, b, [], [])).toBe(factors(g).length);
        // the stencils: every prime of both numbers is on the bench, at most eight, in order
        const rack = rackOf(a, b);
        for (const p of new Set([...factors(a), ...factors(b)])) expect(rack).toContain(p);
        expect(rack.length).toBeLessThanOrEqual(8);
        expect([...rack].sort((x, y) => x - y)).toEqual(rack);
        // a stencil fits when it divides both; what it leaves over is a run of tiles inside the wall
        for (const p of rack) {
          const m = misfitOf(a, b, p);
          expect(m.paint && m.whole).toBe(a % p === 0 && b % p === 0);
          for (const [x, y] of m.odd) expect(0 <= x && x < y && y <= b).toBe(true);
        }
        // divided by the PGCD in one step, or by two common divisors whose product is the PGCD
        expect(afterSteps(a, b, [g])).toEqual([a / g, b / g]);
      }
    for (let b = 2; b <= 30; b += 1)
      for (let d = 2; d <= 30; d += 3) {
        const S = sumOf(1, b, 1, d);
        // the oracle: the least common multiple by search, the sum by cross products
        let L = Math.max(b, d);
        while (L % b || L % d) L += 1;
        expect(S.L).toBe(L);
        expect(S.T * b * d).toBe((d + b) * L);
        expect(S.g).toBe(bigCommon(S.T, L));
      }
  });
});

describe('where a drop is caught', () => {
  const snap = (at, slots) => dropSnap(at, slots, { radius: CATCH }).slot;
  const rails = ['encore', 'plus'].flatMap((r) => catchOf(RAILS[r], { r }));
  /** The points of a box, every 10 units, its edges included. */
  const pointsOf = ({ x, y, w, h }) =>
    Array.from({ length: Math.round(w / 10) + 1 }, (_, i) =>
      Array.from({ length: Math.round(h / 10) + 1 }, (__, j) => [
        Math.min(x + i * 10, x + w),
        Math.min(y + j * 10, y + h),
      ]),
    ).flat();
  it('a stencil is taken on the whole of each wall, to its corners', () => {
    for (const box of [WALL, HIGH, WALL3])
      expect(pointsOf(box).filter((at) => snap(at, catchOf(box)) === null)).toEqual([]);
  });
  it('an easel is taken along the whole of each rail, by that rail', () => {
    for (const r of ['encore', 'plus'])
      expect(pointsOf(RAILS[r]).filter((at) => rails[snap(at, rails)]?.r !== r)).toEqual([]);
    // straight down from its place, each of the five
    for (let i = 0; i < 5; i += 1) expect(rails[snap([easelAt(i)[0], 471], rails)].r).toBe('plus');
  });
  it('a press that slips a little is no drop: the piece goes back to its place', () => {
    for (const [dx, dy] of [
      [20, 0],
      [0, 20],
      [14, 14],
      [-20, 0],
    ]) {
      for (let i = 0; i < 5; i += 1) expect(snap([easelAt(i)[0] + dx, easelAt(i)[1] + dy], rails)).toBe(null);
      for (let i = 0; i < 7; i += 1) {
        const at = [rackAt(i)[0] + STENCIL.w / 2 + dx, rackAt(i)[1] + STENCIL.h / 2 + dy];
        for (const box of [WALL, HIGH, WALL3]) expect(snap(at, catchOf(box))).toBe(null);
      }
    }
  });
});

describe('the contour of the paint', () => {
  it('is drawn from the first tiles: it stays the same once they are regrouped', () => {
    const w0 = wallStart(42, 24);
    const d = contourSvg(w0);
    expect(d).toContain('data-mw-was');
    expect(contourSvg(regroup(w0, 3))).toBe(d);
    // its length: each side between a painted tile and a bare one (or the edge), once
    const sides = w0.marks.reduce((sum, m, i) => {
      if (!m) return sum;
      const [r, c] = [Math.floor(i / w0.C0), i % w0.C0];
      const near = [
        [r - 1, c],
        [r + 1, c],
        [r, c - 1],
        [r, c + 1],
      ];
      return (
        sum + near.filter(([y, x]) => y < 0 || x < 0 || y >= w0.R0 || x >= w0.C0 || !w0.marks[y * w0.C0 + x]).length
      );
    }, 0);
    expect(d.match(/M/g).length).toBe(sides);
  });
});
