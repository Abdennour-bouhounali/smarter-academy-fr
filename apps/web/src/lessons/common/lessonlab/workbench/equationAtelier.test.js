// « L’atelier des équations »: every situation's statement and members (consistent with its equation, a true solution
// that makes sense), the equation written and solved exactly, the balance's gestures, pans and tilt, the tries, the
// lines and the bars, the sentences and their French typography — and the atelier drawn in each view.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./equationAtelier');
const { EquationAtelier } = await import('./tools/EquationAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const NBSP = ' ';
const draw = (state) =>
  renderToString(createElement(EquationAtelier, { state, setState: () => {}, lessonCode: 'x' })).replaceAll(
    '<!-- -->',
    '',
  );
const E = (a, b, c, d) => ({ a, b, c, d });
const REAL = L.SITUATIONS.filter((s) => s.id !== 'free');

/** A member's template, its slots filled with the data, evaluated for x (implicit products made explicit). */
function evalTpl(tpl, sit, x) {
  const filled = tpl.replace(/\{(\w+)\}/g, (_, id) => {
    const p = L.dataOf(sit).find((q) => q.id === id);
    return `(${p.v})`;
  });
  const js = filled
    .replace(/\)\s*x/g, ')*x')
    .replace(/\)\s*\(/g, ')*(')
    .replace(/(\d)\s*\(/g, '$1*(');
  return Function('x', `return ${js};`)(x);
}

describe('writing and solving', () => {
  it('writes members and equations in French', () => {
    expect(L.linTex(3, 2)).toBe('3x + 2');
    expect(L.linTex(1, 0)).toBe('x');
    expect(L.linTex(-1, -4)).toBe('-x - 4');
    expect(L.linTex(1.5, 7)).toBe('1{,}5x + 7');
    expect(L.linTex(0, 54)).toBe('54');
    expect(L.linTex(0, 0)).toBe('0');
    expect(L.eqTex(E(10, 0, 6, 20))).toBe('10x = 6x + 20');
    expect(L.eqTex(E(4, 0, 0, 20), '\\neq')).toBe('4x \\neq 20');
    expect(L.exprAt(6, 20, 4)).toBe('6 \\times 4 + 20');
    expect(L.exprAt(1, 40, 3)).toBe('3 + 40');
    expect(L.exprAt(0, 54, 3)).toBe('54');
    expect(L.exprAt(2, -1, -3)).toBe('2 \\times (-3) - 1');
  });
  it('solves exactly, and says when there is no or every solution', () => {
    expect(L.solutionOf(E(10, 0, 6, 20))).toMatchObject({ kind: 'one', x: 5, tex: '5' });
    expect(L.solutionOf(E(2, 4, 1.5, 7))).toMatchObject({ kind: 'one', x: 6 });
    expect(L.solutionOf(E(0.3, 0, 0.15, 4.5)).x).toBeCloseTo(30, 9);
    const c = L.solutionOf(E(45, 0, 0, 200));
    expect(c.tex).toBe('\\dfrac{40}{9} \\approx 4{,}44\\ldots');
    expect(L.solutionOf(E(2, 3, 2, 5))).toEqual({ kind: 'none' });
    expect(L.solutionOf(E(2, 3, 2, 3))).toEqual({ kind: 'all' });
    expect(L.relAt(E(10, 0, 6, 20), 4)).toBe('<');
    expect(L.relAt(E(10, 0, 6, 20), 5)).toBe('=');
    expect(L.relAt(E(10, 0, 6, 20), 9)).toBe('>');
  });
});

describe('the situations', () => {
  it('are at least ten true problems, « À moi » first, each with its own picture name', () => {
    expect(L.SITUATIONS[0].id).toBe('free');
    expect(L.SITUATIONS[0].name).toBe('À moi');
    expect(REAL.length).toBeGreaterThanOrEqual(10);
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(L.SITUATIONS.length);
  });
  it('each statement holds one unknown, one other quantity, one useless datum, and the data of its members', () => {
    for (const s of REAL) {
      const ps = L.piecesOf(s);
      expect(
        ps.filter((p) => p.who === true),
        s.id,
      ).toHaveLength(1);
      expect(
        ps.filter((p) => p.who === false && p.why),
        s.id,
      ).toHaveLength(1);
      expect(ps.filter((p) => p.useless).length, s.id).toBeGreaterThanOrEqual(s.id === 'three' ? 0 : 1);
      expect(new Set(ps.map((p) => p.id)).size, s.id).toBe(ps.length);
      // every slot of the members is a datum of the statement, every datum fills exactly one slot
      const slots = `${s.L.tpl} ${s.R.tpl}`.match(/\{(\w+)\}/g).map((t) => t.slice(1, -1));
      expect([...slots].sort(), s.id).toEqual(
        L.dataOf(s)
          .map((p) => p.id)
          .sort(),
      );
      for (const id of slots) expect(L.memberOfPiece(s, id)).toBe(s.L.tpl.includes(`{${id}}`) ? 'L' : 'R');
    }
  });
  it('the members written from the statement ARE the equation (checked for several x)', () => {
    for (const s of [...REAL, L.situationOf('free', { a: 3, b: 2, c: 1, d: 8 })]) {
      const e = L.eqOf(s);
      for (const x of [0, 1, 2.5, 7, 13]) {
        expect(evalTpl(s.L.tpl, s, x), `${s.id} L ${x}`).toBeCloseTo(e.a * x + e.b, 9);
        expect(evalTpl(s.R.tpl, s, x), `${s.id} R ${x}`).toBeCloseTo(e.c * x + e.d, 9);
      }
    }
  });
  it('each has one solution inside its range; a count has a whole solution, except the concert (to round)', () => {
    const sols = {};
    for (const s of REAL) {
      const sol = L.solutionOf(L.eqOf(s));
      expect(sol.kind, s.id).toBe('one');
      expect(sol.x, s.id).toBeGreaterThan(s.range[0]);
      expect(sol.x, s.id).toBeLessThanOrEqual(s.range[1]);
      if (s.whole && s.id !== 'concert') expect(Number.isInteger(sol.x), s.id).toBe(true);
      expect(L.onGrid(s.x0, s.range), s.id).toBe(s.x0);
      sols[s.id] = sol.x;
    }
    expect(sols).toMatchObject({
      cinema: 5,
      phone: 7,
      taxi: 6,
      gym: 4,
      ages: 16,
      garden: 10,
      bill: 12,
      three: 23,
      films: 3,
      savings: 4,
    });
    expect(sols.photos).toBeCloseTo(30, 9);
    expect(sols.concert).toBeCloseTo(40 / 9, 9);
  });
  it('the answers say the truth of their problem', () => {
    const say = (id) => {
      const s = L.situationOf(id);
      return s.answer(L.solutionOf(L.eqOf(s)).x);
    };
    expect(say('cinema')).toBe(`Pour 5 séances, les deux tarifs coûtent $50$${NBSP}€. Au-delà, la carte coûte moins.`);
    expect(say('ages')).toBe('Dans 16 ans, Jade aura 28 ans et sa mère 56 ans, le double.');
    expect(say('garden')).toBe(`Le potager mesure 10${NBSP}m de large et 17${NBSP}m de long.`);
    expect(say('three')).toBe('Les trois nombres sont 23, 24 et 25.');
    expect(say('savings')).toBe(`Dans 4 semaines, Inès et Hugo auront chacun $160$${NBSP}€.`);
    expect(say('bill')).toContain(`$18$${NBSP}€`);
    expect(say('concert')).toContain(`$180$${NBSP}€`);
    // the bill, the taxi, the photos: the two members agree at the solution
    for (const s of REAL) {
      const e = L.eqOf(s);
      const x = L.solutionOf(e).x;
      expect(L.sideAt(e.a, e.b, x), s.id).toBeCloseTo(L.sideAt(e.c, e.d, x), 6);
    }
  });
  it('« À moi » is his equation, its four numbers kept in bounds', () => {
    const f = L.situationOf('free', { a: 2, b: 5, c: 4, d: 1 });
    expect(L.eqOf(f)).toEqual(E(2, 5, 4, 1));
    expect(L.solutionOf(L.eqOf(f)).x).toBe(2);
    expect(L.freeClamp('a', 12)).toBe(9);
    expect(L.freeClamp('d', -3)).toBe(0);
    expect(L.situationOf('nowhere').id).toBe('free');
  });
});

describe('the bench', () => {
  const cinema = L.situationOf('cinema');
  it('builds the members slot by slot', () => {
    expect(L.memberTex(cinema.R.tpl, cinema, [])).toBe('{\\square}x + {\\square}');
    expect(L.memberTex(cinema.R.tpl, cinema, ['f'])).toBe('{\\square}x + \\color{#2a54a8}{20}');
    expect(L.benchDone(cinema, ['p', 'q'])).toBe(false);
    expect(L.benchDone(cinema, ['p', 'q', 'f'])).toBe(true);
    expect(L.writtenTex(cinema)).toBe('10x = 6x + 20');
    expect(L.writtenTex(L.situationOf('garden'))).toBe('2(x + x + 7) = 54');
    expect(L.writtenTex(L.situationOf('ages'))).toBe('40 + x = 2(12 + x)');
    expect(L.writtenTex(L.situationOf('three'))).toBe('x + (x + 1) + (x + 2) = 72');
    expect(L.writtenTex(L.situationOf('photos'))).toBe('0{,}3x = 0{,}15x + 4{,}5');
  });
  it('names the unknown, or says what the other choice is', () => {
    expect(L.unknownWords(cinema, 'w')).toBe('Soit $x$ le nombre de séances.');
    expect(L.unknownWords(cinema, 'k')).toBe(
      `Tu as choisi «${NBSP}le prix de la carte${NBSP}». Le prix de la carte est écrit${NBSP}: 20${NBSP}€.`,
    );
    expect(L.unknownWords(cinema, null)).toContain('ce sera $x$');
  });
});

describe('the balance', () => {
  const e0 = E(10, 0, 6, 20);
  it('a gesture on both sides keeps it level, on one side it tilts towards the heavier pan', () => {
    const w = L.crateOf(e0);
    expect(w).toBe(5);
    expect(L.tiltOf(e0, w)).toBe(0);
    const both = L.applyGesture(e0, { op: 'sub', k: 6, isX: true, where: 'both' });
    expect(both).toEqual(E(4, 0, 0, 20));
    expect(L.tiltOf(both, w)).toBe(0);
    const one = L.applyGesture(e0, { op: 'sub', k: 6, isX: true, where: 'L' });
    expect(one).toEqual(E(4, 0, 6, 20));
    expect(L.tiltOf(one, w)).toBeGreaterThan(0); // the right pan is heavier: it goes down
    const other = L.applyGesture(e0, { op: 'add', k: 5, isX: false, where: 'L' });
    expect(L.tiltOf(other, w)).toBeLessThan(0);
    expect(Math.abs(L.tiltOf(E(100, 0, 0, 1), 1))).toBeLessThanOrEqual(12);
    // the mirror finishes the gesture
    const g = { op: 'sub', k: 6, isX: true, where: 'L' };
    expect(L.applyGesture(one, L.mirrorOf(g))).toEqual(both);
    const end = L.applyGesture(both, { op: 'div', k: 4, isX: false, where: 'both' });
    expect(end).toEqual(E(1, 0, 0, 5));
    expect(L.readOff(end)).toBe(5);
    expect(L.readOff(E(0, 7, 1, 0))).toBe(7);
    expect(L.readOff(both)).toBe(null);
    expect(L.applyGesture(E(1, 2, 3, 4), { op: 'mul', k: 2, isX: false, where: 'R' })).toEqual(E(1, 2, 6, 8));
  });
  it('writes the gestures and what the balance shows', () => {
    expect(L.gestureTex({ op: 'sub', k: 6, isX: true })).toBe('- 6x');
    expect(L.gestureTex({ op: 'add', k: 1, isX: true })).toBe('+ x');
    expect(L.gestureTex({ op: 'div', k: 4, isX: true })).toBe('\\div 4');
    expect(L.gestureWords({ op: 'sub', k: 6, isX: true, where: 'both' })).toBe('Tu retires $6x$ aux deux membres.');
    expect(L.gestureWords({ op: 'mul', k: 2, isX: false, where: 'L' })).toBe(
      'Tu multiplies le membre de gauche seulement par $2$.',
    );
    expect(L.balanceWords(E(4, 0, 6, 20), 5, { op: 'sub', k: 6, isX: true, where: 'L' })).toContain(
      'le plateau de droite est plus lourd',
    );
    expect(L.balanceWords(E(1, 0, 0, 5), 5, null)).toBe(`Une caisse seule pèse autant que $5$${NBSP}: $x = 5$.`);
    expect(L.balanceWords(E(4, 0, 0, 20), 5, null)).toContain('$4$ caisses pèsent autant que $20$');
    expect(L.balanceWords(E(2, 3, 2, 3), 1, null)).toContain('pour tout nombre');
    expect(L.balanceWords(e0, 5, null)).toBe(`La balance est droite${NBSP}: les deux membres pèsent autant.`);
  });
  it('draws the pans: crates and weights one by one, big amounts as one labelled piece, negatives as balloons', () => {
    expect(L.panOf(3, 2).map((p) => `${p.kind}${p.v}`)).toEqual(['x1', 'x1', 'x1', 'u1', 'u1']);
    expect(L.panOf(10, 0)).toEqual([{ kind: 'x', v: 10, neg: false }]);
    expect(L.panOf(0, 78).map((p) => p.v)).toEqual([50, 20, 5, 2, 1]);
    expect(L.panOf(0, 4.5).map((p) => p.v)).toEqual([2, 2, 0.5]);
    expect(L.panOf(0.15, 0)).toEqual([{ kind: 'x', v: 0.15, neg: false }]);
    expect(L.panOf(-2, -3).every((p) => p.neg)).toBe(true);
    expect(L.panOf(0, 99.99)).toHaveLength(1);
    // what a pan shows adds up to its member
    for (const [c, n] of [
      [6, 20],
      [45, 200],
      [0.3, 4.5],
      [2, 120],
    ]) {
      const ps = L.panOf(c, n);
      const xs = ps.filter((p) => p.kind === 'x').reduce((t, p) => t + p.v, 0);
      const us = ps.filter((p) => p.kind === 'u').reduce((t, p) => t + p.v, 0);
      expect(xs).toBeCloseTo(c, 9);
      expect(us).toBeCloseTo(n, 9);
    }
    // taking a piece off is a gesture on its side
    expect(L.takeOff({ kind: 'u', v: 5, neg: false }, 'R')).toEqual({ op: 'sub', k: 5, isX: false, where: 'R' });
    expect(L.takeOff({ kind: 'x', v: 1, neg: true }, 'L')).toEqual({ op: 'add', k: 1, isX: true, where: 'L' });
  });
  it('offers the terms on the balance, and walks the amounts', () => {
    expect(L.termsOf(e0).map(L.gestureTex)).toEqual(['- 6x', '- 10x', '- 20']);
    expect(L.termsOf(E(4, 0, 0, 20)).map(L.gestureTex)).toEqual(['- 4x', '- 20', '\\div 4']);
    expect(L.termsOf(E(2, -3, 0, 5)).map(L.gestureTex)).toEqual(['- 2x', '+ 3', '- 5']);
    expect(L.amountStep(6, 1)).toBe(7);
    expect(L.amountStep(6, -1)).toBe(5);
    expect(L.amountStep(11, 1)).toBe(12);
    expect(L.amountStep(0.05, -1)).toBe(0.05);
    expect(L.amountStep(200, 1)).toBe(200);
    // every term of every situation is an amount he can also reach with − and +
    for (const s of REAL) for (const v of s.eq) if (v) expect(L.AMOUNTS, s.id).toContain(v);
  });
});

describe('the tries, the lines and the bars', () => {
  const cinema = L.situationOf('cinema');
  it('tries numbers in order, each once, eight at most; the first ones avoid the solution', () => {
    expect(L.addTry([2, 8], 5)).toEqual([2, 5, 8]);
    expect(L.addTry([2, 5], 5)).toEqual([2, 5]);
    expect(L.addTry([0, 1, 2, 3, 4, 6, 7, 8], 5)).toHaveLength(8);
    for (const s of [...REAL, L.situationOf('free')]) {
      const t = L.firstTries(s);
      expect(t.length, s.id).toBe(3);
      const sol = L.solutionOf(L.eqOf(s));
      expect(
        t.some((v) => Math.abs(v - sol.x) < 1e-9),
        s.id,
      ).toBe(false);
      for (const v of t) expect(L.onGrid(v, s.range), s.id).toBe(v);
    }
    expect(L.fiveOf([0, 10, 1])).toEqual([0, 3, 5, 8, 10]);
  });
  it('checks a number in both members, and says whether it makes sense', () => {
    expect(L.checkWords(cinema, 5)).toBe(
      `Pour $x = 5$${NBSP}: $10 \\times 5 = 50$ et $6 \\times 5 + 20 = 50$. Les deux membres sont égaux${NBSP}: $5$ est solution.`,
    );
    expect(L.checkWords(cinema, 4)).toContain('n’est pas solution');
    expect(L.senseWords(cinema, 5)).toBe(`$5$${NBSP}séances${NBSP}: un nombre entier, cela a du sens.`);
    expect(L.senseWords(cinema, 3.5)).toContain('ce n’est pas un nombre entier');
    expect(L.senseWords(cinema, -2)).toContain('négatif');
    expect(L.senseWords(L.situationOf('taxi'), 6.5)).toContain('positif');
    expect(L.withUnit(L.situationOf('three'), 23)).toBe('$23$');
    expect(L.withUnit(cinema, 1)).toBe(`$1$${NBSP}séance`);
  });
  it('compares the two offers and finds where the lines cross', () => {
    expect(L.offerWords(cinema, 3)).toBe(
      `Pour $3$${NBSP}séances, sans carte $30$${NBSP}€ et avec la carte $38$${NBSP}€. Sans carte${NBSP}: $8$${NBSP}€ de moins.`,
    );
    expect(L.offerWords(L.situationOf('phone'), 7)).toContain('forfait A');
    expect(L.offerWords(cinema, 5)).toContain('les droites se croisent ici');
    expect(L.crossOf(cinema)).toEqual({ x: 5, y: 50 });
    expect(L.crossOf(L.situationOf('free', { a: 1, b: 0, c: 1, d: 3 }))).toBe(null);
  });
  it('cuts the bars, and takes off what is common', () => {
    const e = L.eqOf(cinema);
    expect(L.barsOf(e, false)).toEqual({
      L: [{ kind: 'x', v: 10, common: false }],
      R: [
        { kind: 'x', v: 6, common: false },
        { kind: 'n', v: 20, common: false },
      ],
    });
    const c = L.barsOf(e, true);
    expect(c.L).toEqual([
      { kind: 'x', v: 6, common: true },
      { kind: 'x', v: 4, common: false },
    ]);
    expect(c.R[0]).toEqual({ kind: 'x', v: 6, common: true });
    expect(L.restOf(e)).toEqual(E(4, 0, 0, 20));
    expect(L.restOf(L.eqOf(L.situationOf('savings')))).toEqual(E(0, 60, 15, 0));
    expect(L.barsWords(cinema, 5, false)).toContain('la même longueur');
    expect(L.barsWords(cinema, 4, true)).toContain('il reste $4x = 20$');
  });
});

describe('French typography', () => {
  it('every sentence and every statement is clean', () => {
    const texts = [];
    for (const s of [...REAL, L.situationOf('free')]) {
      texts.push(s.name, s.line, s.L.name, s.L.words, s.R.name, s.R.words, s.xName);
      texts.push(s.text.map((t) => (typeof t === 'string' ? t : t.t)).join(''));
      for (const p of L.piecesOf(s)) {
        if (p.why) texts.push(p.why);
        if (p.useless) texts.push(p.useless);
      }
      const e = L.eqOf(s);
      const sol = L.solutionOf(e);
      texts.push(s.answer(sol.x), L.senseWords(s, sol.x), L.checkWords(s, s.x0), L.offerWords(s, s.x0));
      texts.push(L.barsWords(s, s.x0, true), L.unknownWords(s, 'w'), L.balanceWords(e, sol.x, null));
    }
    for (const t of texts) expect(typographyErrors(t), t).toEqual([]);
  });
});

describe('the atelier drawn', () => {
  it('opens alive on the cinema card: the statement filling the equation, every situation on the wall', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="equation-atelier"');
    expect(html).toContain('data-lab-situation="cinema"');
    expect(html).toContain('data-lab-view="bench"');
    expect(html).toContain('data-lab-unknown="w"');
    expect(html).toContain('data-lab-filled="1/3"');
    expect(html).toContain('data-lab-auto="on"');
    expect(html).toContain('data-lab-eq="10|0|6|20"');
    expect(html).toContain('data-lab-solution="5"');
    for (const s of L.SITUATIONS) expect(html).toContain(`data-lab-situation="${s.id}"`);
    expect(L.SITUATIONS.length).toBeGreaterThanOrEqual(8);
    for (const v of ['bench', 'balance', 'try', 'offers', 'bars']) expect(html).toContain(`data-lab-tab="${v}"`);
    for (const id of ['p', 'q', 'f', 'w', 'k', 'h']) expect(html).toContain(`data-lab-piece="${id}"`);
    expect(html).toContain('data-lab-member="L"');
    expect(html).toContain('data-lab-member="R"');
    expect(html).toContain('data-lab-bin');
    expect(html).toContain('data-lab-go="to-balance"');
    expect(html).toContain('le nombre de séances');
    expect(html).not.toMatch(/\$[^<]*\$/); // every formula went through KaTeX
  });
  it('the balance: level, its pieces, its gestures; tilted after a gesture on one side', () => {
    const html = draw({ view: 'balance' });
    expect(html).toContain('data-lab-tilt="level"');
    expect(html).toContain('data-lab-bal="10|0|6|20"');
    expect(html).toContain('data-lab-pan="L"');
    expect(html).toContain('data-lab-drag="tray:x"');
    expect(html).toContain('data-lab-drag="pan:R:0"');
    expect(html).toContain('data-lab-sea');
    expect(html).toContain('data-lab-chip="op:sub"');
    expect(html).toContain('data-lab-step="k+"');
    expect(html).toContain('data-lab-term="sub:6x"');
    for (const g of ['left', 'both', 'right', 'undo', 'reset']) expect(html).toContain(`data-lab-go="${g}"`);
    const g = { op: 'sub', k: 6, isX: true, where: 'L' };
    const tilted = draw({
      view: 'balance',
      bal: E(4, 0, 6, 20),
      hist: [{ g, before: E(10, 0, 6, 20) }],
      pending: g,
    });
    expect(tilted).toContain('data-lab-tilt="right"');
    expect(tilted).toContain('data-lab-pending="L"');
    expect(tilted).toContain('data-lab-go="mirror"');
    expect(tilted).toContain('data-lab-steps="1"');
    const found = draw({ view: 'balance', bal: E(1, 0, 0, 5) });
    expect(found).toContain('data-lab-read="5"');
    expect(found).toContain('data-lab-found="5"');
    expect(found).toContain('data-lab-go="to-try"');
    expect(found).toContain('data-lab-answer');
    expect(found).not.toMatch(/\$[^<]*\$/);
  });
  it('the tries, the two offers and the bars, each already filled', () => {
    const t = draw({ view: 'try' });
    expect(t).toContain('data-lab-tries="3"');
    expect(t).toContain('data-lab-try-col="3:30:38"');
    expect(t).toContain('data-lab-rel="9:&gt;"');
    expect(t).toContain('data-lab-go="five"');
    expect(t).toContain('data-lab-signs');
    expect(t).toContain('la comparaison change de sens');
    const eq = draw({ view: 'try', tx: 5, tries: [3, 5, 9] });
    expect(eq).toContain('data-lab-sense');
    expect(eq).toContain('data-lab-answer');
    const o = draw({ view: 'offers' });
    expect(o).toContain('data-lab-cross="5:50"');
    expect(o).toContain('data-lab-slider="cursor"');
    expect(o).toContain('data-lab-go="to-cross"');
    const b = draw({ view: 'bars', bx: 5, common: true });
    expect(b).toContain('data-lab-common="on"');
    expect(b).toContain('data-lab-bar="L:50"');
    expect(b).toContain('data-lab-seg="L:x:6:common"');
    expect(b).toContain('data-lab-rest');
    for (const h of [t, o, b]) expect(h).not.toMatch(/\$[^<]*\$/);
  });
  it('« À moi » shows his four numbers; every situation draws in every view', () => {
    const f = draw({ sit: 'free', coef: { a: 2, b: 5, c: 4, d: 1 }, view: 'balance', bal: E(2, 5, 4, 1) });
    expect(f).toContain('data-lab-eq="2|5|4|1"');
    for (const k of ['a', 'b', 'c', 'd']) expect(f).toContain(`data-lab-step="${k}+"`);
    for (const s of L.SITUATIONS)
      for (const view of ['bench', 'balance', 'try', 'offers', 'bars']) {
        const sit = L.situationOf(s.id);
        const h = draw({
          sit: s.id,
          view,
          bal: L.eqOf(sit),
          tries: L.firstTries(sit),
          tx: sit.x0,
          ox: sit.x0,
          bx: sit.x0,
        });
        expect(h, `${s.id} ${view}`).toContain(`data-lab-view="${view}"`);
        expect(h, `${s.id} ${view}`).not.toContain('#cc0000'); // an unknown command, drawn in red by KaTeX;
      }
  });
});
