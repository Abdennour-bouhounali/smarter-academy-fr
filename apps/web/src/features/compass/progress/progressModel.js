/**
 * L'AVANT / APRÈS de « Ma boussole » (« Deux mois après », maquette boussole-jeu.html, onglet 9) — côté écran, pur.
 *
 * Tout vient du serveur (`readiness.progress`, BrevetReadinessService) : `first` (son point de départ, la première
 * boussole complète), `last` (sa préparation d'aujourd'hui), `units` (les chapitres dont l'état a changé). Ici on ne
 * garde que les changements qui se lisent — un chapitre entré dans « prêt », « presque » ou « à travailler », ou qui en
 * sort — et on dit dans quel sens. Jamais un score, jamais un classement.
 */
import { LOCALE } from '../../../locale.js';

/** Le niveau d'un état mesuré ; 0 = rien de jugé (pas mesuré, pas encore vu, bientôt). */
const RANK = { to_work: 1, almost: 2, ready: 3 };
const rank = (state) => RANK[state] ?? 0;

/**
 * Les chapitres qui ont bougé, dans l'ordre du serveur, chacun avec son sens : `up` (il a avancé), `down` (à
 * reprendre) ou `work` (mesuré pour la première fois, « à travailler »). Un passage entre deux états non jugés (« pas encore vu » → « pas mesuré ») ne dit rien : il est laissé.
 * Un chapitre jugé qui redevient « pas mesuré » non plus : on ne devine pas.
 *
 * @returns {{ code: string, title: string, from: string, to: string, way: 'up'|'down'|'work' }[]}
 */
export function movedUnits(progress) {
  const out = [];
  for (const u of progress?.units ?? []) {
    const from = rank(u.from);
    const to = rank(u.to);
    if (to === 0 || from === to) continue;
    // newly measured AND to work: not a step back, not a step up — a chapter to work, said with its plan
    const way = from === 0 && u.to === 'to_work' ? 'work' : to > from ? 'up' : 'down';
    out.push({ ...u, way });
  }
  return out;
}

/** Y a-t-il un avant / après à montrer ? (null tant qu'aucune boussole complète n'est finie, ou si rien n'a bougé) */
export function hasProgress(progress) {
  return Boolean(progress?.first && progress?.last) && movedUnits(progress).length > 0;
}

/** « 12 décembre » (une date « YYYY-MM-DD », lue à midi UTC : jamais décalée d'un jour). */
export function dayMonth(date) {
  if (!date) return '';
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', timeZone: 'UTC' });
}
