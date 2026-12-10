/**
 * Les sons de « Espace jeux » — sur le service du son (`src/sound/service.js`, docs/architecture/SOUND.md).
 *
 * Fondateur, 2026-12-10 : des sons RÉELS (enregistrements CC0, un `SOURCES.md` par dossier de `public/sounds`), la musique de
 * Ligne Express (« Quiet Study Groove ») dans les jeux, et les trois interrupteurs du compte lus partout.
 *  1. les EFFETS : des enregistrements, joués sur le bus d'effets du contexte partagé ; tant qu'un fichier n'est pas
 *     décodé le geste reste muet (aucun son synthétisé présenté comme un son conçu) ;
 *  2. la MUSIQUE : la piste des leçons, réclamée pendant une partie (`claimMusic('games')`), rendue ensuite — la
 *     boucle de l'accueil revient là où elle était ;
 *  3. le muet du jeu règle les interrupteurs « Effets » et « Musique » du compte (les mêmes que la barre de navigation).
 * Les anciennes musiques synthétisées (THEMES) et le souffle de bruit blanc du déplacement sont retirés.
 */
import { claimMusic, playSound, preload, setSoundPrefs, soundPrefs } from '../../../sound/service';

/** Les enregistrements : nom → [chemin sous public/sounds, gain]. */
const RECORDED = {
  tap: ['fx/press', 0.5],
  bolt: ['ligne-express/bolt', 0.25],
  good: ['fx/right', 0.45],
  great: ['fx/level', 0.5],
  bad: ['fx/wrong', 0.45],
  bump: ['ligne-express/bump', 0.35],
  whoosh: ['ligne-express/whoosh', 0.2],
  jump: ['ligne-express/jump', 0.25],
  stomp: ['ligne-express/stomp', 0.3],
  bell: ['ligne-express/bell', 0.22],
  page: ['ligne-express/page', 0.25],
  pick: ['world/pick', 0.3],
  hit: ['world/hit', 0.35],
  crumble: ['world/crumble', 0.25],
  plank: ['world/plank', 0.3],
  reward: ['fx/reward', 0.4],
  medal: ['fx/medal', 0.45],
};

// Une gamme pentatonique : les étoiles d'une série montent sans jamais grincer (la hauteur de l'enregistrement).
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const MUSIC_LEVEL = 0.5;

export function createAudio() {
  let music = null; // la réclamation de la piste pendant une partie
  const sample = (name, { rate = 1, gain = 1, delay = 0 } = {}) => {
    const [path, g] = RECORDED[name];
    return playSound(path, { gain: g * gain, rate, when: delay, spread: 0.03 });
  };
  const semis = (n) => 2 ** (n / 12);

  const api = {
    get muted() {
      const p = soundPrefs();
      return !p.fx && !p.music;
    },
    setMuted(value) {
      setSoundPrefs({ fx: !value, music: !value });
    },
    unlock() {
      preload(Object.values(RECORDED).map(([path]) => path));
    },

    /* --- les gestes communs --- */
    tap() { sample('tap'); },
    good() { sample('good'); },
    great() { sample('great'); },
    bad() { sample('bad'); },
    bump() { sample('bump'); },
    whoosh(rate = 1) { sample('whoosh', { rate }); },
    jump() { sample('jump'); },
    stomp() { sample('stomp', { rate: 0.8 }); },
    pick(n = 0) { sample('pick', { rate: semis(PENTA[Math.max(0, n) % PENTA.length]) }); },
    bell(rate = 1) { sample('bell', { rate }); },
    bolt(rate = 1) { sample('bolt', { rate }); },
    plank() { sample('plank'); },
    page() { sample('page'); },
    crumble() { sample('crumble'); },
    step(alt = false) { sample('tap', { rate: alt ? 0.62 : 0.7, gain: 0.5 }); },
    /** Les trois dernières secondes : un clic plus aigu à chaque seconde. */
    tick() { sample('tap', { rate: 1.4, gain: 0.6 }); },
    /** Le souffle continu du déplacement était un bruit blanc filtré : retiré (sons réels seulement). */
    thrust() {},
    /** Une partie en cours : la musique des leçons ; `null` : rendue (l'accueil reprend la sienne). */
    music(theme) {
      if (theme && !music) music = claimMusic('games', { track: 'lesson', level: MUSIC_LEVEL });
      if (!theme && music) {
        music.release();
        music = null;
      }
    },

    /* --- « Saut d’orbite » (noms d'origine, gardés : l'accueil des jeux et les pages les appellent) --- */
    flip(lane) { sample('whoosh', { rate: lane ? 1.15 : 1.5, gain: 0.8 }); },
    star(combo) { api.pick(Math.min(combo - 1, PENTA.length - 1)); },
    multiplier(m) { sample('good', { rate: 1 + m * 0.06 }); },
    near() { api.whoosh(1.9); },
    shield() { api.bell(1.2); },
    shieldBreak() { sample('hit'); },
    comet() { sample('whoosh', { rate: 2, gain: 0.4 }); },
    crash() { api.bump(); },
    sector() { sample('reward'); },
    heart() { sample('good', { rate: 1.12 }); },
    wrong() { api.bad(); },
    record() { sample('medal'); },
    go() { api.whoosh(0.8); },
    dispose() {
      api.music(null);
    },
  };
  return api;
}

/** Une vibration courte, si l'appareil sait vibrer (téléphone). */
export function buzz(pattern) {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(pattern);
  } catch {
    // Pas de vibration : rien à faire.
  }
}
