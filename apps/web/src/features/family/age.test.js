import { describe, expect, it } from 'vitest';
import { ageOn, formatAccessCode, needsGuardian } from './age';

const today = new Date(2026, 11, 13);

describe('the age that needs a parent', () => {
  it('counts whole years to the day', () => {
    expect(ageOn('2011-12-13', today)).toBe(15);
    expect(ageOn('2011-12-14', today)).toBe(14);
    expect(ageOn('2012-03-12', today)).toBe(14);
  });

  it('asks for a parent before fifteen and not from the fifteenth birthday', () => {
    expect(needsGuardian('2011-12-14', today)).toBe(true);
    expect(needsGuardian('2011-12-13', today)).toBe(false);
    expect(needsGuardian('2008-01-01', today)).toBe(false);
  });

  it('decides nothing on a date that is missing, impossible or in the future', () => {
    expect(needsGuardian('', today)).toBe(false);
    expect(needsGuardian('2012-02-30', today)).toBe(false);
    expect(needsGuardian('2027-01-01', today)).toBe(false);
    expect(ageOn('12/03/2012', today)).toBe(null);
  });
});

describe('the access code as it is typed', () => {
  it('is written in two groups of four, in capitals', () => {
    expect(formatAccessCode('k7m2p9qx')).toBe('K7M2-P9QX');
    expect(formatAccessCode('k7m2 p9')).toBe('K7M2-P9');
    expect(formatAccessCode('k7m')).toBe('K7M');
    expect(formatAccessCode('K7M2-P9QX-ZZ')).toBe('K7M2-P9QX');
  });
});
