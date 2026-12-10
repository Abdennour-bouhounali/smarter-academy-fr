// The arithmetic of a series (scores.js) — computed here again by hand.
import { describe, it, expect } from 'vitest';
import { meanOf, medianOf, sortedOf, spanOf, sumOf } from './scores';

const TEAM = [5, 9, 4, 11, 6]; // sum 35, mean 7, sorted 4 5 6 9 11, median 6, range 7
const EVEN = [8, 3, 10, 6, 5, 4]; // sum 36, sorted 3 4 5 6 8 10: median 5.5, range 7
const PAIR = [8, 3, 9, 7, 5, 4]; // sum 36, mean 6, sorted 3 4 5 7 8 9: median 6, range 6
const CALM = [6, 7, 8, 7, 7]; // mean 7, range 2
const WILD = [2, 12, 7, 11, 3]; // mean 7, range 10

describe('a series: its sum, its range, its mean', () => {
  it('the sum and the mean', () => {
    expect([sumOf(TEAM), sumOf(EVEN), sumOf(PAIR)]).toEqual([35, 36, 36]);
    expect([meanOf(TEAM), meanOf(EVEN), meanOf(PAIR)]).toEqual([35 / 5, 36 / 6, 36 / 6]);
    expect([meanOf(CALM), meanOf(WILD)]).toEqual([7, 7]);
  });
  it('the range: the greatest value minus the smallest — two teams of the same mean differ by it', () => {
    expect([spanOf(TEAM), spanOf(EVEN), spanOf(PAIR)]).toEqual([11 - 4, 10 - 3, 9 - 3]);
    expect([spanOf(CALM), spanOf(WILD)]).toEqual([8 - 6, 12 - 2]);
  });
});

describe('a series: its values in order, its median', () => {
  it('the values in order, the series itself left as it was', () => {
    expect(sortedOf(TEAM)).toEqual([4, 5, 6, 9, 11]);
    expect(sortedOf(EVEN)).toEqual([3, 4, 5, 6, 8, 10]);
    expect(TEAM).toEqual([5, 9, 4, 11, 6]);
  });
  it('an odd series: the middle value', () => {
    expect(medianOf(TEAM)).toBe(6);
    expect(medianOf(CALM)).toBe(7);
    expect(medianOf(WILD)).toBe(7);
  });
  it('an even series: halfway between the two middle values — a value no player may have', () => {
    expect(medianOf(PAIR)).toBe((5 + 7) / 2);
    expect(medianOf(EVEN)).toBe((5 + 6) / 2);
    expect(EVEN).not.toContain(medianOf(EVEN));
  });
});
