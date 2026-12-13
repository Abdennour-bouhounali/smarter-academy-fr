import { describe, expect, it } from 'vitest';
import { formatAccessCode } from './age';

describe('the access code as it is typed', () => {
  it('is written in two groups of four, in capitals', () => {
    expect(formatAccessCode('k7m2p9qx')).toBe('K7M2-P9QX');
    expect(formatAccessCode('k7m2 p9')).toBe('K7M2-P9');
    expect(formatAccessCode('k7m')).toBe('K7M');
    expect(formatAccessCode('K7M2-P9QX-ZZ')).toBe('K7M2-P9QX');
  });
});
