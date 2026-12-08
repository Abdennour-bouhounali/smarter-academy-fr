// « L’atelier des deux carrés »: every situation's numbers (true, in range, a² − b² = (a + b)(a − b)), the cut's poses
// and labels, the board of four products (the slab yard's expansion), the recognised terms, the mental bench, the odd
// numbers — every sentence in French typography — and the atelier drawn in each of its five views, with its hooks.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./squaresAtelier');
const { SquaresAtelier } = await import('./tools/SquaresAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const draw = (state) =>
  renderToString(createElement(SquaresAtelier, { state, setState: () => {} })).replaceAll('<!-- -->', '');
const clean = (t) => expect(typographyErrors(t), t).toEqual([]);

describe('the numbers', () => {
  it('are written the French way inside a formula', () => {
    expect(L.numTex(128)).toBe('128');
    expect(L.numTex(2491)).toBe('2\\,491');
    expect(L.numTex(10000)).toBe('10\\,000');
    expect(L.numTex(99.99)).toBe('99{,}99');
    expect(L.numTex(-4)).toBe('-4');
  });
});

describe('the situations', () => {
  it('at least ten, « À moi » first, each opening one of the five views', () => {
    expect(L.SITUATIONS.length).toBeGreaterThanOrEqual(10);
    expect(L.SITUATIONS[0].id).toBe('free');
    expect(L.SITUATIONS[0].name).toBe('À moi');
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(L.SITUATIONS.length);
    for (const s of L.SITUATIONS) expect(['cut', 'slabs', 'mental', 'odds']).toContain(s.view);
  });
  it('the cut ones: b below a, both on their ranges, the area left equal to the rectangle', () => {
    for (const s of L.SITUATIONS.filter((x) => x.view === 'cut')) {
      const [lo, hi, st] = s.range;
      expect(s.a, s.id).toBeGreaterThanOrEqual(lo);
      expect(s.a, s.id).toBeLessThanOrEqual(hi);
      expect(s.a % st).toBe(0);
      expect(s.b % st).toBe(0);
      expect(s.b).toBeGreaterThan(0);
      expect(s.b).toBeLessThan(s.a);
      expect(L.settleAB(s, s.a, s.b)).toEqual({ a: s.a, b: s.b });
      const say = L.cutSay(s, s.a, s.b);
      clean(say);
      expect(say).toContain(`$${L.numTex(s.a * s.a - s.b * s.b)}$`);
      expect(say).toContain(`$${L.numTex(s.a + s.b)}$`);
      expect(say).toContain(`$${L.numTex(s.a - s.b)}$`);
      expect(s.line.length).toBeLessThanOrEqual(28);
    }
    expect(L.cutSay(L.situationOf('lawn'), 12, 4)).toContain('$128$ m²');
    expect(L.cutSay(L.situationOf('field'), 90, 30)).toContain('$7\\,200$ m²');
  });
  it('the mental ones say the true product; the odd one the true growth', () => {
    for (const s of L.SITUATIONS.filter((x) => x.view === 'mental')) {
      const m = L.mentalOf(s.m, s.d);
      expect(m.res).toBe((s.m - s.d) * (s.m + s.d));
      expect(m.res).toBe(s.m * s.m - s.d * s.d);
      const t = s.say(m.lo, m.hi, m.res);
      clean(t);
      expect(t).toContain(`$${L.numTex(m.res)}$`);
    }
    expect(L.situationOf('shirts').say(19, 21, 399)).toContain('$399$ €');
    expect(L.situationOf('steps').say(99, 101, 9999)).toContain('$99{,}99$ m');
    const g = L.situationOf('grow');
    expect(g.say(g.n, g.g)).toContain('$49$ carreaux de plus');
    for (const s of L.SITUATIONS.filter((x) => x.view === 'slabs')) clean(s.say);
  });
  it('a and b stay in range, b below a', () => {
    const free = L.situationOf('free');
    expect(L.settleAB(free, 20, 3)).toEqual({ a: 12, b: 3 });
    expect(L.settleAB(free, 5, 9)).toEqual({ a: 5, b: 4 });
    expect(L.settleAB(L.situationOf('field'), 94, 3)).toEqual({ a: 90, b: 10 });
    expect(L.rangesOf(free, 7).b).toEqual([1, 6, 1]);
  });
});

describe('« Couper, recoller »', () => {
  it('the band starts under the big rectangle and ends beside it, turned', () => {
    const s = L.poseOf(12, 4, 0);
    expect(s).toEqual({ cx: 4, cy: 10, w: 8, h: 4, angle: 0 });
    const e = L.poseOf(12, 4, 100);
    expect(e.angle).toBe(90);
    expect(e.cx).toBe(14);
    expect(e.cy).toBe(4);
    // turned, it fills x 12 → 16, y 0 → 8: the rectangle (a + b) by (a − b)
    const xs = L.cornersOf(e).map(([x]) => Math.round(x * 1e9) / 1e9 + 0);
    const ys = L.cornersOf(e).map(([, y]) => Math.round(y * 1e9) / 1e9 + 0);
    expect([Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]).toEqual([12, 16, 0, 8]);
    expect(L.poseOf(12, 4, 50)).toMatchObject({ cx: 16, cy: 10, angle: 0 });
  });
  it('every moment of the move fits the box the drawing is scaled on', () => {
    for (const [a, b] of [
      [12, 4],
      [10, 1],
      [10, 9],
      [2, 1],
      [120, 110],
    ]) {
      const ext = L.extentOf(a, b);
      expect(ext.x0).toBeLessThanOrEqual(0);
      expect(ext.x1).toBeGreaterThanOrEqual(a + b);
      for (let p = 0; p <= 100; p += 5)
        for (const [x, y] of L.cornersOf(L.poseOf(a, b, p))) {
          expect(x).toBeGreaterThanOrEqual(ext.x0 - 0.2);
          expect(x).toBeLessThanOrEqual(ext.x1 + 0.2);
          expect(y).toBeGreaterThanOrEqual(ext.y0 - 0.2);
          expect(y).toBeLessThanOrEqual(ext.y1 + 0.2);
        }
    }
  });
  it('the phases, their labels and their words', () => {
    expect([
      L.phaseOf(0, 0),
      L.phaseOf(1, 0),
      L.phaseOf(2, 0),
      L.phaseOf(2, 30),
      L.phaseOf(2, 70),
      L.phaseOf(2, 100),
    ]).toEqual(['whole', 'hole', 'split', 'slide', 'turn', 'done']);
    const ids = (cut, p) => L.cutLabels(12, 4, cut, p, false).map((l) => `${l.id}=${l.tex}`);
    expect(ids(0, 0)).toEqual(['top=12', 'left=12', 'hole=4', 'hole-side=4']);
    expect(ids(2, 30).map((t) => t.split('=')[0])).not.toContain('hole-side');
    expect(ids(2, 0)).toEqual([
      'top=12',
      'left=8',
      'hole=4',
      'hole-side=4',
      'band-w=8',
      'band-h=4',
      'in-top=12 \\times 8',
      'in-band=4 \\times 8',
    ]);
    expect(ids(2, 100)).toContain('top=16');
    expect(ids(2, 100)).toContain('left=8');
    expect(L.cutLabels(12, 4, 2, 100, true).map((l) => l.tex)).toContain('a + b');
    for (const cut of [0, 1, 2])
      for (const p of [0, 30, 70, 100]) for (const letters of [false, true]) clean(L.cutWords(12, 4, cut, p, letters));
    expect(L.cutWords(12, 4, 2, 100, false)).toContain('$16 \\times 8 = 128$');
    expect(L.cutWords(12, 4, 1, 0, false)).toContain('$144 - 16 = 128$');
  });
  it('the formula line follows a and b, or stays in letters', () => {
    expect(L.cutFormula(12, 4, false)[1]).toBe('(12 + 4)(12 - 4) = 12^2 - 4^2 = 16 \\times 8 = 128');
    expect(L.cutFormula(90, 30, false)[1]).toContain('= 7\\,200');
    expect(L.cutFormula(7, 3, true)).toEqual(['(a + b)(a - b) = a^2 - b^2']);
    expect(L.gridStep(12)).toBe(1);
    expect(L.gridStep(90)).toBe(10);
  });
});

describe('« Les dalles »', () => {
  it('the four products and the result, as the slab yard expands them', () => {
    const bd = L.boardOf(2, 5, 'diff');
    expect(bd.product).toBe('(2x + 5)(2x - 5)');
    expect(bd.cells.map((c) => c.n)).toEqual([4, -10, 10, -25]);
    expect(bd.four).toBe('4x^2 - 10x + 10x - 25');
    expect(bd.resultTex).toBe('4x^2 - 25');
    expect(bd.cancel).toBe(true);
    const sq = L.boardOf(1, 2, 'plus');
    expect(sq.product).toBe('(x + 2)^2');
    expect(sq.resultTex).toBe('x^2 + 4x + 4');
    expect(sq.cancel).toBe(false);
    expect(L.boardOf(3, 4, 'minus').resultTex).toBe('9x^2 - 24x + 16');
  });
  it('every product, every value: the result is the product, for any x', () => {
    for (const form of Object.keys(L.FORMS))
      for (let k = 1; k <= 3; k += 1)
        for (let c = 1; c <= 6; c += 1)
          for (const x of [-5, -1, 0, 2, 9]) {
            const chk = L.slabCheck(k, c, form, x);
            expect(chk.same, `${form} ${k} ${c} ${x}`).toBe(true);
            const [c2, c1, c0] = L.boardOf(k, c, form).result;
            const [s1, s2] = L.FORMS[form];
            expect(c2 * x * x + c1 * x + c0 + 0).toBe((k * x + s1 * c) * (k * x + s2 * c) + 0);
          }
    expect(L.slabCheck(2, 5, 'diff', 3)).toMatchObject({
      left: '(2 \\times 3 + 5)(2 \\times 3 - 5) = 11 \\times 1 = 11',
      right: '4 \\times 3^2 - 25 = 11',
    });
  });
  it('the steps lay the cells in each direction; the lines and the words are clean', () => {
    expect(L.cellsShown('dev', 0)).toEqual([]);
    expect(L.cellsShown('dev', 2)).toEqual(['sq', 'r', 'l']);
    expect(L.cellsShown('fac', 1)).toEqual(['sq', 'u']);
    expect(L.sidesShown('fac', 1)).toBe(false);
    expect(L.sidesShown('fac', 2)).toBe(true);
    expect(L.lineOf(2, 5, 'diff', 'dev', 4)).toBe(
      '(2x + 5)(2x - 5) = 4x^2 \\cancel{- 10x} \\cancel{+ 10x} - 25 = 4x^2 - 25',
    );
    expect(L.lineOf(1, 3, 'diff', 'fac', 1)).toBe('x^2 - 9 = x^2 - 3^2');
    expect(L.lineOf(1, 2, 'plus', 'fac', 4)).toBe('x^2 + 4x + 4 = (x + 2)^2');
    expect(L.slabFormula(1, 3, 'diff', 'fac')).toBe('x^2 - 9 = (x + 3)(x - 3)');
    for (const form of Object.keys(L.FORMS))
      for (const dir of ['dev', 'fac'])
        for (let st = 0; st <= L.LAST_STEP; st += 1) {
          clean(L.slabWords(2, 5, form, dir, st));
          expect(L.lineOf(2, 5, form, dir, st)).not.toMatch(/undefined|NaN/);
        }
    expect(L.slabWords(2, 5, 'diff', 'dev', 4)).toContain('s’annulent');
    expect(L.slabWords(1, 2, 'plus', 'dev', 4)).toContain('s’ajoutent');
  });
});

describe('« Reconnaître »', () => {
  it('a term is the square of a term, or it is not', () => {
    expect(L.rootOf(L.termOf('4x2')).tex).toBe('2x');
    expect(L.rootOf(L.termOf('x2')).tex).toBe('x');
    expect(L.rootOf(L.termOf('100')).tex).toBe('10');
    expect(L.rootOf(L.termOf('2x2'))).toBe(null);
    expect(L.rootOf(L.termOf('x'))).toBe(null);
    expect(L.rootOf(L.termOf('7'))).toBe(null);
    expect(L.rectOf(12)).toEqual([3, 4]);
    expect(L.rectOf(7)).toEqual([1, 7]);
  });
  it('two squares and a − are a product; a + or a term that is not a square are not', () => {
    const d = L.spotOf('4x2', '-', '9', false);
    expect(d.kind).toBe('diff');
    expect(d.chain).toBe('4x^2 - 9 = (2x)^2 - 3^2 = (2x + 3)(2x - 3)');
    expect(L.spotOf('x2', '-', '1', true).chain).toBe('1 - x^2 = 1^2 - x^2 = (1 + x)(1 - x)');
    expect(L.spotOf('x2', '+', '9', false).kind).toBe('sum');
    expect(L.spotOf('x2', '-', '7', false).kind).toBe('notsq');
    expect(L.spotOf('2x2', '-', '9', false).kind).toBe('notsq');
    expect(L.spotKey('4x2', '-', '9', true)).toBe('9-4x2');
    for (const a of L.TERMS_X)
      for (const b of L.TERMS_N)
        for (const sg of ['-', '+'])
          for (const swap of [false, true]) for (const t of L.spotOf(a.id, sg, b.id, swap).words) clean(t);
  });
  it('a word never judges', () => {
    for (const a of L.TERMS_X)
      for (const b of L.TERMS_N)
        for (const t of L.spotOf(a.id, '+', b.id, false).words) expect(t).not.toMatch(/faux|erreur|bravo|gagn/i);
  });
});

describe('« Calcul mental » and « Les impairs »', () => {
  it('two numbers around a middle: the square of the middle minus the square of the gap', () => {
    for (const q of L.PAIRS) {
      const m = L.mentalOf(q.m, q.d);
      expect(q.id).toBe(`${m.lo}x${m.hi}`);
      expect(m.res).toBe(m.lo * m.hi);
    }
    expect(L.mentalOf(50, 3).lines).toEqual([
      '47 \\times 53',
      '= (50 - 3)(50 + 3)',
      '= 50^2 - 3^2',
      '= 2\\,500 - 9',
      '= 2\\,491',
    ]);
    expect(L.mentalOf(50, 3).other).toBe('47 \\times 53 = 47 \\times 50 + 47 \\times 3 = 2\\,350 + 141 = 2\\,491');
    for (const q of L.SQUARE_PAIRS) expect(L.squaresOf(q.sa, q.sb).res).toBe((q.sa + q.sb) * (q.sa - q.sb));
    expect(L.mentalFormula('sq', 0, 0, 25, 24)).toBe('25^2 - 24^2 = (25 + 24)(25 - 24) = 49 \\times 1 = 49');
    expect(L.lineTicks(50, 3)).toHaveLength(21);
    expect(
      L.lineTicks(50, 3)
        .filter((t) => t.major)
        .map((t) => t.v),
    ).toEqual([40, 45, 47, 50, 53, 55, 60]);
  });
  it('the band of the big square unfolds into a bar g by 2n − g, no two cells on one place', () => {
    for (const g of [1, 2])
      for (const n of [g + 1, 6, 25]) {
        const shut = L.oddCells(n, g, false);
        const open = L.oddCells(n, g, true);
        const band = open.filter((c) => c.band);
        expect(band).toHaveLength(n * n - (n - g) ** 2);
        expect(new Set(open.map((c) => `${c.i},${c.j}`)).size).toBe(n * n);
        expect(new Set(shut.map((c) => `${c.i},${c.j}`)).size).toBe(n * n);
        // open: the band lies in the last g rows, from column 0 to 2n − g − 1
        for (const c of band) {
          expect(c.i).toBeGreaterThanOrEqual(n - g);
          expect(c.i).toBeLessThan(n);
          expect(c.j).toBeLessThan(2 * n - g);
        }
        expect(L.oddOf(n, g).res).toBe((2 * n - g) * g);
        expect(L.cellSize(n, g, 540, 290) * (2 * n - g)).toBeLessThanOrEqual(540);
      }
    expect(L.oddSum(4)).toBe('1 + 3 + 5 + 7 = 16 = 4^2');
    expect(L.oddSum(25)).toBe('1 + 3 + 5 + \\dots + 49 = 625 = 25^2');
    expect(L.oddRows(6, 1).map((r) => r.tex)).toContain('6^2 - 5^2 = 11');
    for (const open of [false, true]) clean(L.oddWords(6, 1, open));
  });
});

describe('the atelier drawn', () => {
  it('opens alive on the lawn: the band turned into the rectangle, the formula with its numbers', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="squares-atelier"');
    expect(html).toContain('data-lab-situation="lawn"');
    expect(html).toContain('data-lab-view="cut"');
    expect(html).toContain('data-lab-phase="done"');
    expect(html).toContain('data-lab-a="12"');
    expect(html).toContain('data-lab-b="4"');
    expect(html).toContain('data-lab-stage="idle"');
    for (const v of ['cut', 'slabs', 'spot', 'mental', 'odds']) expect(html).toContain(`data-lab-tab="${v}"`);
    // the five tabs hold on one line: short labels
    for (const t of ['>Couper<', '>Dalles<', '>Reconnaître<', '>De tête<', '>Impairs<']) expect(html).toContain(t);
    for (const g of ['cut', 'split', 'slide', 'turn', 'replay', 'reset']) expect(html).toContain(`data-lab-go="${g}"`);
    for (const s of L.SITUATIONS) expect(html).toContain(`data-lab-situation="${s.id}"`);
    expect(html).toContain('data-lab-drag="band"');
    expect(html).toContain('data-lab-slider="p"');
    expect(html).toContain('data-lab-slider="a"');
    expect(html).toContain('data-lab-chip="write:let"');
    expect(html).toContain('data-lab-label="top"');
    expect(html).toContain('data-lab-areas');
    expect(html).toContain('data-lab-say');
    expect(html).not.toMatch(/\$[^<]*\$/); // every formula went through KaTeX
  });
  it('the cut at each phase, in letters too', () => {
    expect(draw({ cut: 0, p: 0 })).toContain('data-lab-phase="whole"');
    const split = draw({ cut: 2, p: 0 });
    expect(split).toContain('data-lab-label="band-w"');
    expect(split).toContain('sq-fig__cutline');
    expect(draw({ cut: 2, p: 70 })).toContain('data-lab-p="70"');
    // back on the cut from another view's situation: the last cut situation keeps its ranges and its sentence
    const back = draw({ sit: 'shirts', cutFrom: 'field', a: 90, b: 30 });
    expect(back).toContain('max="120"');
    expect(back).toContain('Longueurs en mètres');
    expect(back).toContain('parcelle carrée');
    const letters = draw({ letters: true });
    expect(letters).toContain('data-lab-letters="on"');
    expect(letters).not.toContain('12 \\times');
  });
  it('the slabs: the board at its step, in both directions, a number to check', () => {
    const dev = draw({ view: 'slabs', k: 2, c: 5, form: 'diff', dir: 'dev', st: 4 });
    expect(dev).toContain('data-lab-view="slabs"');
    expect(dev).toContain('data-lab-product="diff:2:5"');
    expect(dev).toContain('data-lab-cell="r:-10"');
    expect(dev).toContain('is-gone');
    expect(dev).toContain('data-lab-check="11"');
    expect(dev).toContain('data-lab-go="next"');
    expect(dev).toContain('data-lab-st="4"');
    const fac = draw({ view: 'slabs', k: 1, c: 3, form: 'diff', dir: 'fac', st: 1 });
    expect(fac).toContain('data-lab-cell="sq:1"');
    expect(fac).toContain('data-lab-cell="r:off"');
    expect(draw({ view: 'slabs', form: 'plus', st: 4 })).toContain('is-merge');
    expect(dev).not.toMatch(/\$[^<]*\$/);
  });
  it('spot: two squares and a −, then a +, then a term that is not a square', () => {
    const d = draw({ view: 'spot' });
    expect(d).toContain('data-lab-spot="diff"');
    expect(d).toContain('data-lab-expr="4x2-9"');
    expect(d).toContain('data-lab-term="first:4x2:square"');
    expect(d).toContain('data-lab-chip="t1:2x2"');
    expect(d).toContain('data-lab-go="mix"');
    expect(draw({ view: 'spot', sg: '+' })).toContain('data-lab-bench="sum"');
    const n = draw({ view: 'spot', t2: '7' });
    expect(n).toContain('data-lab-term="second:7:not"');
    expect(n).toContain('n’est le carré d’aucun nombre entier');
  });
  it('mental: a product around a middle, then two squares', () => {
    const p = draw({ view: 'mental', sit: 'mosaic', m: 50, d: 3 });
    expect(p).toContain('data-lab-mental="47x53"');
    expect(p).toContain('data-lab-result="2491"');
    expect(p).toContain('data-lab-nline="47:50:53"');
    expect(p).toContain('data-lab-chip="pair:47x53"');
    expect(p).toContain('Chloé');
    const q = draw({ view: 'mental', mm: 'sq', sa: 25, sb: 24 });
    expect(q).toContain('data-lab-result="49"');
    expect(q).toContain('data-lab-chip="pair:25-24"');
  });
  it('odds: the square and its band, shut then open', () => {
    const o = draw({ view: 'odds', n: 6, g: 1 });
    expect(o).toContain('data-lab-n="6:1"');
    expect(o).toContain('data-lab-odds="6:1:shut"');
    expect(o).toContain('data-lab-go="unfold"');
    expect(o).toContain('data-lab-sum');
    expect(draw({ view: 'odds', n: 6, g: 2, open: true })).toContain('data-lab-open="on"');
  });
});
