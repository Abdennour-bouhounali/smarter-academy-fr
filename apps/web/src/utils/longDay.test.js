import { describe, expect, it } from 'vitest';
import { longDay } from './longDay';

describe('longDay', () => {
  it('writes the day in words without slipping a day', () => {
    expect(longDay('2027-06-29')).toBe('29 juin 2027');
    expect(longDay('2027-01-01')).toBe('1 janvier 2027');
    expect(longDay(null)).toBe('');
  });
});
