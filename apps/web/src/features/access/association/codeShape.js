/**
 * Le code tapé dans SA forme, XXXX-XXXX-XXXX, pendant la frappe : majuscules, espaces et tirets oubliés ne comptent pas.
 * Purement visuel — le serveur normalise de toute façon (ActivationCodeFormat). Les symboles absents de l'alphabet du
 * code (0, 1, I, O) sont gardés : les retirer en silence changerait ce que le parent croit avoir tapé.
 */
export function shapeCode(raw) {
  const symbols = String(raw ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 12);
  return symbols.match(/.{1,4}/g)?.join('-') ?? '';
}

/** Douze symboles : le code est complet. */
export const isCompleteCode = (shaped) => shaped.replace(/-/g, '').length === 12;

/** Une date AAAA-MM-JJ du serveur, en toutes lettres (« 29 juin 2027 »), sans glisser d'un jour selon le fuseau. */
export function longDate(isoDay) {
  if (!isoDay) return '';
  const [y, m, d] = isoDay.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
