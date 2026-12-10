/**
 * « Le pont des nombres » (le jeu `odd` du serveur) — les constantes du jeu.
 *
 * SCHEDULE est le MIROIR de apps/api/config/madar.php › odd. Une énigme ne se
 * résout pas plus vite que `minPuzzleMs` (ce qui s'est passé reste affiché
 * `revealMs`) ; le niveau s'adapte toutes les `puzzlesPerRound` énigmes et monte
 * d'au plus un sous-niveau par manche. Les positions et les points sont ceux
 * de « Chasseur de valeurs » (sniper/levels.js, sniper/constants.js) ; les 50
 * paliers sont les siens (odd/levels.js). Le chrono est LARGE (25 s, jamais
 * sous 12 s) : choisir des planches demande de calculer, pas de se presser.
 */
export const SCHEDULE = Object.freeze({
  puzzlesPerRound: 5,
  revealMs: 1200,
  minPuzzleMs: 1000,
  timeStart: 25,
  timeMin: 12,
  timeStep: 0.15,
  bonusFactor: 3,
  maxMultiplier: 4,
});

export const LIVES = 3;
export const STREAK_STEP = 5;

/** Le temps (s) laissé pour l'énigme i : 25 s, puis de moins en moins, jamais sous 12 s. */
export const timeLimit = (i) => Math.max(SCHEDULE.timeMin, SCHEDULE.timeStart - SCHEDULE.timeStep * i);
