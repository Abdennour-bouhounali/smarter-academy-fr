// The scene kind `sci`: scientific notation on the lab's board. Every answer is computed here again by hand.
import { describe, it, expect } from 'vitest';
import {
  answerOf,
  askTex,
  checkSci,
  decTex,
  decText,
  digitsOf,
  frontsOf,
  gapOf,
  handlesOf,
  holdTex,
  linesOf,
  mustChoose,
  outcomeOf,
  placeOf,
  playOf,
  runWords,
  startHis,
  startTex,
  targetOf,
  winOf,
} from './sci';

const G = (kind) => ({ kind });
const play = (kind, n, his) => {
  const o = outcomeOf(G(kind), n, his);
  return {
    o,
    film: playOf(G(kind), n, his, o),
    words: runWords({}, G(kind), n, o, his),
    lines: linesOf(G(kind), n, his, o),
  };
};
const MOON = { a: 3.84, e: 5, unit: 'km' };
const GERM = { a: 2, e: -6, unit: 'm' };

describe('sci: numbers written exactly', () => {
  it('a decimal writing is built from digits, never from a float', () => {
    // by hand: 3,84 × 10⁵ = 384 000 ; 2 × 10⁻⁶ = 0,000 002 ; 1,5 × 10⁸ = 150 000 000
    expect(digitsOf(3840, 5)).toEqual(['384000', '']);
    expect(digitsOf(2000, -6)).toEqual(['0', '000002']);
    expect(decTex(3840, 5)).toBe('384\\,000');
    expect(decTex(2000, -6)).toBe('0{,}000\\,002');
    expect(decText(1500, 8)).toBe('150 000 000');
    expect(decTex(3840, 0)).toBe('3{,}84');
    expect(decTex(1000, -2)).toBe('0{,}01');
    expect(startTex(G('write'), MOON)).toBe('384\\,000\\,\\text{km}');
  });
});

describe('sci: the result of a question', () => {
  it('a measure: its front and its exponent; three fronts with the comma at three places', () => {
    expect(targetOf(G('write'), MOON)).toEqual({ c: 3840, e: 5 });
    expect(frontsOf(G('write'), MOON)).toEqual([3840, 38400, 384]);
    expect(winOf(G('write'), MOON)).toEqual({ a: 0, sign: 0, k: 5 });
    expect(winOf(G('write'), GERM)).toEqual({ a: 0, sign: 1, k: 6 });
    expect(answerOf(G('write'), MOON)).toEqual([384, 0, 5]);
    expect(handlesOf(G('times'))).toEqual(['op', 'a', 'sign', 'k']);
  });
  it('a product, a quotient: the raw result, then ONE digit in front', () => {
    // by hand: 5 × 4 = 20, 10³ × 10² = 10⁵ → 2 × 10⁶
    expect(targetOf(G('calc'), { a: 5, m: 3, b: 4, n: 2, op: 'prod' })).toEqual({
      c: 2000,
      e: 6,
      rawC: 20000,
      rawE: 5,
    });
    // by hand: 1,2 ÷ 4 = 0,3, 10³ ÷ 10⁻² = 10⁵ → 3 × 10⁴
    expect(targetOf(G('calc'), { a: 1.2, m: 3, b: 4, n: -2, op: 'quot' })).toEqual({
      c: 3000,
      e: 4,
      rawC: 300,
      rawE: 5,
    });
    // by hand: 2,5 × 4 = 10, 10⁶ × 10⁻² = 10⁴ → 1 × 10⁵
    expect(targetOf(G('calc'), { a: 2.5, m: 6, b: 4, n: -2, op: 'prod' })).toMatchObject({ c: 1000, e: 5 });
    // « how many times »: 1,4 ÷ 7 = 0,2, 10⁹ ÷ 10⁶ = 10³ → 2 × 10²
    expect(targetOf(G('times'), { a: 1.4, m: 9, b: 7, n: 6 })).toMatchObject({ c: 2000, e: 2 });
  });
});

describe('sci: a launch plays HIS writing', () => {
  it('the right one: his writing unfolded, the pins together', () => {
    const { o, film, lines, words } = play('write', MOON, { a: 0, sign: 0, k: 5 });
    expect(o).toEqual({ ok: true, why: null, values: [384, 0, 5], gap: 0 });
    expect(film).toEqual([{ line: 1 }, { line: 2 }, { line: 2, run: true }]);
    expect(lines[0]).toBe('3{,}84 \\times 10^{5} = 3{,}84 \\times 100\\,000');
    expect(lines[1]).toContain('= 384\\,000 = 384\\,000');
    expect(words).toContain('5 rangs');
    expect(holdTex(G('write'), MOON, o, {})).toBe('384\\,000 = 3{,}84 \\times 10^{5}');
  });
  it('another number: HIS value is written, « ≠ », and the pin is ranks away — the right exponent is not told', () => {
    const his = { a: 0, sign: 0, k: 3 };
    const { o, lines, words } = play('write', MOON, his);
    expect([o.ok, o.why, o.gap]).toEqual([false, 'value', -2]);
    expect(lines[1]).toContain('3\\,840 \\neq 384\\,000');
    expect(words).toContain('plus petit');
    expect(`${lines.join(' ')} ${words}`).not.toContain('10^{5}');
    expect(words).not.toMatch(/faux/i);
    // on top, HIS writing stays, « ≠ » the board's number
    expect(holdTex(G('write'), MOON, o, his)).toBe(askTex(G('write'), MOON, his).replace(' = ', ' \\neq '));
    // a negative exponent taken for a positive one
    expect(gapOf(G('write'), GERM, { a: 0, sign: 0, k: 6 })).toBe(12);
  });
  it('the same number with two digits in front: not yet a scientific writing', () => {
    const { o, lines, words } = play('write', MOON, { a: 1, sign: 0, k: 4 });
    expect([o.ok, o.why, o.gap]).toEqual([false, 'form', 0]);
    expect(lines[1]).toContain('= 384\\,000 = 384\\,000');
    expect(words).toContain('38{,}4');
    expect(words).toContain('UN seul chiffre');
  });
  it('a calculation: the fronts, the powers, then his writing', () => {
    const n = { a: 5, m: 3, b: 4, n: 2, op: 'prod' };
    const { o, film, lines } = play('calc', n, { a: 0, sign: 0, k: 6 });
    expect(o.ok).toBe(true);
    expect(film).toHaveLength(4);
    expect(lines).toEqual([
      '5 \\times 4 = 20',
      '10^{3} \\times 10^{2} = 10^{5}',
      '20 \\times 10^{5} = 2 \\times 10^{6}',
    ]);
    const off = play('calc', n, { a: 1, sign: 0, k: 6 });
    expect(off.o.why).toBe('value');
    expect(off.lines[2]).toBe('20 \\times 10^{5} \\neq 20 \\times 10^{6}');
  });
  it('« how many times »: another operation than a quotient is said for what it is', () => {
    const n = { a: 8, m: 7, b: 2, n: 3 };
    const diff = play('times', n, { op: 1, a: 0, sign: 0, k: 4 });
    expect([diff.o.why, diff.film]).toEqual(['op', [{ line: 1 }]]);
    expect(diff.words).toContain('EN PLUS');
    expect(play('times', n, { op: 2, a: 0, sign: 0, k: 4 }).words).toContain('produit');
    expect(play('times', n, { op: 0, a: 0, sign: 0, k: 4 }).o.ok).toBe(true);
    expect(`${diff.lines.join(' ')} ${diff.words}`).not.toContain('10^{4}');
  });

  it('a miss never leaves a false equality on the formula line', () => {
    const n = { a: 8, m: 7, b: 2, n: 3 };
    const his = { op: 1, a: 0, sign: 0, k: 4 };
    const top = holdTex(G('times'), n, outcomeOf(G('times'), n, his), his);
    expect(top).toBe('(8 \\times 10^{7}) - (2 \\times 10^{3}) \\;:\\; \\text{une différence}');
    expect(play('times', n, his).lines[0]).toContain('\\;:\\; \\text{une différence}');
    // another number: « ≠ », his own writing; the same number badly written: a true equality stays
    const far = { a: 0, sign: 0, k: 6 };
    expect(holdTex(G('write'), MOON, outcomeOf(G('write'), MOON, far), far)).toBe(
      '384\\,000 \\neq 3{,}84 \\times 10^{6}',
    );
    const form = { a: 1, sign: 0, k: 4 };
    expect(holdTex(G('write'), MOON, outcomeOf(G('write'), MOON, form), form)).toBe(
      '384\\,000 = 38{,}4 \\times 10^{4}',
    );
  });
  it('his handles: what is still to choose; the ruler places a number by its exponent', () => {
    expect(startHis(G('times'))).toEqual({ op: -1, a: -1, sign: -1, k: 0 });
    expect(mustChoose(G('times'), startHis(G('times')))).toContain('opération');
    expect(mustChoose(G('write'), startHis(G('write')))).toContain('nombre devant');
    expect(mustChoose(G('write'), { a: 0, sign: -1, k: 3 })).toContain('signe');
    expect(mustChoose(G('write'), { a: 0, sign: 1, k: 0 })).toBe(null);
    expect(placeOf(1000, 3)).toBe(3);
    expect(placeOf(3840, 5)).toBeCloseTo(5.584, 2);
  });
});

describe('sci: a place that cannot be played is refused', () => {
  const place = (kind, pool, more = {}) => ({ goals: [{ kind, pool, ...more }] });
  it('accepts a wall of measures and builds its ruler around every result', () => {
    const S = checkSci(place('write', [MOON, GERM]));
    expect(S.rail).toEqual([-9, 9]);
  });
  it.each([
    ['a front of two digits', place('write', [{ a: 38.4, e: 4 }])],
    ['no exponent', place('write', [{ a: 3, e: 0 }])],
    ['a result with too many decimals', place('calc', [{ a: 1, m: 3, b: 7, n: 2, op: 'quot' }])],
    ['a result with no exponent', place('calc', [{ a: 2, m: 3, b: 4, n: -3, op: 'prod' }])],
    ['a comparison the wrong way round', place('times', [{ a: 2, m: 3, b: 4, n: 7 }])],
    ['a lone one-launch question', place('write', [MOON], { once: true })],
    ['an unknown goal', place('beam', [MOON])],
  ])('%s', (_, spec) => expect(() => checkSci(spec)).toThrow(/^sci: /));
});
