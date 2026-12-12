// « La base nautique » — the world's maths, drawings and benches: the calculator as a real one, the kite turned about
// its stake, the ghost gangway that lands only on the exact angle, the chart's misses, the set square and the dividers'
// snaps; every bench proved (benchProof). Oracles of their own (no arc function: bisection on the direct one).
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import {
  CHART,
  KITE,
  LOUPE,
  altimeter,
  angleAt,
  calc,
  calcSvg,
  capOf,
  chartSvg,
  compassLoupeSvg,
  cx,
  cy,
  display,
  dividersAt,
  fracSvg,
  FRAC_AT,
  ghostOf,
  hookSvg,
  kiteAt,
  kiteSvg,
  loupeValue,
  loupeX,
  missOf,
  portSvg,
  squareAt,
} from './field';
import { benchOf, capAt, lineOfPick, pressKey } from './labs';
import { angleOfKite, lineOf, readingOf } from './places/cerfvolant';
import { ghostSay } from './places/passerelle';

const R = Math.PI / 180;
const arc = (f, q) => {
  const fn = { sin: (a) => Math.sin(a * R), cos: (a) => -Math.cos(a * R), tan: (a) => Math.tan(a * R) }[f];
  const want = f === 'cos' ? -q : q;
  let [lo, hi] = [0, 90 - 1e-9];
  for (let i = 0; i < 200; i += 1) {
    const mid = (lo + hi) / 2;
    if (fn(mid) < want) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
};
const clean = (svg) => expect(svg).not.toMatch(/NaN|undefined|null|Infinity/);

describe('the calculator', () => {
  it('a direct key reads degrees, an arc key gives degrees; « Erreur » above 1; RAD mode', () => {
    expect(display(calc('asin', 0.35).v)).toBe('20,487315');
    expect(display(calc('sin', 0.35).v)).toBe('0,006108');
    expect(display(calc('asin', 0.35, 'rad').v)).toBe('0,357571');
    expect(calc('asin', 20 / 7).err).toBe(true);
    expect(calc('acos', 1.2).err).toBe(true);
    expect(calc('atan', 16 / 9).v).toBeCloseTo(arc('tan', 16 / 9), 9);
    // the display is CUT, never rounded
    expect(display(arc('tan', 5 / 11))).toBe('24,443954');
    expect(display(arc('tan', 8.9 / 11))).toBe('38,976006');
    expect(display(arc('tan', 3.5 / 8))).toBe('23,629377');
    clean(calcSvg({ screen: ['sin⁻¹(0,35)', 'Erreur'], num: 7, den: 20, live: ['asin'], slots: true }));
  });
});

describe('the kite', () => {
  it('turned about its stake at the whole degree; its altimeter is L sin a', () => {
    for (const a of [0, 30, 45, 60, 90]) expect(angleAt(kiteAt(a))).toBe(a);
    expect(angleAt([KITE.x + 100, KITE.y + 40])).toBe(0);
    expect(altimeter(24, 30)).toBeCloseTo(12, 9);
    clean(kiteSvg({ a: 30, L: 24, live: true, ghosts: [{ a: 20, label: 'Lou' }] }));
    clean(kiteSvg({ a: 29.36, L: null, scale: 18.36, deca: true }));
  });
  it('a kite’s key and its instrument: the right angle reads the measure wanted, the others do not', () => {
    const kites = [
      { L: 20, h: 7, d: null },
      { L: 25, h: null, d: 21 },
      { L: null, h: 9, d: 16 },
    ];
    expect(kites.map(lineOf)).toEqual(['asin', 'acos', 'atan']);
    for (const k of kites) {
      const a = angleOfKite(k);
      const [, reads, want] = readingOf(k, a);
      expect(reads).toBeCloseTo(want, 9);
      const [, off] = readingOf(k, a + 1);
      expect(Math.abs(off - want)).toBeGreaterThan(0.05);
    }
    // the reversed tangent of the third kite: 60,6°, the altimeter would read 28,4 m
    const [, r] = readingOf(kites[2], arc('tan', 16 / 9));
    expect(Math.round(r * 10) / 10).toBe(28.4);
  });
});

describe('the gangway', () => {
  const T = {
    highP: (t) => `high ${Math.round(t * 100)}`,
    lowP: (cm) => `low ${cm}`,
    wallP: (y) => `wall ${Math.round(y * 100)}`,
    deepQ: (d) => `deep ${Math.round(d * 100)}`,
    shortQ: (d) => `short ${Math.round(d * 100)}`,
    deckQ: (x) => `deck ${Math.round(x * 100)}`,
  };
  const c = { qp: 7, qh: 2.1, hp: Math.sqrt(49 - 4.41), known: ['QH', 'QP'] };
  it('the ghost lands on the hinge or the deck only at the exact angle', () => {
    const p = arc('sin', 2.1 / 7);
    expect(ghostOf({ corner: 'P', a: p, qh: c.qh, hp: c.hp, len: 7 }).lands).toBe(true);
    expect(ghostOf({ corner: 'P', a: p + 0.5, qh: c.qh, hp: c.hp, len: 7 }).lands).toBe(false);
    expect(ghostOf({ corner: 'Q', a: 90 - p, qh: c.qh, hp: c.hp, len: 7 }).lands).toBe(true);
    expect(ghostOf({ corner: 'Q', a: p, qh: c.qh, hp: c.hp, len: 7 }).lands).toBe(false);
    // without the plate: to the wall, to the deck
    expect(ghostOf({ corner: 'P', a: p, qh: c.qh, hp: c.hp }).lands).toBe(true);
    expect(ghostOf({ corner: 'Q', a: 90 - p, qh: c.qh, hp: c.hp }).lands).toBe(true);
  });
  it('the world says where HIS ghost ends', () => {
    const p = arc('sin', 2.1 / 7);
    expect(ghostSay(T, c, 'P', arc('cos', 2.1 / 7))).toMatch(/^high/);
    expect(ghostSay(T, c, 'P', p - 2)).toMatch(/^low/);
    expect(ghostSay(T, c, 'Q', p)).toBe(`deep ${Math.round(7 * Math.cos(p * R) * 100)}`);
    expect(ghostSay(T, { ...c, known: ['QH', 'HP'] }, 'Q', 80)).toMatch(/^deck/);
    expect(ghostSay(T, { ...c, known: ['QH', 'HP'] }, 'P', 30)).toMatch(/^wall/);
    clean(
      portSvg({
        qh: c.qh,
        hp: c.hp,
        asked: 'Q',
        ghost: { corner: 'Q', a: p, len: 7, lands: false },
        dial: 72.5,
        tap: true,
      }),
    );
    clean(
      fracSvg({ at: FRAC_AT.port, name: 'sin', num: 2.1, den: 7, names: true, slots: true, result: 'sin⁻¹ : 17,5°' }),
    );
    clean(hookSvg());
  });
});

describe('the chart', () => {
  it('a buoy’s cap from the north, the boat’s miss, the set square’s and the dividers’ snaps', () => {
    expect(capOf(3, 7)).toBeCloseTo(arc('tan', 3 / 7), 9);
    expect(Math.round(missOf(3, 7, 23))).toBe(26);
    expect(Math.round(missOf(3, 7, 24))).toBe(107);
    expect(Math.round(missOf(5, 11, 24.4))).toBe(9);
    expect(squareAt(cy(7))).toBe(7);
    expect(squareAt(cy(7.2))).toBe(7);
    expect(squareAt(cy(9.2), 9.0752)).toBe(9.0752);
    expect(dividersAt([cx(4.5), cy(9.3)], [4.2, 9.0752])).toEqual([4.2, 9.0752]);
    expect(dividersAt([cx(2), cy(2)], [4.2, 9.0752])).toEqual([2, 2]);
    expect(cx(CHART.east)).toBeLessThan(744); // the chart stays left of the cockpit column
    expect(loupeValue(loupeX(30.5, 30, 32), 30, 32, 0.1)).toBe(30.5);
    expect(loupeX(31, 30, 32)).toBeGreaterThan(LOUPE.x);
    clean(
      chartSvg({
        buoys: [{ id: 'jaune', at: [3, 7], color: '#f5c518', label: 'jaune' }],
        sq: 7,
        sqLive: true,
        tri: { at: [3, 7], oh: 'OH = 7 km', hb: 'HB = 3 km' },
        routes: [{ cap: 23, d: 8 }],
        boat: { cap: 23, d: 8 },
        divs: { tip: [3, 7], text: '7,62 km' },
        divLive: true,
      }),
    );
    clean(compassLoupeSvg({ lo: 30, hi: 32, step: 0.1, needle: 31, mark: 30.5, live: true, label: 'cap exact' }));
  });
});

describe('the benches', () => {
  it('kite: a number typed, a key pressed — an arc key flies the kite', () => {
    const S = benchOf({ kind: 'kite' });
    expect(pressKey({ key: 'asin', x: 0.5 }).v).toBeCloseTo(30, 9);
    expect(pressKey({ key: 'asin', x: 1.2 }).err).toBe(true);
    expect(pressKey({ key: 'sin', x: 0.5 }).flies).toBe(false);
    expect(S.draw({ ...S.first, key: 'acos', x: 0.5, a: 60 }).formula).toContain('60');
    proveBench(
      S,
      [
        { x: 0.9, key: 'asin' },
        { L: 40, a: 30, key: '' },
      ],
      [
        { x: 1.2, key: 'asin' },
        { x: 0.5, key: 'sin' },
        { L: 60, a: 90 },
        { L: 10, a: 0, x: 0 },
      ],
    );
  });
  it('gangway: two sides tapped name the quotient at the corner asked', () => {
    const S = benchOf({ kind: 'gangway' });
    expect(lineOfPick('P', ['QH', 'QP'])).toBe('sin');
    expect(lineOfPick('Q', ['QH', 'QP'])).toBe('cos');
    expect(lineOfPick('Q', ['HP', 'QH'])).toBe('tan');
    expect(S.draw({ ...S.first, pick: ['QH', 'QP'] }).lines[1]).toContain('24{,}6');
    proveBench(
      S,
      [{ corner: 'Q', pick: ['HP', 'QH'] }, { qh: 3.5 }],
      [
        { qh: 4, qp: 4.5, pick: ['QH', 'HP'] },
        { qh: 0.5, qp: 9, corner: 'Q', pick: ['QP', 'HP'] },
      ],
    );
  });
  it('compass: rounded to the degree, to the tenth, or cut', () => {
    const S = benchOf({ kind: 'compass' });
    expect(capAt({ v: 23.19859, per: 1 })).toBe(23);
    expect(capAt({ v: 24.443954, per: 0.1 })).toBe(24.4);
    expect(capAt({ v: 38.976006, per: 1, cut: true })).toBe(38);
    expect(capAt({ v: 38.976006, per: 1 })).toBe(39);
    proveBench(S, [{ v: 24.52 }, { v: 30.5 }], [{ v: 1 }, { v: 88, per: 0.1 }, { v: 45.5, cut: true }]);
  });
});
