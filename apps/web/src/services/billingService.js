import { apiRequest, ApiError, classifyStatus } from './apiClient';
import { get, send } from './teacher/teacherClient';

/**
 * The online subscription (Stripe): the student's own account (`childId` null) or a parent's child. The two sets of
 * addresses answer the same shapes. Nothing here opens an access: the server does, when Stripe tells it.
 *
 * An error carries `type` (apiClient) and no server sentence: the panel chooses its words for who is reading.
 *
 * `one_time` is paid once and open until `accessUntil`. `until` + `next`: this price ends that day, then the next one.
 * `discountCents`: taken off the first payment (an invited family, or one that invited).
 *
 * @typedef {{ key: string, name: string, amountCents: number, currency: string, interval: 'month'|'year'|'one_time', accessUntil?: string, until?: string, places?: number, next?: { amountCents: number }, discountCents: number, purchasable: boolean }} Offer
 */
const child = (id) => `/parent/children/${encodeURIComponent(id)}/billing`;

async function ask(path, options) {
  const { ok, status, data } = await apiRequest(path, options);
  if (!ok) throw new ApiError('billing', classifyStatus(status), status);
  return data;
}

/** @returns {Promise<{ offers: Offer[], open: boolean, billing: object }>} */
export async function fetchBilling(token, childId = null) {
  const [offers, state] = childId === null
    ? await Promise.all([ask('/billing/plans', get(token)), ask('/billing/subscription', get(token))])
    : await ask(child(childId), get(token)).then((d) => [d, d]);
  return { offers: offers.plans ?? [], open: offers.status?.reason !== 'payments_closed', billing: state.billing };
}

/** The address of Stripe's payment page. */
export const startCheckout = (token, plan, childId = null) =>
  ask(childId === null ? '/billing/checkout' : `${child(childId)}/checkout`, send('POST', token, { plan })).then((d) => d.checkoutUrl);

/** The address of Stripe's portal: the card, the receipts. */
export const openPortal = (token, childId = null) =>
  ask(childId === null ? '/billing/portal' : `${child(childId)}/portal`, send('POST', token)).then((d) => d.portalUrl);

const change = (act) => (token, childId = null) =>
  ask(childId === null ? `/billing/subscription/${act}` : `${child(childId)}/${act}`, send('POST', token)).then((d) => d.billing);
export const cancelRenewal = change('cancel');
export const resumeRenewal = change('resume');

/** Places for a group, bought by a parent or a school (`audience`): the offer, and the codes already bought. */
export const fetchGroupOffer = (token, audience) => ask(`/${audience}/group-offer`, get(token)).then((d) => d.group);

/** The address of Stripe's payment page for `seats` places. */
export const startGroupCheckout = (token, audience, seats) => ask(`/${audience}/group-offer/checkout`, send('POST', token, { seats })).then((d) => d.checkoutUrl);
