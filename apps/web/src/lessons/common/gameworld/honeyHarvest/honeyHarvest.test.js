// « La récolte du rucher »: the scene box, the pale decors (A2), the arithmetic of the places (the shelf, the powers,
// the last prime to try, the remainders, the program), where each piece stands (the shelf, the trays, the handle's
// rail, the sheet's rows), the lab of the fiche — re-computed by trial division, an oracle of the test's own.
import { describe, expect, it } from 'vitest';
import {
  DISPLAY,
  HANDLE_X,
  KNOB_REST,
  DIVISORS,
  H,
  LOT,
  LOT_CATCH,
  LOT_LEFT,
  POTS_MAX,
  SHEET,
  SHELF,
  TRAYS,
  W,
  cellOf,
  colAtX,
  displaySvg,
  firstZero,
  handleSvg,
  fitGrid,
  houseSvg,
  isPrime,
  lastToTry,
  loneLabel,
  lotSvg,
  marketSvg,
  officeSvg,
  openedSvg,
  onTray,
  powTex,
  powersOf,
  primeFactors,
  primesTo,
  programStep,
  rowAt,
  rowY,
  rowsOf,
  sheetSvg,
  shelfAt,
  snapAt,
  snapY,
  squareSvg,
  texN,
  traysMatch,
  txtN,
  valueOf,
  reserveSvg,
} from './field';
import { LAB_RANGE, allEven, benchOf, labLines, lotLeft, pilesOf, stopOf, triesOf } from './labs';
import { proveBench } from '../../../../test/benchProof';
import { dropSnap } from '../kit2d/snap';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
// the test's own oracle: trial division by every whole number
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
const prime = (n) => n > 1 && factors(n).length === 1;

describe('the scenes', () => {
  it('kit2d’s scene box: 960 × 712', () => {
    expect([W, H]).toEqual([960, 712]);
  });
  it('the decors are PALE (A2): every fill of a shape at 60 % lightness or more', () => {
    for (const decor of [houseSvg(), marketSvg(), officeSvg()]) {
      const fills = [...decor.matchAll(/<(?:rect|path|ellipse|circle)[^>]*fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
      expect(fills.length).toBeGreaterThan(2);
      for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(60);
    }
  });
  it('the shelf’s six separators, the lot, the trays and the handle’s rail stand inside the scene', () => {
    for (let i = 0; i < SHELF.length; i += 1) {
      const [x, y] = shelfAt(i);
      expect(x >= 0 && y >= 0 && y + 58 <= H, `separator ${SHELF[i]}`).toBe(true);
    }
    expect(LOT.x + LOT.w).toBeLessThanOrEqual(W);
    expect(LOT.y + LOT.h).toBeLessThanOrEqual(H);
    for (const name of ['A', 'B'])
      for (let k = 0; k < 4; k += 1) {
        const [x, y] = onTray(name, k);
        expect(x > 0 && x < W && y > 0 && y < H, `${name}${k}`).toBe(true);
      }
    // five labels (those of 72) stand on ONE tray, inside its 300 px, and do not touch each other
    for (const name of ['A', 'B'])
      for (let k = 0; k < 5; k += 1) expect(Math.abs(onTray(name, k)[0] - TRAYS[name][0]) + 24).toBeLessThan(150);
    expect(onTray('A', 1)[0] - onTray('A', 0)[0]).toBeGreaterThan(48);
    // two labels on one tray never overlap the other tray
    expect(onTray('A', 3)[0]).toBeLessThan(onTray('B', 0)[0]);
    expect(TRAYS.A[1]).toBe(TRAYS.B[1]);
    // the rail: one snap per separator, from the bottom up, each the nearest of its own y
    for (let i = 0; i < SHELF.length; i += 1) {
      expect(snapY(i)).toBeGreaterThan(0);
      expect(snapAt(snapY(i))).toBe(i);
      expect(snapAt(snapY(i) + 30)).toBe(i);
    }
  });
  it('a lot of at most 90 pots is drawn pot by pot; a larger one is a carton with its count', () => {
    expect(POTS_MAX).toBe(90);
    expect((lotSvg(60).match(/class="hh-pot /g) ?? []).length).toBe(60);
    expect(lotSvg(495)).toContain('495 pots');
    // a small lot says its count too, and so does each part of a sharing (founder, 2026-12-11)
    expect(lotSvg(11)).toContain('>11 pots<');
    expect(lotSvg(1)).toContain('>1 pot<');
    expect((lotSvg(60, { p: 5, ok: true }).match(/>12 pots</g) ?? []).length).toBe(5);
    expect(lotSvg(495)).not.toContain('class="hh-pot ');
    // the grid of 90 pots fits the lot's box
    const g = fitGrid(90, LOT.w, LOT.h);
    expect(g.cols * g.size).toBeLessThanOrEqual(LOT.w);
    expect(g.rows * g.size * 1.15).toBeLessThanOrEqual(LOT.h + 1e-9);
  });
  it('the display: 91 pots in 7 rows of 13 fit, with square cells; 13 rows of 17 (221) too', () => {
    for (const [n, r] of [
      [91, 7],
      [97, 7],
      [221, 13],
      [137, 11],
    ]) {
      const { c } = rowsOf(n, r);
      const u = cellOf(r, c);
      expect(c * u, `${n}`).toBeLessThanOrEqual(DISPLAY.w + 1e-9);
      expect(r * u, `${n}`).toBeLessThanOrEqual(DISPLAY.h + 1e-9);
      expect(u, `${n}`).toBeGreaterThanOrEqual(20);
    }
    expect(DISPLAY.y).toBeLessThanOrEqual(H);
    expect(displaySvg(91, 7)).toContain('data-hh-display');
  });
  /** The pots of a drawing: [the x of its centre, the y of its body's top] (one y per row). */
  const potsAt = (svg) =>
    [...svg.matchAll(/<g class="hh-pot[^"]*"><rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)"/g)].map((m) => [
      +m[1] + +m[3] / 2,
      +m[2],
    ]);
  it('before his hand sets the rows, the stall shows no rectangle: the pots stand loose, rows that never divide the lot', () => {
    for (const n of [91, 97, 137, 101, 173, 53, 221]) {
      const at = potsAt(displaySvg(n, null));
      expect(at.length, `${n}: ALL the pots its caption counts`).toBe(n);
      const bottom = Math.max(...at.map((p) => p[1]));
      const perRow = at.filter((p) => Math.abs(p[1] - bottom) < 0.5).length;
      expect(at.length % perRow, `${n}: ${perRow} a row`).not.toBe(0);
      for (const [x, y] of at) expect(x >= 0 && x <= W && y >= 0 && y <= H, `${n}`).toBe(true);
    }
  });
  it('two identical trays build a SQUARE drawn c rows of c (196: 14 × 14), and an open carton its boxes in full rows', () => {
    const sq = potsAt(squareSvg(14, 340, 96, 280));
    expect(sq.length).toBe(196);
    expect(new Set(sq.map((p) => p[0].toFixed(1))).size).toBe(14);
    expect(new Set(sq.map((p) => p[1].toFixed(1))).size).toBe(14);
    for (const [p, e] of [
      [2, 3],
      [3, 2],
      [2, 4],
      [3, 3],
    ]) {
      const boxes = [...openedSvg(p, e, 180, 340, 600, 250).matchAll(/class="hh-group" x="([\d.]+)" y="([\d.]+)"/g)];
      expect(boxes.length).toBe(p ** (e - 1));
      // every row holds as many boxes as the first: no row of 3 over a row of 1
      const perRow = boxes.reduce((m, b) => m.set(b[2], (m.get(b[2]) ?? 0) + 1), new Map());
      expect(new Set(perRow.values()).size, `${p}^${e}`).toBe(1);
    }
  });
  it('a count stands beside the things counted: each opened box, the full square, the pots left over at the stall', () => {
    for (const [p, e] of [
      [2, 3],
      [3, 2],
      [2, 4],
      [5, 2],
    ]) {
      const svg = openedSvg(p, e, 180, 340, 600, 250);
      expect((svg.match(new RegExp(`data-hh-count="${p}"`, 'g')) ?? []).length, `${p}^${e}`).toBe(p ** (e - 1));
      expect(potsAt(svg).length).toBe(p ** e);
      // the whole is his to count: no box carries it
      expect(svg).not.toContain(`data-hh-count="${p ** e}"`);
    }
    expect(squareSvg(14, 340, 96, 280)).toContain('>196 pots<');
    expect(displaySvg(97, 11)).toContain('>Reste : 9<');
    expect(displaySvg(91, 7)).not.toContain('Reste');
  });
  it('a separator dropped anywhere on the lot is caught, one dropped on the reserve or the shelf is not', () => {
    const slots = LOT_CATCH.at.map((c) => ({ c }));
    const caught = (x, y) => dropSnap([x, y], slots, { radius: LOT_CATCH.r }).slot !== null;
    for (let i = 0; i <= 20; i += 1)
      for (let j = 0; j <= 20; j += 1) {
        const at = [LOT_LEFT.x + (LOT_LEFT.w * i) / 20, LOT_LEFT.y + (LOT_LEFT.h * j) / 20];
        expect(caught(...at), `${at}`).toBe(true);
      }
    // the reserve: its box, read from its drawing, past the 30 px where a separator still covers the lot
    const [, rx, ry, rw, rh] = reserveSvg([])
      .match(/class="hh-reserve" x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"/)
      .map(Number);
    for (let x = rx + 30; x <= rx + rw; x += 10)
      for (let y = ry; y <= ry + rh; y += 10) expect(caught(x, y), `${x},${y}`).toBe(false);
    for (let i = 0; i < SHELF.length; i += 1) expect(caught(shelfAt(i)[0] + 70, shelfAt(i)[1] + 30)).toBe(false);
  });
  it('the stall’s handle is there to be taken before any number is chosen, under the first snap; not when it is not his turn', () => {
    expect(handleSvg(null, true)).toContain('data-hh-handle="rows"');
    expect(handleSvg(null, true)).toContain(`x="${HANDLE_X - 26}" y="${KNOB_REST - 18}"`);
    expect(KNOB_REST - 18).toBeGreaterThan(snapY(0) + 30);
    expect(KNOB_REST + 18).toBeLessThan(H);
    expect(handleSvg(null, false)).not.toContain('data-hh-handle');
    expect(handleSvg(3, false)).toContain('data-hh-handle="rows"');
  });
  it('the sheet: 53 is its last row and the whole column stands in the scene; a pointer finds its row and column', () => {
    expect(DIVISORS).toEqual(primesTo(53));
    expect(DIVISORS.at(-1)).toBe(53);
    expect(rowY(DIVISORS.length + 2) + SHEET.row).toBeLessThanOrEqual(H);
    expect(rowAt(rowY(3) + 5)).toBe(3);
    expect(rowAt(SHEET.y - 5)).toBe(null);
    expect(colAtX(SHEET.x + SHEET.num + 5)).toBe('A');
    expect(colAtX(SHEET.x + SHEET.num + SHEET.a + 5)).toBe('B');
    expect(colAtX(SHEET.x)).toBe(null);
    // filled to 11 rows: the remainders of 2 431 by 2 … 31, its fill handle under the last one
    const svg = sheetSvg(2431, { filled: 11, live: true });
    expect(svg).toContain('data-hh-cell="B13"');
    expect(svg).toContain('data-hh-handle="fill"');
  });
});

describe('the arithmetic of the places', () => {
  it('primes, prime factors and the first separator agree with trial division up to 3 200', () => {
    for (let n = 2; n <= 3200; n += 1) {
      expect(isPrime(n), `${n}`).toBe(prime(n));
      expect(primeFactors(n), `${n}`).toEqual(factors(n));
    }
    expect([isPrime(0), isPrime(1), isPrime(2.5)]).toEqual([false, false, false]);
  });
  it('the last prime to try: its square does not pass n, the next prime’s does', () => {
    expect([97, 137, 143, 149, 221, 2431, 3127].map(lastToTry)).toEqual([7, 11, 11, 11, 13, 47, 53]);
    for (let n = 4; n <= 3200; n += 1) {
      const p = lastToTry(n);
      expect(p * p, `${n}`).toBeLessThanOrEqual(n);
      const next = primesTo(2 * p + 2).find((q) => q > p);
      expect(next * next, `${n}`).toBeGreaterThan(n);
    }
    expect([lastToTry(2), lastToTry(3)]).toEqual([null, null]);
  });
  it('the powers: grouped, valued and written in KaTeX', () => {
    expect(powersOf([2, 2, 2, 3, 3])).toEqual([
      { p: 2, e: 3 },
      { p: 3, e: 2 },
    ]);
    expect(valueOf(powersOf(factors(1400)))).toBe(1400);
    expect(powTex(powersOf(factors(1400)))).toBe('2^{3} \\times 5^{2} \\times 7');
    expect(texN(3136)).toBe('3\\,136');
    expect(txtN(3136)).toBe('3 136');
    expect(traysMatch([2, 7], [7, 2])).toBe(true);
    expect(traysMatch([2, 2, 3], [2, 3])).toBe(false);
    // the label without a partner: 72 on two trays
    expect([loneLabel([2, 3, 2], [3, 2]), loneLabel([2, 3], [2, 2, 3])]).toEqual([2, 2]);
    expect([loneLabel([2, 2, 2], [3, 3]), loneLabel([2, 7], [7, 2]), loneLabel([2, 3, 3], [2, 2])]).toEqual([
      null,
      null,
      null,
    ]);
  });
  it('the rows of the display and the first 0 of the sheet', () => {
    expect(rowsOf(97, 7)).toEqual({ r: 7, c: 13, rest: 6 });
    expect(rowsOf(91, 7)).toEqual({ r: 7, c: 13, rest: 0 });
    expect([firstZero(2431, DIVISORS), firstZero(221, DIVISORS), firstZero(17, [2, 3])]).toEqual([11, 13, null]);
  });
  it('the program finds 3, 7, 13 and 17 in 4 641, as the trial division does', () => {
    for (const n of [4641, 2431, 60, 97]) {
      let run = { d: 2, N: n, factors: [], line: 0 };
      for (let i = 0; i < 10000 && !run.done; i += 1) run = programStep(run);
      expect(run.factors, `${n}`).toEqual(factors(n));
      expect(run.N).toBe(1);
    }
  });
});

describe('the lab of the fiche', () => {
  it('every number from 2 to 9 999 gets an answer, its product the number, its verdict the oracle’s', () => {
    expect(LAB_RANGE).toEqual([2, 9999]);
    for (let n = 2; n <= 9999; n += 7) {
      const dec = labLines({ kind: 'decompose' }, n);
      const stop = labLines({ kind: 'stop' }, n).at(-1);
      if (prime(n)) {
        expect(dec[0], `${n}`).toContain('est premier');
        expect(stop, `${n}`).toContain('est premier');
      } else {
        expect(dec.at(-1), `${n}`).toBe(`$${texN(n)} = ${factors(n).map(texN).join(' \\times ')}$`);
        expect(stop, `${n}`).toContain('n’est pas premier');
      }
    }
  });

  it('keeps the parts a sharing set aside in sight: the reserve says how many parts of how many pots', () => {
    expect(reserveSvg([])).toContain('Mises de côté');
    expect(reserveSvg([])).not.toContain('data-hh-aside');
    const svg = reserveSvg([
      { p: 2, k: 30 },
      { p: 3, k: 5 },
    ]);
    expect(svg).toContain('data-hh-aside="1x30"');
    expect(svg).toContain('>1 part<');
    expect(svg).toContain('>de 30 pots<');
    expect(svg).toContain('data-hh-aside="2x5"');
    expect(svg).toContain('>2 parts<');
    expect(svg.match(/is-new/g).length).toBeGreaterThan(0);
    // The lot drawn beside the reserve stays inside its own box.
    expect(LOT_LEFT.x + LOT_LEFT.w).toBeLessThan(756);
  });

  it('counts the pots a sharing leaves over, beside them', () => {
    expect(lotSvg(60, { p: 7 }, { box: LOT_LEFT })).toContain('>Reste : 4<');
    expect(lotSvg(60, { p: 5 }, { box: LOT_LEFT })).not.toContain('Reste');
  });
});

describe('the fiche’s benches (owner, 2026-12-11): the club’s objects, moved by hand', () => {
  // the oracle of the test: trial division by every whole number, nothing of field.js
  const smallest = (n) => {
    for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return d;
    return n;
  };
  it('decompose: a separator that divides keeps one equal part on the table, the labels end on 1 pot', () => {
    const S = benchOf({ kind: 'decompose', first: 60 });
    let v = { ...S.first };
    for (const p of [7, 2, 2, 3, 5]) v = { ...v, ...S.press.sep(v, String(p)) };
    expect(v.used).toEqual([2, 2, 3, 5]);
    expect(lotLeft(v.n, v.used)).toBe(1);
    expect(S.press.sep({ ...S.first }, '7')).toEqual({ miss: 7 });
    expect(S.draw({ ...S.first, miss: 7 }).formula).toContain('60 = 7 \\times 8 + 4');
    // a new lot typed clears the table
    expect(S.settle({ ...v, n: 84 })).toEqual({ used: [], miss: null, of: 84 });
    proveBench(
      S,
      [{ used: [2, 2, 3, 5] }, { n: 98, of: 98, used: [2, 7, 7] }],
      [
        { n: 2, of: 2 },
        { n: 997, of: 997, miss: 31 },
        { n: 930, of: 930, used: [2, 3, 5, 31] },
        { n: 961, of: 961, used: [31], miss: 2 },
      ],
    );
    // the trap 4 × 15: written as a product, said not to be a decomposition
    expect(S.draw({ ...S.first, used: [4] }).lines.join()).toMatch(/pas une décomposition/);
  });
  it('decompose: from 2 to 999, the shelf of primes up to 31 (and the lot itself when it is a bigger prime) always ends', () => {
    const S = benchOf({ kind: 'decompose' });
    for (let n = 2; n <= 999; n += 1) {
      let v = { ...S.first, n, used: [], of: n };
      let guard = 0;
      while (lotLeft(v.n, v.used) > 1 && guard < 20) {
        const lot = lotLeft(v.n, v.used);
        v = { ...v, ...S.press.sep(v, String(smallest(lot))) };
        guard += 1;
      }
      expect(lotLeft(v.n, v.used), `${n}`).toBe(1);
      expect(v.used.reduce((a, b) => a * b, 1)).toBe(n);
      // the lot left is a separator on the shelf: drawn as one of its chips
      if (smallest(n) > 31) expect(S.draw({ ...S.first, n, of: n }).svg).toContain(`data-press="sep:${n}"`);
    }
  });
  it('powers: a pile’s height is the exponent, and the lot follows it', () => {
    expect(pilesOf(72)).toEqual([
      { p: 2, e: 3 },
      { p: 3, e: 2 },
      { p: 5, e: 0 },
      { p: 7, e: 0 },
    ]);
    expect(pilesOf(2 * 13 * 13)).toContainEqual({ p: 13, e: 2 });
    expect(allEven(3136)).toBe(true);
    expect(allEven(72)).toBe(false);
    const S = benchOf({ kind: 'powers', first: 72 });
    // the pile of 2 raised to 4 labels: 2^4 × 9
    const y4 = 286 - 4 * 20 - 22;
    expect(S.drag.e([0, y4], S.first, S.first, '2').n).toBe(144);
    // never past 9 999, never below 2
    expect(S.drag.e([0, -999], S.first, S.first, '2').n).toBeLessThanOrEqual(9999);
    expect(S.drag.e([0, 999], { n: 8 }, { n: 8 }, '2').n).toBe(2);
    proveBench(S, [{ n: 200 }, { n: 3136 }], [{ n: 2 }, { n: 9973 }, { n: 8192 }, { n: 9240 }, { trap: true }]);
  });
  it('stop: the tries stop at the first prime whose square passes the lot', () => {
    for (let n = 2; n <= 400; n += 1) {
      const s = stopOf(n);
      expect(s * s, `${n}`).toBeGreaterThan(n);
      expect(
        triesOf(n)
          .slice(0, -1)
          .every((p) => p * p <= n),
        `${n}`,
      ).toBe(true);
      // n is prime exactly when none of the tries divides it
      expect(
        triesOf(n)
          .slice(0, -1)
          .every((p) => n % p),
        `${n}`,
      ).toBe(smallest(n) === n);
    }
    expect(triesOf(97)).toEqual([2, 3, 5, 7, 11]);
    const S = benchOf({ kind: 'stop', first: 97 });
    expect(S.draw({ ...S.first }).formula).toContain('11 \\times 11 = 121 > 97');
    proveBench(
      S,
      [
        { n: 91, of: 91, tried: [2, 3, 5, 7], at: 7 },
        { n: 151, of: 151, tried: [2, 3, 5, 7, 11], at: 11 },
      ],
      [
        { n: 2, of: 2, at: 2 },
        { n: 400, of: 400, tried: [2], at: 2 },
        { n: 397, of: 397, at: 23 },
      ],
    );
  });
  it('sheet: the reading bar stops at the first 0; divided, the sheet goes on with the quotient', () => {
    const S = benchOf({ kind: 'sheet', first: 2431 });
    let v = { ...S.first };
    v = { ...v, ...S.settle({ ...v, ...S.press.row(v, '20') }) };
    expect(triesOf(2431)[v.cur]).toBe(11); // the bar cannot pass the first 0
    v = { ...v, ...S.press.divide(v) };
    expect(v.found).toEqual([11]);
    v = { ...v, ...S.settle({ ...v, ...S.press.row(v, '20') }) };
    v = { ...v, ...S.press.divide(v) };
    expect(v.found).toEqual([11, 13]);
    v = { ...v, ...S.settle({ ...v, ...S.press.row(v, '20') }) };
    expect(triesOf(17)[v.cur]).toBe(5); // 17: no 0 before the stop
    expect(S.draw(v).formula).toContain('2\\,431 = 11 \\times 13 \\times 17');
    proveBench(
      S,
      [
        { found: [11, 13], cur: 2 },
        { n: 1147, of: 1147, found: [31], cur: 0 },
      ],
      [
        { n: 2, of: 2 },
        { n: 9973, of: 9973, cur: 25 },
        { n: 8192, of: 8192, found: [2, 2, 2, 2, 2, 2], cur: 0 },
        { cur: 14, trap: true, n: 3127, of: 3127 },
      ],
    );
  });
});

describe('the benches’ French typography', () => {
  const outside = (s) =>
    String(s)
      .split(/\$[^$]*\$/)
      .join('');
  it('a no-break space before « : ; ! ? » and inside « », in every sentence a bench writes', () => {
    for (const kind of ['decompose', 'powers', 'stop', 'sheet']) {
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
});
