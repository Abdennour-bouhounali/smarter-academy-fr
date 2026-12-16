import { LOCALE } from '../locale.js';

/** Une date AAAA-MM-JJ du serveur, en toutes lettres (« 29 juin 2027 »), sans glisser d'un jour selon le fuseau. */
export function longDay(isoDay) {
  if (!isoDay) return '';
  const [y, m, d] = isoDay.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
