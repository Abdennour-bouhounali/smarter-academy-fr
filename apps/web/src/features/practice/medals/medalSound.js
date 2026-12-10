import { fx } from '../../../sound/service';

/**
 * Le son d'une médaille — l'enregistrement commun « medal » (`public/sounds/fx`, SOURCES.md), plus grave pour
 * l'argent et le bronze. Joue seulement si l'interrupteur « Effets » est ouvert (`enabled`, et le service le relit).
 * Une erreur audio ne casse rien.
 */
const RATE = { gold: 1, silver: 0.9, bronze: 0.8 };

export function playMedal(medal, enabled) {
  if (!enabled || !RATE[medal]) return;
  fx('medal', { rate: RATE[medal] });
  if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(medal === 'gold' ? [30, 40, 60] : 30);
}
