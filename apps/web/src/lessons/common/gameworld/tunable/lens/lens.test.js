// The scene kind `lens`: the optics bench. Every answer is computed here again by hand.
import { describe, it, expect } from 'vitest';
import {
  answerOf,
  askTex,
  checkLens,
  expOf,
  handlesOf,
  holdTex,
  lotsOf,
  mustChoose,
  outcomeOf,
  pairsOf,
  playOf,
  quotTex,
  runWords,
  setHandle,
  sizeText,
  startHis,
  tallyOf,
  winOf,
} from './lens';

const G = (kind) => ({ kind });
const play = (kind, n, his) => {
  const o = outcomeOf(G(kind), n, his);
  return { o, film: playOf(G(kind), n, his, o), words: runWords({}, G(kind), n, o, his) };
};

describe('lens: the lenses that remain', () => {
  it('a pair « × a, ÷ a » changes nothing: the exponent is what remains', () => {
    // by hand: 3 up, 5 down → 3 pairs, 2 reducing lenses
    const n = { a: 10, m: 3, n: 5 };
    expect(pairsOf(n)).toBe(3);
    expect(expOf(G('pairs'), n)).toBe(-2);
    expect(winOf(G('pairs'), n)).toEqual({ side: 1, k: 2 });
    expect(answerOf(G('pairs'), n)).toEqual([1, 2]);
    expect(winOf(G('pairs'), { a: 2, m: 3, n: 1 })).toEqual({ side: 0, k: 2 });
    expect(quotTex(10, 3, 5)).toBe('\\dfrac{10 \\times 10 \\times 10}{10 \\times 10 \\times 10 \\times 10 \\times 10}');
    expect(quotTex(2, 0, 2)).toBe('\\dfrac{1}{2 \\times 2}');
  });

  it('under 1: the exponent after the minus and the denominator', () => {
    // by hand: 2 up, 5 down of base 2 → 2⁻³ = 1/8
    expect(winOf(G('under'), { a: 2, m: 2, n: 5 })).toEqual({ k: 3, d: 8 });
    expect(answerOf(G('under'), { a: 10, m: 0, n: 2 })).toEqual([2, 100]);
    expect(sizeText(2, -3)).toBe('1/8 cm');
    expect(sizeText(10, 3)).toBe('1 000 cm');
  });

  it('a written order is unfolded: his bench first, then what remains', () => {
    const n = { a: 3, m: 2, n: 5, quot: true };
    expect(winOf(G('unfold'), n)).toEqual({ up: 2, down: 5, side: 1, k: 3 });
    expect(handlesOf(G('unfold'))).toEqual(['up', 'down', 'k', 'side']);
    const { o, film, words } = play('unfold', n, { up: 2, down: 3, side: 1, k: 3 });
    expect([o.ok, o.why]).toEqual([false, 'bench']);
    expect(film).toEqual([{ bench: true }]);
    expect(words).toContain('3 lentilles');
    expect(words).not.toContain('5 lentilles');
  });

  it('boxes: a product adds, a quotient subtracts, boxes multiply', () => {
    // by hand: 12 + (−9) = 3 ; 5 − 8 = −3 ; 3 × 4 = 12 ; −4 + (−3) = −7 ; (10⁻²)⁵ = 10⁻¹⁰
    const e = (n) => expOf(G('count'), n);
    expect(e({ a: 10, m: 12, n: -9, op: 'prod' })).toBe(3);
    expect(e({ a: 7, m: 5, n: 8, op: 'quot' })).toBe(-3);
    expect(e({ a: 2, m: 3, n: 4, op: 'pow' })).toBe(12);
    expect(e({ a: 10, m: -4, n: -3, op: 'prod' })).toBe(-7);
    expect(e({ a: 10, m: -2, n: 5, op: 'pow' })).toBe(-10);
    expect(tallyOf({ a: 10, m: 12, n: -9, op: 'prod' })).toEqual({ up: 12, down: 9 });
    expect(tallyOf({ a: 7, m: 5, n: 8, op: 'quot' })).toEqual({ up: 5, down: 8 });
    expect(tallyOf({ a: 2, m: 3, n: 4, op: 'pow' })).toEqual({ up: 12, down: 0 });
    expect(tallyOf({ a: 10, m: -2, n: 5, op: 'pow' })).toEqual({ up: 0, down: 10 });
    // dividing by a negative power lays enlarging lenses
    expect(lotsOf({ a: 2, m: 3, n: -2, op: 'quot' })).toEqual([
      { count: 3, div: false, times: 1 },
      { count: 2, div: false, times: 1 },
    ]);
  });
});

describe('lens: a launch plays HIS announcement', () => {
  const n = { a: 10, m: 3, n: 5 };
  it('the right one: every pair leaves, then the lamp', () => {
    const { o, film, words } = play('pairs', n, { side: 1, k: 2 });
    expect(o).toEqual({ ok: true, why: null, values: [1, 2], e: -2 });
    expect(film).toEqual([{ pairs: 1 }, { pairs: 2 }, { pairs: 3 }, { pairs: 3, run: true }]);
    expect(words).toContain('3 paires');
    // the first bench writes no negative exponent: the next place names it
    expect(holdTex(G('pairs'), n, o, { side: 1, k: 2 })).toMatch(/= \\dfrac\{1\}\{10 \\times 10\}$/);
    expect(words).not.toMatch(/\^\{-/);
  });
  it('a miss says what HIS announcement was, never « faux », never the number he missed', () => {
    const side = play('pairs', n, { side: 0, k: 2 });
    expect(side.o.why).toBe('side');
    const k = play('pairs', n, { side: 1, k: 8 });
    expect(k.o.why).toBe('k');
    expect(k.words).toContain('8 lentilles');
    const d = play('under', { a: 2, m: 0, n: 3 }, { k: 3, d: 6 });
    expect(d.o.why).toBe('d');
    expect(d.words).toContain('2 \\times 3');
    const count = play('count', { a: 2, m: 3, n: 4, op: 'pow' }, { side: 0, k: 7 });
    expect(count.o.why).toBe('k');
    expect(count.film).toEqual([{ tally: true }, { tally: true, run: true }]);
    for (const w of [side.words, k.words, d.words, count.words]) {
      expect(w).not.toMatch(/faux|erreur|mauvais/i);
    }
    expect(d.words).not.toContain('{8}');
    expect(count.words).not.toContain('12');
    expect(holdTex(G('pairs'), n, k.o, { side: 1, k: 8 })).toBe(askTex(G('pairs'), n, { side: 1, k: 8 }));
  });
  it('his handles: a choice, typed numbers kept in their range, and what is still to set', () => {
    const his = startHis(G('pairs'));
    expect(his).toEqual({ k: 0, side: -1 });
    expect(mustChoose(G('pairs'), his)).toContain('quelles lentilles');
    expect(mustChoose(G('pairs'), { side: 1, k: 0 })).toContain('combien');
    expect(mustChoose(G('pairs'), { side: 1, k: 2 })).toBe(null);
    expect(mustChoose(G('unfold'), startHis(G('unfold')))).toContain('Pose');
    expect(mustChoose(G('under'), { k: 2, d: 0 })).toContain('dénominateur');
    expect(setHandle(G('pairs'), his, 'k', 250).k).toBe(99);
    expect(setHandle(G('pairs'), his, 'side', 2)).toBe(his);
    expect(setHandle(G('unfold'), startHis(G('unfold')), 'up', 12).up).toBe(9);
    expect(askTex(G('under'), { a: 2, m: 0, n: 3 }, { k: 0, d: 0 })).toContain('2^{-\\ldots}');
  });
});

describe('lens: a place that cannot be played is refused', () => {
  const place = (kind, pool, more = {}) => ({ goals: [{ kind, pool, ...more }] });
  it('accepts a bench, gives a host', () => {
    expect(checkLens(place('pairs', [{ a: 2, m: 3, n: 1 }])).host).toBeTruthy();
  });
  it.each([
    ['no lens remains', place('pairs', [{ a: 2, m: 3, n: 3 }])],
    ['too many lenses', place('pairs', [{ a: 2, m: 6, n: 4 }])],
    ['an image above 1 in « under »', place('under', [{ a: 2, m: 3, n: 1 }])],
    ['a huge denominator', place('under', [{ a: 10, m: 0, n: 5 }])],
    ['one power to unfold', place('unfold', [{ a: 2, m: 0, n: 3 }])],
    ['an unknown operation', place('count', [{ a: 2, m: 3, n: 4, op: 'sum' }])],
    ['a lone one-launch question', place('pairs', [{ a: 2, m: 3, n: 1 }], { once: true })],
    [
      'the same question twice',
      place('pairs', [
        { a: 2, m: 3, n: 1 },
        { a: 2, m: 3, n: 1 },
      ]),
    ],
    ['an unknown goal', place('zoom', [{ a: 2, m: 3, n: 1 }])],
  ])('%s', (_, spec) => expect(() => checkLens(spec)).toThrow(/^lens: /));
});
