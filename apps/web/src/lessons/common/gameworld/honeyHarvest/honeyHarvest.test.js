// « La récolte du rucher »: the scene box, the pale decors (A2), the arithmetic of the places (the shelf, the powers,
// the last prime to try, the remainders, the program), where each piece stands (the shelf, the trays, the handle's
// rail, the sheet's rows), the lab of the fiche — re-computed by trial division, an oracle of the test's own.
import { describe, expect, it } from 'vitest';
import {
  DISPLAY,
  DIVISORS,
  H,
  LOT,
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
  fitGrid,
  houseSvg,
  isPrime,
  lastToTry,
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
import { LAB_RANGE, labLines } from './labs';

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
      [127, 11],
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
    for (const n of [91, 97, 127, 221]) {
      const at = potsAt(displaySvg(n, null));
      expect(at.length, `${n}`).toBe(Math.min(n, 120));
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
    expect([97, 127, 143, 149, 221, 2431, 3127].map(lastToTry)).toEqual([7, 11, 11, 11, 13, 47, 53]);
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
