import { apiRequest, ApiError, classifyStatus } from './apiClient';

/**
 * « Is online payment open? » — GET /billing/status, public, the same answer for a visitor and an account
 * (PaymentGate, docs/FRANCE_REBUILD_PLAN.md §4ter). Only `true` opens: any other body is read as closed. Open, the
 * answer carries the price of the full access, the one the administrator set (null while there is none).
 *
 * @returns {Promise<{ open: boolean, price: null | { amountCents: number, interval: 'month'|'year', currency: string, intervalCount: number } }>}
 */
export async function fetchBillingStatus() {
  const { ok, status, data } = await apiRequest('/billing/status');
  if (!ok) throw new ApiError('Impossible de lire l’état du paiement.', classifyStatus(status), status);

  const open = data?.open === true;
  return { open, price: open && data.price?.amountCents > 0 ? data.price : null };
}
