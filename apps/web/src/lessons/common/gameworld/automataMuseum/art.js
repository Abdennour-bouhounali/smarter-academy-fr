/**
 * « Le musée des automates » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue
 * for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage
 * start and the parcel run of the tests are kit2d's — Ligne Express's exactly (GAME_WORLD.md §0 A20): none of them is
 * drawn here. The places' drawings: `field.js`.
 */
import { AMBER, BLUE, INK } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), the museum's blue lanyard at his neck. */
export const face =
  () => `<rect x="5" y="10" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="20" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="23" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="23" width="8" height="11" rx="4" fill="#6ff0ff"/>
  <path d="M20 48l12 12l12 -12" fill="none" stroke="${BLUE}" stroke-width="3.5"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card): the rooster automaton and the drum automaton on their
 * plinths, each with its rhythm written under it, and the clock at 10 h — the numbers of the question, nothing of the
 * answer.
 */
export const hookBox = '0 0 480 190';
export const hook = (story) => {
  const { a, b, h } = story.hook.rhythms;
  return `<rect width="480" height="190" rx="14" fill="#f4f1fa"/>
  <rect x="40" y="118" width="120" height="22" rx="6" fill="#ead2a8" stroke="${BLUE}" stroke-width="2.5"/>
  <path d="M70 116q-6 -40 26 -52q4 -22 22 -16q-8 8 -4 14q22 10 14 38z" fill="#fff" stroke="${BLUE}" stroke-width="3"/>
  <path d="M112 44l8 -12l4 12l8 -10l2 14" fill="#ffd0c4" stroke="${AMBER}" stroke-width="2.5"/>
  <circle cx="118" cy="62" r="3" fill="${INK}"/><path d="M128 64l10 4l-10 3z" fill="${AMBER}"/>
  <text x="100" y="170" text-anchor="middle" font-size="17" font-weight="800" fill="${INK}">toutes les ${a} min</text>
  <rect x="320" y="118" width="120" height="22" rx="6" fill="#ead2a8" stroke="${BLUE}" stroke-width="2.5"/>
  <ellipse cx="380" cy="80" rx="38" ry="14" fill="#fff" stroke="${BLUE}" stroke-width="3"/>
  <path d="M342 80v28q38 16 76 0v-28" fill="#dbe6ff" stroke="${BLUE}" stroke-width="3"/>
  <path d="M352 54l22 22M408 54l-22 22" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <text x="380" y="170" text-anchor="middle" font-size="17" font-weight="800" fill="${INK}">toutes les ${b} min</text>
  <circle cx="240" cy="86" r="44" fill="#fff" stroke="${INK}" stroke-width="3"/>
  <path d="M240 86V54M240 86h-22" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <text x="240" y="160" text-anchor="middle" font-size="17" font-weight="800" fill="${INK}">ensemble à ${h} h</text>`;
};

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
