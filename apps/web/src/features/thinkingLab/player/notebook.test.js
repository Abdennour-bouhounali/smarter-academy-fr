import { describe, expect, it } from 'vitest';
import { pageStart } from './core.jsx';

// The measuring of the page is checked at 1366×768 by e2e/thinking-play.mjs (« nothing leaves its box »);
// here, the rule of the page turn.
describe('Notebook — Sophie’s page turns when full', () => {
  it('keeps every line while they fit', () => {
    expect(pageStart(4, 6)).toBe(0);
    expect(pageStart(6, 6)).toBe(0);
  });

  it('drops the oldest lines, keeps the newest in view', () => {
    expect(pageStart(9, 6)).toBe(3);
    expect(pageStart(7, 4)).toBe(3);
  });

  it('shows everything when the page is not laid out', () => {
    expect(pageStart(9, Infinity)).toBe(0);
    expect(pageStart(9, 0)).toBe(0);
  });
});
