import { describe, expect, it } from 'vitest';
import { groupQuote, justBought } from './groupQuote';

const offer = { maxSeats: 1000, tiers: [{ min: 3, unitCents: 3600 }, { min: 10, unitCents: 3000 }] };

describe('groupQuote', () => {
  it('takes the line that covers the number', () => {
    expect(groupQuote(offer, '3')).toEqual({ seats: 3, unitCents: 3600, totalCents: 10800 });
    expect(groupQuote(offer, '9').unitCents).toBe(3600);
    expect(groupQuote(offer, '10').totalCents).toBe(30000);
  });

  it('gives no price outside the offer', () => {
    expect(['', '2', '1001', '4.5'].map((n) => groupQuote(offer, n))).toEqual([null, null, null, null]);
  });

  it('waits for a NEW code, not for last month’s', () => {
    const now = Date.parse('2026-12-16T10:00:00Z');
    expect(justBought([{ createdAt: '2026-11-16T10:00:00Z' }], now)).toBe(false);
    expect(justBought([{ createdAt: '2026-12-16T09:59:30Z' }], now)).toBe(true);
  });
});
