// « L’atelier des preuves »: the steps and the lines they write with x, the words, the tricks, the duels, the claims
// (each counter-example where it says), the dots, the patterns, the month — every situation's data consistent — and the
// atelier drawn in each of its six benches, with its hooks and its French typography.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./proofAtelier');
const { ProofAtelier } = await import('./tools/ProofAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const S = (s) => L.parseSteps(s);
const draw = (state) =>
  renderToString(createElement(ProofAtelier, { state, setState: () => {}, play: () => {} })).replaceAll('<!-- -->', '');

describe('the steps of a programme', () => {
  it('run on a number, the start kept for « départ »', () => {
    expect(L.runSteps(S('plus:3|times:2|subx'), 5)).toEqual([5, 8, 16, 11]);
    expect(L.runSteps(S('plus:1|timesx'), 4)).toEqual([4, 5, 20]);
    expect(L.runSteps(S('div:4|addx'), 2)).toEqual([2, 0.5, 2.5]);
    expect(L.runSteps(S('minus:2|square'), -1)).toEqual([-1, -3, 9]);
  });
  it('write each line on the WHOLE result before it, then reduce', () => {
    const lines = L.linesOf(S('plus:3|times:2|subx'));
    expect(lines.map((l) => l.written)).toEqual(['x + 3', '2(x + 3)', '2x + 6 - x']);
    expect(lines.map((l) => l.reduced)).toEqual(['x + 3', '2x + 6', 'x + 6']);
    expect(L.linesOf(S('plus:1|square')).map((l) => l.written)).toEqual(['x + 1', '(x + 1)^2']);
    expect(L.linesOf(S('times:2|square')).at(-1)).toMatchObject({ written: '(2x)^2', reduced: '4x^2' });
    expect(L.linesOf(S('subx|minus:2|times:3')).map((l) => l.written)).toEqual(['x - x', '0 - 2', '3 \\times (-2)']);
    expect(L.linesOf(S('plus:2|div:4')).at(-1)).toMatchObject({
      written: '(x + 2) \\div 4',
      reduced: '0{,}25x + 0{,}5',
    });
    expect(L.linesOf(S('plus:1|timesx')).at(-1)).toMatchObject({ written: 'x(x + 1)', reduced: 'x^2 + x' });
  });
  it('stop at x²: a step that would pass it is refused', () => {
    expect(L.fits(S('square|square'))).toBe(false);
    expect(L.fits(S('plus:1|square|timesx'))).toBe(false);
    expect(L.fits(S('plus:1|square|minus:1'))).toBe(true);
    expect(L.fits(S('plus:1|plus:1|plus:1|plus:1|plus:1|plus:1'))).toBe(false);
    expect(L.polysOf(S('square|timesx')).at(-1)).toBe(null);
  });
  it('the whole programme as one expression, and the spreadsheet’s way', () => {
    expect(L.rawTex(S('plus:3|times:2|subx'))).toBe('2(x + 3) - x');
    expect(L.rawTex(S('plus:4|times:5|minus:20'), '\\text{A2}', true)).toBe('(\\text{A2} + 4) \\times 5 - 20');
    expect(L.rawTex(S('plus:1|square|subx|subx|minus:1'))).toBe('(x + 1)^2 - x - x - 1');
    expect(L.rawTex(S('plus:1|timesx'))).toBe('(x + 1) \\times x');
  });
  it('carry numbers on their ladder', () => {
    expect(L.stepNum({ k: 'plus', n: 3 }, 1)).toBe(4);
    expect(L.stepNum({ k: 'plus', n: 1 }, -1)).toBe(1);
    expect(L.stepNum({ k: 'div', n: 2 }, 1)).toBe(4);
    expect(L.stepNum({ k: 'div', n: 10 }, 1)).toBe(10);
    expect(L.stepsKey(S('plus:3|square'))).toBe('plus:3|square');
  });
});

describe('the words', () => {
  it('say the programme and what the five results show', () => {
    expect(L.programWords(S('plus:3|subx'))).toBe(
      'Je choisis un nombre, j’ajoute $3$, je soustrais le nombre de départ.',
    );
    const nums = [1, 2, 3, 5, 10];
    const of = (s) =>
      L.observe(
        nums,
        nums.map((v) => L.runSteps(S(s), v).at(-1)),
      ).kind;
    expect(of('plus:3|times:2|plus:8|div:2|subx')).toBe('const');
    expect(of('plus:3|times:2|subx')).toBe('shift');
    expect(of('plus:4|times:5|minus:20')).toBe('times');
    expect(of('plus:1|timesx')).toBe('even');
    expect(of('square|plus:1')).toBe('free');
  });
  it('say what the letter proves, and the common factor', () => {
    expect(L.letterWords([7, 0, 0])).toContain('pour tout nombre');
    expect(L.letterWords([6, 1, 0])).toContain('$x + 6$');
    expect(L.letterWords([0, 5, 0])).toContain('$5$ fois');
    expect(L.factorTex([6, 2, 0])).toBe('2x + 6 = 2(x + 3)');
    expect(L.factorTex([1, 1, 0])).toBe(null);
    expect(L.factorTex([0, 1, 1])).toBe(null);
  });
});

describe('the situations', () => {
  it('« À moi » first, every bench has its own, ids unique, more than ten', () => {
    expect(L.SITUATIONS[0]).toMatchObject({ id: 'free', name: 'À moi', view: 'programme' });
    expect(L.SITUATIONS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(L.SITUATIONS.length);
    for (const v of L.VIEWS) expect(L.SITUATIONS.filter((s) => s.view === v.id).length).toBeGreaterThanOrEqual(3);
    expect(L.FIRST_OF.programme).toBe('free');
  });
  it('every programme fits the atelier', () => {
    for (const s of L.SITUATIONS.filter((x) => x.steps)) expect(L.fits(S(s.steps)), s.id).toBe(true);
  });
  it('the three tricks: always 7, always 5, the age read back — and their slabs drawable at every step', () => {
    const end = (id) => L.polysOf(S(L.situationOf(id).steps)).at(-1);
    expect(end('magic7')).toEqual([7, 0, 0]);
    expect(end('receipt')).toEqual([5, 0, 0]);
    expect(end('age')).toEqual([0, 10, 0]);
    for (const x of [8, 14, 37, 99]) {
      const r = L.runSteps(S(L.situationOf('age').steps), x).at(-1);
      expect(L.magicRead(end('age'), r)).toEqual({ kind: 'find', x });
    }
    expect(L.magicRead([7, 0, 0], 7)).toEqual({ kind: 'const', r: 7 });
    for (const id of ['magic7', 'receipt', 'age']) {
      const s = L.situationOf(id);
      for (const p of L.polysOf(S(s.steps))) expect(L.slabsOf(p), id).not.toBe(null);
      expect(s.secret).toBeGreaterThanOrEqual(s.range[0]);
      expect(s.secret).toBeLessThanOrEqual(s.range[1]);
    }
    expect(L.slabsOf([23, 2, 0])).toEqual({ sq: 0, bags: 2, negBags: false, tens: 2, units: 3, neg: false });
    expect(L.slabsOf([0.5, 1, 0])).toBe(null);
  });
  it('the duels: written, developed, reduced — the pairs that agree, the ones that part, where', () => {
    const v = (id) => {
      const s = L.situationOf(id);
      return L.duelVerdict(s.A.terms, s.B.terms, L.DUEL_XS);
    };
    expect(v('promo').same).toBe(true);
    expect(v('fence').same).toBe(true);
    expect(v('recipes').same).toBe(true);
    expect(v('trap')).toMatchObject({ same: false, agree: [0] });
    expect(v('twins')).toMatchObject({ same: false, agree: [1, 2], witness: -2 });
    const fence = L.situationOf('fence');
    expect(L.duelLines(fence.A.terms, 'n')).toEqual(['4(n + 1) - 4', '4n + 4 - 4', '4n']);
    expect(L.duelLines(fence.B.terms, 'n')).toEqual(['4n']);
    const rec = L.situationOf('recipes');
    expect(L.duelLines(rec.A.terms)).toEqual(['x(x + 6)', 'x^2 + 6x']);
    expect(L.duelLines(rec.B.terms)).toEqual(['(x + 3)^2 - 9', 'x^2 + 6x + 9 - 9', 'x^2 + 6x']);
    expect(L.duelLines(L.situationOf('promo').A.terms)).toEqual(['9(x - 1)', '9x - 9']);
    // the real price: 9 € a month, the first one free
    expect(L.pval(L.termsPoly(L.situationOf('promo').A.terms), 12)).toBe(99);
  });
  it('the claims: each falls where it says, late for 41; the last one never falls', () => {
    const at = (id) => L.firstCounter(L.CLAIMS[id]);
    expect(at('euler')).toBe(40);
    expect(L.CLAIMS.euler.test(40).tex).toBe('1\\,681 = 41 \\times 41');
    expect(L.CLAIMS.euler.values.indexOf(40)).toBe(40);
    expect(at('odd')).toBe(4);
    expect(at('square')).toBe(0.5);
    expect(L.CLAIMS.square.test(0.5).tex).toBe('0{,}5^2 = 0{,}25 < 0{,}5');
    expect(at('triple')).toBe(0);
    expect(at('proved')).toBe(null);
    for (const s of L.SITUATIONS.filter((x) => x.claim)) expect(L.CLAIMS[s.claim], s.id).toBeTruthy();
    expect(L.isPrime(41)).toBe(true);
    expect(L.isPrime(1)).toBe(false);
    expect(L.smallestFactor(91)).toBe(7);
  });
  it('the hunt’s words: a tally, then the one that makes it fall', () => {
    const c = L.CLAIMS.euler;
    expect(L.huntWords(c, [])).toContain('Teste un nombre');
    expect(L.huntWords(c, [0, 1, 2])).toContain('$3$ exemples marchent');
    expect(L.huntWords(c, [0, 1, 40])).toContain('$n = 40$ ne marche pas');
    expect(L.huntWords(L.CLAIMS.triple, [6])).toMatch(/^\$x = 0\$ ne marche pas/);
  });
  it('the dots and their two writings agree', () => {
    for (let m = 0; m <= 6; m += 1)
      for (let k = 0; k <= 6; k += 1) expect(L.dotsTex('odd2', { m, k }).nums).toContain(`= 2 \\times ${m + k + 1}`);
    expect(L.dotsTex('three', { n: 4 }).nums).toBe('4 + 5 + 6 = 15 = 3 \\times 5');
    expect(L.dotsTex('rect', { n: 4 }).nums).toBe('4 \\times 5 = 20 = 2 \\times 10');
    expect(L.dotsTex('digits', { a: 5, b: 2 }).nums).toBe('52 - 25 = 27 = 9 \\times 3');
    expect(L.dotsTex('digits', { a: 2, b: 7 }).nums).toBe('27 - 72 = -45 = 9 \\times (-5)');
  });
  it('the patterns: three ways count the same, the reduced count', () => {
    for (const id of ['matches', 'tables'])
      for (let n = 1; n <= 10; n += 1)
        for (const w of L.WAYS[id]) expect(w.count(n), `${id} ${w.id} ${n}`).toBe(L.pval(L.PATTERN_POLY[id], n));
  });
  it('December 2026 starts on a Tuesday; the 3 × 3 square stays in the month', () => {
    const mo = L.monthOf();
    expect(mo).toEqual({ offset: 1, days: 31 });
    const mids = L.middlesOf(mo);
    expect(mids).toContain(16);
    expect(mids).not.toContain(13); // a Sunday: no column on its right
    for (const n of mids) {
      const days = L.SQUARE_OFFSETS.map((d) => n + d);
      expect(days.every((d) => d >= 1 && d <= 31)).toBe(true);
      expect(days.reduce((t, d) => t + d, 0)).toBe(9 * n);
    }
    expect(L.moveSquare(mo, 16, 1)).toBe(17);
    expect(L.moveSquare(mo, 16, 7)).toBe(23);
    expect(L.moveSquare(mo, 23, 7)).toBe(23);
  });
  it('every sentence keeps the French typography', () => {
    const texts = [
      ...L.SITUATIONS.flatMap((x) => [x.name, x.line, x.A?.how, x.B?.how]).filter(Boolean),
      ...Object.values(L.DOT_PROOF).flat(),
      ...[L.PATTERN_PROOF.matches, L.PATTERN_PROOF.tables, ...L.PATTERN_PROOF.calendar],
      ...Object.values(L.WAYS).flatMap((ws) => ws.map((w) => w.say(4))),
      L.calendarWords(16),
      ...['odd2', 'three', 'rect', 'digits'].flatMap((id) =>
        [false, true].map((j) => L.dotsWords(id, { m: 3, k: 2, n: 4, a: 5, b: 2 }, j)),
      ),
      L.dotsWords('digits', { a: 3, b: 3 }, true),
      L.dotsWords('digits', { a: 3, b: 2 }, true),
      ...['magic7', 'receipt', 'age'].map((id) => L.magicWhy(L.polysOf(S(L.situationOf(id).steps)).at(-1))),
      L.magicWhy([5, 1, 0]),
      ...['promo', 'trap', 'twins'].flatMap((id) => {
        const x = L.situationOf(id);
        const w = L.duelWords(x, L.duelVerdict(x.A.terms, x.B.terms, L.DUEL_XS));
        return [w.seen, w.letter];
      }),
      ...L.STEP_KINDS.map((k) => L.orderWords(k)),
      ...Object.values(L.CLAIMS).flatMap((c) => [c.words, ...c.why]),
      L.letterWords([7, 0, 0]),
      L.letterWords([6, 1, 0]),
      L.letterWords([0, 5, 0]),
      L.letterWords([0, 1, 1]),
      L.huntWords(L.CLAIMS.euler, [0, 1, 40]),
      L.huntWords(L.CLAIMS.proved, [0, 1]),
      L.situationOf('age').reveal(14),
    ];
    for (const t of texts) expect(typographyErrors(t), t).toEqual([]);
  });
});

describe('the atelier drawn', () => {
  it('every situation, opened as he picks it, typesets all its formulas', () => {
    for (const x of L.SITUATIONS) {
      const state = { view: x.view, sit: x.id, ...(x.steps && x.view === 'programme' ? { steps: S(x.steps) } : {}) };
      const html = draw(x.view === 'magie' ? { ...state, secret: x.secret, at: 2 } : state);
      expect(html, x.id).toContain(`data-lab-view="${x.view}"`);
      expect(html, x.id).not.toMatch(/\$[^<]*\$/);
      expect(html, x.id).not.toMatch(/undefined|NaN/);
    }
  });
  it('opens ALIVE on « À moi »: the formula on top, the five numbers through every step, x line by line', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="proof-atelier"');
    expect(html).toContain('data-lab-view="programme"');
    expect(html).toContain('data-lab-situation="free"');
    expect(html).toContain('data-lab-steps="plus:3|times:2|subx"');
    expect(html).toContain('data-lab-nums="1|2|3|5|10"');
    expect(html).toContain('data-lab-cell="2:3"');
    expect(html).toContain('data-lab-out="1:7"');
    expect(html).toContain('data-lab-out="10:16"');
    expect(html).toContain('data-lab-pattern="shift"');
    for (const k of L.STEP_KINDS) expect(html).toContain(`data-lab-add="${k.k}"`);
    for (const s of L.SITUATIONS) expect(html).toContain(`data-lab-situation="${s.id}"`);
    for (const v of L.VIEWS) expect(html).toContain(`data-lab-tab="${v.id}"`);
    expect(html).toContain('data-lab-step-card="0"');
    expect(html).toContain('data-lab-go="run"');
    expect(html).not.toMatch(/\$[^<]*\$/); // every formula went through KaTeX
  });
  it('the spreadsheet column', () => {
    const html = draw({ sit: 'sheet', steps: S(L.situationOf('sheet').steps) });
    expect(html).toContain('data-lab-sheet');
    expect(html).toContain('data-lab-pattern="times"');
    expect(html).toContain('5 \\times \\text{A2}');
  });
  it('the magic trick: the secret, the steps revealed, the slabs, the magician’s answer', () => {
    const start = draw({ view: 'magie', sit: 'magic7' });
    expect(start).toContain('data-lab-view="magie"');
    expect(start).toContain('data-lab-secret="12"');
    expect(start).toContain('data-lab-at="0"');
    expect(start).toContain('data-lab-go="next"');
    const end = draw({ view: 'magie', sit: 'magic7', at: 5 });
    expect(end).toContain('data-lab-at="5"');
    expect(end).toContain('data-lab-magic="7"');
    expect(end).toContain('Tu trouves');
    const age = draw({ view: 'magie', sit: 'age', at: 4, secret: 14 });
    expect(age).toContain('data-lab-magic="14"');
    expect(age).toContain('ans');
  });
  it('the duel: the table of numbers, the green frames, the lines, the verdict', () => {
    const html = draw({ view: 'duel', sit: 'trap' });
    expect(html).toContain('data-lab-view="duel"');
    expect(html).toContain('data-lab-same="no"');
    expect(html).toContain('data-lab-meet="0"');
    expect(html).toContain('data-lab-witness');
    const same = draw({ view: 'duel', sit: 'fence' });
    expect(same).toContain('data-lab-same="yes"');
  });
  it('the hunt: the cells, the tests, the counter-example', () => {
    const fresh = draw({ view: 'chasse', sit: 'euler' });
    expect(fresh).toContain('data-lab-view="chasse"');
    expect(fresh).toContain('data-lab-hunt-cell="40"');
    expect(fresh).toContain('data-lab-go="hunt"');
    const hit = draw({ view: 'chasse', sit: 'euler', done: [0, 1, 2, 40], pick: 40 });
    expect(hit).toContain('data-lab-counter="40"');
    expect(hit).toContain('data-lab-tested="4"');
    expect(hit).toContain('41 \\times 41');
    const proved = draw({ view: 'chasse', sit: 'proved', done: [0, 1, 2], pick: 2 });
    expect(proved).toContain('data-lab-counter="none"');
    expect(proved).toContain('data-lab-proof');
  });
  it('the dots, each board', () => {
    for (const sit of ['odd2', 'three', 'rect', 'digits']) {
      const html = draw({ view: 'points', sit });
      expect(html, sit).toContain('data-lab-view="points"');
      expect(html, sit).toContain(`data-lab-dots="${sit}"`);
      expect(html, sit).toContain('data-lab-go="dots"');
    }
    expect(draw({ view: 'points', sit: 'odd2', joined: true })).toContain('data-lab-joined="yes"');
  });
  it('the patterns and the calendar', () => {
    const m = draw({ view: 'motifs', sit: 'matches', pn: 4 });
    expect(m).toContain('data-lab-pattern-n="4"');
    expect(m).toContain('data-lab-count="13"');
    expect(m).toContain('data-lab-chip="way:hugo"');
    const t = draw({ view: 'motifs', sit: 'tables', pn: 3 });
    expect(t).toContain('data-lab-count="8"');
    const c = draw({ view: 'motifs', sit: 'calendar', mid: 16 });
    expect(c).toContain('data-lab-mid="16"');
    expect(c).toContain('data-lab-sum="144"');
    expect(c).toContain('data-lab-drag="square"');
  });
});
