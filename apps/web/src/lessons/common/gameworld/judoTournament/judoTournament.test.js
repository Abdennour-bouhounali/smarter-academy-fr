// « Le tournoi de judo »: the scene box, the pale decor (A2), the tatami's arithmetic, where each piece stands (the
// strip and its slot, the square that sticks out, the corners he drags, the rack and its slots), the fiche's lab.
import { describe, expect, it } from 'vitest';
import {
  BIG_SIDES,
  H,
  POST_SIDES,
  RACK,
  T0,
  TROLLEY_DROP,
  U,
  W,
  XS,
  XU,
  bigHandle,
  cutSlots,
  cutSvg,
  diffOf,
  growSlots,
  growSvg,
  gymSvg,
  isFlat,
  overAt,
  polyTex,
  postHandle,
  productOf,
  squareOf,
  stripHome,
  stripSlot,
  sumTex,
  swapSvg,
  zoneSvg,
  rootOf,
} from './field';
import { proveBench } from '../../../../test/benchProof';
import { benchOf, chainTex, labLines, piecesOf } from './labs';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
const inside = ([x, y], m = 0) => x >= m && x <= W - m && y >= m && y <= H - m;

describe('the scenes', () => {
  it('kit2d’s scene box: 960 × 712', () => {
    expect([W, H]).toEqual([960, 712]);
  });
  it('the decor is PALE (A2): every fill of a shape at 60 % lightness or more', () => {
    const fills = [...gymSvg().matchAll(/<(?:rect|path|ellipse|circle)[^>]*fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
    expect(fills.length).toBeGreaterThan(2);
    for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(60);
  });
});

describe('the tatami’s arithmetic', () => {
  it('a sum times a difference, a square, written as on paper', () => {
    expect(diffOf(3)).toEqual({ a2: 1, a1: 0, a0: -9 });
    expect(diffOf(7, 2)).toEqual({ a2: 4, a1: 0, a0: -49 });
    expect(squareOf(3)).toEqual({ a2: 1, a1: 6, a0: 9 });
    expect(squareOf(-5)).toEqual({ a2: 1, a1: -10, a0: 25 });
    expect(productOf(2, 5)).toEqual({ a2: 1, a1: 7, a0: 10 });
    expect([polyTex(diffOf(3)), polyTex(squareOf(-3)), polyTex(diffOf(7, 2))]).toEqual([
      'x^2 - 9',
      'x^2 - 6x + 9',
      '4x^2 - 49',
    ]);
    expect([sumTex(3), sumTex(-2), sumTex(7, 2)]).toEqual(['x + 3', 'x - 2', '2x + 7']);
    expect([rootOf(16), rootOf(49), rootOf(10)]).toEqual([4, 7, null]);
    // the two forms agree for every x: the mats are only moved
    const polyAt = ({ a2 = 0, a1 = 0, a0 = 0 }, v) => a2 * v * v + a1 * v + a0;
    for (let x = 4; x <= 12; x++) {
      expect((x + 3) * (x - 3)).toBe(polyAt(diffOf(3), x));
      expect((x + 3) ** 2).toBe(polyAt(squareOf(3), x));
      expect((x - 3) ** 2).toBe(polyAt(squareOf(-3), x));
    }
  });
});

describe('where the pieces stand', () => {
  it('place A: the strip leaves the right side and lies under the tatami; what sticks out is b by b', () => {
    for (const b of [2, 3, 4, 5, 6]) {
      const [hx, hy] = stripHome(b);
      expect(hx + (b * U) / 2).toBe(T0.x + XU); // its right edge is the tatami's
      expect(hy).toBe(T0.y + XU / 2);
      const [sx, sy] = stripSlot(b);
      expect(sy - (b * U) / 2).toBe(T0.y + XU); // its top edge is the tatami's bottom
      expect(sx).toBe(T0.x + XU / 2);
      expect(isFlat(hy)).toBe(false);
      expect(isFlat(sy)).toBe(true);
      const [ox, oy] = overAt(b);
      expect([ox + (b * U) / 2, oy - (b * U) / 2]).toEqual([T0.x + XU, T0.y + XU]);
      expect(XU - b * U).toBeGreaterThan(40); // the tatami keeps a width one can see
      expect(inside([sx, sy + (b * U) / 2], 10)).toBe(true);
    }
    expect(inside(TROLLEY_DROP, 40)).toBe(true);
    expect(swapSvg({ b: 3 })).toContain('x − 3');
    expect(swapSvg({ b: 3, moved: true, gone: true })).toContain('x + 3');
    expect(swapSvg({ b: 3, moved: true, gone: true })).toContain('data-jd-hole');
    expect(swapSvg({ b: 3, moved: true, gone: true, side: '2x', blocks: 2 })).toContain('2x + 3');
  });
  it('place B: the post’s corner snaps one metre at a time, the big square’s one x at a time', () => {
    for (const c of POST_SIDES) {
      const [x, y] = postHandle(c);
      expect([T0.x + XU - x, T0.y + XU - y]).toEqual([c * U, c * U]);
      expect(c * U).toBeLessThan(XU);
    }
    for (const k of BIG_SIDES) {
      const [x, y] = bigHandle(k);
      expect([x - T0.x, y - T0.y]).toEqual([k * XS, k * XS]);
      expect(inside([x, y], 20)).toBe(true);
    }
    // two neighbouring snaps are far enough apart to be told by the hand
    expect(Math.hypot(U, U)).toBeGreaterThan(40);
    expect(zoneSvg({ c: 4 })).toContain('data-jd-mats="post"');
    expect(zoneSvg({ c: 4, rebuilt: true })).toContain('x + 4');
    expect(zoneSvg({ c: 4, rebuilt: true })).toContain('x − 4');
  });
  it('place C: two strips and a corner fill the outline; two films overlap on the corner', () => {
    // the square he BUILDS (b = 3) never reaches the rack; a bigger one is only shown, the rack put away
    expect(T0.x + XU + 3 * U).toBeLessThan(630);
    for (const b of [2, 3, 4, 5, 7]) {
      const g = growSlots(b);
      expect(g.right[0] - (b * U) / 2).toBe(T0.x + XU);
      expect(g.bottom[1] - (b * U) / 2).toBe(T0.y + XU);
      expect(g.corner).toEqual([g.right[0], g.bottom[1]]);
      expect(inside([T0.x + XU + b * U, T0.y + XU + b * U], 2)).toBe(true);
      const c = cutSlots(b);
      expect(c.right[0] + (b * U) / 2).toBe(T0.x + XU);
      expect(c.bottom[1] + (b * U) / 2).toBe(T0.y + XU);
    }
    expect(inside(RACK.strip, 40) && inside(RACK.corner, 40)).toBe(true);
    expect(growSvg({ b: 3, laid: { right: true } })).not.toContain('data-jd-mats="corner"');
    expect(growSvg({ b: 3, laid: { right: true, bottom: true, corner: true } })).toContain('data-jd-mats="corner"');
    expect(cutSvg({ b: 3, laid: { right: true } })).not.toContain('data-jd-twice');
    expect(cutSvg({ b: 3, laid: { right: true, bottom: true } })).toContain('data-jd-twice');
  });
});

describe('the fiche’s lab', () => {
  it('writes each window’s identity with his number', () => {
    expect(labLines(4, 'somme-difference')).toEqual(['$(x + 4)(x - 4) = x^2 - 4x + 4x - 16$', '$= x^2 - 16$']);
    expect(labLines(4, 'factoriser')).toEqual(['$x^2 - 16 = x^2 - 4^2$', '$= (x + 4)(x - 4)$']);
    expect(labLines(4, 'carres')).toEqual(['$(x + 4)^2 = x^2 + 8x + 16$', '$(x - 4)^2 = x^2 - 8x + 16$']);
  });
});

describe('the benches of the fiche', () => {
  const settle = (spec, s) => ({ ...s, ...(spec.settle?.(s) ?? {}) });
  const draw = (spec, patch) => spec.draw(settle(spec, { ...spec.first, ...patch }));

  it('every bench is readable at its ends, answers the hand, and each challenge can be won', () => {
    proveBench(
      benchOf({ kind: 'somme-difference' }),
      [
        { moved: true, gone: true },
        { n: 5, moved: true, gone: true },
      ],
      [
        { n: 1 },
        { n: 6, moved: true },
        { n: 6, moved: true, gone: true },
        { n: 2, moved: true, gone: true, trap: true },
      ],
    );
    proveBench(
      benchOf({ kind: 'factoriser' }),
      [{ moved: true }, { n: 3, moved: true }],
      [{ n: 1 }, { n: 6, moved: true }, { n: 6, sum: true }, { n: 1, sum: true }],
    );
    proveBench(
      benchOf({ kind: 'carres' }),
      [{ n: 4 }, { n: -5 }],
      [{ n: 0 }, { n: 5 }, { n: -1 }, { n: 1, laid: [false, false, false] }, { n: 5, laid: [true, false, true] }],
    );
  });

  it('the strip carried under the tatami: the corner that sticks out has n × n mats, the rest is x² − n² at any x', () => {
    const spec = benchOf({ kind: 'somme-difference' });
    for (let n = 1; n <= 6; n++) {
      // counted another way: a tatami of x by x mats (x from n to 20), strip moved, corner taken away
      for (let x = n; x <= 20; x++) expect(x * x - n * n).toBe((x + n) * (x - n));
      const done = draw(spec, { n, moved: true, gone: true });
      expect(done.tone).toBe('ok');
      expect(done.formula).toBe(`$(x + ${n})(x - ${n}) = x^2 - ${n * n}$`);
      expect(done.svg).toContain(`${n} × ${n} = ${n * n} tapis`);
    }
    // dropped low enough, the strip lies under the tatami; dropped high, it goes back
    expect(settle(spec, { ...spec.first, at: [180, 300], hold: 'strip' }).moved).toBe(true);
    expect(settle(spec, { ...spec.first, at: [180, 120], hold: 'strip' }).moved).toBe(false);
    // the trap: the double is not the square, except for 2 where they agree by chance
    expect(draw(spec, { n: 3, moved: true, gone: true, trap: true }).tone).toBe('no');
    expect(draw(spec, { n: 2, moved: true, gone: true, trap: true }).tone).toBe('');
  });

  it('the post in the corner: only a difference makes one rectangle, its sides n more and n less', () => {
    const spec = benchOf({ kind: 'factoriser' });
    for (let n = 1; n <= 6; n++) {
      const done = draw(spec, { n, moved: true });
      expect(done.formula).toBe(`$x^2 - ${n * n} = x^2 - ${n}^2 = (x + ${n})(x - ${n})$`);
      expect(done.svg).toContain(`le poste : ${n} × ${n} = ${n * n} m²`);
      expect(draw(spec, { n, sum: true }).tone).toBe('no');
      expect(draw(spec, { n, sum: true }).svg).not.toContain('data-drag="band"');
    }
    expect(spec.press.sign({ ...spec.first, moved: true })).toEqual({ sum: true, moved: false, at: null });
  });

  it('the square’s corner pulled out or in: its pieces add up to (x + n)² at any x', () => {
    const spec = benchOf({ kind: 'carres' });
    for (let n = -5; n <= 5; n++) {
      // the pieces' areas, re-computed at whole values of x larger than |n|
      for (let x = Math.abs(n); x <= 15; x++) {
        const sum = piecesOf(n).reduce((s, p) => s + p.n * (p.unit === 'x^2' ? x * x : p.unit === 'x' ? x : 1), 0);
        expect(sum).toBe((x + n) ** 2);
      }
      const shown = draw(spec, { n });
      expect(shown.svg).toContain('data-drag="n"');
      if (n) expect(shown.formula.endsWith(`= x^2 ${n < 0 ? '-' : '+'} ${2 * Math.abs(n)}x + ${n * n}$`)).toBe(true);
    }
    expect(draw(spec, { n: -3 }).svg).toContain('coin enlevé deux fois : +9');
    expect(draw(spec, { n: 1 }).formula).toBe('$(x + 1)^2 = x^2 + x + x + 1 = x^2 + 2x + 1$');
    const trap = draw(spec, { n: 3, laid: [false, false, true] });
    expect(trap.formula).toBe('$(x + 3)^2 \\neq x^2 + 9$');
    expect(trap.lines[0]).toContain('$3x$ et $3x$');
    expect(spec.press.lay({ ...spec.first, laid: [false, false, true] }, '1').laid).toEqual([false, true, true]);
  });

  it('chains terms as on paper', () => {
    expect(
      chainTex([
        [1, 'x^2'],
        [-6, 'x'],
        [9, ''],
      ]),
    ).toBe('x^2 - 6x + 9');
    expect(
      chainTex([
        [1, 'x^2'],
        [0, 'x'],
        [9, ''],
      ]),
    ).toBe('x^2 + 9');
    expect(chainTex([[0, 'x']])).toBe('0');
  });
});
