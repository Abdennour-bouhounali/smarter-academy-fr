/**
 * What the subscription page shows, from the server's answer alone (services/billingService.js).
 *
 *   waiting     back from Stripe, the access is not open yet: Stripe's message is on its way
 *   subscribed  an online subscription runs, or a period paid once
 *   covered     full access by another way (a code, a school, the team)
 *   offer       something to buy
 *   free        online payment is closed: nothing to pay
 *   none        payment is open and no price is set
 *
 * @param {{ offers: object[], open: boolean, billing: object }} data
 * @param {boolean} paid  the address says the student comes back from a payment — a reason to wait, never a proof
 */
export function billingView({ offers, open, billing }, paid = false) {
  const online = billing.canManage || billing.managedByOther || billing.subscription?.paidOnce;
  if (online && billing.subscriptionActive) return 'subscribed';
  if (paid) return 'waiting';
  if (!open) return 'free';
  if (billing.accessActive) return 'covered';
  return offers.some((offer) => offer.purchasable) ? 'offer' : 'none';
}
