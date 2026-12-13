import { describe, expect, it } from 'vitest';
import { cardFacts, displayUrl, nameSize } from './cardModel';

const units = (states) => states.map((state, i) => ({ code: `u${i}`, title: `U${i}`, state }));
const readiness = (summary, states = [], progress) => ({ summary: { total: 13, ...summary }, units: units(states), ...(progress === undefined ? {} : { progress }) });

describe('cardFacts', () => {
  it('shows no card when nothing is ready or almost', () => {
    expect(cardFacts(readiness({ ready: 0, almost: 0, to_work: 3 }, ['to_work', 'to_work'])).show).toBe(false);
    expect(cardFacts(null).show).toBe(false);
  });

  it('shows no card for a child who went down to nothing, even with a past', () => {
    const r = readiness({ ready: 0, almost: 0, to_work: 2 }, [], { first: { date: '2026-10-01', ready: 1, almost: 1 }, last: { ready: 0, almost: 0 } });
    expect(cardFacts(r).show).toBe(false);
  });

  it('without progress data, shows today only', () => {
    const f = cardFacts(readiness({ ready: 3, almost: 1, to_work: 2 }, ['ready', 'to_work', 'almost'], null));
    expect(f).toMatchObject({ show: true, mode: 'today', now: 4, ready: 3, almost: 1, total: 13, before: null });
  });

  it('shows « Avant → Aujourd’hui » only when the count went up', () => {
    const up = cardFacts(readiness({ ready: 2, almost: 2 }, [], { first: { date: '2026-10-01', ready: 0, almost: 1 }, last: { ready: 2, almost: 2 } }));
    expect(up).toMatchObject({ mode: 'progress', metric: 'ready', before: 0, after: 2, since: '2026-10-01' });
    const almostOnly = cardFacts(readiness({ ready: 1, almost: 3 }, [], { first: { date: '2026-10-01', ready: 1, almost: 0 }, last: {} }));
    expect(almostOnly).toMatchObject({ mode: 'progress', metric: 'reached', before: 1, after: 4 });
    const down = cardFacts(readiness({ ready: 1, almost: 0 }, [], { first: { date: '2026-10-01', ready: 3, almost: 0 }, last: { ready: 1, almost: 0 } }));
    expect(down).toMatchObject({ show: true, mode: 'today', before: null });
  });

  it('never paints a chapter to work on the line', () => {
    const f = cardFacts(readiness({ ready: 1, almost: 1 }, ['ready', 'to_work', 'almost', 'not_seen']));
    expect(f.stations).toEqual(['ready', 'other', 'almost', 'other']);
  });
});

describe('displayUrl and nameSize', () => {
  it('drops the protocol', () => expect(displayUrl('https://smarter-academy.fr/parents?parrain=AB')).toBe('smarter-academy.fr/parents?parrain=AB'));
  it('keeps a long first name on one line', () => {
    expect(nameSize('Lina')).toBe(140);
    expect(nameSize('Marie-Clémentine')).toBeLessThan(100);
    expect(nameSize('x'.repeat(40))).toBe(64);
  });
});
