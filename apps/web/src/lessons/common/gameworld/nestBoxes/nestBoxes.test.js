// « L’atelier des nichoirs »: the scene box, the pale decor (A2), the arithmetic of the places (divisors, the PGCD, the
// decompositions, the pairs of prime cards, Euclid's divisions and the squares of the panel), where each piece stands
// (the ruler and the stop, the bags, the cards, the stacks, the panel and its template), the lab of the fiche — every
// number re-computed by an oracle of the test's own.
import { describe, expect, it } from 'vitest';
import {
  BAGS,
  BOARD,
  CARTON,
  COMMON,
  H,
  PANEL,
  SAW,
  STACK,
  TEMPLATE,
  TRAY,
  W,
  bagsAt,
  bagsSvg,
  battenSvg,
  boardSvg,
  cardAt,
  commonDivisors,
  commonPowers,
  cutsOf,
  divisorsOf,
  euclid,
  fitGrid,
  flightsSvg,
  gcd,
  gridIn,
  hookAt,
  judgeLevels,
  levelAt,
  levelY,
  lineTex,
  pairsOf,
  panelScale,
  panelSvg,
  powTex,
  powersOf,
  primeFactors,
  roadsOf,
  sawCm,
  sawX,
  sawn,
  stackX,
  stripAfter,
  texN,
  trayCells,
  trayLabel,
  traySvg,
  wavesOf,
  whole,
  workshopSvg,
  txtN,
} from './field';
import { proveBench } from '../../../../test/benchProof';
import { LAB_RANGE, benchOf, columnsOf, cutTex, labLines } from './labs';

/** The value of [{ p, e }], and its primes one by one: the test's own reading of a decomposition. */
const valueOf = (fs) => fs.reduce((v, { p, e }) => v * p ** e, 1);
const spread = (fs) => fs.flatMap(({ p, e }) => Array(e).fill(p));

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
// the test's own oracle
const divisors = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
const pgcd = (a, b) =>
  divisors(a)
    .filter((d) => b % d === 0)
    .at(-1);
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

describe('the workshop’s decor', () => {
  it('is pale: every fill of the decor has a lightness of 60 or more', () => {
    const fills = [...workshopSvg().matchAll(/fill="(#[0-9a-f]{6})"/gi)].map((m) => m[1]);
    expect(fills.length).toBeGreaterThan(2);
    for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(60);
  });
});

describe('the arithmetic of the places', () => {
  it('divisors, common divisors and the PGCD agree with the oracle', () => {
    for (let a = 1; a <= 120; a += 1) {
      expect(divisorsOf(a), `${a}`).toEqual(divisors(a));
      for (let b = 1; b <= 120; b += 11) {
        expect(gcd(a, b), `${a} ; ${b}`).toBe(pgcd(a, b));
        expect(commonDivisors(a, b), `${a} ; ${b}`).toEqual(divisors(a).filter((d) => b % d === 0));
      }
    }
  });
  it('the decompositions: the primes, the powers, their value; the common part at the smaller exponent', () => {
    for (let n = 2; n <= 1200; n += 1) {
      expect(primeFactors(n), `${n}`).toEqual(factors(n));
      expect(valueOf(powersOf(n)), `${n}`).toBe(n);
      expect(spread(powersOf(n)), `${n}`).toEqual(factors(n));
    }
    expect(powTex(powersOf(504))).toBe('2^{3} \\times 3^{2} \\times 7');
    expect(powTex(commonPowers(powersOf(504), powersOf(540)))).toBe('2^{2} \\times 3^{2}');
    expect(valueOf(commonPowers(powersOf(504), powersOf(540)))).toBe(36);
    for (const [a, b] of [
      [126, 90],
      [960, 1080],
      [28, 15],
      [30, 300],
    ])
      expect(valueOf(commonPowers(powersOf(a), powersOf(b))), `${a} ; ${b}`).toBe(pgcd(a, b));
  });
  it('the pairs of prime cards: as many as the PGCD has prime factors, each pair the same prime', () => {
    for (let a = 2; a <= 300; a += 7)
      for (let b = 2; b <= 300; b += 13) {
        const [L, R] = [factors(a), factors(b)];
        const pairs = pairsOf(L, R);
        expect(
          pairs.map(([i]) => L[i]).reduce((x, y) => x * y, 1),
          `${a} ; ${b}`,
        ).toBe(pgcd(a, b));
        for (const [i, j] of pairs) expect(L[i]).toBe(R[j]);
        expect(new Set(pairs.map(([, j]) => j)).size).toBe(pairs.length);
      }
  });
  it('a card already paired (null) pairs with nothing — « J’ai fini » is accepted once the pairs are all made', () => {
    expect(pairsOf([null, null, null, 7], [null, null, null, 5])).toEqual([]);
    expect(pairsOf([null, 3, 3, 7], [null, 3, 3, 5])).toEqual([
      [1, 1],
      [2, 2],
    ]);
  });
  it('Euclid’s divisions: each line true, the remainder smaller, the last remainder 0, the one before it the PGCD', () => {
    for (let a = 2; a <= 200; a += 3)
      for (let b = 1; b < a; b += 5) {
        const rows = euclid(a, b);
        for (const { a: x, b: y, q, r } of rows) {
          expect(q * y + r).toBe(x);
          expect(r).toBeLessThan(y);
        }
        expect(rows.at(-1).r).toBe(0);
        expect(rows.at(-1).b).toBe(pgcd(a, b));
      }
    expect(lineTex(euclid(1078, 322)[0])).toBe('1\\,078 = 3 \\times 322 + 112');
    expect(texN(1078)).toBe('1\\,078');
  });
  it('the squares of a panel fill it exactly; the strip left after each square is what remains', () => {
    for (const [a, b] of [
      [40, 24],
      [72, 42],
      [91, 63],
      [85, 34],
      [99, 36],
      [76, 32],
      [49, 20],
      [105, 75],
    ]) {
      const sq = cutsOf(a, b);
      expect(sq.reduce((s, x) => s + x.s * x.s, 0)).toBe(a * b);
      for (const s of sq) {
        expect(s.x + s.s).toBeLessThanOrEqual(a);
        expect(s.y + s.s).toBeLessThanOrEqual(b);
      }
      expect(sq.at(-1).s).toBe(pgcd(a, b));
      for (let k = 0; k <= sq.length; k += 1) {
        const st = stripAfter(a, b, k);
        const used = sq.slice(0, k).reduce((s, x) => s + x.s * x.s, 0);
        expect(st.w * st.h, `${a} × ${b} after ${k}`).toBe(a * b - used);
      }
    }
  });
});

describe('where each piece stands', () => {
  it('the ruler and the stop: a centimetre is the same on both battens; the stop snaps to whole cm', () => {
    expect(sawX(75)).toBeLessThan(W - 60);
    for (let c = 1; c <= 75; c += 1) expect(sawCm(sawX(c) + SAW.cm * 0.3, 75)).toBe(c);
    expect(sawCm(0, 30)).toBe(1);
    expect(sawCm(W, 30)).toBe(30);
    expect(SAW.ruler).toBeLessThan(SAW.a);
    expect(SAW.a + SAW.h + 40).toBeLessThan(SAW.b);
    expect(SAW.b + SAW.h + 40).toBeLessThan(BOARD.y);
    for (let k = 0; k < 6; k += 1) {
      const [x] = hookAt(k, 6);
      expect(x - 22).toBeGreaterThan(BOARD.x);
      expect(x + 22).toBeLessThan(BOARD.x + BOARD.w);
    }
    expect(boardSvg([12, 1, 6], 6).match(/data-nx-pinned="(\d+)"/g)).toEqual([
      'data-nx-pinned="1"',
      'data-nx-pinned="6"',
      'data-nx-pinned="12"',
    ]);
  });
  it('the trays and the bags stand inside the scene; up to 40 bags fit', () => {
    expect(TRAY.x + TRAY.w).toBeLessThan(BAGS.x);
    expect(TRAY.hooks + TRAY.h).toBeLessThanOrEqual(BAGS.y + BAGS.h);
    expect(BAGS.x + BAGS.w).toBeLessThanOrEqual(W - 20);
    for (const k of [1, 6, 15, 16, 18, 40]) {
      const g = fitGrid(k, BAGS.w, BAGS.h, BAGS.max, BAGS.ratio);
      expect(g.cols * g.rows).toBeGreaterThanOrEqual(k);
      for (const [x, y, s] of gridIn(k, BAGS.x, BAGS.y, BAGS.w, BAGS.h, BAGS.max, BAGS.ratio)) {
        expect(x - s / 2).toBeGreaterThanOrEqual(BAGS.x - 0.01);
        expect(x + s / 2).toBeLessThanOrEqual(BAGS.x + BAGS.w + 0.01);
        expect(y + s * 0.53).toBeLessThanOrEqual(BAGS.y + BAGS.h + 0.01);
      }
    }
  });
  it('the cards stand on their carton’s label; the common tray between; the stacks inside the scene', () => {
    for (const side of ['L', 'R'])
      for (const n of [3, 4, 5, 6]) {
        const [x0, y0, w, h] = CARTON[side];
        for (let i = 0; i < n; i += 1) {
          const [x, y] = cardAt(side, i, n);
          expect(x - 26).toBeGreaterThanOrEqual(x0 + 16);
          expect(x + 26).toBeLessThanOrEqual(x0 + w - 16);
          expect(y + 32).toBeLessThanOrEqual(y0 + h);
        }
      }
    expect(COMMON[1]).toBeGreaterThan(CARTON.L[1] + CARTON.L[3]);
    for (let i = 0; i < 4; i += 1) {
      expect(stackX(i, 4) - 84).toBeGreaterThan(0);
      expect(stackX(i, 4) + 84).toBeLessThan(W);
    }
    expect(levelY(STACK.top)).toBeGreaterThan(60);
    for (let h = 0; h <= STACK.top; h += 1) expect(levelAt(levelY(h) + 5, STACK.top)).toBe(h);
  });
  it('the panel fits its room at its scale; its template too; the panel is drawn with its squares', () => {
    for (const [a, b] of [
      [40, 24],
      [72, 42],
      [91, 63],
      [49, 20],
      [85, 34],
      [99, 36],
      [76, 32],
    ]) {
      const u = panelScale(a, b);
      expect(a * u).toBeLessThanOrEqual(PANEL.w + 0.01);
      expect(b * u).toBeLessThanOrEqual(PANEL.h + 0.01);
      expect(TEMPLATE.y - b * u).toBeGreaterThan(PANEL.y + PANEL.h);
    }
    // the panel, then the length of its small side written at its right, then the sheet of cuts (x = 664)
    expect(PANEL.x + PANEL.w + 12 + 56).toBeLessThan(664);
    const svg = panelSvg(40, 24, { done: 4, broken: [0], small: 8 });
    expect(svg.match(/data-nx-sq=/g)).toHaveLength(4);
    expect(svg).not.toContain('data-nx-strip');
    expect(panelSvg(40, 24, { done: 1 })).toContain('data-nx-strip');
    expect(H).toBe(712);
  });
});

describe('what he types, what the pieces say', () => {
  it('a number he may give is whole and as great as its smallest sense: never empty, 0 or a decimal', () => {
    for (const v of [null, undefined, Number.NaN, 0, -2, 7.5, 0.5]) expect(whole(v), String(v)).toBe(false);
    for (const v of [1, 6, 9999]) expect(whole(v), String(v)).toBe(true);
    expect([whole(0, 0), whole(-1, 0), whole(2.5, 0)]).toEqual([true, false, false]); // a remainder may be 0
  });
  it('a sawn batten says its number of pieces and its offcut in cm', () => {
    expect(sawn(36, 8)).toEqual({ pieces: '4 morceaux de 8 cm', rest: 4, off: 'chute : 4 cm' });
    expect(sawn(36, 12)).toEqual({ pieces: '3 morceaux de 12 cm', rest: 0, off: 'sans chute' });
    expect(sawn(24, 24).pieces).toBe('1 morceau de 24 cm');
    for (let len = 1; len <= 90; len += 1)
      for (let cut = 1; cut <= len; cut += 1) {
        const { pieces, rest } = sawn(len, cut);
        expect(Number.parseInt(pieces, 10) * cut + rest, `${len} / ${cut}`).toBe(len);
        expect(rest).toBeLessThan(cut);
      }
    expect(battenSvg(36, SAW.a)).not.toContain('data-nx-sawn');
    const svg = battenSvg(36, SAW.a, 8);
    expect(svg).toContain('4 morceaux de 8 cm');
    expect(svg).toContain('<tspan class="is-off">chute : 4 cm</tspan>');
    expect(battenSvg(36, SAW.a, 9)).toContain('<tspan class="is-none">sans chute</tspan>');
  });
  it('a tray says what is in it now; a piece that leaves moves no other one', () => {
    expect(trayLabel('crochets', 18)).toBe('18 crochets');
    expect(trayLabel('crochets', 3, true)).toBe('Reste : 3 crochets');
    expect(trayLabel('crochets', 1, true)).toBe('Reste : 1 crochet');
    expect(trayLabel('vis', 12, true)).toBe('Reste : 12 vis');
    expect(trayLabel('vis', 0, true)).toBe('0 vis');
    const full = traySvg('crochets', 18, TRAY.hooks);
    const after = traySvg('crochets', 3, TRAY.hooks, { left: true, total: 18 });
    const hooks = (svg) => svg.match(/<path d="M[^"]+"/g) ?? [];
    expect(hooks(full)).toHaveLength(18);
    expect(hooks(after)).toEqual(hooks(full).slice(0, 3));
    expect(after).toContain('data-nx-count="3"');
  });
});

describe('the deal: every piece seen travelling from its tray to its bag', () => {
  const deals = [
    [30, 18, 6],
    [30, 18, 5],
    [30, 18, 1],
    [45, 30, 15],
    [50, 20, 10],
    [48, 32, 16],
    [30, 18, 18],
    [35, 24, 1],
  ];
  it('the waves hold every round of a bag once, the screws first, and never many of them', () => {
    for (const [v, c, k] of deals) {
      const per = [Math.floor(v / k), Math.floor(c / k)];
      const waves = wavesOf(per);
      for (const [m, kind] of ['v', 'c'].entries())
        expect(
          waves.filter((x) => x.kind === kind).flatMap((x) => Array.from({ length: x.n }, (_, i) => x.round + i)),
          `${v} ; ${c} in ${k}`,
        ).toEqual(Array.from({ length: per[m] }, (_, i) => i));
      expect(waves.findLastIndex((x) => x.kind === 'v')).toBeLessThan(
        waves.some((x) => x.kind === 'c') ? waves.findIndex((x) => x.kind === 'c') : waves.length,
      );
      expect(waves.length).toBeLessThanOrEqual(11);
    }
  });
  it('each piece leaves its own cell and lands in its own cell of a bag; what stays is what the tray still draws', () => {
    for (const [v, c, k] of deals) {
      const per = [Math.floor(v / k), Math.floor(c / k)];
      const roads = wavesOf(per).flatMap((x) => roadsOf(x, k, per, { v, c }));
      expect(roads, `${v} ; ${c} in ${k}`).toHaveLength(k * (per[0] + per[1]));
      expect(roads.every((r) => r.from && r.to)).toBe(true);
      expect(new Set(roads.map((r) => r.from.join())).size).toBe(roads.length);
      expect(new Set(roads.map((r) => r.to.join())).size).toBe(roads.length);
      for (const [kind, total, y, held] of [
        ['v', v, TRAY.screws, per[0]],
        ['c', c, TRAY.hooks, per[1]],
      ]) {
        const gone = new Set(roads.filter((r) => r.kind === kind).map((r) => r.from.join()));
        for (const cell of trayCells(total, y).slice(0, total - k * held)) expect(gone.has(cell.join())).toBe(false);
      }
      const bags = bagsAt(k, per);
      for (const r of roads)
        expect(
          bags.some((b) => Math.abs(r.to[0] - b.x) < b.bw / 2 && Math.abs(r.to[1] - b.y) < b.bh / 2),
          `${v} ; ${c} in ${k}`,
        ).toBe(true);
    }
  });
  it('a piece on its road is drawn from a point to the other; the way back is the same road, turned', () => {
    const roads = roadsOf({ kind: 'v', round: 0, n: 1 }, 6, [5, 3], { v: 30, c: 18 });
    const points = (svg) => [...svg.matchAll(/--nx-ax:([^;]+);--nx-ay:([^;]+);--nx-bx:([^;]+);--nx-by:([^;]+);/g)];
    const go = points(flightsSvg(roads, 400));
    const back = points(flightsSvg(roads, 400, true));
    expect(go).toHaveLength(6);
    go.forEach(([, ax, ay, bx, by], i) => expect(back[i].slice(1)).toEqual([bx, by, ax, ay]));
    expect(bagsSvg(6, [], { per: [5, 3] })).not.toContain('nx-bag__count');
    expect(bagsSvg(6, Array(6).fill([5, 3]), { per: [5, 3] }).match(/>5 \+ 3</g)).toHaveLength(6);
  });
});

describe('« J’ai fini » on the stacks', () => {
  const stacks = (levels) =>
    [
      [2, 3, 2],
      [3, 2, 3],
      [5, 0, 1],
      [7, 1, 0],
    ].map(([p, e1, e2], i) => ({ p, e1, e2, level: levels[i] }));
  it('the lines of 5 and 7 he never touched stand at 0, and 0 is right for them', () => {
    const out = judgeLevels(stacks([2, 2, null, null]));
    expect(out.map((t) => t.level)).toEqual([2, 2, 0, 0]);
    expect(out.every((t) => t.cls === 'is-ok')).toBe(true);
  });
  it('a line too high, a line too low and a common factor he left at 0 are each shown on their column', () => {
    expect(judgeLevels(stacks([3, 1, 1, null])).map((t) => t.cls)).toEqual(['is-no', 'is-no', 'is-no', 'is-ok']);
    expect(judgeLevels(stacks([null, 2, 0, 0])).map((t) => t.cls)).toEqual(['is-no', 'is-ok', 'is-ok', 'is-ok']);
  });
});

describe('the benches of the fiche', () => {
  it('every bench draws what it is given, and every challenge is won by his hand, never at the opening', () => {
    proveBench(
      benchOf({ kind: 'common', first: [36, 60] }),
      [{ d: 4 }, { d: 12 }],
      [
        { a: 9999, b: 1 },
        { a: 35, b: 12 },
      ],
    );
    proveBench(
      benchOf({ kind: 'lots', first: [30, 18] }),
      [{ n: 3 }, { n: 6 }],
      [
        { a: 9999, b: 9999, n: 24 },
        { a: 1, b: 7 },
      ],
    );
    proveBench(
      benchOf({ kind: 'factors', first: [504, 540] }),
      [{ k: [2, 2, 0, 0] }],
      [
        { a: 8192, b: 9240 },
        { a: 1, b: 1 },
      ],
    );
    proveBench(
      benchOf({ kind: 'euclide', first: [72, 42] }),
      [{ s: 4 }],
      [
        { a: 9999, b: 1 },
        { a: 6765, b: 4181 },
      ],
    );
  });
  it('every challenge can be won for every pair the bench takes: two coprime numbers by 1, many bags by its most', () => {
    const won = (kind, first, v) => benchOf({ kind, first }).quests.map((q) => q.ok({ ...v }));
    // 35 and 12 share only 1: once he has changed the numbers, 1 wins (never at the opening)
    expect(won('common', [36, 60], { a: 35, b: 12, d: 1 })).toEqual([true, true]);
    expect(won('common', [35, 12], { a: 35, b: 12, d: 1 })).toEqual([false, false]);
    expect(won('lots', [30, 18], { a: 23, b: 22, n: 1 })).toEqual([true, true]);
    expect(won('factors', [504, 540], { a: 9973, b: 9967, k: [0, 0] })).toEqual([true]);
    // a PGCD of 48 is past the 24 bags drawn: 24 bags win, and the bench says one could go to 48
    expect(won('lots', [30, 18], { a: 48, b: 96, n: 24 })).toEqual([true, true]);
    expect(
      benchOf({ kind: 'lots', first: [30, 18] })
        .draw({ a: 48, b: 96, n: 24 })
        .lines.join(' '),
    ).toContain('jusqu’à 48 sachets');
    // what it writes: thousands grouped, a prime said so, no line said twice
    expect(labLines({ kind: 'factors' }, 9973, 9967)).toEqual([
      `${txtN(9973)} est premier et ${txtN(9967)} est premier.`,
      '$\\text{PGCD}(9\\,973 ; 9\\,967) = 1$',
    ]);
  });
  it('a number cut by d, and the exponents of both numbers side by side', () => {
    expect(cutTex(36, 5)).toBe('36 = 5 \\times 7 + 1');
    expect(cutTex(60, 5)).toBe('60 = 5 \\times 12');
    expect(columnsOf(504, 540)).toEqual([
      { p: 2, ea: 3, eb: 2 },
      { p: 3, ea: 2, eb: 3 },
      { p: 5, ea: 0, eb: 1 },
      { p: 7, ea: 1, eb: 0 },
    ]);
  });
});

describe('the lab of the fiche', () => {
  it('reads « dernier reste non nul » only when there is one', () => {
    const lab = { kind: 'euclide' };
    expect(labLines(lab, 72, 24)).toEqual([
      '$72 = 3 \\times 24 + 0$',
      'Reste 0 dès la première division : le PGCD est le diviseur, 24.',
    ]);
    expect(labLines(lab, 45, 45).at(-1)).toContain('le PGCD est le diviseur, 45');
    expect(labLines(lab, 42, 72).at(-1)).toBe('Dernier reste non nul : 6.');
  });
  it('answers every pair it accepts with the oracle’s PGCD', () => {
    expect(LAB_RANGE).toEqual([1, 9999]);
    for (const [a, b] of [
      [36, 60],
      [30, 18],
      [504, 540],
      [72, 42],
      [1078, 322],
      [9999, 1],
    ]) {
      const g = pgcd(a, b);
      expect(labLines({ kind: 'common' }, a, b).at(-1)).toContain(`= ${texN(g)}$`);
      expect(labLines({ kind: 'factors' }, a, b).at(-1)).toContain(`= ${texN(g)}$`);
      expect(labLines({ kind: 'lots' }, a, b)[0]).toContain(
        g === 1 ? 'un seul lot' : `Au plus ${g === 9999 ? '9 999' : g} lots`,
      );
      expect(labLines({ kind: 'euclide' }, a, b).at(-1)).toContain(String(g));
    }
  });
});
