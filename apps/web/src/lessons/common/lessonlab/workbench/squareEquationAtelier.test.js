// « Les nombres qui ont le même carré »: the equation and its solutions, every situation's data (true, consistent, on its
// grid), the scales, the mirror, the table, the magnifier, the difference of two squares, the words — and the atelier
// drawn in each view, with its hooks and its French typography.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./squareEquationAtelier');
const { SquareEquationAtelier } = await import('./tools/SquareEquationAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const draw = (state) =>
  renderToString(createElement(SquareEquationAtelier, { state, setState: () => {}, play: () => {} })).replaceAll(
    '<!-- -->',
    '',
  );
const sit = (id) => L.situationOf(id);

describe('the equation', () => {
  it('two opposite solutions, one, none — read on the sign of a', () => {
    expect(L.rootsOf(49)).toEqual([7, -7]);
    expect(L.rootsOf(0)).toEqual([0]);
    expect(L.rootsOf(-4)).toEqual([]);
    expect(L.rootsOf(16, 3)).toEqual([7, -1]);
    expect(L.rootsOf(0, -2)).toEqual([-2]);
  });
  it('writes √a exactly: a number when it is one', () => {
    expect(L.rootTex(49)).toBe('7');
    expect(L.rootTex(0.25)).toBe('0{,}5');
    expect(L.rootTex(12800)).toBe('\\sqrt{12\\,800}');
    expect(L.rootTex(20)).toBe('\\sqrt{20}');
    expect(L.rootTex(-1)).toBeNull();
  });
  it('the formula line: the equation, then its solutions (positive first)', () => {
    expect(L.formulaOf('c', 49, '49')).toEqual({ eq: 'c^2 = 49', steps: ['c = 7 \\text{ ou } c = -7'], count: 2 });
    expect(L.formulaOf('x', 0, '0').steps).toEqual(['x = 0']);
    expect(L.formulaOf('x', -4, '-4')).toEqual({ eq: 'x^2 = -4', steps: [], count: 0 });
    expect(L.formulaOf('x', 16, '16', 3)).toEqual({
      eq: '(x - 3)^2 = 16',
      steps: ['x - 3 = 4 \\text{ ou } x - 3 = -4', 'x = 7 \\text{ ou } x = -1'],
      count: 2,
    });
    expect(L.formulaOf('x', 5, '5', -2).steps).toEqual([
      'x + 2 = \\sqrt{5} \\text{ ou } x + 2 = -\\sqrt{5}',
      'x = -2 + \\sqrt{5} \\text{ ou } x = -2 - \\sqrt{5}',
    ]);
    expect(L.formulaOf('x', 0, '0', 3).steps).toEqual(['x - 3 = 0', 'x = 3']);
  });
});

describe('the situations', () => {
  it('« À moi » first, then at least ten true situations, each with its picture, letter and unit', () => {
    expect(L.SITUATIONS[0].id).toBe('own');
    expect(L.SITUATIONS.length).toBeGreaterThanOrEqual(11);
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(L.SITUATIONS.length);
    for (const s of L.SITUATIONS.slice(1)) {
      expect(['length', 'time', 'speed']).toContain(s.kind);
      expect(s.unit).not.toBe('');
      expect(s.say).toBeTypeOf('function');
    }
  });
  it('his number stays on the grid; toP brings a back to it', () => {
    for (const s of L.SITUATIONS) {
      const { min, max, step, first } = s.p;
      expect(L.paramOf(s, first)).toBe(first);
      expect(L.paramOf(s, max * 10)).toBe(max);
      expect(L.paramOf(s, NaN)).toBe(first);
      for (let p = min; p <= max + 1e-9; p += step) {
        const q = L.round(p, 6);
        expect(L.paramOf(s, s.toP(s.toA(q)))).toBe(q);
        if (s.id !== 'own') expect(L.aOf(s, q)).toBeGreaterThan(0);
      }
    }
  });
  it('the numbers are the true ones', () => {
    expect(L.aOf(sit('terrace'), 49)).toBe(49);
    expect(L.rootsOf(L.aOf(sit('fall'), 45))[0]).toBe(3); // 5t² = 45: 3 s
    expect(L.rootsOf(L.aOf(sit('brake'), 25))[0]).toBe(50); // (v/10)² = 25: 50 km/h
    expect(L.rootsOf(L.aOf(sit('bike'), 3500))[0]).toBe(10); // ½ × 70 × v² = 3 500: 10 m/s
    expect(L.rootsOf(L.aOf(sit('field'), 1))[0]).toBe(100); // 1 ha = 10 000 m²
    expect(L.rootsOf(L.aOf(sit('tile'), 225))[0]).toBe(15);
    expect(L.rootsOf(L.aOf(sit('garden'), 36))[0]).toBe(6);
    expect(L.aOf(sit('table'), 80)).toBe(12800);
    expect(L.rootsOf(L.aOf(sit('table'), 80))[0]).toBeCloseTo(113.137, 3);
    expect(2 * L.rootsOf(L.aOf(sit('pizza'), 700))[0]).toBeCloseTo(29.85, 2); // a 30 cm pizza
    expect(L.rootsOf(L.aOf(sit('dive'), 10))[0]).toBeCloseTo(1.414, 3);
    expect(L.aTexOf(sit('pizza'), 700)).toBe('\\dfrac{700}{\\pi}');
    expect(sit('fall').steps(45)).toEqual(['5t^2 = 45']);
  });
  it('the answers in words', () => {
    expect(sit('fall').say(3)).toBe('Le caillou touche l’eau au bout de $3$ s.');
    expect(sit('room').say(Math.sqrt(12))).toBe('Chaque mur mesure environ $3{,}46$ m.');
    expect(sit('garden').say(6)).toContain('$24$ m de grillage');
    expect(sit('bike').say(10)).toBe('Rayan roule à $10$ m/s, soit $36$ km/h.');
    expect(sit('brake').say(50)).toBe('La voiture roulait à $50$ km/h.');
  });
  it('the « vraie vie » filter greys only a negative length, time or speed', () => {
    expect(L.keptIn(sit('terrace'), 'life', -7)).toBe(false);
    expect(L.keptIn(sit('terrace'), 'life', 7)).toBe(true);
    expect(L.keptIn(sit('terrace'), 'all', -7)).toBe(true);
    expect(L.keptIn(sit('own'), 'life', -7)).toBe(true);
  });
});

describe('the scales and the mirror', () => {
  it('round numbers, a reach fixed per situation', () => {
    expect(L.niceUp(11.5)).toBe(12);
    expect(L.niceUp(195)).toBe(200);
    expect(L.ticksOf(0, 144, 5)).toEqual([0, 50, 100]);
    expect(L.ticksOf(-12, 12, 12)).toEqual([-12, -10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10, 12]);
    expect(L.reachOf(sit('terrace'))).toBe(12);
    expect(L.reachOf(sit('own'))).toBe(10);
    for (const s of L.SITUATIONS) {
      const R = L.reachOf(s);
      expect(R * R).toBeGreaterThanOrEqual(Math.abs(s.toA(s.p.max))); // every a has its place on the drawings
      expect(L.startX(R)).toBeLessThan(Math.sqrt(Math.abs(s.toA(s.p.first))) + R); // on the axis
    }
    expect(L.fineOf(12)).toBe(0.1);
    expect(L.snapX(4.4721, 6)).toBe(4.47);
    expect(L.snapX(40, 12)).toBe(12);
  });
  it('a number and its twin have the same square; they land together', () => {
    expect(L.twinOf(2.5)).toBe(-2.5);
    expect(L.twinOf(5, 3)).toBe(1);
    expect(L.squareAt(-2.5)).toBe(L.squareAt(2.5));
    expect(L.squareAt(1, 3)).toBe(L.squareAt(5, 3));
    expect(L.lands(7, 49, 0, 12)).toBe(true);
    expect(L.lands(-7, 49, 0, 12)).toBe(true);
    expect(L.lands(6.9, 49, 0, 12)).toBe(false);
    expect(L.lands(Math.sqrt(20), 20, 0, 6)).toBe(true);
    expect(L.lands(0, -4, 0, 10)).toBe(false);
    const [pair, vs] = L.mirrorWords('c', 5, 49, '49', 0, 12);
    expect(pair).toContain('$5$ et son opposé $-5$ ont le même carré');
    expect(vs).toContain('plus petit');
    expect(L.mirrorWords('c', 7, 49, '49', 0, 12)[1]).toContain('les deux solutions');
    expect(L.mirrorWords('x', 2, -4, '-4', 0, 10)[1]).toContain('aucune flèche');
  });
});

describe('the table, the magnifier, the factors', () => {
  it('nine columns on both sides of the mirror, √a between a < and a >', () => {
    const t = L.tableOf(49, 0, 12);
    expect(t.map((c) => c.x)).toEqual([-9, -8, -7, -6, 0, 6, 7, 8, 9]);
    expect(t.find((c) => c.x === -7)).toMatchObject({ sq: 49, vs: '=' });
    expect(t.find((c) => c.x === 7).pair).toBe(t.find((c) => c.x === -7).pair);
    const room = L.tableOf(12, 0, 6).map((c) => c.x);
    expect(room).toEqual([-5, -4, -3, -2, 0, 2, 3, 4, 5]);
    const shifted = L.tableOf(16, 3, 10);
    expect(shifted.find((c) => c.x === 7).vs).toBe('=');
    expect(shifted.find((c) => c.x === -1).vs).toBe('=');
    expect(L.tableOf(-4, 0, 10).every((c) => c.vs === '>')).toBe(true);
    const big = L.tableOf(12800, 0, 200).map((c) => c.x);
    expect(big.filter((x) => x > 0).some((x) => x < 113.14)).toBe(true);
    expect(big.filter((x) => x > 0).some((x) => x > 113.14)).toBe(true);
  });
  it('frames √a closer and closer; its approximation squared misses a', () => {
    expect(L.frameOf(20, 0)).toMatchObject({ lo: 4, hi: 5, lo2: 16, hi2: 25, exact: false });
    expect(L.frameOf(20, 2)).toMatchObject({ lo: 4.47, hi: 4.48, lo2: 19.9809, hi2: 20.0704 });
    expect(L.frameOf(49, 1)).toMatchObject({ lo: 7, exact: true });
    expect(L.frameOf(2.25, 2)).toMatchObject({ lo: 1.5, exact: true });
    expect(L.frameOf(-1, 2)).toBeNull();
    expect(L.approxOf(20, 2)).toMatchObject({ v: 4.47, sq: 19.9809, exact: false, rel: '\\approx' });
    expect(L.approxOf(49, 2)).toMatchObject({ v: 7, sq: 49, exact: true, rel: '=' });
  });
  it('x² − k² = (x − k)(x + k): the same number, and a product that is 0', () => {
    for (const k of L.FACTOR_KS)
      for (let X = k + 1; X <= k + L.FACTOR_SPAN; X += 1) {
        const f = L.factorOf(k, X);
        expect(f.f1 * f.f2).toBe(f.diff);
      }
    expect(L.factorK(49)).toBe(7);
    expect(L.factorK(20)).toBeNull();
    expect(L.factorK(0)).toBeNull();
    expect(L.productTex('x', 4)).toEqual({
      diff: 'x^2 - 16 = (x - 4)(x + 4)',
      zero: '(x - 4)(x + 4) = 0',
      sols: 'x = 4 \\text{ ou } x = -4',
    });
    expect(L.productTex('x', 4, 3)).toEqual({
      diff: '(x - 3)^2 - 16 = (x - 3 - 4)(x - 3 + 4)',
      zero: '(x - 7)(x + 1) = 0',
      sols: 'x = 7 \\text{ ou } x = -1',
    });
    expect(L.productTex('x', 3, 3).zero).toBe('(x - 6)(x) = 0');
  });
});

describe('the words', () => {
  it('are French: no-break spaces, apostrophes, grouped thousands, variables typeset', () => {
    const said = [];
    for (const s of L.SITUATIONS) {
      const p = s.p.first;
      const a = L.aOf(s, p);
      const aT = L.aTexOf(s, p);
      said.push(s.line, s.story(p), s.why, L.countWords(s.letter, a, aT), L.parabolaWords(s.letter, a, aT, 0));
      said.push(L.tableWords(a, aT, 0), ...L.mirrorWords(s.letter, 1, a, aT, 0, L.reachOf(s)));
      if (s.say) said.push(s.say(L.rootsOf(a)[0]));
    }
    for (const a of [-9, 0, 9])
      said.push(L.countWords('x', a, String(a)), L.parabolaWords('x', a, String(a), 3), L.tableWords(a, String(a), 3));
    said.push(...L.mirrorWords('x', 5, 16, '16', 3, 10));
    for (const t of said) expect(typographyErrors(t), t).toEqual([]);
    expect(L.tickText(12800)).toBe('12\u202f800');
    expect(L.tickText(-2.5)).toBe('−2,5');
  });
});

describe('the atelier drawn', () => {
  it('opens alive on the terrace: formula on top, a point and its twin, the counter, the wall of situations', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="square-equation-atelier"');
    expect(html).toContain('data-lab-situation="terrace"');
    expect(html).toContain('data-lab-a="49"');
    expect(html).toContain('data-lab-x="5"');
    expect(html).toContain('data-lab-count="2"');
    expect(html).toContain('data-lab-roots="7|-7"');
    expect(html).toContain('data-lab-view="mirror"');
    expect(html).toContain('data-lab-land="no"');
    expect(html).toContain('data-lab-drag="point"');
    expect(html).toContain('data-lab-drag="twin"');
    expect(html).toContain('data-lab-square="25"');
    for (const g of ['aim', 'mirror', 'swap']) expect(html).toContain(`data-lab-go="${g}"`);
    for (const v of L.VIEWS) expect(html).toContain(`data-lab-tab="${v.id}"`);
    for (const s of L.SITUATIONS) expect(html).toContain(`data-lab-situation="${s.id}"`);
    expect(html).toContain('data-lab-step="p+"');
    expect(html).toContain('data-lab-slider="p"');
    expect(html).toContain('data-lab-chip="real:life"');
    expect(html).toContain('data-lab-chip="digits:2"');
    expect(html).toContain('data-lab-check="exact"');
    expect(html).toContain('deux solutions');
    expect(html).not.toMatch(/\$[^<]*\$/); // every formula went through KaTeX
  });
  it('the parabola: two crossings, one, none; the counter follows', () => {
    const two = draw({ view: 'parabola' });
    expect(two).toContain('data-lab-drag="level"');
    expect(two).toContain('data-lab-cross="7"');
    expect(two).toContain('data-lab-cross="-7"');
    expect(two).toContain('data-lab-badge="2"');
    const one = draw({ view: 'parabola', sit: 'own', p: 0 });
    expect(one).toContain('data-lab-badge="1"');
    expect(one).toContain('data-lab-count="1"');
    const none = draw({ view: 'parabola', sit: 'own', p: -9 });
    expect(none).toContain('data-lab-badge="0"');
    expect(none).toContain('aucune solution');
    expect(none).not.toContain('data-lab-cross');
  });
  it('the table and the magnifier', () => {
    const html = draw({ view: 'table', sit: 'room', p: 20 });
    expect(html).toContain('data-lab-table');
    expect(html).toContain('data-lab-col="-5:25"');
    expect(html).toContain('data-lab-loupe');
    expect(html).toContain('data-lab-chip="loupe:2"');
    expect(html).toContain('data-lab-zoom="+"');
    expect(html).toContain('data-lab-check="approx"');
  });
  it('the factors, cut and glued', () => {
    const html = draw({ view: 'factors' });
    expect(html).toContain('data-lab-factors="7:8"');
    expect(html).toContain('data-lab-go="cut"');
    expect(html).toContain('data-lab-cut-state="L"');
    const cut = draw({ view: 'factors', sit: 'room', p: 12, cut: 'rect' });
    expect(cut).toContain('data-lab-cut="rect"');
    expect(cut).toContain('data-lab-chip="k:4"');
    expect(cut).toContain('data-lab-factors="4:7"');
  });
  it('the real life: its scene, both solutions, the filter greys the negative one', () => {
    const all = draw({ view: 'life', sit: 'fall', p: 45 });
    expect(all).toContain('data-lab-scene="fall"');
    expect(all).toContain('data-lab-root="3"');
    expect(all).toContain('data-lab-root="-3"');
    expect(all).not.toContain('data-lab-kept="no"');
    expect(all).toContain('data-lab-say');
    const life = draw({ view: 'life', sit: 'fall', p: 45, real: 'life' });
    expect(life).toContain('data-lab-real="life"');
    expect(life).toContain('data-lab-kept="no"');
    expect(life).toContain('data-lab-why');
    for (const s of L.SITUATIONS) expect(draw({ view: 'life', sit: s.id })).toContain(`data-lab-scene="${s.art}"`);
  });
  it('every view of every situation is drawn, and of « À moi » below zero and shifted', () => {
    for (const v of L.VIEWS) {
      for (const s of L.SITUATIONS) expect(draw({ view: v.id, sit: s.id })).toContain(`data-lab-view-on="${v.id}"`);
      expect(draw({ view: v.id, sit: 'own', p: -25, h: -2 })).toContain('data-lab-count="0"');
    }
  });
  it('« plus loin »: (x − 3)² = 16 in « À moi »', () => {
    const html = draw({ sit: 'own', h: 3, p: 16 });
    expect(html).toContain('data-lab-h="3"');
    expect(html).toContain('data-lab-roots="7|-1"');
    expect(html).toContain('data-lab-chip="shift:3"');
    // a situation has no shift: h is « À moi »'s
    expect(draw({ sit: 'terrace', h: 3 })).toContain('data-lab-h="0"');
  });
});
