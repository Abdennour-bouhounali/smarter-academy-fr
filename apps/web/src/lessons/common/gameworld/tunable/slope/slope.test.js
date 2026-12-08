import { describe, expect, it } from 'vitest';
import {
  answerOf,
  askTex,
  beside,
  checkSlope,
  nextIndex,
  handlesOf,
  holdTex,
  lineSides,
  mustChoose,
  opsOf,
  outcomeOf,
  playOf,
  roleOf,
  rolesOf,
  rowTex,
  runWords,
  setHandle,
  startHis,
  stepChoice,
  tri,
  winOf,
} from './slope';

const S = { unit: 'm', skin: 'zip', host: 'Le moniteur' };
const near = (a, b) => expect(a).toBeCloseTo(b, 6);
const [COS, SIN, TAN, PYTH, COMP] = [0, 1, 2, 3, 4];

describe('slope — the triangle that two data give', () => {
  it('two lengths give the third and the angles', () => {
    const X = tri({ d: 4, h: 3 });
    near(X.L, 5);
    near(X.a, 36.869898);
    near(X.a + X.c, 90);
    expect(X.known).toEqual(['d', 'h']);
    near(tri({ d: 4, L: 5 }).h, 3);
    near(tri({ h: 3, L: 5 }).d, 4);
  });
  it('a length and an angle give the rest, whichever angle is given', () => {
    const X = tri({ L: 10, a: 30 });
    near(X.h, 5);
    near(X.d, 10 * Math.cos(Math.PI / 6));
    const Y = tri({ L: 10, c: 60 });
    near(Y.a, 30);
    near(tri({ d: 8, a: 45 }).h, 8);
    near(tri({ h: 6, a: 30 }).L, 12);
  });
  it('refuses what is not a right triangle', () => {
    expect(() => tri({ a: 30, c: 60 })).toThrow();
    expect(() => tri({ d: 5, L: 4 })).toThrow();
    expect(() => tri({ d: 5 })).toThrow();
    expect(() => tri({ L: 5, a: 95 })).toThrow();
  });
  it('the second triangle of a mast shares BC', () => {
    const X = tri({ d: 6, a: 50 });
    const Y = beside(X, { a: 35 });
    near(Y.h, X.h);
    expect(Y.known).toEqual(['a']);
  });
  it('the roles of the sides change with the angle', () => {
    expect(rolesOf('a')).toEqual({ hyp: 'L', adj: 'd', opp: 'h' });
    expect(rolesOf('c')).toEqual({ hyp: 'L', adj: 'h', opp: 'd' });
    expect(roleOf('c', 'd')).toBe('opp');
    expect(lineSides(COS, 'a')).toEqual(['d', 'L']);
    expect(lineSides(SIN, 'c')).toEqual(['d', 'L']);
    expect(lineSides(TAN, 'a')).toEqual(['h', 'd']);
  });
});

describe('slope — naming the sides', () => {
  const G = { kind: 'sides' };
  const n = { T: [tri({ d: 4, h: 3 }, ['d', 'h', 'L'])], corner: 'a' };
  it('needs three different names before a launch', () => {
    expect(mustChoose(G, n, startHis(G, n))).toMatch(/chacun des trois côtés/);
    expect(mustChoose(G, n, { d: 1, h: 1, L: 0 })).toMatch(/trois noms différents/);
    expect(mustChoose(G, n, winOf(G, n))).toBeNull();
  });
  it('the right names hold; the film tries the three sides', () => {
    const his = winOf(G, n);
    expect(his).toEqual({ d: 1, h: 2, L: 0 });
    const o = outcomeOf(G, n, his);
    expect(o.ok).toBe(true);
    expect(playOf(G, n, his, o).map((f) => [f.test, f.item, f.pass])).toEqual([
      ['hyp', 'L', true],
      ['adj', 'd', true],
      ['opp', 'h', true],
    ]);
  });
  it('a side of the right angle named hypotenuse: the film stops there and never names the right side', () => {
    const his = { d: 0, h: 2, L: 1 };
    const o = outcomeOf(G, n, his);
    expect(o).toMatchObject({ ok: false, why: 'hyp' });
    expect(playOf(G, n, his, o)).toEqual([{ test: 'hyp', item: 'd', pass: false }]);
    const words = runWords(S, G, n, o, his);
    expect(words).toMatch(/touche l’angle droit/);
    expect(words).not.toMatch(/AC/);
  });
  it('adjacent and opposite swapped: said of HIS side', () => {
    const his = { d: 2, h: 1, L: 0 };
    const o = outcomeOf(G, n, his);
    expect(o.why).toBe('adj');
    expect(runWords(S, G, n, o, his)).toMatch(/ne touche pas l’angle/);
  });
  it('for the angle at C the two sides of the right angle change roles', () => {
    expect(winOf(G, { ...n, corner: 'c' })).toEqual({ d: 2, h: 1, L: 0 });
  });
});

describe('slope — the same angle, the same quotient', () => {
  const G = { kind: 'same' };
  const n = { T: [tri({ d: 4, h: 3 }, ['d', 'h', 'L'])], k: 2, want: 'h' };
  it('the height of a cable twice as long', () => {
    expect(winOf(G, n)).toEqual({ n: 6 });
    expect(outcomeOf(G, n, { n: 6 }).ok).toBe(true);
    expect(askTex(G, n, { n: 0 })).toBe('\\dfrac{3}{5} = \\dfrac{?}{10} \\;?');
  });
  it('another height gives another angle, which is said; the right height is not', () => {
    const o = outcomeOf(G, n, { n: 5 });
    expect(o).toMatchObject({ ok: false, why: 'angle' });
    near(o.angle, 30);
    const words = runWords(S, G, n, o, { n: 5 });
    expect(words).toMatch(/30\^\\circ/);
    expect(words).not.toMatch(/\$6\$/);
  });
  it('a height the cable cannot reach', () => {
    expect(outcomeOf(G, n, { n: 12 }).why).toBe('reach');
    expect(outcomeOf(G, n, { n: 0 }).why).toBe('reach');
  });
  it('the ground of the longer cable', () => {
    expect(winOf(G, { ...n, want: 'd' })).toEqual({ n: 8 });
  });
});

describe('slope — a line is a quotient', () => {
  const G = { kind: 'ratio' };
  const X = tri({ d: 4, h: 3 }, ['d', 'h', 'L']);
  it('cos, sin and tan of the angle at A', () => {
    expect(winOf(G, { T: [X], corner: 'a', line: COS })).toEqual({ top: 0, bottom: 2 });
    expect(winOf(G, { T: [X], corner: 'a', line: SIN })).toEqual({ top: 1, bottom: 2 });
    expect(winOf(G, { T: [X], corner: 'a', line: TAN })).toEqual({ top: 1, bottom: 0 });
    expect(winOf(G, { T: [X], corner: 'c', line: COS })).toEqual({ top: 1, bottom: 2 });
  });
  it('his quotient is computed and written; a miss does not say which sides were right', () => {
    const n = { T: [X], corner: 'a', line: SIN };
    const his = { top: 0, bottom: 2 };
    const o = outcomeOf(G, n, his);
    expect(o.ok).toBe(false);
    near(o.value, 0.8);
    expect(holdTex(G, n, o, his)).toBe('\\dfrac{AB}{AC} = \\dfrac{4}{5} = 0{,}8');
    expect(runWords(S, G, n, o, his)).toMatch(/le côté adjacent par l’hypoténuse/);
    expect(runWords(S, G, n, o, his)).not.toMatch(/opposé/);
    expect(playOf(G, n, his, o)).toHaveLength(3);
  });
  it('two different sides are needed', () => {
    const n = { T: [X], corner: 'a', line: SIN };
    expect(mustChoose(G, n, { top: 1, bottom: -1 })).toMatch(/côté du haut/);
    expect(mustChoose(G, n, { top: 1, bottom: 1 })).toMatch(/différents/);
  });
});

describe('slope — a step: the tool he chooses is what the calculator computes', () => {
  const G = { kind: 'step', tools: [COS, SIN, TAN, PYTH, COMP] };
  it('a length from the hypotenuse and an angle: sin, multiplied', () => {
    const n = { T: [tri({ L: 12, a: 35 })], want: 'h' };
    const o = outcomeOf(G, n, { tool: SIN, op: 0 });
    expect(o.ok).toBe(true);
    near(o.value, 12 * Math.sin((35 * Math.PI) / 180));
    expect(o.values).toEqual([answerOf(n)]);
    expect(holdTex(G, n, o, { tool: SIN, op: 0 })).toBe('BC = 12 \\times \\sin 35^\\circ \\approx 6{,}9\\text{ m}');
    expect(winOf(G, n)).toEqual({ tool: SIN, op: 0 });
  });
  it('the same line divided: his length is drawn, too long', () => {
    const n = { T: [tri({ L: 12, a: 35 })], want: 'h' };
    const his = { tool: SIN, op: 1 };
    const o = outcomeOf(G, n, his);
    expect(o).toMatchObject({ ok: false, why: 'value', side: 1 });
    expect(playOf(G, n, his, o).at(-1).draw).toMatchObject({ item: 'h' });
    expect(runWords(S, G, n, o, his)).toMatch(/dépasse le sommet/);
    expect(o.values[0]).not.toBe(answerOf(n));
  });
  it('a line that does not hold the side asked', () => {
    const n = { T: [tri({ L: 12, a: 35 })], want: 'h' };
    const o = outcomeOf(G, n, { tool: COS, op: 0 });
    expect(o.why).toBe('unlinked');
    expect(runWords(S, G, n, o, { tool: COS, op: 0 })).toMatch(/n’y est pas/);
    expect(holdTex(G, n, o, { tool: COS, op: 0 })).toBe('\\cos \\widehat{BAC} = \\dfrac{AB}{AC}');
  });
  it('a line that needs a length the figure does not give', () => {
    const n = { T: [tri({ L: 12, a: 35 })], want: 'h' };
    const o = outcomeOf(G, n, { tool: TAN, op: 0 });
    expect(o).toMatchObject({ why: 'missing', lack: 'd' });
  });
  it('the hypotenuse from the adjacent side: cos, divided', () => {
    const n = { T: [tri({ d: 9, a: 40 })], want: 'L' };
    expect(winOf(G, n)).toEqual({ tool: COS, op: 1 });
    expect(outcomeOf(G, n, { tool: COS, op: 0 })).toMatchObject({ ok: false, why: 'value', side: -1 });
  });
  it('Pythagoras: plus for the hypotenuse, minus for a side', () => {
    const n = { T: [tri({ d: 4, h: 3 })], want: 'L' };
    expect(winOf(G, n)).toEqual({ tool: PYTH, op: 0 });
    const m = { T: [tri({ d: 5, L: 13 })], want: 'h' };
    expect(winOf(G, m)).toEqual({ tool: PYTH, op: 1 });
    const o = outcomeOf(G, m, { tool: PYTH, op: 0 });
    expect(o).toMatchObject({ ok: false, why: 'value' });
    expect(holdTex(G, m, o, { tool: PYTH, op: 0 })).toMatch(/\\sqrt\{13\^2 \+ 5\^2\}/);
    expect(outcomeOf(G, { T: [tri({ L: 12, a: 35 })], want: 'h' }, { tool: PYTH, op: 1 }).why).toBe('missing');
  });
  it('an angle from two lengths: the inverse key; the direct key gives no angle', () => {
    const n = { T: [tri({ d: 4, L: 5 })], want: 'a' };
    expect(winOf(G, n)).toEqual({ tool: COS, op: 1 });
    const o = outcomeOf(G, n, { tool: COS, op: 1 });
    near(o.value, 36.869898);
    expect(holdTex(G, n, o, { tool: COS, op: 1 })).toBe(
      '\\widehat{BAC} = \\arccos\\left(\\dfrac{4}{5}\\right) \\approx 37^\\circ',
    );
    const k = outcomeOf(G, n, { tool: COS, op: 0 });
    expect(k.why).toBe('key');
    expect(runWords(S, G, n, k, { tool: COS, op: 0 })).toMatch(/ce n’est pas une mesure d’angle/);
    expect(outcomeOf(G, n, { tool: SIN, op: 1 }).why).toBe('missing');
    expect(opsOf(G, n, { tool: COS, op: -1 })).toEqual(['\\cos', '\\arccos']);
  });
  it('a tangent may exceed 1: an angle above 45° comes out of arctan', () => {
    const n = { T: [tri({ d: 3, h: 4 })], want: 'a' };
    expect(winOf(G, n)).toEqual({ tool: TAN, op: 1 });
    near(outcomeOf(G, n, { tool: TAN, op: 1 }).value, 53.130102);
    // the angle at the top of the same triangle: its tangent is under 1
    near(outcomeOf(G, { ...n, want: 'c' }, { tool: TAN, op: 1 }).value, 36.869898);
  });
  it('the other acute angle: 90° minus the one that is known', () => {
    const n = { T: [tri({ L: 12, a: 35 })], want: 'c' };
    expect(winOf(G, n)).toEqual({ tool: COMP, op: -1 });
    expect(handlesOf(G, n, { tool: COMP, op: -1 })).toEqual(['tool']);
    near(outcomeOf(G, n, { tool: COMP, op: -1 }).value, 55);
    expect(outcomeOf(G, n, { tool: PYTH, op: 0 }).why).toBe('kind');
    expect(outcomeOf(G, { T: [tri({ L: 12, a: 35 })], want: 'h' }, { tool: COMP, op: -1 }).why).toBe('kind');
  });
  it('the tool alone (ops: false): right when it links what is known and what is asked', () => {
    const P3 = { kind: 'step', ops: false };
    const n = { T: [tri({ d: 9, a: 40 })], want: 'h' };
    expect(handlesOf(P3, n, { tool: TAN })).toEqual(['tool']);
    expect(outcomeOf(P3, n, { tool: TAN }).ok).toBe(true);
    expect(outcomeOf(P3, n, { tool: SIN }).why).toBe('missing');
    expect(outcomeOf(P3, n, { tool: COS }).why).toBe('unlinked');
    expect(winOf(P3, n)).toEqual({ tool: TAN, op: -1 });
    expect(mustChoose(P3, n, { tool: -1, op: -1 })).toMatch(/outil/);
    expect(mustChoose(P3, n, { tool: TAN, op: -1 })).toBeNull();
  });
  it('choosing another tool asks again what to do with it', () => {
    expect(setHandle(G, { tool: SIN, op: 1 }, 'tool', COS)).toEqual({ tool: COS, op: -1 });
    expect(setHandle(G, { tool: SIN, op: 1 }, 'tool', 9)).toEqual({ tool: SIN, op: 1 });
    expect(stepChoice(G, { tool: -1 }, 'tool', 1)).toBe(COS);
    expect(stepChoice(G, { tool: COMP }, 'tool', 1)).toBe(COS);
    expect(stepChoice(G, { tool: COS }, 'tool', -1)).toBe(COMP);
  });
  it('the formula line before a launch never holds the calculation', () => {
    const n = { T: [tri({ L: 12, a: 35 })], want: 'h' };
    expect(askTex(G, n, { tool: -1, op: -1 })).toBe('BC = \\;?');
    const line = askTex(G, n, { tool: SIN, op: 0 });
    expect(line).not.toMatch(/12|35/);
    expect(rowTex(G, n, outcomeOf(G, n, { tool: SIN, op: 0 }), { tool: SIN, op: 0 })).toBe('BC : \\times \\; \\sin');
  });
});

describe('slope — a question that follows the one before it', () => {
  const X = tri({ L: 20, a: 50 });
  const Y = tri({ L: 15, a: 35 });
  const pool = [
    { T: [X], want: 'h' },
    { T: [tri({ L: 20, a: 50 }, ['L', 'a', 'h'])], want: 'd', follows: true },
    { T: [Y], want: 'h' },
    { T: [tri({ L: 15, a: 35 }, ['L', 'a', 'h'])], want: 'd', follows: true },
  ];
  it('after a hit the next question is dealt, whatever it is', () => {
    expect([0, 1, 2, 3].map((i) => nextIndex(pool, i))).toEqual([1, 2, 3, 0]);
  });
  it('after a miss a question that writes the measure he missed is skipped', () => {
    expect([0, 1, 2, 3].map((i) => nextIndex(pool, i, false))).toEqual([2, 2, 0, 0]);
  });
  it('a pool whose first question follows, or that could deal the same question again, is refused', () => {
    const G = { kind: 'step', tools: [COS, SIN, TAN, PYTH] };
    expect(() => checkSlope({ goals: [{ ...G, pool }] })).not.toThrow();
    expect(() => checkSlope({ goals: [{ ...G, pool: [pool[1], pool[2]] }] })).toThrow(/follows nothing/);
    expect(() => checkSlope({ goals: [{ ...G, pool: pool.slice(0, 2) }] })).toThrow(/ANOTHER question/);
  });
});

describe('slope — two triangles that share a side', () => {
  const G = { kind: 'step', tools: [COS, SIN, TAN, PYTH] };
  const X = tri({ d: 6, a: 50 });
  it('BC is found in the triangle that has two data', () => {
    const n = { T: [X, beside(X, { a: 35 })], t: 0, want: 'h' };
    expect(handlesOf(G, n, startHis(G, n))).toEqual(['tri', 'tool']);
    expect(mustChoose(G, n, startHis(G, n))).toMatch(/quel triangle/);
    expect(winOf(G, n)).toEqual({ tri: 0, tool: TAN, op: 0 });
    expect(outcomeOf(G, n, { tri: 1, tool: TAN, op: 0 }).why).toBe('missing');
  });
  it('then the other cable, in the other triangle', () => {
    const Y = beside(X, { a: 35 }, ['a', 'h']);
    const n = { T: [{ ...X, known: ['d', 'a', 'h'] }, Y], t: 1, want: 'L' };
    expect(winOf(G, n)).toEqual({ tri: 1, tool: SIN, op: 1 });
    const o = outcomeOf(G, n, { tri: 0, tool: SIN, op: 1 });
    expect(o.why).toBe('elsewhere');
    expect(runWords(S, G, n, o, { tri: 0, tool: SIN, op: 1 })).toMatch(/n’en fait pas partie/);
    expect(holdTex(G, n, outcomeOf(G, n, { tri: 1, tool: SIN, op: 1 }), { tri: 1, tool: SIN, op: 1 })).toMatch(
      /^CD = /,
    );
  });
});

describe('slope — seeking an angle, rounding a display', () => {
  it('his ray passes above or under the top', () => {
    const G = { kind: 'seek' };
    const n = { T: [tri({ h: 5, L: 10 })], corner: 'a', line: SIN };
    expect(startHis(G, n)).toEqual({ deg: 45 });
    expect(winOf(G, n)).toEqual({ deg: 30 });
    const o = outcomeOf(G, n, { deg: 45 });
    expect(o).toMatchObject({ ok: false, side: 1 });
    expect(runWords(S, G, n, o, { deg: 45 })).toMatch(/au-dessus/);
    expect(runWords(S, G, n, outcomeOf(G, n, { deg: 20 }), { deg: 20 })).toMatch(/en dessous/);
    expect(askTex(G, n, { deg: 45 })).toMatch(/\\sin 45\^\\circ \\approx 0\{,\}707/);
    expect(setHandle(G, { deg: 45 }, 'deg', 120)).toEqual({ deg: 89 });
  });
  it('rounding to the unit and to the tenth', () => {
    const G = { kind: 'round' };
    const unit = { value: 36.869898, digits: 0, unit: '°' };
    expect(handlesOf(G, unit)).toEqual(['u']);
    expect(winOf(G, unit)).toEqual({ u: 37 });
    expect(outcomeOf(G, unit, { u: 36 })).toMatchObject({ ok: false, why: 'far' });
    expect(outcomeOf(G, unit, { u: 40 }).why).toBe('out');
    const tenth = { value: 53.130102, digits: 1, unit: '°' };
    expect(handlesOf(G, tenth)).toEqual(['u', 't']);
    expect(winOf(G, tenth)).toEqual({ u: 53, t: 1 });
    expect(outcomeOf(G, tenth, { u: 53, t: 1 }).ok).toBe(true);
    const o = outcomeOf(G, tenth, { u: 53, t: 2 });
    expect(o.why).toBe('far');
    expect(runWords(S, G, tenth, o, { u: 53, t: 2 })).not.toMatch(/53\{,\}1/);
    expect(winOf(G, { value: 29.96, digits: 1 })).toEqual({ u: 30, t: 0 });
  });
});

describe('slope — checkSlope refuses what the scene cannot play', () => {
  const X = tri({ d: 4, h: 3 }, ['d', 'h', 'L']);
  const ok = { skin: 'zip', goals: [{ kind: 'sides', pool: [{ T: [X], corner: 'a' }] }] };
  it('accepts a place and gives it its defaults', () => {
    expect(checkSlope(ok)).toMatchObject({ unit: 'm', skin: 'zip' });
  });
  it('throws on bad data', () => {
    const bad =
      (goal, skin = 'zip') =>
      () =>
        checkSlope({ skin, goals: [goal] });
    expect(() => checkSlope({ goals: [] })).toThrow();
    expect(bad({ kind: 'sides', pool: [{ T: [X], corner: 'a' }] }, 'boat')).toThrow(/skin/);
    expect(bad({ kind: 'fly', pool: [1] })).toThrow(/kind/);
    expect(bad({ kind: 'sides', pool: [{ T: [X], corner: 'b' }] })).toThrow(/corner/);
    expect(bad({ kind: 'sides', once: true, pool: [{ T: [X], corner: 'a' }] })).toThrow(/one-launch/);
    expect(bad({ kind: 'step', pool: [{ T: [tri({ L: 12, a: 35 })], want: 'L' }] })).toThrow(/not written/);
    expect(bad({ kind: 'step', pool: [{ T: [tri({ L: 12, a: 35 })], want: 'h' }], tools: [COS] })).toThrow(/no tool/);
    expect(bad({ kind: 'step', pool: [{ T: [tri({ L: 12, a: 5 })], want: 'h' }] })).toThrow(/angle the figure/);
    expect(bad({ kind: 'seek', pool: [{ T: [tri({ d: 4, h: 3 })], corner: 'a', line: SIN }] })).toThrow(/two lengths/);
    expect(bad({ kind: 'seek', pool: [{ T: [tri({ d: 3, h: 2 })], corner: 'a', line: TAN }] })).toThrow(/near a whole/);
    expect(bad({ kind: 'same', pool: [{ T: [tri({ d: 4, h: 3 })], k: 2, want: 'h' }] })).toThrow(/written/);
    expect(bad({ kind: 'round', pool: [{ value: 36.5, digits: 0 }] })).toThrow(/half-way/);
    expect(bad({ kind: 'round', pool: [{ value: 36.2, digits: 1 }] })).toThrow(/already rounded/);
    expect(bad({ kind: 'ratio', pool: [{ T: [tri({ d: 4, h: 3 })], corner: 'a', line: 0 }] })).toThrow(/three lengths/);
  });
});
