import { describe, it, expect } from 'vitest';
import { movedUnits, hasProgress, dayMonth } from './progressModel';

const P = (units) => ({
  first: { date: '2026-12-12', ready: 0, almost: 2, toWork: 3, notMeasured: 4 },
  last: { date: '2027-02-10', ready: 4, almost: 3, toWork: 1, notMeasured: 1 },
  units,
});

describe('progressModel — l’avant / après', () => {
  it('keeps the chapters that moved between judged states, with their way', () => {
    const moved = movedUnits(P([
      { code: 'a', title: 'A', from: 'to_work', to: 'ready' },
      { code: 'b', title: 'B', from: 'not_measured', to: 'almost' },
      { code: 'c', title: 'C', from: 'ready', to: 'almost' },
      { code: 'd', title: 'D', from: 'not_seen', to: 'not_measured' },
      { code: 'e', title: 'E', from: 'almost', to: 'not_measured' },
      { code: 'f', title: 'F', from: 'not_seen', to: 'to_work' },
    ]));
    expect(moved.map((u) => [u.code, u.way])).toEqual([['a', 'up'], ['b', 'up'], ['c', 'down'], ['f', 'work']]);
  });

  it('has nothing to show without a starting point or without a move', () => {
    expect(hasProgress(null)).toBe(false);
    expect(hasProgress(P([]))).toBe(false);
    expect(hasProgress(P([{ code: 'd', title: 'D', from: 'not_seen', to: 'not_measured' }]))).toBe(false);
    expect(hasProgress(P([{ code: 'a', title: 'A', from: 'almost', to: 'ready' }]))).toBe(true);
  });

  it('says the day in French words', () => {
    expect(dayMonth('2026-12-12')).toBe('12 décembre');
    expect(dayMonth(null)).toBe('');
  });
});
