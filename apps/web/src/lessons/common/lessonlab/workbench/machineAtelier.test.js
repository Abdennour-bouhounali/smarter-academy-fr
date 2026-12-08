// « L’atelier des machines »: the modules and their order, the expression they write, the words, every situation's
// data (true, consistent, on the ladder, its rival met where it says), the history, the axes — and the atelier drawn
// in each view and mode, with its hooks and its French typography.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./machineAtelier');
const { MachineAtelier } = await import('./tools/MachineAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const M = (s) => L.parseMods(s);
const draw = (state) =>
  renderToString(createElement(MachineAtelier, { state, setState: () => {}, play: () => {} })).replaceAll(
    '<!-- -->',
    '',
  );
const NBSP = ' ';

describe('the modules', () => {
  it('apply in order, the order shows', () => {
    expect(L.runMods(M('times:4|plus:3'), 3)).toEqual([3, 12, 15]);
    expect(L.runMods(M('plus:3|times:4'), 3)).toEqual([3, 6, 24]);
    expect(L.outOf(M('square|plus:1'), -3)).toBe(10);
    expect(L.outOf(M('neg|plus:10'), 4)).toBe(6);
    expect(L.outOf(M('div:2|plus:4'), 5)).toBe(6.5);
    expect(L.outOf(M('times:1.8|plus:32'), 20)).toBe(68);
    expect(L.outOf([], 7)).toBe(7);
  });
  it('are read and written back as the walk reads them', () => {
    expect(L.modsKey(M('times:4|plus:3|square'))).toBe('times:4|plus:3|square');
    expect(M('neg|div:2')).toEqual([
      { id: 'm0', k: 'neg', n: null },
      { id: 'm1', k: 'div', n: 2 },
    ]);
    expect(M('')).toEqual([]);
  });
  it('walk the ladder, never to 0, stopping at its ends', () => {
    expect(L.ladderStep(4, 1)).toBe(4.5);
    expect(L.ladderStep(4, -1)).toBe(3.5);
    expect(L.ladderStep(0.1, -1)).toBe(0.1);
    expect(L.ladderStep(100, 1)).toBe(100);
    expect(L.ladderStep(11, 1)).toBe(12);
    expect(L.ladderStep(11, -1)).toBe(10);
    expect(L.LADDER.every((v) => v > 0)).toBe(true);
    for (const k of L.KINDS) if (k.n != null) expect(L.LADDER).toContain(k.n);
  });
});

describe('the expression of the line', () => {
  it('writes the order: 4x + 3 is not 4(x + 3)', () => {
    expect(L.exprTex(M('times:4|plus:3'))).toBe('4x + 3');
    expect(L.exprTex(M('plus:3|times:4'))).toBe('4(x + 3)');
    expect(L.exprTex(M('minus:1|square|times:2'))).toBe('2(x - 1)^2');
    expect(L.exprTex(M('times:2|square'))).toBe('(2x)^2');
    expect(L.exprTex(M('square|times:3'))).toBe('3x^2');
    expect(L.exprTex(M('neg|plus:10'))).toBe('-x + 10');
    expect(L.exprTex(M('plus:2|neg'))).toBe('-(x + 2)');
    expect(L.exprTex(M('neg|times:4'))).toBe('4 \\times (-x)');
    expect(L.exprTex(M('div:2|plus:4'))).toBe('\\dfrac{x}{2} + 4');
    expect(L.exprTex(M('times:1.8|plus:32'))).toBe('1{,}8x + 32');
    expect(L.exprTex(M('times:0.8|times:0.9'))).toBe('0{,}8x \\times 0{,}9');
    expect(L.exprTex(M('times:1'))).toBe('1 \\times x');
    expect(L.exprTex([])).toBe('x');
  });
  it('puts the number in the place of x, a negative one in parentheses', () => {
    expect(L.exprTex(M('times:4|plus:3'), 3)).toBe('4 \\times 3 + 3');
    expect(L.exprTex(M('plus:3|times:4'), 3)).toBe('4(3 + 3)');
    expect(L.exprTex(M('square|plus:1'), -2)).toBe('(-2)^2 + 1');
    expect(L.exprTex(M('square|times:3'), 2)).toBe('3 \\times 2^2');
    expect(L.exprTex(M('times:4'), -2)).toBe('4(-2)');
    expect(L.calcTex('f', M('times:4|plus:3'), 3)).toBe('f(3) = 4 \\times 3 + 3 = 15');
    expect(L.calcTex('g', [], 3)).toBe('g(3) = 3');
    expect(L.chainParts(M('times:4|plus:3'), 3).join(' ')).toBe(
      '3 \\overset{\\times 4}{\\longrightarrow} 12 \\overset{+ 3}{\\longrightarrow} 15',
    );
    expect(L.chainParts(M('square'), 3).join(' ')).toBe('3 \\overset{(\\ldots)^2}{\\longrightarrow} 9');
  });
});

describe('the words', () => {
  it('the programme de calcul follows the modules', () => {
    expect(L.programWords(M('times:4|plus:3'))).toBe('Je choisis un nombre, je le multiplie par $4$, j’ajoute $3$.');
    expect(L.programWords(M('minus:1|square|neg'))).toBe(
      'Je choisis un nombre, je soustrais $1$, je l’élève au carré, je prends son opposé.',
    );
    expect(L.programWords([])).toContain('il ressort tel quel');
  });
  it('image, antécédent, the strip and the two machines', () => {
    expect(L.runWords('f', 3, 15)).toEqual([
      'L’image de $3$ par $f$ est $15$.',
      '$3$ est un antécédent de $15$ par $f$.',
    ]);
    expect(L.sameWords(3, 15, 3)).toBe(`$3$ est entré $3$ fois${NBSP}: il est sorti $15$ à chaque fois.`);
    expect(L.compareWords(3, 15, 15)).toContain('la même sortie');
    expect(L.compareWords(2, 11, 10)).toContain('$f$ donne la plus grande sortie');
    expect(L.compareWords(5, 23, 25)).toContain('$g$ donne la plus grande sortie');
  });
  it('money keeps its cents, thousands are grouped', () => {
    expect(L.moneyTex(15)).toBe('15');
    expect(L.moneyTex(7.5)).toBe('7{,}50');
    expect(L.moneyTex(9.0000001)).toBe('9');
    expect(L.moneyTex(1250)).toBe('1\\,250');
  });
  it('every sentence keeps French typography', () => {
    const texts = [
      ...[M('times:4|plus:3'), M('square|neg'), []].map(L.programWords),
      ...L.runWords('g', -2, 4),
      L.sameWords(2, 5, 1),
      L.compareWords(1, 2, 3),
    ];
    for (const s of L.SITUATIONS) {
      texts.push(s.name, s.line, s.rival.name);
      if (s.say) texts.push(s.say(s.x0, L.outOf(M(s.mods), s.x0)), s.say(1, L.outOf(M(s.mods), 1)));
    }
    for (const t of texts) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(t, t).not.toMatch(/\d (€|%|°|km|min|m²|Go)/);
    }
  });
});

describe('the situations', () => {
  it('at least ten real ones after « À moi », each id once', () => {
    expect(L.SITUATIONS[0].id).toBe('free');
    expect(L.SITUATIONS.length).toBeGreaterThanOrEqual(11);
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(L.SITUATIONS.length);
    expect(L.situationOf('nope').id).toBe('free');
  });
  it('every machine is playable: kinds known, numbers on the ladder, 1 to 3 modules, x0 on its grid', () => {
    for (const s of L.SITUATIONS)
      for (const str of [s.mods, s.rival.mods]) {
        const mods = M(str);
        expect(mods.length, s.id).toBeGreaterThan(0);
        expect(mods.length, s.id).toBeLessThanOrEqual(L.MAX_MODS);
        for (const m of mods) {
          expect(L.kindOf(m.k), s.id).toBeTruthy();
          if (m.n != null) expect(L.LADDER, `${s.id} ${m.n}`).toContain(m.n);
        }
        const [lo, hi, step] = s.x;
        expect(lo < hi && step > 0, s.id).toBe(true);
        expect(L.clampStep(s.x0, s.x), s.id).toBe(s.x0);
        for (const x of L.fiveOf(s.x)) expect(Number.isFinite(L.outOf(mods, x))).toBe(true);
      }
  });
  it('the lesson’s own machines and the true formulas', () => {
    const out = (id, x) => L.outOf(M(L.situationOf(id).mods), x);
    expect(out('menus', 3)).toBe(15); // the world's kiosk: 4 € a menu, 3 € of delivery
    expect(out('bowling', 4)).toBe(26); // 6 € a game, 2 € the shoes
    expect(out('parking', 1.5)).toBe(4); // 2 € an hour, 1 € the ticket
    expect(out('degrees', 0)).toBe(32);
    expect(out('degrees', 100)).toBe(212);
    expect(out('degrees', -10)).toBe(14);
    expect(out('sales', 40)).toBe(28);
    expect(out('concert', 30)).toBe(130);
    expect(out('square', 3)).toBe(9);
    expect(out('playlist', 12)).toBe(42);
    expect(out('taxi', 10)).toBe(19);
    expect(out('photos', 40)).toBe(9);
  });
  it('each rival meets its machine where the story says (or never, or always)', () => {
    const meet = (id) => {
      const s = L.situationOf(id);
      const a = M(s.mods);
      const b = M(s.rival.mods);
      const xs = [];
      for (let x = s.x[0]; x <= s.x[1] + 1e-9; x = Math.round((x + s.x[2]) * 1e6) / 1e6)
        if (Math.abs(L.outOf(a, x) - L.outOf(b, x)) < 1e-7) xs.push(x);
      return xs;
    };
    expect(meet('menus')).toEqual([3]);
    expect(meet('bowling')).toEqual([2]);
    expect(meet('parking')).toEqual([2]);
    expect(meet('taxi')).toEqual([10]);
    expect(meet('phone')).toEqual([4]);
    expect(meet('gym')).toEqual([3]);
    expect(meet('photos')).toEqual([100]);
    expect(meet('degrees')).toEqual([10]);
    expect(meet('sales')).toEqual([]);
    expect(meet('savings')).toEqual([8]);
    expect(meet('square')).toEqual([4]);
    expect(meet('playlist')).toEqual([10]);
    expect(meet('concert')).toHaveLength(46); // 4(x + 2,5) and 4x + 10: the same machine, twice written
  });
  it('the situation’s sentence says its run, in its unit, singular and plural', () => {
    const s = L.situationOf('menus');
    expect(s.say(3, 15)).toBe(`$3$ menus livrés coûtent $15$${NBSP}€.`);
    expect(s.say(1, 7)).toBe(`$1$ menu livré coûte $7$${NBSP}€.`);
    expect(L.situationOf('taxi').say(5, 11.5)).toBe(`Une course de $5$${NBSP}km coûte $11{,}50$${NBSP}€.`);
    expect(L.situationOf('degrees').say(20, 68)).toBe(`$20$${NBSP}°C, c’est $68$${NBSP}°F.`);
  });
  it('the mystery machines are playable on their range', () => {
    for (const str of L.MYSTERY) {
      const mods = M(str);
      expect(mods.length).toBeLessThanOrEqual(L.MAX_MODS);
      for (const x of L.fiveOf(L.MYSTERY_RANGE)) expect(Number.isFinite(L.outOf(mods, x))).toBe(true);
    }
  });
});

describe('the runs and the graph', () => {
  it('five spread inputs on the grid', () => {
    expect(L.fiveOf([1, 10, 1])).toEqual([1, 3, 6, 8, 10]);
    expect(L.fiveOf([-10, 10, 0.5])).toEqual([-10, -5, 0, 5, 10]);
    expect(L.fiveOf([0.5, 1, 0.5])).toEqual([0.5, 1]);
  });
  it('a machine opens with three runs, x0 the last', () => {
    expect(L.firstRuns([1, 10, 1], 3)).toEqual([
      { x: 1, n: 1 },
      { x: 6, n: 1 },
      { x: 3, n: 1 },
    ]);
    expect(L.firstRuns(L.MYSTERY_RANGE, L.MYSTERY_X0).map((r) => r.x)).toEqual([-10, 0, 2]);
    for (const s of L.SITUATIONS) expect(L.firstRuns(s.x, s.x0).at(-1).x).toBe(s.x0);
  });
  it('the history: each x once with its count, ten at most', () => {
    let runs = [];
    for (let x = 0; x < 12; x++) runs = L.addRun(runs, x);
    expect(runs).toHaveLength(L.MAX_RUNS);
    expect(runs[0]).toEqual({ x: 2, n: 1 });
    runs = L.addRun(L.addRun(runs, 5), 5);
    expect(runs.find((r) => r.x === 5).n).toBe(3);
    expect(runs).toHaveLength(L.MAX_RUNS);
  });
  it('the axes are graduated by 1, 2, 2,5 or 5 times a power of ten, and hold every output', () => {
    expect(L.axisOf(0, 10)).toEqual({ lo: 0, hi: 10, step: 2, ticks: [0, 2, 4, 6, 8, 10] });
    expect(L.axisOf(0, 43).step).toBe(10);
    expect(L.axisOf(3, 3).ticks.length).toBeGreaterThan(1);
    const ax = L.axesOf([1, 10, 1], [M('times:4|plus:3'), M('times:5')]);
    expect(ax.x.lo).toBe(0);
    expect(ax.y.lo).toBe(0);
    expect(ax.y.hi).toBeGreaterThanOrEqual(50);
    const neg = L.axesOf(L.MYSTERY_RANGE, [M('neg|plus:10')]);
    expect(neg.y.lo).toBeLessThanOrEqual(0);
    expect(neg.y.hi).toBeGreaterThanOrEqual(20);
  });
});

describe('the atelier drawn', () => {
  it('opens on the menus: formula on top in both writings, the line, the tray, the situations', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="free-kiosk"');
    expect(html).toContain('data-lab-situation="menus"');
    expect(html).toContain('data-lab-mods="times:4|plus:3"');
    expect(html).toContain('data-lab-stage="idle"');
    // alive at first sight: three runs already in the table, the line showing the last one, its ticket
    expect(html).toContain('data-lab-runs="3"');
    expect(html).toContain('data-lab-out="15"');
    expect(html).toContain('data-lab-run="6:27"');
    expect(html).toContain('data-lab-point="f:3:15"');
    expect(html).toContain('data-lab-ticket');
    expect(html).toContain('data-lab-reverse');
    expect(html).toContain('data-lab-clear');
    expect(html).toMatch(/mx-exit is-lit/);
    expect(html).toContain('data-lab-compare="off"');
    expect(html).toContain('data-lab-mystery="off"');
    expect(html).toContain('data-lab-view="table"');
    for (const k of ['times', 'plus', 'minus', 'div', 'square', 'neg']) expect(html).toContain(`data-lab-add="${k}"`);
    expect(html).toContain('data-lab-mod="a0"');
    expect(html).toContain('data-lab-mod="a1"');
    expect(html).toContain('data-lab-go="one"');
    expect(html).toContain('data-lab-go="five"');
    expect(html).toContain('data-lab-drag="x:10"');
    expect(html).toContain('data-lab-entry="a"');
    for (const s of L.SITUATIONS) expect(html).toContain(`data-lab-situation="${s.id}"`);
    expect(html).toContain('je le multiplie');
    expect(html).not.toMatch(/\$[^<]*\$/); // every formula went through KaTeX
  });
  it('the table, the points and the sentences of the same runs', () => {
    const runs = [
      { x: 2, n: 1 },
      { x: 3, n: 2 },
    ];
    const table = draw({ runs, last: 3 });
    expect(table).toContain('data-lab-runs="2"');
    expect(table).toContain('data-lab-out="15"');
    expect(table).toContain('data-lab-run="3:15"');
    expect(table).toContain('à chaque fois');
    const graph = draw({ runs, last: 3, view: 'graph' });
    expect(graph).toContain('data-lab-view="graph"');
    expect(graph).toContain('data-lab-point="f:3:15"');
    const words = draw({ runs, last: 3, view: 'words' });
    expect(words).toContain('data-lab-say');
    expect(words).toContain('menus livrés coûtent');
    expect(words).toContain('est un antécédent');
  });
  it('compares two machines fed the same number, marking where they agree', () => {
    const html = draw({ mode: 'compare', runs: [{ x: 3, n: 1 }], last: 3 });
    expect(html).toContain('data-lab-compare="on"');
    expect(html).toContain('data-lab-mods-b="times:5"');
    expect(html).toContain('data-lab-out-b="15"');
    expect(html).toContain('data-lab-line="b"');
    expect(html).toContain('data-lab-meet="3"');
    expect(html).toContain('data-lab-chip="b:rival"');
    expect(html).toContain('la même sortie');
  });
  it('the mystery machine hides its modules until he lifts the curtain', () => {
    const hidden = draw({ mode: 'mystery', runs: [{ x: 2, n: 1 }], last: 2, view: 'words' });
    expect(hidden).toContain('data-lab-mystery="hidden"');
    expect(hidden).toContain('data-lab-situation="mystery"');
    expect(hidden).toContain('data-lab-curtain');
    expect(hidden).toContain('Lever le rideau');
    expect(hidden).toContain('Derrière le rideau');
    expect(hidden).not.toContain('je le multiplie');
    const shown = draw({ mode: 'mystery', curtain: 'shown' });
    expect(shown).toContain('data-lab-mystery="shown"');
    expect(shown).toContain('Baisser le rideau');
    expect(shown).toContain('je le multiplie');
  });
  it('a free machine of three modules, then an empty one', () => {
    const html = draw({ sit: 'free', mods: M('minus:1|square|times:2'), x: -2 });
    expect(html).toContain('data-lab-mods="minus:1|square|times:2"');
    expect(html).toContain('data-lab-x="-2"');
    expect(html).toContain('data-lab-mod="a2"');
    expect(draw({ sit: 'free', mods: [] })).toContain('Glisse un module ici');
  });
});
