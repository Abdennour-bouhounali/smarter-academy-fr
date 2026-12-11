/**
 * numberFormat — formatage numérique français partagé par les leçons.
 *
 * Règles typographiques françaises :
 *   - séparateur de milliers : espace fine insécable  → 1 250
 *   - séparateur décimal     : virgule                → 3,5
 *   - jamais 1,250.5 ni 3.5 côté élève.
 */

/** Espace fine insécable (U+202F). Écrite en séquence d'échappement :
 *  un caractère invisible collé dans le source se dégrade trop facilement
 *  en espace ordinaire. */
export const THIN = '\u202F';

/** Arrondi sûr à `dp` décimales — neutralise les artefacts de flottants. */
export function roundTo(n, dp = 6) {
  const f = 10 ** dp;
  return Math.round((n + Number.EPSILON) * f) / f;
}

/** Groupe la partie entière par milliers : "1250" → "1 250". */
function groupThousands(intPart) {
  return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, THIN);
}

/**
 * Formate un ENTIER à la française : 2 350 700.
 */
export function formatFr(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '';
  const s = Math.abs(Math.trunc(n)).toString();
  return (n < 0 ? '−' : '') + groupThousands(s);
}

/** Version KaTeX d'un entier (espaces fines LaTeX). */
export function texFr(n) {
  return Math.abs(Math.trunc(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
}

/**
 * Lit une saisie élève en notation française OU anglaise.
 *   "3,5" → 3.5   |   "3.5" → 3.5   |   "1 250,5" → 1250.5
 * Renvoie NaN si la saisie n'est pas un nombre valide.
 */
export function parseDec(str) {
  if (typeof str === 'number') return Number.isFinite(str) ? str : NaN;
  if (typeof str !== 'string') return NaN;
  const cleaned = toLatinDigits(str).trim().replace(/[\s\u202F\u00A0]/g, '').replace(/[,\u066B]/, '.');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return NaN;
  return parseFloat(cleaned);
}

/**
 * Ramène les chiffres arabo-indiens (٠–٩, U+0660) et persans (۰–۹, U+06F0)
 * aux chiffres latins. L'interface est en arabe : un clavier arabe tape
 * « ١٢ », et le refuser serait traiter une écriture comme une erreur
 * mathématique. Tout lecteur de saisie élève passe par ici.
 */
export function toLatinDigits(str) {
  return String(str ?? '')
    .replace(/[\u0660-\u0669]/g, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (ch) => String(ch.charCodeAt(0) - 0x06f0));
}
