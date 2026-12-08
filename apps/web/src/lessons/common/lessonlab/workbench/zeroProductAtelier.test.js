// « Le produit nul »: the factors and their product, the zeros, the substitution written out, the line of x (snap,
// nudge, sweep), the sign table, the « = 6 » bench, the plans of factorising, the tries, every situation's data (true,
// consistent, its zeros where its story says), the words — and the atelier drawn in each view, with its hooks.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./zeroProductAtelier');
const { ZeroProductAtelier } = await import('./tools/ZeroProductAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const draw = (state) =>
  renderToString(createElement(ZeroProductAtelier, { state, setState: () => {}, play: () => {} })).replaceAll(
    '<!-- -->',
    '',
  );

describe('two factors and their product', () => {
  it('computes the factors, the product and which factor is 0', () => {
    expect(L.productAt([2, -8], [1, 3], 4)).toEqual([0, 7, 0]);
    expect(L.productAt([5, 0], [-1, 3], 1.5)).toEqual([7.5, 1.5, 11.25]);
    expect(L.zeroAt([2, -8], [1, 3], 4)).toBe('first');
    expect(L.zeroAt([2, -8], [1, 3], -3)).toBe('second');
    expect(L.zeroAt([1, -2], [2, -4], 2)).toBe('both');
    expect(L.zeroAt([1, -2], [1, 3], 1)).toBe('none');
    expect(L.zerosOf([2, -8], [1, 3])).toEqual([-3, 4]);
    expect(L.zerosOf([1, -2], [2, -4])).toEqual([2]);
    expect(L.rootOf([-5, 4])).toBe(0.8);
    expect(L.val([0.04, 0], 15)).toBe(0.6);
    expect(L.signOf(-0.2)).toBe(-1);
  });
  it('writes the factors, the product and the substitution', () => {
    expect(L.facTex([1, -3])).toBe('x - 3');
    expect(L.facTex([-1, 3], 't')).toBe('3 - t');
    expect(L.facTex([-5, 4], 't')).toBe('4 - 5t');
    expect(L.facTex([0.5, 0])).toBe('0{,}5x');
    expect(L.facTex([-1, -2])).toBe('-x - 2');
    expect(L.prodTex([5, 0], [-1, 3], 't')).toBe('5t(3 - t)');
    expect(L.prodTex([1, -4], [2, 1])).toBe('(x - 4)(2x + 1)');
    expect(L.prodTex([1, -3], [2, 0])).toBe('2x(x - 3)');
    expect(L.prodTex([2, 0], [3, 0])).toBe('2x \\times 3x');
    expect(L.subTex([2, -8], 4)).toBe('2 \\times 4 - 8');
    expect(L.subTex([1, -3], -2)).toBe('(-2) - 3');
    expect(L.subTex([-1, 3], 1.5)).toBe('3 - 1{,}5');
    expect(L.stepsTex([2, -8], [1, 3], 4)).toBe('(2 \\times 4 - 8)(4 + 3) = \\boxed{0} \\times 7 = 0');
    expect(L.stepsTex([5, 0], [-1, 3], 1.5)).toBe('(5 \\times 1{,}5)(3 - 1{,}5) = 7{,}5 \\times 1{,}5 = 11{,}25');
    expect(L.stepsTex([1, -3], [1, 2], -4)).toBe('((-4) - 3)((-4) + 2) = (-7) \\times (-2) = 14');
    expect(L.eurTex(7.5)).toBe('7{,}50');
    expect(L.eurTex(45)).toBe('45');
    expect(L.eurTex(-1250.4)).toBe('-1\\,250{,}40');
  });
});

describe('the line of x', () => {
  const R = [-6, 6, 0.5];
  it('widens the range only to show a zero that stands outside', () => {
    expect(L.rangeFor(R, [-3, 4])).toEqual(R);
    expect(L.rangeFor([0, 30, 1], [0, 30])).toEqual([0, 30, 1]);
    const wide = L.rangeFor(R, [-2, 18]);
    expect(wide[0]).toBe(-6);
    expect(wide[1]).toBeGreaterThan(18);
  });
  it('snaps onto a zero within half a step, else onto the grid', () => {
    expect(L.snapX(0.4, R, [1 / 3])).toBeCloseTo(1 / 3, 9);
    expect(L.snapX(1.1, R, [1 / 3])).toBe(1);
    expect(L.snapX(99, R, [])).toBe(6);
  });
  it('steps without jumping over a zero', () => {
    expect(L.nudge(0, 1, R, [1 / 3])).toBeCloseTo(1 / 3, 9);
    expect(L.nudge(1 / 3, 1, R, [1 / 3])).toBe(0.5);
    expect(L.nudge(1 / 3, -1, R, [1 / 3])).toBe(0);
    expect(L.nudge(1, -1, R, [])).toBe(0.5);
    expect(L.nudge(6, 1, R, [])).toBe(6);
  });
  it('sweeps across the range, through every zero', () => {
    const pts = L.sweepPath([-6, 6, 0.5], [1 / 3, 4]);
    expect(pts[0]).toBe(-6);
    expect(pts.at(-1)).toBe(6);
    expect(pts.some((p) => Math.abs(p - 1 / 3) < 1e-9)).toBe(true);
    expect(pts).toContain(4);
    expect(pts.length).toBeLessThan(60);
    expect([...pts].sort((p, q) => p - q)).toEqual(pts);
    expect(L.sweepPath([-0.5, 1, 0.1], [0, 3], -0.5).at(-1)).toBe(1);
  });
  it('writes graduations the French way', () => {
    expect(L.tickText(2.5)).toBe('2,5');
    expect(L.tickText(-3)).toBe('−3');
    expect(L.tickText(10000)).toBe('10 000');
    expect(L.ticksOf(0, 30, 6).ticks).toEqual([0, 5, 10, 15, 20, 25, 30]);
    const [lo, hi] = L.yWindow([5, 0], [-1, 3], [-0.5, 3.5]);
    expect(lo).toBeLessThan(0);
    expect(hi).toBeGreaterThan(11.25);
    expect(L.factorMax([5, 0], [-1, 3], [-0.5, 3.5])).toEqual([17.5, 3.5]);
  });
});

describe('the sign table', () => {
  it('alternates intervals and zeros, with the rule of signs', () => {
    const t = L.signTable([1, -3], [1, 2], [-6, 6]);
    expect(t.map((c) => c.kind)).toEqual(['gap', 'zero', 'gap', 'zero', 'gap']);
    expect(t.map((c) => c.p)).toEqual([1, 0, -1, 0, 1]);
    expect(t[0]).toMatchObject({ a: -1, b: -1 });
    expect(t[2]).toMatchObject({ a: -1, b: 1 });
    expect(t[1]).toMatchObject({ x: -2, a: -1, b: 0 });
    expect(L.colOf(t, -2)).toBe(1);
    expect(L.colOf(t, 0)).toBe(2);
    expect(L.colOf(t, 5)).toBe(4);
    expect(L.colsUpTo(t, 0)).toEqual([0, 1, 2]);
  });
  it('a zero at the edge of the range opens the table', () => {
    const t = L.signTable([1, 0], [-5, 4], [0, 1.2]);
    expect(t.map((c) => c.kind)).toEqual(['zero', 'gap', 'zero', 'gap']);
    expect(t[1].p).toBe(1);
    expect(t[3].p).toBe(-1);
  });
  it('a double zero is one column', () => {
    const t = L.signTable([1, -2], [2, -4], [-6, 6]);
    expect(t.map((c) => c.kind)).toEqual(['gap', 'zero', 'gap']);
    expect(t.map((c) => c.p)).toEqual([1, 0, 1]);
  });
});

describe('the state', () => {
  it('moving x fills the seen columns and the zeros met', () => {
    const st = { sit: 'kick', A: null, B: null, x: 1, seen: null, found: [] };
    const a = L.moveTo(st, 3);
    expect(a.x).toBe(3);
    expect(a.found).toEqual([3]);
    expect(a.seen).toEqual([0, 1, 2, 3]);
    const b = L.moveTo(a, 0);
    expect(b.found).toEqual([0, 3]);
    expect(L.moveTo(b, 0).found).toEqual([0, 3]);
  });
  it('a coefficient changed turns the atelier into « À moi »', () => {
    const st = { sit: 'kick', A: null, B: null, x: 1, seen: [0], found: [3] };
    const p = L.editFactors(st, 'B', 'b', 1);
    expect(p).toMatchObject({ sit: 'free', A: [5, 0], B: [-1, 4], seen: null, found: [], tries: null });
    expect(L.editFactors({ ...st, sit: 'free', A: [1, 0], B: [1, 9] }, 'B', 'b', 1).B).toEqual([1, 9]);
    expect(L.editFactors({ sit: 'juice', x: 2 }, 'B', 'b', 1).B).toEqual([-20, 81]);
    expect(L.editFactors(st, 'A', 'a', 1).A).toEqual([5, 0]);
    expect(L.editFactors(st, 'A', 'a', -1).A).toEqual([4, 0]);
  });
  it('the ladder of a coefficient never reaches 0', () => {
    expect(L.ladderStep(0.5, -1)).toBe(-0.5);
    expect(L.ladderStep(0.04, 1)).toBe(0.5);
    expect(L.ladderStep(0.04, -1)).toBe(-0.5);
    expect(L.ladderStep(-5, -1)).toBe(-5);
    expect(L.A_LADDER).not.toContain(0);
  });
});

describe('« = 6 ? »', () => {
  it('many pairs make 6, every pair that makes 0 has a 0', () => {
    for (const k of [6, -4, 7, 12, 1])
      for (const [a, b] of L.pairsFor(k)) {
        expect(a * b).toBeCloseTo(k, 9);
        expect(a === 0 || b === 0).toBe(false);
      }
    expect(L.pairsFor(6)).toHaveLength(6);
    for (const [a, b] of L.pairsFor(0)) expect(a === 0 || b === 0).toBe(true);
  });
  it('the trick works for 0, not for 6', () => {
    const A = [1, -1];
    const B = [1, 2];
    expect(L.trickOf(A, B, 0).works).toBe(true);
    const t = L.trickOf(A, B, 6);
    expect(t.works).toBe(false);
    expect(t.tries.map((q) => q.x)).toEqual([7, 4]);
    expect(t.tries.map((q) => q.p)).toEqual([54, 18]);
    expect(L.solveFor(A, B, 4)).toEqual([-3, 2]);
    expect(L.solveFor(A, B, 0)).toEqual([-2, 1]);
    expect(L.solveFor([1, 0], [-1, 0], 4)).toEqual([]);
    expect(L.eqTex('x', 2)).toBe('x = 2');
    expect(L.eqTex('x', Math.sqrt(2))).toBe('x \\approx 1{,}41');
  });
});

describe('factorising first', () => {
  it('turns each equation into a product equal to 0, whose zeros solve it', () => {
    for (const ex of L.EXPRS) {
      const e = L.exprOf(ex.id);
      const plan = L.planOf(e);
      expect(plan.steps.length).toBe(plan.notes.length);
      const [F, G] = plan.factors;
      for (const z of plan.zeros) {
        expect(L.productAt(F, G, z)[2]).toBeCloseTo(0, 9);
        // the equation as written holds for each zero
        const lhs = e.kind === 'common' ? z * z + e.q * z : (e.s * z) ** 2 - e.r * e.r;
        expect(lhs).toBeCloseTo(0, 9);
      }
      expect(plan.zeros).toHaveLength(2);
    }
  });
  it('writes the chain of x² − 5x = 0, x² = 7x and 4x² − 25 = 0', () => {
    expect(L.planOf(L.exprOf('f-5x')).steps).toEqual([
      'x^2 - 5x = 0',
      'x \\times x - 5 \\times x = 0',
      'x(x - 5) = 0',
      'x = 0 \\text{ ou } x - 5 = 0',
      'x = 0 \\text{ ou } x = 5',
    ]);
    const p7 = L.planOf(L.exprOf('f-7x'));
    expect(p7.steps[0]).toBe('x^2 = 7x');
    expect(p7.steps[1]).toBe('x^2 - 7x = 0');
    expect(p7.trap.words).toContain('perdre la solution $0$');
    const p25 = L.planOf(L.exprOf('f-25'));
    expect(p25.steps).toContain('(2x)^2 - 5^2 = 0');
    expect(p25.steps).toContain('(2x + 5)(2x - 5) = 0');
    expect(p25.steps.at(-1)).toBe('x = -2{,}5 \\text{ ou } x = 2{,}5');
    expect(L.planOf(L.exprOf('f-6x')).zeros).toEqual([-6, 0]);
    expect(L.planOf(L.exprOf('f-16')).trap.tex).toContain('x = 4');
    expect(L.planOf(L.exprOf('f-9')).trap).toBe(null);
  });
  it('« À moi » builds x² − kx or x² − k² with his k', () => {
    expect(L.planOf(L.exprOf('f-moi', 'common', 3)).steps[0]).toBe('x^2 - 3x = 0');
    expect(L.planOf(L.exprOf('f-moi', 'squares', 7)).zeros).toEqual([-7, 7]);
  });
  it('the tiles are the same areas: square minus strips = rectangle', () => {
    const e = L.exprOf('f-5x');
    expect(L.tilesAt(e, 3)).toMatchObject({ sides: [3, -2], area: -6, zero: false });
    expect(L.tilesAt(e, 5)).toMatchObject({ sides: [5, 0], area: 0, zero: true });
    expect(L.tilesAt(L.exprOf('f-9'), 5)).toMatchObject({ sides: [8, 2], area: 16 });
    expect(L.tilesAt(L.exprOf('f-25'), 2.5).zero).toBe(true);
  });
});

describe('checking by substitution', () => {
  it('writes the try and offers the zeros, their opposites, 0 and 1', () => {
    expect(L.tryOf([1, -2], [1, 5], 2)).toMatchObject({ zero: true, p: 0 });
    expect(L.tryOf([1, -2], [1, 5], -2).p).toBe(-12);
    expect(L.candidatesOf([1, -2], [1, 5])).toEqual([-5, -2, 0, 1, 2, 5]);
    expect(L.addTry([1, 2], 2)).toEqual([2, 1]);
    expect(L.addTry([1, 2, 3, 4, 5], 6)).toEqual([6, 1, 2, 3, 4]);
    expect(L.addFound([3], 0)).toEqual([0, 3]);
    expect(L.xAttr(1 / 3)).toBe('0.333333');
  });
});

describe('the situations', () => {
  it('« À moi » first, then at least eleven real ones, each id once', () => {
    expect(L.SITUATIONS[0].id).toBe('free');
    expect(L.SITUATIONS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(L.SITUATIONS.map((q) => q.id)).size).toBe(L.SITUATIONS.length);
    expect(L.situationOf('nope').id).toBe('free');
  });
  it('their zeros stand where their stories say, inside their ranges, on the grid or snapped', () => {
    const where = {
      kick: [0, 3],
      diver: [0, 0.8],
      fountain: [0, 4],
      juice: [1, 4],
      rope: [0, 10],
      skate: [0, 6],
      bridge: [0, 30],
      rocket: [0, 6],
      trampoline: [0, 1],
      game: [0, 30],
      sheet: [-0.5, 4],
    };
    for (const q of L.SITUATIONS.slice(1)) {
      expect(L.zerosOf(q.A, q.B), q.id).toEqual(where[q.id]);
      const [lo, hi] = q.range;
      for (const z of L.zerosOf(q.A, q.B)) expect(z >= lo && z <= hi, q.id).toBe(true);
      expect(q.x0 >= lo && q.x0 <= hi).toBe(true);
      expect(L.productAt(q.A, q.B, q.x0)[2]).not.toBe(0); // alive: x0 is not already a zero
    }
  });
  it('their numbers are true orders of magnitude', () => {
    const top = (id) => {
      const q = L.situationOf(id);
      const [lo, hi] = q.range;
      let m = -Infinity;
      for (let i = 0; i <= 400; i += 1) m = Math.max(m, L.productAt(q.A, q.B, lo + ((hi - lo) * i) / 400)[2]);
      return m;
    };
    expect(top('kick')).toBeCloseTo(11.25, 1); // 15 m/s straight up
    expect(top('rocket')).toBeCloseTo(45, 0);
    expect(top('trampoline')).toBeCloseTo(1.25, 2);
    expect(top('fountain')).toBeCloseTo(2, 2);
    expect(top('bridge')).toBeCloseTo(9, 1);
    expect(top('rope')).toBe(25); // a 5 m square: the largest rectangle of 20 m of rope
    expect(top('juice')).toBeCloseTo(45, 0);
    expect(top('game')).toBeCloseTo(225, 0);
    expect(-L.productAt([0.25, 0], [1, -6], 3)[2]).toBe(2.25); // the half-pipe is 2,25 m deep
    expect(L.productAt([1, 0], [-5, 4], 1.2)[2]).toBeGreaterThan(-3); // Inès is still above the water
  });
  it('every sentence keeps French typography and the girls and boys are as many', () => {
    const texts = [];
    for (const q of L.SITUATIONS) {
      texts.push(q.name, q.line, q.xName);
      const [lo, hi, st] = q.range;
      for (let x = lo; x <= hi + 1e-9; x = Math.round((x + st) * 1e9) / 1e9) {
        const [u, w, p] = L.productAt(q.A, q.B, x);
        if (q.say) texts.push(q.say(x, p, u, w));
        texts.push(...L.factorWords(q.A, q.B, x, q.v));
      }
      for (const c of L.signTable(q.A, q.B, q.range)) texts.push(L.signWords(c));
      for (const k of [0, 6, -4]) texts.push(...L.sixWords(q.A, q.B, k, q.v));
    }
    for (const ex of L.EXPRS) {
      const e = L.exprOf(ex.id);
      const plan = L.planOf(e);
      texts.push(ex.name, ...plan.notes, L.tilesAt(e, 3).words, L.tilesAt(e, plan.zeros[1]).words);
      if (plan.trap) texts.push(plan.trap.words);
    }
    for (const t of texts) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(t, t).not.toMatch(/\d (€|m|s|m²)\b/);
      expect(t, t).not.toMatch(/faux/i);
    }
    const all = L.SITUATIONS.map((q) => q.line).join(' ');
    const girls = ['Inès', 'Léa', 'Jade', 'Chloé'].filter((n) => all.includes(n));
    const boys = ['Hugo', 'Lucas', 'Yanis', 'Nathan'].filter((n) => all.includes(n));
    expect(girls.length).toBe(boys.length);
  });
  it('the words describe one zero, two, or none', () => {
    expect(L.factorWords([2, -8], [1, 3], 4)[1]).toContain('un seul $0$ suffit');
    expect(L.factorWords([1, -2], [2, -4], 2)[0]).toContain('en même temps');
    expect(L.factorWords([1, -2], [1, 3], -4)[1]).toContain('négatifs');
    expect(L.sixWords([1, -1], [1, 2], 6)[1]).toContain('$54$ et $18$, pas $6$');
  });
});

describe('the atelier drawn', () => {
  it('opens alive on the kicked ball: the area view, the formula, the gauges, the situations', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="zero-product-atelier"');
    expect(html).toContain('data-lab-situation="kick"');
    expect(html).toContain('data-lab-view="area"');
    expect(html).toContain('data-lab-x="1"');
    expect(html).toContain('data-lab-product="10"');
    expect(html).toContain('data-lab-zero="none"');
    expect(html).toContain('data-lab-zeros="0;3"');
    expect(html).toContain('data-lab-factors="5,0|-1,3"');
    expect(html).toContain('data-lab-seen="3/5"');
    expect(html).toContain('data-lab-gauge="first"');
    expect(html).toContain('data-lab-rect="pos"');
    expect(html).toContain('data-lab-lamp="on"');
    expect(html).toContain('data-lab-slider="x"');
    expect(html).toContain('data-lab-step="x-"');
    expect(html).toContain('data-lab-go="sweep"');
    expect(html).toContain('data-lab-step="d+"');
    expect(html).toContain('data-lab-value="a"');
    for (const v of ['area', 'signs', 'curve', 'six', 'factor', 'check']) expect(html).toContain(`data-lab-tab="${v}"`);
    for (const q of L.SITUATIONS) expect(html).toContain(`data-lab-situation="${q.id}"`);
    expect(html.match(/class="lk-card/g).length).toBeGreaterThanOrEqual(8);
    expect(html).toContain('Hugo');
    expect(html).not.toMatch(/\$[^<]*\$/); // every formula went through KaTeX
  });
  it('a factor at 0: the rectangle flat, the lamp out, the zero met', () => {
    const html = draw({ x: 3, found: [3] });
    expect(html).toContain('data-lab-zero="second"');
    expect(html).toContain('data-lab-product="0"');
    expect(html).toContain('data-lab-rect="flat"');
    expect(html).toContain('data-lab-lamp="off"');
    expect(html).toContain('data-lab-found-jump="3"');
    expect(html).toContain('suffit.');
  });
  it('the sign table, the curve', () => {
    const signs = draw({ view: 'signs', x: 2, seen: [0, 1, 2] });
    expect(signs).toContain('data-lab-table');
    expect(signs).toContain('data-lab-drag="line"');
    expect(signs).toContain('data-lab-cell="p:2"');
    expect(signs).toContain('data-lab-col="2"');
    const curve = draw({ view: 'curve' });
    expect(curve).toContain('data-lab-drag="curve"');
    expect(curve).toContain('data-lab-cross="3"');
    expect(curve).toContain('data-lab-chip="lines:all"');
  });
  it('« = 6 ? »: the pairs, the trick, the line', () => {
    const six = draw({ view: 'six', sit: 'free' });
    expect(six).toContain('data-lab-k="6"');
    expect(six).toContain('data-lab-trick="fails"');
    expect(six).toContain('data-lab-pair="2x3"');
    expect(six).toContain('data-lab-step="k+"');
    const zero = draw({ view: 'six', sit: 'free', k: 0 });
    expect(zero).toContain('data-lab-trick="works"');
    expect(zero).toContain('data-lab-pair="0x7"');
  });
  it('factorising: its own wall, the steps, the tiles, the shortcut', () => {
    const html = draw({ view: 'factor', expr: 'f-7x', fs: 3, trap: true });
    expect(html).toContain('data-lab-expr="f-7x"');
    expect(html).toContain('data-lab-fstep="3"');
    expect(html).toContain('data-lab-situation="f-moi"');
    expect(html).toContain('data-lab-go="next"');
    expect(html).toContain('data-lab-trap="on"');
    expect(html).toContain('data-lab-trap-card');
    expect(html).toContain('data-lab-tiles');
    expect(html).toContain('data-lab-slider="fx"');
    const moi = draw({ view: 'factor', expr: 'f-moi', fkind: 'squares', fk: 5 });
    expect(moi).toContain('data-lab-chip="kind:squares"');
    expect(moi).toContain('data-lab-step="fk+"');
  });
  it('checking: the slot, the numbers to drop, the tries', () => {
    const html = draw({ view: 'check', tries: [3, -3] });
    expect(html).toContain('data-lab-slot');
    expect(html).toContain('data-lab-drag="try:3"');
    expect(html).toContain('data-lab-try="3:0"');
    expect(html).toContain('data-lab-try="-3:-90"');
    expect(html).toContain('data-lab-go="try"');
    expect(html).toContain('data-lab-tries="3;-3"');
  });
});
