// « Le musée des automates » (automata-museum, kit2d): the decor is pale; the arithmetic of the four places agrees with
// an oracle of the test's own (multiples walked one by one, trial division, a calendar counted day by day); every piece
// stands inside the scene; the wheels' marks meet exactly at the smallest common multiple; the benches of the rule
// windows draw what they are given and are won by his hand, never at the opening.
import { describe, expect, it } from 'vitest';
import {
  CAL,
  CANVAS,
  DRAWER,
  H,
  PAGE,
  RAIL,
  SHELF,
  TAPE,
  W,
  canvasSvg,
  calendarSvg,
  cardsSaid,
  centresOf,
  clockAfter,
  countersSvg,
  dayAt,
  dayTogether,
  drawerX,
  drawersSvg,
  friezeOf,
  gcd,
  gearsSvg,
  holds,
  lacking,
  lcm,
  lcmOf,
  lcmPowers,
  loopOf,
  meshAt,
  multiplesIn,
  museumSvg,
  notchAt,
  playDays,
  playsOn,
  powTex,
  powersOf,
  primeFactors,
  railAt,
  shelfAt,
  tapeSvg,
  tapeX,
  valueOf,
  whole,
} from './field';
import { proveBench } from '../../../../test/benchProof';
import { LAB_RANGE, REST_RANGE, benchOf, columnsOf, cutTex, labLines } from './labs';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
// the test's own oracle
const ppm = (...xs) => {
  const top = Math.max(...xs);
  for (let m = top; ; m += top) if (xs.every((x) => m % x === 0)) return m;
};
const pgcd = (a, b) => {
  let d = Math.min(a, b);
  while (a % d || b % d) d -= 1;
  return d;
};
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
const spread = (fs) => fs.flatMap(({ p, e }) => Array(e).fill(p));

describe('the museum’s decor', () => {
  it('is pale: every fill of the decor has a lightness of 60 or more', () => {
    const fills = [...museumSvg().matchAll(/fill="(#[0-9a-f]{6})"/gi)].map((m) => m[1]);
    expect(fills.length).toBeGreaterThan(2);
    for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(60);
  });
});

describe('the arithmetic of the places', () => {
  it('the smallest common multiple and the PGCD agree with the oracle', () => {
    for (let a = 1; a <= 60; a += 1)
      for (let b = 1; b <= 60; b += 1) {
        expect(lcm(a, b), `${a} ; ${b}`).toBe(ppm(a, b));
        expect(gcd(a, b), `${a} ; ${b}`).toBe(pgcd(a, b));
      }
    expect(lcmOf([4, 10, 12])).toBe(ppm(4, 10, 12));
    expect(lcmOf([7, 20, 28])).toBe(140);
  });
  it('the decompositions: the primes, the powers, their value; every prime at its larger exponent', () => {
    for (let n = 2; n <= 2000; n += 7) {
      expect(primeFactors(n), `${n}`).toEqual(factors(n));
      expect(spread(powersOf(n)), `${n}`).toEqual(factors(n));
      expect(valueOf(powersOf(n))).toBe(n);
    }
    for (const [a, b] of [
      [36, 120],
      [126, 140],
      [63, 105],
      [13, 20],
    ])
      expect(valueOf(lcmPowers(powersOf(a), powersOf(b))), `${a} ; ${b}`).toBe(ppm(a, b));
    expect(powTex(powersOf(360))).toBe('2^{3} \\times 3^{2} \\times 5');
    expect(powTex([])).toBe('1');
  });
  it('the cards on the rail: what it holds, what it lacks (with repeats), said in words', () => {
    expect(holds([2, 3, 5], [2, 3])).toBe(true);
    expect(holds([2, 5], [2, 2])).toBe(false);
    expect(lacking([2, 5], [2, 3, 5])).toEqual([3]);
    expect(lacking([2], [2, 2, 2, 3])).toEqual([2, 2, 3]);
    expect(cardsSaid([2, 2, 3])).toBe('deux 2 et un 3');
    expect(cardsSaid([5])).toBe('un 5');
    expect(cardsSaid([])).toBe('');
  });
  it('a number he may give is whole and as great as its smallest sense', () => {
    for (const v of [NaN, 0, -3, 2.5, undefined, null]) expect(whole(v), String(v)).toBe(false);
    expect(whole(1)).toBe(true);
    expect(whole(0, 0)).toBe(true);
  });
});

describe('la boîte à musique: the tape', () => {
  it('a notch is where its x says; the multiples of a row are those the oracle walks', () => {
    for (let n = 0; n < TAPE.n; n += 1) expect(notchAt(tapeX(n))).toBe(n);
    expect(tapeX(TAPE.n - 1)).toBeLessThan(W);
    expect(notchAt(-500)).toBe(0);
    expect(notchAt(5000)).toBe(TAPE.n - 1);
    expect(multiplesIn(12, 0, 99)).toEqual([0, 12, 24, 36, 48, 60, 72, 84, 96]);
    expect(multiplesIn(48, 100, 300)).toEqual([144, 192, 240, 288]);
  });
  it('a loop is right exactly when its length is a common multiple; a wrong loop names its first wrong notch', () => {
    for (const [a, b] of [
      [12, 16],
      [9, 21],
      [7, 11],
    ])
      for (let L = 1; L <= 99; L += 1) expect(loopOf(a, b, L).right, `${a} ; ${b} ; ${L}`).toBe(L % ppm(a, b) === 0);
    // cut at 40 for 12 and 16: the drum's second turn plays 40, 52, 64… where it wants 48: 40 is its first wrong notch
    const L40 = loopOf(12, 16, 40);
    expect(L40.a.bad).toBe(40);
    expect(L40.b.bad).toBe(40);
    expect(loopOf(12, 16, 48).a.bad).toBe(null);
    expect(loopOf(12, 16, 48).b.bad).toBe(null);
  });
  it('the tape draws its holes, its cut, its lit columns', () => {
    const svg = tapeSvg({ ha: [0, 12, 24], hb: [0, 16], lit: [0, 48], loop: { L: 48, fault: loopOf(12, 16, 48) } });
    expect(svg).not.toMatch(/NaN|undefined/);
    const short = tapeSvg({ ha: [0, 12], hb: [0, 16], lit: [0], loop: { L: 40, fault: loopOf(12, 16, 40) } });
    expect(short).not.toMatch(/NaN|undefined/);
    expect(svg.length).toBeGreaterThan(200);
  });
});

describe('la toile: the canvas, the shelves, the drawers', () => {
  it('a frieze is whole when its motif divides the length, cut at the seam otherwise', () => {
    expect(friezeOf(30, 150)).toMatchObject({ whole: 5, rest: 0 });
    expect(friezeOf(50, 150)).toMatchObject({ whole: 3, rest: 0 });
    const cut = friezeOf(30, 100);
    expect(cut).toMatchObject({ whole: 3, rest: 10 });
    expect(cut.cells.at(-1).cut).toBeCloseTo(10 / 30);
    for (const f of [friezeOf(36, 360), friezeOf(120, 360)])
      expect(f.cells.at(-1).x + f.cells.at(-1).w).toBeCloseTo(CANVAS.x + CANVAS.w);
    expect(
      canvasSvg(150, [
        { len: 30, kind: 'tree' },
        { len: 50, kind: 'cloud' },
      ]),
    ).not.toMatch(/NaN|undefined/);
    expect(canvasSvg(null, [{ len: 30, kind: 'tree' }])).not.toMatch(/NaN|undefined/);
  });
  it('the cards stand on their shelf or on the rail, inside the scene, up to eight on each', () => {
    for (const n of [1, 4, 8]) {
      for (const side of ['L', 'R'])
        for (let i = 0; i < n; i += 1) {
          const [x, y] = shelfAt(side, i, n);
          const [sx, sy, sw, sh] = SHELF[side];
          expect(x - 24, `${side} ${i}/${n}`).toBeGreaterThanOrEqual(sx);
          expect(x + 24, `${side} ${i}/${n}`).toBeLessThanOrEqual(sx + sw);
          expect(y).toBeGreaterThan(sy);
          expect(y).toBeLessThan(sy + sh);
        }
      for (let i = 0; i < n; i += 1) {
        const [x] = railAt(i, n);
        expect(x).toBeGreaterThan(RAIL[0]);
        expect(x).toBeLessThan(RAIL[0] + RAIL[2]);
      }
    }
  });
  it('the drawers stand inside the scene, one per prime; an unset drawer shows « ? »', () => {
    for (const n of [2, 3, 4])
      for (let i = 0; i < n; i += 1) {
        expect(drawerX(i, n) - DRAWER.w / 2).toBeGreaterThan(0);
        expect(drawerX(i, n) + DRAWER.w / 2).toBeLessThan(W);
      }
    expect(drawersSvg([2, 3, 5], [3, null, 1])).toContain('?');
    expect(drawersSvg([2, 3, 5], [3, 2, 1])).not.toMatch(/NaN|undefined|\?/);
  });
});

describe('les engrenages: the mesh', () => {
  it('the marks are face to face exactly at the multiples of the smallest common multiple; the turns are whole there', () => {
    for (const [a, b] of [
      [14, 35],
      [20, 32],
      [21, 28],
      [42, 60],
      [15, 36],
    ]) {
      const m = ppm(a, b);
      for (let t = 0; t <= 2 * m; t += 1) expect(meshAt(a, b, t).face, `${a} ; ${b} ; ${t}`).toBe(t > 0 && t % m === 0);
      expect(meshAt(a, b, m)).toMatchObject({ turnsA: m / a, turnsB: m / b });
      // the small wheel turns one way, the large the other; a tooth for a tooth on the rims
      expect(Math.sign(meshAt(a, b, 1).angA)).toBe(-Math.sign(meshAt(a, b, 1).angB));
    }
  });
  it('the two wheels touch at their pitch circles and fit the scene', () => {
    for (const [a, b] of [
      [14, 35],
      [20, 32],
      [42, 60],
      [10, 99],
    ]) {
      const { ra, rb, A, B } = centresOf(a, b);
      expect(B[0] - A[0]).toBeCloseTo(ra + rb);
      expect(A[0] - ra).toBeGreaterThan(0);
      expect(B[0] + rb).toBeLessThan(W);
      expect(A[1] + Math.max(ra, rb)).toBeLessThan(H);
      expect(gearsSvg(a, b, 7, { crank: true })).not.toMatch(/NaN|undefined/);
      expect(countersSvg(a, b, 7)).not.toMatch(/NaN|undefined/);
    }
  });
  it('the clock: 192 s after 15 h is 15 h 03 min 12 s', () => {
    expect(clockAfter(15, 192)).toEqual([15, 3, 12]);
    expect(clockAfter(10, 96 * 60)).toEqual([11, 36, 0]);
  });
});

describe('le calendrier', () => {
  it('a day stands inside the grid; a page holds 35 days', () => {
    expect(PAGE).toBe(35);
    for (let d = 1; d <= 210; d += 1) {
      const [x, y] = dayAt(d);
      expect(x).toBeLessThan(CAL.x + 7 * CAL.cw);
      expect(y).toBeLessThan(H);
    }
  });
  it('who plays, counted day by day: a cycle is the rest + 1, the first day together is 1 + their multiple', () => {
    const plays = (rest, to) => {
      const out = [];
      let wait = 0;
      for (let d = 1; d <= to; d += 1)
        if (wait === 0) {
          out.push(d);
          wait = rest;
        } else wait -= 1;
      return out;
    };
    for (const rest of [0, 1, 3, 5, 9, 11]) expect(playDays(rest + 1, 1, 120), `${rest}`).toEqual(plays(rest, 120));
    for (let d = 1; d <= 60; d += 1) expect(playsOn(d, 4)).toBe(plays(3, 60).includes(d));
    expect(dayTogether([4, 10])).toBe(21);
    expect(dayTogether([4, 10, 12])).toBe(61);
    expect(calendarSvg(0, [{ id: 'm', color: '#3b6cf6', days: [1, 5] }], { mine: 21, lit: [21] })).not.toMatch(
      /NaN|undefined/,
    );
  });
});

describe('the benches of the windows', () => {
  it('every bench draws what it is given, and every challenge is won by his hand, never at the opening', () => {
    proveBench(
      benchOf({ kind: 'tape', first: [12, 16] }),
      [{ L: 96 }, { L: 48 }],
      [
        { a: 99, b: 98, L: 600 },
        { a: 1, b: 1, L: 1 },
      ],
    );
    proveBench(
      benchOf({ kind: 'canvas', first: [36, 120] }),
      [{ k: [4, 2, 1] }, { k: [3, 2, 1] }],
      [
        { a: 999, b: 998 },
        { a: 1, b: 1 },
        { a: 13, b: 20, k: [9, 9, 9] },
      ],
    );
    proveBench(
      benchOf({ kind: 'gears', first: [20, 32] }),
      [{ t: 160 }, { t: 320 }],
      [
        { a: 99, b: 98, t: 9999 },
        { a: 3, b: 3, t: 1 },
      ],
    );
    proveBench(
      benchOf({ kind: 'calendar', first: [3, 9] }),
      [{ d: 21 }],
      [
        { a: 30, b: 29, d: 999 },
        { a: 0, b: 0, d: 2 },
      ],
    );
  });
  it('every challenge can be won for the pairs the bench takes', () => {
    for (const [a, b] of [
      [7, 11],
      [5, 25],
      [40, 48],
    ]) {
      const tape = benchOf({ kind: 'tape', first: [a, b] });
      expect(tape.quests[1].ok({ ...tape.first, a, b, L: ppm(a, b) }), `${a} ; ${b}`).toBe(ppm(a, b) !== tape.first.L);
      const gears = benchOf({ kind: 'gears', first: [a, b] });
      expect(gears.quests[0].ok({ ...gears.first, t: ppm(a, b) })).toBe(true);
      const canvas = benchOf({ kind: 'canvas', first: [a, b] });
      const k = columnsOf(a, b).map((c) => Math.max(c.ea, c.eb));
      const set = { ...canvas.first, of: `${a}-${b}`, k };
      expect(canvas.quests[1].ok({ ...set, ...canvas.settle(set) })).toBe(true);
    }
    expect(LAB_RANGE).toEqual([1, 99]);
    expect(REST_RANGE).toEqual([0, 30]);
  });
  it('a number cut by d, and the exponents of both numbers side by side', () => {
    expect(cutTex(48, 12)).toBe('48 = 12 \\times 4');
    expect(cutTex(50, 12)).toBe('50 = 12 \\times 4 + 2');
    expect(columnsOf(36, 120)).toEqual([
      { p: 2, ea: 2, eb: 3 },
      { p: 3, ea: 2, eb: 1 },
      { p: 5, ea: 0, eb: 1 },
    ]);
  });
});

describe('the lab of the windows', () => {
  it('answers every pair it accepts with the oracle’s smallest common multiple', () => {
    const flat = (lines) => lines.map((l) => l.replace(/[  ]|\\,/g, '')).join(' ');
    for (let a = 1; a <= 99; a += 7)
      for (let b = 1; b <= 99; b += 5) {
        const m = ppm(a, b);
        expect(flat(labLines({ kind: 'tape' }, a, b)), `${a} ; ${b}`).toContain(
          `Le plus petit qui n’est pas 0 : ${m}.`,
        );
        expect(flat(labLines({ kind: 'canvas' }, a, b)), `${a} ; ${b}`).toContain(`= ${m}$`);
        expect(flat(labLines({ kind: 'gears' }, a, b)), `${a} ; ${b}`).toContain(`${m / a} tours et ${m / b} tours`);
      }
    for (let r = 0; r <= 30; r += 3)
      expect(flat(labLines({ kind: 'calendar' }, r, 4))).toContain(`le jour ${1 + ppm(r + 1, 5)}.`);
  });
});
