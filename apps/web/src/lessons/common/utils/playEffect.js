import { playSound, soundPrefs } from '../../../sound/service';

/**
 * Les EFFETS DE JEU des pages hors des mondes (labos, défis, entraînement, séance de classe, labo des énigmes).
 * Depuis 2026-12-10 (fondateur : des sons RÉELS, un seul système — docs/architecture/SOUND.md) : chaque nom joue un
 * ENREGISTREMENT de la série commune (`public/sounds/fx`, `lab`, `ligne-express`), sur le service du son, et
 * l'interrupteur est « Effets » du compte (lu AU MOMENT de jouer). Les anciennes notes synthétisées sont retirées.
 *   pop      la carte de questions s'ouvre        correct  une bonne réponse        wrong   une erreur / temps écoulé
 *   tick     une seconde des 3 dernières           start    le défi démarre          step    une étape du labo est faite
 *   win      tout est fait / défi parfait
 *   tooth    une dent de chaîne (`pitch` varie)  bell     un tour complet          flag    l'arrivée au but          over  le but dépassé
 *   lock / spark / slide / notyet / stepTick : « Le labo des énigmes » (THINKING_LAB.md §7) — « pas encore » n'est jamais un buzzer.
 */
const SFX = {
  pop: ['fx/open', 0.35],
  correct: ['fx/right', 0.45],
  wrong: ['fx/wrong', 0.45],
  tick: ['fx/press', 0.3, 1.4],
  start: ['fx/open', 0.4, 1.1],
  step: ['fx/reward', 0.4],
  tooth: ['fx/press', 0.12, 1.8],
  bell: ['ligne-express/bell', 0.22],
  flag: ['fx/level', 0.45],
  over: ['fx/wrong', 0.35, 0.9],
  lock: ['fx/open', 0.4],
  spark: ['fx/reward', 0.3, 1.2],
  slide: ['fx/close', 0.35],
  notyet: ['fx/wrong', 0.3],
  stepTick: ['fx/press', 0.25, 1.2],
  win: ['fx/medal', 0.45],
};

/** L'interrupteur « Effets » du compte, lu maintenant (aucun hook : utilisable depuis n'importe quel geste). */
export function effectsEnabledNow() {
  return soundPrefs().fx;
}

export function playSfx(name, { pitch = 1, enabled = effectsEnabledNow() } = {}) {
  const entry = SFX[name];
  if (!enabled || !entry) return;
  const [path, gain, rate = 1] = entry;
  playSound(path, { gain, rate: rate * pitch, spread: 0.03 });
}
