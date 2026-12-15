// KIT2D GESTURES S1 — geom/parse.js: every kind, French forms; a refusal says the rule, never the expected value (§10.1).
import { describe, expect, it } from 'vitest';
import { fracTyped, ruleOf, typed } from '../geom/parse';

describe('parse — numbers', () => {
  it('number: French comma, spaces, both minus signs', () => {
    expect(typed('12,5')).toEqual({ ok: true, v: 12.5 });
    expect(typed('1 200')).toEqual({ ok: true, v: 1200 });
    expect(typed('−3')).toEqual({ ok: true, v: -3 });
    expect(typed('-0,25')).toEqual({ ok: true, v: -0.25 });
    expect(typed('3.5')).toEqual({ ok: true, v: 3.5 });
    expect(typed('abc').ok).toBe(false);
    expect(typed('').ok).toBe(false);
    expect(typed('1,2,3').ok).toBe(false);
  });
  it('number with bounds and decimals', () => {
    expect(typed('7', 'number', { min: 0, max: 10 }).ok).toBe(true);
    expect(typed('11', 'number', { min: 0, max: 10 })).toEqual({ ok: false, rule: 'Il faut un nombre de 0 à 10.' });
    expect(typed('1,25', 'number', { digits: 1 }).ok).toBe(false);
    expect(typed('1,2', 'number', { digits: 1 }).ok).toBe(true);
  });
  it('whole and signed', () => {
    expect(typed('42', 'whole')).toEqual({ ok: true, v: 42 });
    expect(typed('-4', 'whole').ok).toBe(false);
    expect(typed('4,5', 'whole').ok).toBe(false);
    expect(typed('−7', 'signed')).toEqual({ ok: true, v: -7 });
    expect(typed('+7', 'signed')).toEqual({ ok: true, v: 7 });
    expect(typed('-0', 'signed')).toEqual({ ok: true, v: 0 });
    expect(typed('7,1', 'signed').ok).toBe(false);
    expect(typed('400', 'whole', { min: 0, max: 360 }).rule).toBe('Il faut un nombre entier de 0 à 360.');
  });
});

describe('parse — fractions', () => {
  it('a/b, signs, a whole and a fraction, a whole number', () => {
    expect(typed('3/4', 'fraction')).toEqual({ ok: true, v: 0.75, frac: { n: 3, d: 4 }, written: { n: 3, d: 4 } });
    expect(typed('−1/2', 'fraction')).toMatchObject({ ok: true, v: -0.5, frac: { n: -1, d: 2 } });
    expect(typed('-1 / 2', 'fraction').v).toBe(-0.5);
    expect(typed('1 1/2', 'fraction')).toMatchObject({
      ok: true,
      v: 1.5,
      frac: { n: 3, d: 2 },
      written: { n: 3, d: 2 },
    });
    expect(typed('6/8', 'fraction')).toMatchObject({ frac: { n: 3, d: 4 }, written: { n: 6, d: 8 } });
    expect(typed('2', 'fraction')).toMatchObject({ ok: true, v: 2, frac: { n: 2, d: 1 } });
    expect(typed('1/0', 'fraction').ok).toBe(false);
    expect(typed('1/2/3', 'fraction').ok).toBe(false);
    expect(typed('0,5', 'fraction').ok).toBe(false);
  });
});

describe('parse — scientific writing', () => {
  it('× 10^, e, superscripts, brackets', () => {
    expect(typed('3,2 × 10^-4', 'sci')).toEqual({
      ok: true,
      v: 0.00032,
      mantissa: '3,2',
      exp: -4,
      normal: true,
      text: '0,00032',
    });
    expect(typed('3,2e-4', 'sci').v).toBe(0.00032);
    expect(typed('3,2·10⁻⁴', 'sci').v).toBe(0.00032);
    expect(typed('3,2 x 10^(−4)', 'sci').v).toBe(0.00032);
    expect(typed('10^5', 'sci')).toMatchObject({ ok: true, v: 100000, mantissa: '1', exp: 5 });
    expect(typed('45 × 10^3', 'sci')).toMatchObject({ ok: true, v: 45000, normal: false });
    expect(typed('7,1 × 10²', 'sci').v).toBe(710);
    expect(typed('3,2×104', 'sci').ok).toBe(false);
    expect(typed('3,2 × 10^1,5', 'sci').ok).toBe(false);
  });
  it('the value comes from strings: no float error', () => {
    expect(typed('1,1 × 10^-1', 'sci').v).toBe(0.11);
    expect(typed('6,02 × 10^23', 'sci').v).toBe(6.02e23);
  });
});

describe('parse — angles and pairs', () => {
  it('angle', () => {
    expect(typed('45°', 'angle')).toEqual({ ok: true, v: 45 });
    expect(typed('22,5 °', 'angle')).toEqual({ ok: true, v: 22.5 });
    expect(typed('45', 'angle')).toEqual({ ok: true, v: 45 });
    expect(typed('400°', 'angle', { min: 0, max: 360 }).ok).toBe(false);
    expect(typed('°', 'angle').ok).toBe(false);
  });
  it('pair', () => {
    expect(typed('(2 ; 3)', 'pair')).toEqual({ ok: true, v: [2, 3] });
    expect(typed('2;3', 'pair')).toEqual({ ok: true, v: [2, 3] });
    expect(typed('(−1,5 ; 2)', 'pair')).toEqual({ ok: true, v: [-1.5, 2] });
    expect(typed('(2, 3)', 'pair').ok).toBe(false);
    expect(typed('(2 ; 3 ; 4)', 'pair').ok).toBe(false);
  });
  it('an unknown kind is a programming error', () => {
    expect(() => typed('1', 'nope')).toThrow();
  });
});

describe('parse — a refusal never reveals the expected value', () => {
  // the answers a world might expect, and the wrong things he might type; the rule must carry neither
  const cases = [
    ['number', '12,x', { min: 0, max: 100 }, ['37', '37,5']],
    ['whole', '4,5', { min: 1, max: 20 }, ['13']],
    ['signed', 'moins trois', {}, ['-3', '−3', '3']],
    ['fraction', '3:4', {}, ['3/4', '0,75', '3', '4']],
    ['sci', '32000', {}, ['3,2', '10^4', '4']],
    ['angle', 'quarante', { min: 0, max: 180 }, ['45', '135']],
    ['pair', '(2, 3)', {}, ['2', '3', '(2 ; 3)']],
  ];
  it.each(cases)('%s', (kind, input, o, expected) => {
    const r = typed(input, kind, o);
    expect(r.ok).toBe(false);
    expect(r.rule).toBe(ruleOf(kind, o));
    for (const x of expected) expect(r.rule.includes(x)).toBe(false);
    expect(/\d/.test(r.rule.replace(/de \S+ à \S+/, '').replace('10^', ''))).toBe(false); // digits: the bounds, « 10^ »
  });
});

describe('parse — fracTyped', () => {
  it('reads a typed decimal as an exact fraction', () => {
    expect(fracTyped('0,35')).toEqual({ n: 7, d: 20 });
    expect(fracTyped('nope')).toBeNull();
  });
});
