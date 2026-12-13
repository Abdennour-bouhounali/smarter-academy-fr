import { describe, expect, it } from 'vitest';
import { isCompleteCode, longDate, shapeCode } from './codeShape';

describe('association code shape', () => {
  it('shapes a loose typing into XXXX-XXXX-XXXX', () => {
    expect(shapeCode('abcd efgh jkmn')).toBe('ABCD-EFGH-JKMN');
    expect(shapeCode('ab-cd')).toBe('ABCD');
    expect(shapeCode('abcdefghjkmnpq')).toBe('ABCD-EFGH-JKMN');
    expect(shapeCode('')).toBe('');
  });

  it('knows when the twelve symbols are there', () => {
    expect(isCompleteCode('ABCD-EFGH-JKMN')).toBe(true);
    expect(isCompleteCode('ABCD-EFGH-JK')).toBe(false);
  });

  it('writes the day in words without slipping a day', () => {
    expect(longDate('2027-06-29')).toBe('29 juin 2027');
    expect(longDate('2027-01-01')).toBe('1 janvier 2027');
    expect(longDate(null)).toBe('');
  });
});
