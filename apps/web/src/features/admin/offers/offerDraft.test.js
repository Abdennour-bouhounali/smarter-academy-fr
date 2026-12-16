import { describe, expect, it } from 'vitest';
import { dayAfter, draftOf, reductionCents, studentBody, withStep } from './offerDraft';

const schedule = { name: 'Accès complet', amountCents: 3900, interval: 'one_time', accessUntil: '2027-06-30', steps: [{ amountCents: 1990, until: '2026-12-23', places: 100 }] };

describe('offerDraft', () => {
  it('gives back exactly what the server had', () => {
    expect(studentBody(draftOf(schedule))).toEqual({ body: schedule });
  });

  it('adds a starting price of one week after the last one', () => {
    const today = new Date('2026-12-28T10:00:00Z');
    expect(withStep(draftOf(null), today).steps).toEqual([{ amount: '', places: '', until: '2027-01-04' }]);
    expect(withStep(draftOf(schedule), today).steps[1].until).toBe('2026-12-30');
    expect(dayAfter('2027-02-27', 2)).toBe('2027-03-01');
  });

  it('refuses what cannot be read, and forgets the end date of a renewed offer', () => {
    const draft = draftOf(schedule);
    expect(studentBody({ ...draft, amount: '' })).toEqual({ error: 'amount' });
    expect(studentBody({ ...draft, steps: [{ amount: 'x', until: '2026-12-23' }] })).toEqual({ error: 'amount' });
    expect(studentBody({ ...draft, accessUntil: '' })).toEqual({ error: 'accessUntil' });
    expect(studentBody({ ...draft, steps: [{ amount: '5', until: '' }] })).toEqual({ error: 'stepDate' });
    for (const places of ['0', '-3', 'cent', '1,5']) expect(studentBody({ ...draft, steps: [{ ...draft.steps[0], places }] })).toEqual({ error: 'places' });
    expect(studentBody({ ...draft, steps: [{ ...draft.steps[0], places: ' ' }] }).body.steps[0].places).toBeNull();
    expect(studentBody({ ...draft, interval: 'year' }).body.accessUntil).toBeNull();
  });

  it('reads a reduction: nothing, an amount, or not a number', () => {
    expect([reductionCents(''), reductionCents('0'), reductionCents('7,50'), reductionCents('dix')]).toEqual([0, 0, 750, null]);
  });
});
