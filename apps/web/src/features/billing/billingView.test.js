import { describe, expect, it } from 'vitest';
import { billingView } from './billingView';

const OFFER = { key: 'student-premium', purchasable: true };
const billing = (more = {}) => ({ accessActive: false, subscriptionActive: false, canManage: false, managedByOther: false, ...more });
const view = (more, { open = true, offers = [OFFER], paid = false } = {}) => billingView({ offers, open, billing: billing(more) }, paid);

describe('billingView', () => {
  it('offers only what can be bought', () => {
    expect(view()).toBe('offer');
    expect(view({}, { offers: [{ ...OFFER, purchasable: false }] })).toBe('none');
  });

  it('never takes the address for a proof of payment', () => {
    expect(view({}, { paid: true })).toBe('waiting');
    expect(view({ accessActive: true, subscriptionActive: true, canManage: true }, { paid: true })).toBe('subscribed');
  });

  it('shows a running subscription to the one who pays, to the one who does not, and while payments are closed', () => {
    const running = { accessActive: true, subscriptionActive: true };
    expect(view({ ...running, canManage: true })).toBe('subscribed');
    expect(view({ ...running, managedByOther: true })).toBe('subscribed');
    expect(view({ ...running, canManage: true }, { open: false, offers: [] })).toBe('subscribed');
  });

  it('a period paid once is « subscribed » too: the page coming back from the payment stops waiting', () => {
    const once = { accessActive: true, subscriptionActive: true, subscription: { paidOnce: true } };
    expect(view(once, { paid: true })).toBe('subscribed');
    expect(view({ ...once, accessActive: false, subscriptionActive: false })).toBe('offer');
  });

  it('sells nothing to who already has the access, and nothing while payments are closed', () => {
    expect(view({ accessActive: true })).toBe('covered');
    expect(view({ accessActive: true }, { open: false, offers: [] })).toBe('free');
  });

  it('offers again once the subscription is over', () => {
    expect(view({ canManage: true })).toBe('offer');
  });
});
