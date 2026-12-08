// « L’atelier des fractions »: every situation's numbers and words, the path of divisions, the pieces of the strip, the
// prime factors struck in pairs, the routes (PGCD, primes), the percentage and the decimal — and the atelier drawn in
// each view, with its hooks and its French typography.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./fractionAtelier');
const { FractionAtelier } = await import('./tools/FractionAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const draw = (state) =>
  renderToString(createElement(FractionAtelier, { state, setState: () => {} })).replaceAll('<!-- -->', '');
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const NB = ' ';

describe('the situations', () => {
  it('« À moi » first, at least ten real ones, each id once, true fractions', () => {
    expect(L.SITUATIONS[0].id).toBe('free');
    expect(L.SITUATIONS.length).toBeGreaterThanOrEqual(11);
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(L.SITUATIONS.length);
    for (const s of L.SITUATIONS) {
      expect(Number.isInteger(s.n) && Number.isInteger(s.d) && s.n >= 1 && s.d >= 2, s.id).toBe(true);
      expect(s.n / s.d, s.id).toBeLessThanOrEqual(2);
    }
  });
  it('each card and sentence names its own numbers (grouped by thousands)', () => {
    for (const s of L.SITUATIONS.filter((x) => x.id !== 'free')) {
      const digits = (t) => t.replace(/[  ]/g, '');
      expect(digits(s.tell), s.id).toContain(String(s.n));
      expect(digits(s.tell), s.id).toContain(String(s.d === 1000 ? 1000 : s.d));
      expect(digits(s.line), s.id).toContain(String(s.n));
    }
  });
  it('the expected irreducible writings', () => {
    const irr = Object.fromEntries(L.SITUATIONS.map((s) => [s.id, `${s.n / gcd(s.n, s.d)}/${s.d / gcd(s.n, s.d)}`]));
    expect(irr).toMatchObject({
      free: '3/4',
      goals: '3/4',
      lesson: '3/4',
      gear: '3/4',
      battery: '3/5',
      crepes: '1/4',
      download: '3/7',
      votes: '4/7',
      playlist: '3/8',
      sales: '1/4',
      screen: '16/9',
      pizza: '1/3',
      chocolate: '3/8',
      series: '7/10',
      bus: '2/5',
    });
  });
  it('first names: as many girls as boys', () => {
    const tells = L.SITUATIONS.map((s) => s.tell).join(' ');
    const girls = ['Inès', 'Léa', 'Chloé', 'Emma', 'Jade'].filter((x) => tells.includes(x));
    const boys = ['Lucas', 'Nathan', 'Adam', 'Hugo', 'Yanis'].filter((x) => tells.includes(x));
    expect(girls.length).toBe(5);
    expect(boys.length).toBe(5);
  });
  it('every string is clean French typography', () => {
    for (const s of L.SITUATIONS) for (const t of [s.name, s.line, s.tell]) expect(typographyErrors(t), t).toEqual([]);
  });
  it('the same number: three quarters four times, and the flags of the line', () => {
    expect(L.sameAs('goals').map((s) => s.id)).toEqual(['lesson', 'gear']);
    expect(L.sameAs('series')).toEqual([]);
    const flags = L.flagsOf();
    const v = flags.map((f) => f.a / f.b);
    expect(v).toEqual([...v].sort((a, b) => a - b));
    expect(flags.find((f) => f.a === 3 && f.b === 4).ids).toEqual(['goals', 'lesson', 'gear']);
    expect(flags.map((f) => f.level)).toEqual(flags.map((_, i) => i % 3));
  });
});

describe('the path of divisions', () => {
  it('writings, the current one, a divisor that does not fit stops the path', () => {
    expect(L.writingsOf(36, 48, [2, 2, 3])).toEqual([
      { n: 36, d: 48, k: null },
      { n: 18, d: 24, k: 2 },
      { n: 9, d: 12, k: 2 },
      { n: 3, d: 4, k: 3 },
    ]);
    expect(L.currentOf(36, 48, [12])).toMatchObject({ n: 3, d: 4 });
    expect(L.writingsOf(36, 48, [5, 2])).toHaveLength(1);
    expect(L.canDivide(18, 24, 6)).toBe(true);
    expect(L.canDivide(18, 24, 4)).toBe(false);
    expect(L.canDivide(18, 24, 1)).toBe(false);
  });
  it('routes: one step by the PGCD, the primes one at a time; none when irreducible', () => {
    expect(L.pgcdRoute(36, 48)).toEqual([12]);
    expect(L.primeRoute(36, 48)).toEqual([2, 2, 3]);
    expect(L.primeRoute(1920, 1080)).toEqual([2, 2, 2, 3, 5]);
    expect(L.currentOf(1920, 1080, L.primeRoute(1920, 1080))).toMatchObject({ n: 16, d: 9 });
    expect(L.pgcdRoute(7, 10)).toEqual([]);
    for (const s of L.SITUATIONS) {
      const a = L.currentOf(s.n, s.d, L.pgcdRoute(s.n, s.d));
      const b = L.currentOf(s.n, s.d, L.primeRoute(s.n, s.d));
      expect([a.n, a.d], s.id).toEqual([b.n, b.d]);
      expect(gcd(a.n, a.d), s.id).toBe(1);
    }
  });
  it('the divisor range, the first divisor, the chips (the PGCD always last)', () => {
    expect(L.kRange(18, 24)).toEqual([2, 18]);
    expect(L.kRange(1, 3)).toEqual([2, 2]);
    expect(L.kRange(1920, 1080)).toEqual([2, 120]);
    expect(L.clampK(400, 18, 24)).toBe(18);
    expect(L.firstK(9, 24)).toBe(3);
    expect(L.firstK(7, 10)).toBe(2);
    expect(L.commonChips(18, 24)).toEqual([2, 3, 6]);
    const big = L.commonChips(1920, 1080);
    expect(big).toHaveLength(8);
    expect(big.at(-1)).toBe(120);
    expect(L.commonChips(3, 4)).toEqual([]);
  });
  it('the free fraction stays inside 1 … 240, the numerator at most twice the denominator', () => {
    expect(L.clampFree(36, 48)).toEqual({ n: 36, d: 48 });
    expect(L.clampFree(300, 500)).toEqual({ n: 240, d: 240 });
    expect(L.clampFree(50, 10)).toEqual({ n: 20, d: 10 });
    expect(L.clampFree(0, 0)).toEqual({ n: 1, d: 1 });
  });
  it('the formula line: the writings, folded past five, and the division in view', () => {
    const w = L.writingsOf(36, 48, [2]);
    expect(L.chainTex(w, 3)).toBe(
      '\\dfrac{36}{48} = \\dfrac{18}{24} = \\textcolor{#3b6fd4}{\\dfrac{18 \\div 3}{24 \\div 3}}',
    );
    expect(L.chainTex(w, null)).toBe('\\dfrac{36}{48} = \\dfrac{18}{24}');
    const long = L.writingsOf(1920, 1080, [2, 2, 2, 3, 5]);
    expect(L.chainTex(long, null)).toBe(
      '\\dfrac{1\\,920}{1\\,080} = \\cdots = \\dfrac{240}{135} = \\dfrac{80}{45} = \\dfrac{16}{9}',
    );
    expect(L.pathWords(w)).toBe('Tu as divisé en haut et en bas par $2$.');
    expect(L.pathWords(L.writingsOf(36, 48, [2, 2, 3]))).toBe(
      'Tu as divisé en haut et en bas par $2$, puis par $2$, puis par $3$.',
    );
    expect(L.pathWords(L.writingsOf(36, 48, []))).toBe('Aucune division pour l’instant.');
  });
});

describe('the staircase', () => {
  it('the start on top, the irreducible on the ground, the same writing at the same height', () => {
    expect(L.stepLevel(48, 48, 4)).toBe(1);
    expect(L.stepLevel(4, 48, 4)).toBe(0);
    const mid = L.stepLevel(24, 48, 4);
    expect(mid).toBeGreaterThan(L.stepLevel(12, 48, 4));
    expect(mid).toBeLessThan(1);
    expect(L.stepLevel(10, 10, 10)).toBe(0);
  });
});

describe('the strip: pieces of k laid from 0', () => {
  it('how the lit end and the whole end fall', () => {
    expect(L.piecesOf(18, 24, 6)).toMatchObject({ verdict: 'both', count: 4, top: { q: 3, r: 0 } });
    expect(L.piecesOf(18, 24, 9)).toMatchObject({ verdict: 'top', bottom: { q: 2, r: 6 } });
    expect(L.piecesOf(18, 24, 4)).toMatchObject({ verdict: 'bottom', top: { q: 4, r: 2 } });
    expect(L.piecesOf(18, 24, 5)).toMatchObject({ verdict: 'none', count: 5 });
    expect(L.splitTex(18, 4, { q: 4, r: 2 })).toBe('18 = 4 \\times 4 + 2');
    expect(L.splitTex(24, 6, { q: 4, r: 0 })).toBe('24 = 6 \\times 4');
  });
  it('its words, one per verdict, clean', () => {
    const ws = [6, 9, 4, 5].map((k) => L.pieceWords(18, 24, k));
    expect(new Set(ws).size).toBe(4);
    expect(ws[0]).toContain('se regroupent par $6$');
    for (const t of ws) expect(typographyErrors(t), t).toEqual([]);
  });
});

describe('the prime factors, struck in pairs', () => {
  it('the tiles of 36/48, then after ÷ 2 and ÷ 6', () => {
    const t0 = L.tilesOf(36, 48, []);
    expect(t0.top.map((t) => t.p)).toEqual([2, 2, 3, 3]);
    expect(t0.bottom.map((t) => t.p)).toEqual([2, 2, 2, 2, 3]);
    expect(L.pairsLeft(t0)).toEqual([2, 3]);
    const t1 = L.tilesOf(36, 48, [2, 6]);
    expect(t1.top.filter((t) => t.struck).map((t) => t.p)).toEqual([2, 2, 3]);
    expect(t1.bottom.filter((t) => t.struck).map((t) => t.p)).toEqual([2, 2, 3]);
    expect(L.pairsLeft(t1)).toEqual([]);
  });
  it('the decomposition with its strokes', () => {
    expect(L.cancelTex(36, 48, [])).toBe(
      '\\dfrac{2 \\times 2 \\times 3 \\times 3}{2 \\times 2 \\times 2 \\times 2 \\times 3}',
    );
    expect(L.cancelTex(36, 48, [12])).toBe(
      '\\dfrac{\\cancel{2} \\times \\cancel{2} \\times \\cancel{3} \\times 3}{\\cancel{2} \\times \\cancel{2} \\times 2 \\times 2 \\times \\cancel{3}} = \\dfrac{3}{4}',
    );
    expect(L.cancelTex(4, 12, [4])).toBe(
      '\\dfrac{\\cancel{2} \\times \\cancel{2}}{\\cancel{2} \\times \\cancel{2} \\times 3} = \\dfrac{1}{3}',
    );
    expect(L.tilesOf(1, 3, []).top).toEqual([]);
    expect(L.cancelTex(1, 3, [])).toBe('\\dfrac{1}{3}');
  });
});

describe('the same quantity, read another way', () => {
  it('percentages and decimals, exact or approached', () => {
    expect(L.percentOf(18, 24)).toMatchObject({ exact: true, tex: '75\\,\\%' });
    expect(L.percentOf(3, 8)).toMatchObject({ exact: true, tex: '37{,}5\\,\\%' });
    expect(L.percentOf(1, 3)).toMatchObject({ exact: false, tex: '33{,}3\\,\\%' });
    expect(L.percentOf(1920, 1080)).toMatchObject({ exact: false, tex: '177{,}8\\,\\%' });
    expect(L.decimalOf(45, 60)).toEqual({ exact: true, tex: '0{,}75' });
    expect(L.decimalOf(3, 8)).toEqual({ exact: true, tex: '0{,}375' });
    expect(L.decimalOf(360, 840)).toEqual({ exact: false, tex: '0{,}429' });
    expect(L.decimalOf(7, 10)).toEqual({ exact: true, tex: '0{,}7' });
  });
  it('the situation said with each writing, agreed in number', () => {
    expect(L.sayOf(L.situationOf('goals'), 3, 4)).toBe(`C’est comme $3$${NB}buts pour $4$${NB}tirs.`);
    expect(L.sayOf(L.situationOf('pizza'), 1, 3)).toBe(`C’est comme $1$${NB}part mangée sur $3$${NB}parts.`);
    expect(L.sayOf(L.situationOf('free'), 3, 4)).toBeNull();
    for (const s of L.SITUATIONS.filter((x) => x.id !== 'free'))
      for (const w of L.writingsOf(s.n, s.d, L.primeRoute(s.n, s.d))) {
        const t = L.sayOf(s, w.n, w.d);
        expect(typographyErrors(t), t).toEqual([]);
      }
  });
  it('the common divisors in words', () => {
    expect(L.commonWords(18, 24)).toContain('\\mathrm{PGCD}(18\\,;\\,24) = 6');
    expect(L.commonWords(3, 4)).toContain('est irréductible');
    for (const t of [L.commonWords(18, 24), L.commonWords(3, 4)]) expect(typographyErrors(t), t).toEqual([]);
  });
  it('the grid of a rectangle, the equal writings of the line', () => {
    expect(L.gridOf(24)).toEqual({ rows: 4, cols: 6 });
    expect(L.gridOf(7)).toEqual({ rows: 1, cols: 7 });
    expect(L.gridOf(1000)).toBeNull();
    expect(L.equalsOf(18, 24, 24)).toEqual({
      list: [
        { n: 3, d: 4 },
        { n: 6, d: 8 },
        { n: 9, d: 12 },
        { n: 12, d: 16 },
        { n: 15, d: 20 },
        { n: 18, d: 24 },
      ],
      last: null,
    });
    expect(L.equalsOf(3, 4, 48).last).toEqual({ n: 36, d: 48 });
    expect(L.equalsOf(3, 4, 48).list).toHaveLength(6);
  });
});

describe('the atelier, drawn', () => {
  it('opens alive on « À moi », 36/48, the strip in view', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="fraction-atelier"');
    expect(html).toContain('data-lab-situation="free"');
    expect(html).toContain('data-lab-n="36"');
    expect(html).toContain('data-lab-d="48"');
    expect(html).toContain('data-lab-k="2"');
    expect(html).toContain('data-lab-pgcd="12"');
    expect(html).toContain('data-lab-irreducible="no"');
    expect(html).toContain('data-lab-drag="piece"');
    expect(html).toContain('data-lab-strip="now"');
    expect(html).toContain('data-lab-verdict="both"');
    expect(html).toContain('data-lab-go="divide"');
    expect(html).toContain('data-lab-step="num+"');
    expect(html).toContain('Au départ, en haut');
    expect((html.match(/data-lab-situation="/g) ?? []).length).toBeGreaterThanOrEqual(12);
    for (const v of ['strip', 'share', 'factors', 'line', 'stairs']) expect(html).toContain(`data-lab-tab="${v}"`);
  });
  it('each view of a situation, part way down its path', () => {
    const base = { sit: 'goals', n0: 18, d0: 24, path: [2], k: 3 };
    const share = draw({ ...base, view: 'share' });
    expect(share).toContain('data-lab-share="18/24"');
    expect(share).toContain('data-lab-share="9/12"');
    expect(share).toContain('data-lab-chip="look:bar"');
    const factors = draw({ ...base, view: 'factors' });
    expect(factors).toContain('data-lab-pairs="3"');
    expect(factors).toContain('data-lab-prime="top:3:1"');
    expect(factors).toContain('\\mathrm{PGCD}');
    const line = draw({ ...base, view: 'line' });
    expect(line).toContain('data-lab-point="0.7500"');
    expect(line).toContain('data-lab-flag="3/4"');
    const stairs = draw({ ...base, view: 'stairs' });
    expect(stairs).toContain('data-lab-stair="mine"');
    expect(stairs).toContain('data-lab-go="take:pgcd"');
    expect(stairs).toMatch(/data-lab-stair="primes" data-steps="2"/);
    expect(stairs).toContain('fa-step is-ground');
    expect(stairs).toContain('fa-step is-open');
    expect(line).toContain('fa-flag__frac');
    expect(stairs).toContain('data-lab-say');
  });
  it('the irreducible end, and a fraction above one', () => {
    const end = draw({ sit: 'goals', n0: 18, d0: 24, path: [6] });
    expect(end).toContain('data-lab-irreducible="yes"');
    expect(end).toContain('irréductible');
    const screen = draw({ sit: 'screen', n0: 1920, d0: 1080, path: [], view: 'line' });
    expect(screen).toContain('data-lab-n="1920"');
    expect(screen).toContain('1\\,920');
    expect(draw({ sit: 'screen', n0: 1920, d0: 1080, path: [], view: 'share' })).toContain(
      'data-lab-share="1920/1080"',
    );
  });
});
