import { centsOf } from '../access/accessPolicies';
import { formatEur } from '../../../utils/money';

/** Le brouillon de la page « Offres » : des textes tapés, traduits ici en ce que le serveur attend. */
const typed = (cents) => formatEur(cents).replace(/\s*€/, '');

/** AAAA-MM-JJ, `days` jours après `isoDay` (ou après aujourd'hui). */
export function dayAfter(isoDay, days, today = new Date()) {
  const from = isoDay ? new Date(`${isoDay}T12:00:00Z`) : today;
  return new Date(from.getTime() + days * 86_400_000).toISOString().slice(0, 10);
}

export function draftOf(schedule) {
  return {
    name: schedule?.name ?? '',
    amount: schedule ? typed(schedule.amountCents) : '',
    interval: schedule?.interval ?? 'year',
    accessUntil: schedule?.accessUntil ?? '',
    steps: (schedule?.steps ?? []).map((s) => ({ amount: typed(s.amountCents), until: s.until, places: s.places ? String(s.places) : '', sold: s.sold ?? 0 })),
  };
}

/** Un prix de départ de plus : juste avant le prix normal, une semaine après le précédent. */
export const withStep = (draft, today) => ({ ...draft, steps: [...draft.steps, { amount: '', places: '', until: dayAfter(draft.steps.at(-1)?.until, 7, today) }] });

/** Les places d'un prix de départ : vide = sans limite (null) ; NaN = illisible. */
const placesOf = (raw) => {
  const text = String(raw ?? '').trim();
  if (text === '') return null;
  return /^[1-9]\d{0,4}$/.test(text) ? Number(text) : NaN;
};

/** @returns {{ body: object } | { error: 'amount'|'accessUntil'|'stepDate'|'places' }} le reste (ordre, dates passées) est jugé par le serveur */
export function studentBody(draft) {
  const amountCents = centsOf(draft.amount);
  const steps = draft.steps.map((s) => ({ amountCents: centsOf(s.amount), until: s.until, places: placesOf(s.places) }));
  if (amountCents === null || steps.some((s) => s.amountCents === null)) return { error: 'amount' };
  if (draft.interval === 'one_time' && !draft.accessUntil) return { error: 'accessUntil' };
  if (steps.some((s) => !s.until)) return { error: 'stepDate' };
  if (steps.some((s) => Number.isNaN(s.places))) return { error: 'places' };
  return {
    body: {
      name: draft.name.trim() || null,
      amountCents,
      interval: draft.interval,
      accessUntil: draft.interval === 'one_time' ? draft.accessUntil : null,
      steps,
    },
  };
}

/** Une réduction en euros : vide ou 0 = aucune ; null = illisible. */
export function reductionCents(raw) {
  const text = String(raw).trim();
  return text === '' || text === '0' ? 0 : centsOf(text);
}

export const typedReduction = (cents) => (cents ? typed(cents) : '0');
