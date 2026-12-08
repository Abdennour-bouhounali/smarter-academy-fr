/**
 * « LIGNE EXPRESS » — its rides' own scripts and its badges. The formations, the tracks, the worth and the turbo are
 * kit2d's (`kit2d/tracks.js`, 2026-12-08: the road between stages is the same game in every 2D world).
 */
import { trackOf as kitTrackOf } from '../kit2d/tracks';

/** Each ride's own script (the stop it goes TO): what it plays, in order, again from the start if the road is longer. */
export const SCRIPTS = {
  borne: ['row', 'hop', 'zig', 'gate', 'hop', 'ramp', 'wave', 'gate', 'row'],
  gps: ['ramp', 'gate', 'pad', 'zig', 'ramp', 'hop', 'wave', 'ramp', 'gate'],
  convoi: ['car', 'row', 'car', 'zig', 'pad', 'car', 'ramp', 'gate', 'car'],
  crepe: ['bots', 'wave', 'hop', 'bots', 'ramp', 'gate', 'bots', 'zig', 'pad'],
  depot: ['wave', 'pad', 'hop', 'car', 'gate', 'zig', 'ramp', 'row', 'bots'],
  rush: ['pad', 'ramp', 'car', 'bots', 'jackpot', 'gate', 'ramp', 'car', 'wave'],
};

/** The things of the ride to `toId` (its own script), `len` px long; `stops`: the red lights (px). */
export const trackOf = (toId, len, stops = [], rand = Math.random) =>
  kitTrackOf(SCRIPTS[toId] ?? SCRIPTS.borne, len, stops, rand);

/**
 * THE BADGES of the evening (kept in the save, shown on the last card): feats of the road and of the lesson — never a
 * grade, never taken back.
 */
export const BADGES = [
  { id: 'pret', icon: '🩺', name: 'Équipement parfait', how: 'Le check-up sans une erreur' },
  { id: 'as', icon: '🛡️', name: 'As du guidon', how: 'Un trajet sans toucher un obstacle' },
  { id: 'turbo', icon: '🚀', name: 'Turbo', how: 'La jauge de turbo remplie' },
  { id: 'figure', icon: '🤸', name: 'Figure', how: 'Un saut de tremplin' },
  { id: 'plein', icon: '🔋', name: 'Batterie pleine', how: 'La batterie chargée à 100 % à la borne' },
  { id: 'rebond', icon: '🪃', name: 'Rebond', how: 'Une bonne réponse juste après une erreur' },
  { id: 'livreur', icon: '📦', name: 'Tournée complète', how: 'Les quatre commandes livrées' },
  { id: 'sansfaute', icon: '🎯', name: 'Sans faute', how: 'La dernière tournée sans une erreur' },
  // the plan of 2026-12-07: badges for LEARNING acts — a mistake repaired, a reason found, a trap seen
  { id: 'reparation', icon: '🔧', name: 'Réparation', how: 'Une erreur réparée à l’atelier express' },
  { id: 'parceque', icon: '💡', name: 'Parce que', how: 'La bonne raison trouvée du premier coup' },
  { id: 'piege', icon: '🕵️', name: 'Œil de lynx', how: 'Un piège repéré : pas linéaire !' },
  { id: 'correcteur', icon: '🖍️', name: 'Correcteur', how: 'La copie d’un équipier corrigée au dépôt' },
];
