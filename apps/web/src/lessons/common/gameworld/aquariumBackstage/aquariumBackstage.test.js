// « Les coulisses de l’aquarium »: the scene box, the pale decors (A2), the exact arithmetic of the places — the comma
// clip's writings, the two trays' results and their split, the quotient of the frame laid by packs, the pump's passes —
// and the benches of the fiche, re-computed by an oracle of the test's own (BigInt, never a float).
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import {
  GAUGE,
  H,
  PANEL,
  STRIP,
  W,
  cardOf,
  clipAt,
  clipFor,
  clipOf,
  corridorDecor,
  dec,
  div,
  gaugeOf,
  isFront,
  kitchenDecor,
  layoutOf,
  mul,
  packsOf,
  panelOf,
  panelSvg,
  partsOf,
  pumpDecor,
  same,
  sciClip,
  sciOf,
  tunnelDecor,
  tx,
  txt,
  valueOf,
} from './field';
import { benchOf, counterOf, panelLines, timesLine } from './labs';
import { resultOf, splitOf } from './places/cuisine';
import { stopFault } from './places/panneaux';
import { passesOf, prep, timesOf } from './places/pompes';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
// the oracle: a decimal's text → its value as a fraction of BigInts [num, 10^k]
const big = (t) => {
  const s = String(t)
    .replace(/[\s  ]/g, '')
    .replace('−', '-');
  const [a, b = ''] = s.split(',');
  return [BigInt(a + b), 10n ** BigInt(b.length)];
};
const asBig = ({ i, p }) => (p >= 0 ? [BigInt(i) * 10n ** BigInt(p), 1n] : [BigInt(i), 10n ** BigInt(-p)]);
const equal = (x, y) => x[0] * y[1] === y[0] * x[1];

describe('aquarium-backstage: the world', () => {
  it('one scene box, pale decors', () => {
    expect([W, H]).toEqual([960, 712]);
    for (const decor of [corridorDecor(), kitchenDecor(), tunnelDecor(), pumpDecor()]) {
      const fill = decor.match(/<rect width="960" height="712" fill="(#[0-9a-f]{6})"/)[1];
      expect(lightness(fill), fill).toBeGreaterThan(90);
    }
  });
});

describe('aquarium-backstage: exact decimals', () => {
  it('reads and writes a decimal the French way, exactly', () => {
    for (const t of ['2400000', '0,0035', '0,00025', '1,1', '380000', '0,000032', '62000'])
      expect(equal(asBig(dec(t)), big(t)), t).toBe(true);
    expect(txt(dec('2400000'))).toBe('2\u202f400\u202f000');
    expect(txt(dec('0,00025'))).toBe('0,000\u202f25');
    expect(tx(dec('0,0035'))).toBe('0{,}003\\,5');
    expect(partsOf(dec('0,0035'))).toEqual({ int: '0', frac: '0035' });
  });
  it('products, quotients and the scientific writing are exact', () => {
    expect(equal(asBig(mul(dec('2,5'), dec('8'))), big('20'))).toBe(true);
    expect(equal(asBig(div(dec('2,8'), dec('7'))), big('0,4'))).toBe(true);
    expect(equal(asBig(div(dec('2,4'), dec('0,0012'))), big('2000'))).toBe(true);
    expect(div(dec('1'), dec('3'))).toBe(null);
    expect(sciOf(dec('380000'))).toEqual({ a: dec('3,8'), n: 5 });
    expect(sciOf(dec('0,00004'))).toEqual({ a: dec('4'), n: -5 });
    expect(isFront(dec('9,6'))).toBe(true);
    expect(isFront(dec('20'))).toBe(false);
    expect(isFront(dec('0,4'))).toBe(false);
  });
});

describe('aquarium-backstage: the panel and its comma clip', () => {
  it('every stop of the clip is the same number; one stop only is scientific', () => {
    for (const t of ['2400000', '380000', '72000', '0,0035', '0,00025', '0,00004', '85000', '0,0008']) {
      const P = panelOf(dec(t));
      const fronts = [];
      for (let c = 0; c <= P.D.length; c += 1) {
        const w = clipOf(P, c);
        expect(same(valueOf(w.a, w.n), P.x), `${t} at ${c}`).toBe(true);
        if (isFront(w.a)) fronts.push(c);
      }
      expect(fronts, t).toEqual([sciClip(P)]);
      expect(clipOf(P, sciClip(P)).n, t).toBe(sciOf(P.x).n);
      expect(clipFor(P, sciOf(P.x).n), t).toBe(sciClip(P));
    }
  });
  it('a refused stop names what is wrong with HIS front', () => {
    expect(stopFault(dec('24'), 5)).toContain('deux chiffres');
    expect(stopFault(dec('0,24'), 7)).toContain('zéro avant la virgule');
    expect(stopFault(dec('2,4'), 6)).toBe(null);
  });
  it('the tiles fit the panel; the clip snaps between two tiles, within its range', () => {
    for (const t of ['2400000', '0,00004', '0,000032', '1800000']) {
      const P = panelOf(dec(t));
      const lay = layoutOf(P, [0, P.D.length], 'full');
      const width = (lay.R - lay.L) * PANEL.pitch - 8;
      expect(lay.x0, t).toBeGreaterThanOrEqual(PANEL.x);
      expect(lay.x0 + width, t).toBeLessThanOrEqual(PANEL.x + PANEL.w);
      for (let c = 0; c <= P.D.length; c += 1) {
        const x = lay.x0 + (c - lay.L) * PANEL.pitch - 4;
        expect(clipAt(lay, x + 20, [0, P.D.length]), `${t} ${c}`).toBe(c);
      }
      expect(clipAt(lay, -500, [2, 4])).toBe(2);
    }
    const { svg } = panelSvg(panelOf(dec('2400000')), { c: 7, range: [0, 7], live: true, show: true });
    expect(svg).toContain('data-aq-handle="clip"');
    expect(svg).toContain('data-aq-act="show"');
  });
  it('the gauge reads the front: over 30 marks it spills, under 1 it says so', () => {
    expect(gaugeOf(dec('2,4')).h).toBeCloseTo(2.4 * GAUGE.step, 6);
    expect(gaugeOf(dec('240')).over).toBe(true);
    expect(gaugeOf(dec('0,24')).under).toBe(true);
    expect(GAUGE.bottom - GAUGE.marks * GAUGE.step).toBe(GAUGE.top);
  });
});

describe('aquarium-backstage: the kitchen', () => {
  it('the two trays, then the split: the same number, one digit before the comma', () => {
    const cases = [
      [{ a: '3', m: 4, b: '2', n: 2, op: '×' }, '6', 6],
      [{ a: '5', m: 5, b: '4', n: 2, op: '×' }, '2', 8],
      [{ a: '2,5', m: -5, b: '8', n: 6, op: '×' }, '2', 2],
      [{ a: '2,8', m: 6, b: '7', n: 1, op: '÷' }, '4', 4],
      [{ a: '3', m: -1, b: '6', n: -4, op: '÷' }, '5', 2],
    ];
    for (const [c, a, n] of cases) {
      const R = resultOf(c);
      const [A, B] = [big(c.a), big(c.b)];
      const raw = c.op === '×' ? [A[0] * B[0], A[1] * B[1]] : [A[0] * B[1], A[1] * B[0]];
      expect(equal(asBig(R.front), raw), JSON.stringify(c)).toBe(true);
      expect(R.exp).toBe(c.op === '×' ? c.m + c.n : c.m - c.n);
      expect(R.sci).toEqual({ a: dec(a), n });
      const s = splitOf(R.front);
      expect(same(valueOf(s.a, R.exp + s.k), R.value)).toBe(true);
    }
  });
});

describe('aquarium-backstage: the tunnel and the pumps', () => {
  it('the frame divides the big by the small; the packs lay his number along the big', () => {
    const shark = prep({ big: { a: '2,4', n: 0, unit: 'm' }, small: { a: '1,2', n: -3, unit: 'm' } });
    expect(shark.big.tex).toBe('2{,}4');
    expect(shark.small.tex).toBe('1{,}2 \\times 10^{-3}');
    expect(equal(asBig(timesOf(shark.big.v, shark.small.v)), big('2000'))).toBe(true);
    const right = packsOf(dec('2000'), dec('0,0012'), dec('2,4'));
    expect(right.k).toBe(3);
    expect(right.packs).toHaveLength(2);
    expect(right.len).toBeCloseTo(STRIP.w, 6);
    const tenth = packsOf(dec('200'), dec('0,0012'), dec('2,4'));
    expect(tenth.len).toBeCloseTo(STRIP.w / 10, 6);
    expect(packsOf(dec('20000'), dec('0,0012'), dec('2,4')).over).toBe(true);
    expect(cardOf({ a: '4,8', n: 5, unit: 'L' }).v).toBe('480\u202f000');
  });
  it('the pump: his minutes × its rate over the volume', () => {
    expect(passesOf('3000', '160', '480000')).toBe(1);
    expect(passesOf('300', '160', '480000')).toBeCloseTo(0.1, 9);
    expect(passesOf('500', '170', '85000')).toBe(1);
  });
});

describe('aquarium-backstage: the benches of the fiche', () => {
  it('ecrire: the panel, the clip dragged or pressed, the gauge', () => {
    const S = benchOf({ kind: 'ecrire', first: 2400000 });
    expect(S.draw(S.first).formula).toBe('$2\\,400\\,000 = 2\\,400\\,000 \\times 10^{0}$');
    expect(S.draw({ x: 2400000, n: 6 }).tone).toBe('ok');
    expect(S.draw({ x: 380000, n: 4 }).tone).toBe('no');
    expect(panelLines(0.0035, -3).tone).toBe('ok');
    expect(S.settle({ x: 1.1, n: 9 }).n).toBe(1); // the comma before the 1: no further
    expect(S.press.left({ x: 72000, n: 3 }).n).toBe(4);
    proveBench(
      S,
      [
        { x: 0.00025, n: -4 },
        { x: 0.05, n: -2 },
      ],
      [{ x: 0.000001 }, { x: 99999999 }, { x: 1.1 }],
    );
  });
  it('calculer: the trays, × or ÷, the split', () => {
    const S = benchOf({ kind: 'calculer', first: [5, 5, 4, 2, '×'] });
    expect(counterOf(S.first)).toMatchObject({ exp: 7, n: 8, split: true });
    expect(S.draw(S.first).tone).toBe('no');
    const split = { ...S.first, ...S.press.split(S.first) };
    expect(S.draw(split).formula).toContain('2 \\times 10^{8}');
    expect(counterOf({ a: 3, m: -1, b: 6, n: -4, op: '÷' })).toMatchObject({ exp: 3, n: 2 });
    proveBench(
      S,
      [
        { a: 2, m: 3, b: 5, n: -4, op: '×' },
        { a: 2, b: 8, op: '÷' },
      ],
      [
        { a: 9.9, m: 9, b: 9.9, n: 9, op: '×' },
        { a: 1, m: -9, b: 9.9, n: 9, op: '÷' },
      ],
    );
  });
  it('ordre: the frame, the strip by packs, the ruler of powers', () => {
    const S = benchOf({ kind: 'ordre', first: [2.4, 0.0012] });
    expect(timesLine(2.4, 0.0012)).toMatchObject({ n: 3, order: 3 });
    expect(timesLine(1.5, 0.00025)).toMatchObject({ n: 3, order: 4 });
    expect(timesLine(2.4, 0.0006).order).toBe(null);
    expect(S.draw({ ...S.first, top: 'small' }).tone).toBe('no');
    expect(S.press.turn(S.first).top).toBe('small');
    proveBench(
      S,
      [
        { big: 2, small: 0.000002 },
        { big: 2.4, small: 0.00025 },
      ],
      [
        { big: 99999999, small: 0.000001 },
        { big: 0.001, small: 9999 },
      ],
    );
  });
});
