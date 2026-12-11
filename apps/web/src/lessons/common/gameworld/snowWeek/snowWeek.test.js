// « Une semaine à la neige »: the grids inside the scene and orthonormal, the pale decor (A2), the till, the gauges,
// the fiche's lab.
import { describe, expect, it } from 'vitest';
import {
  H,
  NIGHT,
  PARK,
  W,
  about,
  gaugesSvg,
  nightGrid,
  nightSvg,
  parkGrid,
  parkSvg,
  shopSvg,
  slotAt,
  tillSvg,
  trayAt,
} from './field';
import { proveBench } from '../../../../test/benchProof';
import { benchOf, labLines, undo } from './labs';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
const F = { a: 7, b: 4 };
const EMPTY = { amount: null, slots: [null, null], mid: null, out: null, lit: 0, ok: null };

describe('the scenes', () => {
  it('kit2d’s scene box: 960 × 712', () => {
    expect([W, H]).toEqual([960, 712]);
  });
  it('both grids are orthonormal and inside the scene; the park’s leaves room for the hill and the gauges', () => {
    for (const [G, frame] of [
      [parkGrid('t'), PARK],
      [nightGrid('t'), NIGHT],
    ]) {
      expect(G.px(1) - G.px(0)).toBe(G.py(0) - G.py(1));
      expect(G.bounds.x0).toBeGreaterThan(0);
      expect(G.bounds.x1).toBeLessThan(W);
      expect(G.bounds.y0).toBeGreaterThan(0);
      expect(G.bounds.y1).toBeLessThan(H);
      expect(G.px(frame.xMax)).toBeLessThan(840);
    }
    const P = parkGrid('t');
    expect(P.px(-2.3)).toBeGreaterThanOrEqual(0); // the hill behind the catapult
    expect(P.py(P.yMax)).toBeGreaterThan(180); // the gauges stand above the grid
  });
  it('the decor is PALE (A2): every fill of a shape at 60 % lightness or more', () => {
    for (const svg of [shopSvg(), parkSvg(), nightSvg()]) {
      const fills = [...svg.matchAll(/<(?:rect|path|ellipse)[^>]*fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
      expect(fills.length).toBeGreaterThan(2);
      for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(60);
    }
  });
});

describe('the till', () => {
  it('each return slot stands under the step it undoes; the tray sits under the till', () => {
    expect(slotAt(0)[0]).toBe(530); // under « + 4 »
    expect(slotAt(1)[0]).toBe(330); // under « × 7 »
    for (let i = 0; i < 4; i++) expect(trayAt(i)[1]).toBeGreaterThan(slotAt(0)[1] + 80);
  });
  it('an empty slot is a hole; a tile laid in it is shown; HIS result is never replaced by the right one', () => {
    const empty = tillSvg(F, { x: null, mid: null, out: null, lit: -1 }, { ...EMPTY, amount: 46 });
    expect(empty).toContain('data-sw-slot="0"');
    expect(empty).toContain('46 €');
    const his = tillSvg(
      F,
      { x: null, mid: null, out: null, lit: -1 },
      {
        ...EMPTY,
        amount: 46,
        slots: [
          { op: 'div', n: 7 },
          { op: 'minus', n: 4 },
        ],
        out: 46 / 7 - 4,
        ok: false,
      },
    );
    expect(his).toContain('÷ 7');
    expect(his).toContain('≈ 2,57 j'); // an approximate value, short enough for its box
    expect(his).not.toContain('>6 j<');
  });
  it('a number that is not a whole hundredth is said « environ »', () => {
    expect([about(6), about(6.25), about(46 / 7)]).toEqual(['6', '6,25', 'environ 6,57']);
  });
});

describe('the gauges', () => {
  it('a gauge at 0 is ringed; a negative factor reads with its sign', () => {
    const g = gaugesSvg(['x', '6 − x'], [0, 6]);
    expect(g).toContain('data-sw-gauge="a:0"');
    expect(g.match(/is-zero/g)).toHaveLength(1);
    expect(gaugesSvg(['x', '6 − x'], [7, -1])).toContain('−1');
  });
});

describe('the fiche’s lab', () => {
  it('writes what its window names, for any whole number he types', () => {
    expect(labLines(46, 'rent')).toEqual([
      '$7x + 4 = 46$, donc $7x = 42$, donc $x = 6$.',
      'Vérification : $f(6) = 46$. Le ticket compte 6 jours.',
    ]);
    expect(labLines(30, 'rent')[1]).toBe('Pas un nombre entier de jours : ce ticket ne vient pas de la caisse.');
    expect(labLines(30, 'rent')[0]).toContain('\\frac{26}{7}');
    expect(labLines(6, 'zero')[2]).toMatch(/Un facteur est nul/);
    expect(labLines(2, 'zero')[1]).toBe('$h(2) = 0{,}5 \\times 2 \\times 4 = 4$');
    expect(labLines(8, 'zero')[1]).toBe('$h(8) = 0{,}5 \\times 8 \\times (−2) = −8$');
    expect(labLines(8, 'check')[0]).toBe('On lit 8 h. On calcule : $d(8) = 0{,}5 \\times 8 + 3 = 7$');
  });
});

describe('the benches of the fiche', () => {
  it('the ticket undone: the right order gives the days, the other spreads the fee', () => {
    proveBench(
      benchOf({ kind: 'rent' }),
      [{ steps: ['minus', 'div'] }, { amount: 30, of: 30, steps: ['minus', 'div'] }],
      [
        { amount: 4, of: 4, steps: ['minus', 'div'] },
        { amount: 400, of: 400, steps: ['div', 'minus'] },
        { f: 'g', till: 'g', amount: 8, of: 8, steps: ['minus', 'div'] },
        { amount: 46, of: 46, steps: ['div'] },
      ],
    );
    const spec = benchOf({ kind: 'rent' });
    expect(spec.settle({ ...spec.first, steps: ['minus'], of: 46, amount: 53 }).steps).toEqual([]); // another ticket
    expect(spec.press.step({ ...spec.first, steps: ['minus'] }, 'minus')).toBe(null); // each step once
  });
  it('the factors as the sides of a rectangle; the area is 0 when one side is', () => {
    proveBench(
      benchOf({ kind: 'zero' }),
      [
        { x: 6, seen: [0] },
        { f: 'p', of: 'p', x: -3, seen: [5] },
      ],
      [{ x: -6 }, { x: 9 }, { f: 'p', of: 'p', x: 9 }, { x: 0.5 }],
    );
  });
  it('the reading checked: on the line, or off it by what the lens shows', () => {
    proveBench(
      benchOf({ kind: 'check' }),
      [{ x: 8 }, { y: 5.4, x: 4.8 }],
      [
        { x: 0, y: 3 },
        { x: 12, y: 9 },
        { x: 0, y: 9 },
      ],
    );
  });
  it('the mathematics of the benches, computed another way', () => {
    for (let days = 0; days <= 56; days += 1) {
      const ticket = 4 + 7 * days;
      expect(undo(ticket, { a: 7, b: 4 }, ['minus', 'div'])[2]).toBe(days);
      // dividing first leaves 4/7 of the fee in each part: what is left is too small by 4 - 4/7
      expect(undo(ticket, { a: 7, b: 4 }, ['div', 'minus'])[2]).toBeCloseTo(days - 4 + 4 / 7, 9);
    }
    expect(undo(29, { a: 3, b: 8 }, ['minus', 'div'])).toEqual([29, 21, 7]);
  });
});
