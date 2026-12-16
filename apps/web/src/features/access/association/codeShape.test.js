import { describe, expect, it } from 'vitest';
import { isCompleteCode, shapeCode } from './codeShape';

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
});
