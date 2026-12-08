// « L’atelier des parenthèses »: the slab table, the minus walking into a bracket, the rectangle cut in four, the number
// test, mental calculation — every computed value and writing, every situation's data (true, consistent), the words and
// their French typography — and the atelier drawn in each view, with its hooks.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./expandAtelier');
const { ExpandAtelier } = await import('./tools/ExpandAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');
const { valueAt } = await import('../../gameworld/slabYard/engine/poly');

const draw = (state, lessonCode) =>
  renderToString(createElement(ExpandAtelier, { state, setState: () => {}, lessonCode })).replaceAll('<!-- -->', '');
const ids = (list) => list.map((o, i) => ({ ...o, id: `s${i}` }));
const NBSP = ' ';

describe('writing', () => {
  it('a polynomial and a value put in the place of x', () => {
    expect(L.polyTex([1, 5, 6])).toBe('x^{2} + 5x + 6');
    expect(L.polyTex([0, -1, 0])).toBe('-x');
    expect(L.polyTex([0, 0, 0])).toBe('0');
    expect(L.signTex(3)).toBe('+3');
    expect(L.signTex(-2)).toBe('-2');
    expect(L.polySub([1, 5, 6], 4)).toBe('4^2 + 5 \\times 4 + 6');
    expect(L.polySub([1, -1, 0], -2)).toBe('(-2)^2 - (-2)');
    expect(L.polySub([0, -1, 3], -2)).toBe('-(-2) + 3');
    expect(L.polySub([0, 1, 3], 2.5)).toBe('2{,}5 + 3');
    expect(L.polySub([0, 0, 0], 3)).toBe('0');
    expect(L.polySub([0, 1, 2], -10)).toBe('-10 + 2');
  });
  it('the arrows of an editor stay in range and jump over 0 where 0 means nothing', () => {
    expect(L.nudge(1, -1, L.RANGES.k)).toBe(-1);
    expect(L.nudge(-1, 1, L.RANGES.k)).toBe(1);
    expect(L.nudge(3, 1, L.RANGES.k)).toBe(3);
    expect(L.nudge(0, -1, L.RANGES.a)).toBe(0);
    expect(L.nudge(0, 1, L.RANGES.p0)).toBe(1);
    expect(L.nudge(0, 1, L.RANGES.p1)).toBe(1);
  });
});

describe('the slab table', () => {
  const S = (k, neg = false) => ({ k, neg });
  it('writes the table in the order it lies, and reduced', () => {
    const t = [...L.bracketSlabs(5, 4), ...L.bracketSlabs(2, 1, -1)];
    expect(L.writtenTex(t)).toBe('5x + 4 - 2x - 1');
    expect(L.reducedTex(t)).toBe('3x + 3');
    expect(L.writtenTex([S('strip'), S('unit'), S('strip')])).toBe('x + 1 + x');
    expect(L.writtenTex([])).toBe('0');
    expect(L.slabTex(S('sq', true))).toBe('-x^{2}');
    expect(L.slabTex(S('unit'))).toBe('1');
  });
  it('the opposite of a bracket turns every slab over', () => {
    expect(L.bracketSlabs(3, -2, -1)).toEqual([
      S('strip', true),
      S('strip', true),
      S('strip', true),
      S('unit'),
      S('unit'),
    ]);
    expect(L.reducedTex(L.bracketSlabs(3, -2, -1))).toBe('-3x + 2');
    expect(L.reducedTex(L.slabsOfPoly([1, 2, -3]))).toBe('x^{2} + 2x - 3');
  });
  it('pairs: the same kind, opposite signs; a table and its opposite cancel to nothing', () => {
    expect(L.cancels(S('strip'), S('strip', true))).toBe(true);
    expect(L.cancels(S('strip'), S('unit', true))).toBe(false);
    expect(L.cancels(S('unit'), S('unit'))).toBe(false);
    expect(L.cancels(S('unit'), null)).toBe(false);
    const t = ids([...L.slabsOfPoly([1, 2, -3]), ...L.slabsOfPoly([-1, -2, 3])]);
    const p = L.pairIds(t);
    expect(p).toHaveLength(6);
    const gone = p.flat();
    expect(t.filter((o) => !gone.includes(o.id))).toEqual([]);
    const r = ids([...L.bracketSlabs(5, 4), ...L.bracketSlabs(2, 1, -1)]);
    expect(L.pairIds(r)).toHaveLength(3);
    const left = r.filter((o) => !L.pairIds(r).flat().includes(o.id));
    expect(L.reducedTex(left)).toBe(L.reducedTex(r));
  });
  it('moves, shifts and sorts slabs', () => {
    const t = ids([S('unit'), S('strip'), S('sq', true), S('sq')]);
    expect(L.moveSlab(t, 's0', null).map((o) => o.id)).toEqual(['s1', 's2', 's3', 's0']);
    expect(L.moveSlab(t, 's3', 's1').map((o) => o.id)).toEqual(['s0', 's3', 's1', 's2']);
    expect(L.shiftSlab(t, 's1', -1).map((o) => o.id)).toEqual(['s1', 's0', 's2', 's3']);
    expect(L.shiftSlab(t, 's0', -1)).toBe(t);
    expect(L.sortSlabs(t).map((o) => o.id)).toEqual(['s3', 's2', 's1', 's0']);
  });
  it('says what is on it', () => {
    const w = L.tableWords(ids([...L.bracketSlabs(5, 4), ...L.bracketSlabs(2, 1, -1)]));
    expect(w[0]).toBe(`Dalles $x$${NBSP}: $5$ à poser, $2$ à retirer.`);
    expect(w.at(-1)).toContain('$3$ paires peuvent s’annuler');
    expect(L.tableWords([]).join(' ')).toContain('vide');
    expect(L.tableWords(ids([S('unit')])).at(-1)).toContain('réduite');
  });
});

describe('the minus in front of a bracket', () => {
  const mp = { p1: 5, p0: 4, k: -3, b1: 1, b0: -2 };
  it('writes, opens and reduces', () => {
    expect(L.minusTex(mp)).toBe('5x + 4 - 3(x - 2)');
    expect(L.minusTex({ p1: 0, p0: 0, k: -1, b1: 3, b0: -2 })).toBe('-(3x - 2)');
    expect(L.minusTex({ p1: 0, p0: 0, k: 3, b1: 1, b0: -4 })).toBe('3(x - 4)');
    expect(L.minusTex({ p1: 4, p0: 9, k: -1, b1: 1, b0: 3 })).toBe('4x + 9 - (x + 3)');
    expect(L.minusOpen(mp)).toBe('5x + 4 - 3x + 6');
    expect(L.minusReduced(mp)).toBe('2x + 10');
    expect(L.minusReduced({ p1: 0, p0: 0, k: -1, b1: 3, b0: -2 })).toBe('-3x + 2');
    expect(L.minusProducts(mp)).toEqual([
      { tex: '-3 \\times x', res: '-3x' },
      { tex: '-3 \\times (-2)', res: '6' },
    ]);
    expect(L.minusProducts({ ...mp, b1: -2 })[0].tex).toBe('-3 \\times (-2x)');
    expect(L.bracketTerms(mp)).toEqual(['x', '-2']);
  });
  it('the formula line follows the stages', () => {
    expect(L.minusFormula(mp, 0)).toBe('5x + 4 - 3(x - 2)');
    expect(L.minusFormula(mp, 3)).toBe('5x + 4 - 3(x - 2) = 5x + 4 - 3x + 6');
    expect(L.minusFormula(mp, 4)).toBe('5x + 4 - 3(x - 2) = 5x + 4 - 3x + 6 = 2x + 10');
    const lone = { p1: 0, p0: 0, k: -1, b1: 3, b0: -2 };
    expect(L.minusFormula(lone, 4)).toBe('-(3x - 2) = -3x + 2');
    expect(L.minusWords(mp, 4)).toHaveLength(5);
    expect(L.minusWords(mp, 3)[3]).toContain('changé de signe');
    expect(L.minusWords({ ...mp, k: 2 }, 3)[3]).toContain('n’ont pas changé');
  });
  it('the slabs: |k| lots, turned over once a negative factor is in, then what is left', () => {
    const r0 = L.minusRows(mp, 0);
    expect(r0.lots).toHaveLength(3);
    expect(r0.lots[0]).toEqual(L.bracketSlabs(1, -2));
    expect(r0.after).toBeNull();
    const r4 = L.minusRows(mp, 4);
    expect(r4.lots[0]).toEqual(L.bracketSlabs(1, -2, -1));
    expect(L.reducedTex(r4.after)).toBe('2x + 10');
    expect(L.reducedTex([...r4.before, ...r4.lots.flat()])).toBe('2x + 10');
  });
  it('every value of its ranges stays readable: one line of slabs at most 40', () => {
    const R = L.RANGES;
    for (let p1 = R.p1.min; p1 <= R.p1.max; p1 += 5)
      for (let p0 = R.p0.min; p0 <= R.p0.max; p0 += 9)
        for (const k of [-3, -1, 1, 3])
          for (const b1 of [-3, 3])
            for (const b0 of [-5, 5]) {
              const r = L.minusRows({ p1, p0, k, b1, b0 }, 4);
              expect(r.after.length).toBeLessThanOrEqual(40);
              expect(r.lots.flat().length).toBeLessThanOrEqual(24);
            }
  });
});

describe('the rectangle', () => {
  const rs = { a: 1, b: 3, c: 1, d: 2 };
  it('cut in four, filled in order, then reduced', () => {
    expect(L.rectTex(rs)).toBe('(x + 3)(x + 2)');
    expect(L.rectTex({ a: 0, b: -3, c: 1, d: -2 })).toBe('-3(x - 2)');
    expect(L.rectCells(rs).map((o) => o.tex)).toEqual(['x^{2}', '2x', '3x', '6']);
    expect(L.rectCells(rs).map((o) => o.kind)).toEqual(['sq', 'strip', 'strip', 'unit']);
    expect(L.rectCells(rs)[3].prod).toBe('3 \\times 2');
    expect(L.rectExpanded(rs)).toBe('x^{2} + 2x + 3x + 6');
    expect(L.rectReduced(rs)).toBe('x^{2} + 5x + 6');
    expect(L.likeCells(rs)).toEqual([1, 2]);
    expect(L.rectLast(rs)).toBe(5);
    expect(L.rectFormula(rs, 0)).toBe('(x + 3)(x + 2)');
    expect(L.rectFormula(rs, 2)).toBe('(x + 3)(x + 2) = x^{2} + 2x + \\ldots');
    expect(L.rectFormula(rs, 5)).toBe('(x + 3)(x + 2) = x^{2} + 2x + 3x + 6 = x^{2} + 5x + 6');
  });
  it('with negative sides: the signs of the cells', () => {
    const neg = { a: 2, b: -1, c: 1, d: -1 };
    expect(L.rectCells(neg).map((o) => o.tex)).toEqual(['2x^{2}', '-2x', '-x', '1']);
    expect(L.rectCells(neg).map((o) => o.neg)).toEqual([false, true, true, false]);
    expect(L.rectCells(neg)[1].prod).toBe('2x \\times (-1)');
    expect(L.rectReduced(neg)).toBe('2x^{2} - 3x + 1');
  });
  it('simple distributivity is the rectangle cut in two', () => {
    const one = { a: 0, b: 3, c: 1, d: -2 };
    expect(L.rectCells(one)).toHaveLength(2);
    expect(L.rectFormula(one, 3)).toBe('3(x - 2) = 3x - 6');
    expect(L.rectSides(one).cols).toHaveLength(1);
  });
  it('the factored and the expanded forms give the same number for every x tried', () => {
    for (const a of [0, 1, 3])
      for (const b of [-9, -1, 4])
        for (const c of [1, 3])
          for (const d of [-9, 2])
            for (const x of [-10, -2.5, 0, 1, 7]) {
              const r = { a, b, c, d };
              const [w, h] = L.sidesAt(r, x);
              expect(valueAt(L.rectCoef(r), x)).toBeCloseTo(w * h, 9);
            }
  });
  it('lays out its parts: proportional, a thin part never under the minimum', () => {
    const g = L.gridLayout([10, 1], [10, 2], 440, 300);
    expect(g.ws[1]).toBe(30);
    expect(g.ws[0] + g.ws[1]).toBeLessThanOrEqual(440.001);
    expect(g.hs[0] + g.hs[1]).toBeLessThanOrEqual(300.001);
    expect(g.xs).toEqual([0, g.ws[0]]);
    expect(g.exact).toBe(false);
    const big = L.gridLayout([20, 3], [10, 2], 460, 300);
    expect(big.exact).toBe(true);
    expect(big.ws[0] / big.ws[1]).toBeCloseTo(20 / 3, 6);
    expect(L.drawnX(40)).toBe(10);
    expect(L.drawnX(4)).toBe(4);
  });
});

describe('the number test', () => {
  const rs = { a: 1, b: 3, c: 1, d: 2 };
  const mp = { p1: 5, p0: 4, k: -3, b1: 1, b0: -2 };
  it('the two forms agree for every x; the other writing does not', () => {
    for (const src of ['rect', 'minus']) {
      const f = L.formsOf(src, rs, mp);
      expect(f.map((o) => o.id)).toEqual(['fact', 'dev', 'trap']);
      for (let x = -10; x <= 10; x += 0.5) expect(L.verdict(f, x).same).toBe(true);
      expect(L.verdict(f, 4).trap).toBe(false);
    }
    const f = L.formsOf('rect', rs, mp);
    expect(f[0].sub(4)).toBe('(4 + 3) \\times (4 + 2)');
    expect(f[0].at(4)).toBe(42);
    expect(f[1].sub(4)).toBe('4^2 + 5 \\times 4 + 6');
    expect(f[2].tex).toBe('x^{2} + 6');
    expect(f[2].at(4)).toBe(22);
    const m = L.formsOf('minus', rs, mp);
    expect(m[0].sub(2)).toBe('5 \\times 2 + 4 - 3 \\times (2 - 2)');
    expect(m[0].at(2)).toBe(14);
    expect(m[2].tex).toBe('2x + 2');
    expect(L.formsOf('minus', rs, { p1: 0, p0: 0, k: -1, b1: 3, b0: -2 })[0].sub(-1)).toBe('-(3 \\times (-1) - 2)');
    expect(L.formsOf('rect', { a: 0, b: 3, c: 1, d: -2 }, mp)[0].sub(5)).toBe('3 \\times (5 - 2)');
  });
  it('(x + 2)(x − 2): the « two areas only » writing is no trap there', () => {
    const f = L.formsOf('rect', { a: 1, b: 2, c: 1, d: -2 }, mp);
    for (const x of [-3, 0, 5]) expect(L.verdict(f, x)).toEqual({ same: true, trap: true });
  });
  it('remembers twelve tries at most, each once, the latest last', () => {
    let t = [];
    for (let x = 0; x < 14; x += 1) t = L.addTry(t, x);
    expect(t).toHaveLength(12);
    expect(t[0]).toBe(2);
    expect(L.addTry(t, 5).at(-1)).toBe(5);
    expect(L.addTry(t, 5)).toHaveLength(12);
    expect(L.barMax(L.formsOf('rect', rs, mp))).toBe(156);
  });
  it('says what the columns show', () => {
    const f = L.formsOf('rect', rs, mp);
    expect(L.testWords(f, 4, false)).toEqual([`Pour $x = 4$, les deux colonnes donnent $42$${NBSP}: le même nombre.`]);
    expect(L.testWords(f, 4, true)[1]).toBe(`L’autre écriture donne $22$${NBSP}: un autre nombre.`);
    expect(L.testWords(f, 0, true)[1]).toContain('aussi');
  });
});

describe('mental calculation', () => {
  it('cuts a number in tens and units, or near the next ten', () => {
    expect(L.splitOf(23, 'plus')).toEqual([20, 3]);
    expect(L.splitOf(19, 'near')).toEqual([20, -1]);
    expect(L.splitOf(23, 'near')).toEqual([20, 3]);
    expect(L.splitOf(40, 'near')).toEqual([40]);
  });
  it('23 × 12 and 19 × 21, cell by cell', () => {
    const a = { m: 23, n: 12, mode: 'plus' };
    expect(L.mentalCells(a).map((o) => o.value)).toEqual([200, 40, 30, 6]);
    expect(L.mentalFormula(a, 5)).toBe('23 \\times 12 = (20 + 3)(10 + 2) = 200 + 40 + 30 + 6 = 276');
    expect(L.mentalFormula(a, 1)).toBe('23 \\times 12 = (20 + 3)(10 + 2) = 200 + \\ldots');
    const b = { m: 19, n: 21, mode: 'near' };
    expect(L.mentalFormula(b, 9)).toBe('19 \\times 21 = (20 - 1)(20 + 1) = 400 + 20 - 20 - 1 = 399');
    expect(L.mentalFormula({ m: 40, n: 30, mode: 'plus' }, 9)).toBe('40 \\times 30 = 1\\,200');
    expect(L.mentalFormula({ m: 40, n: 23, mode: 'plus' }, 9)).toBe(
      '40 \\times 23 = 40 \\times (20 + 3) = 800 + 120 = 920',
    );
    expect(L.mentalFormula({ m: 99, n: 99, mode: 'near' }, 9)).toContain('= 9\\,801');
    for (let m = 11; m <= 99; m += 7)
      for (const mode of ['plus', 'near'])
        expect(L.mentalCells({ m, n: 47, mode }).reduce((t, o) => t + o.value, 0)).toBe(m * 47);
  });
});

describe('the situations', () => {
  it('« À moi » first, then at least ten real ones, each id once, each view reached', () => {
    expect(L.SITUATIONS[0].id).toBe('free');
    expect(L.SITUATIONS.length).toBeGreaterThanOrEqual(11);
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(L.SITUATIONS.length);
    for (const v of ['table', 'minus', 'rect', 'mental']) expect(L.SITUATIONS.some((s) => s.view === v)).toBe(true);
    expect(L.situationOf('nope').id).toBe('free');
  });
  it('every situation stays inside its editors’ ranges and its x on its grid', () => {
    const inRange = (key, v) => {
      const r = L.RANGES[key];
      expect(v, key).toBeGreaterThanOrEqual(r.min);
      expect(v, key).toBeLessThanOrEqual(r.max);
      if (r.skip0) expect(v, key).not.toBe(0);
    };
    for (const s of L.SITUATIONS) {
      if (s.mp) Object.entries(s.mp).forEach(([k, v]) => inRange(k, v));
      if (s.rs) {
        Object.entries(s.rs).forEach(([k, v]) => inRange(k, v));
        expect(L.onGrid(s.x0, s.x), s.id).toBe(s.x0);
        const [w, h] = L.sidesAt(s.rs, s.x[0]);
        expect(w > 0 && h > 0, s.id).toBe(true);
      }
      if (s.mn) {
        inRange('m', s.mn.m);
        inRange('n', s.mn.n);
      }
      if (s.slabs) expect(s.slabs.length).toBeLessThanOrEqual(L.MAX_SLABS);
    }
  });
  it('the true numbers of each story', () => {
    const say = (id, x) => {
      const s = L.situationOf(id);
      return s.say(s.rs ?? s.mp ?? s.mn, x ?? s.x0);
    };
    expect(say('jardin')).toBe(`Pour $x = 5$, le jardin mesure $8$${NBSP}m sur $7$${NBSP}m${NBSP}: $56$${NBSP}m².`);
    expect(say('affiche')).toContain('$1\\,482$');
    expect(say('ecran')).toContain('$6$ cm sur $13$ cm');
    expect(say('terrain')).toContain('$34$ m sur $17$ m');
    expect(say('piscine')).toContain('$60$ m²');
    expect(say('terrasse')).toContain('$36$ m²');
    expect(say('champ')).toContain('$1\\,330$');
    expect(say('cadre')).toContain('$196$');
    expect(say('bons')).toContain('$3 \\times 7 = 21$');
    expect(say('snack')).toContain('il reste $30$');
    expect(say('meteo')).toContain('il fait $7$');
    expect(say('colis')).toContain('il te coûte $21$');
    expect(say('remise')).toContain('= 63$');
    expect(say('cinema')).toContain('$276$');
    expect(say('gradins')).toContain('$399$');
    expect(say('cour')).toContain('$896$');
    expect(L.rectRange('jardin')).toEqual([2, 12, 1]);
    expect(L.rectRange('snack')).toEqual(L.FREE.rect.x);
    expect(L.freeRectSay({ a: 1, b: -2, c: 1, d: 3 }, 4)).toContain('l’aire vaut $14$');
    expect(L.freeRectSay({ a: 1, b: -2, c: 1, d: 3 }, 1)).toContain('pas de vrai rectangle');
  });
  it('every sentence keeps French typography', () => {
    const texts = [];
    for (const s of L.SITUATIONS) {
      texts.push(s.name, s.line, s.story);
      if (s.say) texts.push(s.say(s.rs ?? s.mp ?? s.mn, s.x0));
    }
    const mp = { p1: 5, p0: 4, k: -3, b1: 1, b0: -2 };
    const f = L.formsOf('rect', { a: 1, b: 3, c: 1, d: 2 }, mp);
    texts.push(
      ...L.minusWords(mp, 4),
      ...L.tableWords(ids(L.bracketSlabs(2, 1))),
      ...L.testWords(f, 4, true),
      L.trapWords('rect', { a: 1 }),
      L.trapWords('minus', {}),
      L.freeRectSay({ a: 1, b: 1, c: 1, d: 1 }, 3),
    );
    for (const t of texts) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(t, t).not.toMatch(/\d (€|%|°|cm|m²|m\b)/);
    }
  });
});

describe('the atelier drawn', () => {
  it('opens alive on the slab table for the lesson that introduces it', () => {
    const html = draw(null, 'oppose-d-une-expression');
    expect(html).toContain('data-lab-tool="expand-atelier"');
    expect(html).toContain('data-lab-view="table"');
    expect(html).toContain('data-lab-situation="retour"');
    expect(html).toContain('data-lab-count="12"');
    expect(html).toContain('data-lab-pairs="3"');
    expect(html).toContain('data-lab-slabs="0,3,3"');
    for (const v of ['table', 'minus', 'rect', 'test', 'mental']) expect(html).toContain(`data-lab-tab="${v}"`);
    for (const s of L.SITUATIONS) expect(html).toContain(`data-lab-situation="${s.id}"`);
    for (const a of ['sq:pos', 'strip:neg', 'unit:neg']) expect(html).toContain(`data-lab-add="${a}"`);
    for (const g of ['flip-all', 'cancel', 'sort', 'clear', 'lay-plus', 'lay-minus'])
      expect(html).toContain(`data-lab-go="${g}"`);
    expect(html).toContain('data-lab-slab="0:strip:pos"');
    expect(html).toContain('data-lab-drag="slab:11"');
    expect(html).toContain('data-sx-zone="bin"');
    expect(html).toContain('data-lab-step="q1+"');
    expect(html).toContain('Annuler les paires (3)');
    expect(html).not.toMatch(/\$[^<]*\$/);
  });
  it('opens on the rectangle further in the unit, its four areas named', () => {
    const html = draw(null, 'double-distributivite');
    expect(html).toContain('data-lab-view="rect"');
    expect(html).toContain('data-lab-situation="jardin"');
    expect(html).toContain('data-lab-sides="1,3,1,2"');
    expect(html).toContain('data-lab-stage="5"');
    expect(html).toContain('data-lab-cell="1,1"');
    expect(html).toContain('data-lab-cell-on="on"');
    for (const k of ['a', 'b', 'c', 'd']) expect(html).toContain(`data-lab-step="${k}+"`);
    expect(html).toContain('data-lab-slider="rx"');
    expect(html).toContain('data-lab-go="fill"');
    expect(html).toContain('data-lab-areas');
    expect(html).toContain('le jardin');
    expect(html).not.toMatch(/\$[^<]*\$/);
  });
  it('the minus machine at each stage', () => {
    const at0 = draw({ view: 'minus', ms: 0 });
    expect(at0).toContain('data-lab-view="minus"');
    expect(at0).toContain('data-lab-situation="snack"');
    expect(at0).toContain('data-lab-minus="4,9,-1,1,3"');
    expect(at0).toContain('data-lab-minus-coef="0,3,6"');
    expect(at0).toContain('data-lab-stage="0"');
    expect(at0).toContain('premier terme');
    expect(at0).toContain('data-lab-go="walk"');
    const at4 = draw({ view: 'minus' });
    expect(at4).toContain('data-lab-stage="4"');
    expect(at4).toContain('Il reste');
    expect(at4).toContain('Avec un menu à');
    expect(at4).not.toMatch(/\$[^<]*\$/);
  });
  it('the number test, two columns then three', () => {
    const two = draw({ view: 'test', tx: 4 });
    expect(two).toContain('data-lab-view="test"');
    expect(two).toContain('data-lab-values="42,42"');
    expect(two).toContain('data-lab-bar="fact"');
    expect(two).toContain('data-lab-bar="dev"');
    expect(two).not.toContain('data-lab-bar="trap"');
    expect(two).toContain('data-lab-try="2"');
    expect(two).toContain('data-lab-go="sweep"');
    expect(two).toContain('data-lab-chip="src:minus"');
    const three = draw({ view: 'test', tx: 4, trap: 'on', tsrc: 'minus' });
    expect(three).toContain('data-lab-values="18,18,24"');
    expect(three).toContain('data-lab-bar="trap"');
    expect(three).toContain('un autre nombre');
    expect(three).not.toMatch(/\$[^<]*\$/);
  });
  it('mental calculation', () => {
    const html = draw({
      view: 'mental',
      sits: { table: 'retour', minus: 'snack', rect: 'jardin', mental: 'gradins' },
      mn: { m: 19, n: 21, mode: 'near' },
    });
    expect(html).toContain('data-lab-view="mental"');
    expect(html).toContain('data-lab-mental="19x21:near"');
    expect(html).toContain('data-lab-chip="mode:plus"');
    expect(html).toContain('data-lab-step="m+"');
    expect(html).toContain('data-lab-products');
    expect(html).toContain('Les gradins');
    expect(html).not.toMatch(/\$[^<]*\$/);
  });
});
