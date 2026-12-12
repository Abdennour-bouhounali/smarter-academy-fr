/**
 * « Le samedi des jeux » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's (GAME_WORLD.md §0 A20): none of them is drawn here. The places'
 * drawings: `field.js`.
 */
import { BLUE, INK } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a small die on his chest. */
export const face =
  () => `<rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="27" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="30" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="30" width="8" height="11" rx="4" fill="#6ff0ff"/>
  <rect x="44" y="46" width="14" height="14" rx="3" fill="${BLUE}"/><circle cx="48" cy="50" r="1.6" fill="#fff"/><circle cx="54" cy="56" r="1.6" fill="#fff"/>
  <circle cx="32" cy="9" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M32 14v4" stroke="${INK}" stroke-width="2"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card and hands it the story): Clara's bag of tiles — its
 * tiles and vowels written on its tag — and Ewen's 20-faced die with the rule « au moins 9 ». Nothing of the answer: no
 * probability, no contrary, no comparison. What is written is the story's own (`story.hook.scene`).
 */
export const hookBox = '0 0 560 282';
export const hook = (story) => {
  const { tiles, vowels, faces, atLeast } = story.hook.scene;
  return `<rect width="560" height="282" rx="14" fill="#f4f6fc"/>
  <g transform="translate(40 30)">
    <path d="M30 40q-30 170 110 170q140 0 110 -170z" fill="#efe3cf" stroke="${INK}" stroke-width="3"/>
    <path d="M38 40q102 -36 204 0" fill="none" stroke="${INK}" stroke-width="3"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="${70 + i * 40}" y="${16 - (i % 2) * 8}" width="30" height="30" rx="5" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/><text x="${85 + i * 40}" y="${37 - (i % 2) * 8}" text-anchor="middle" font-size="17" font-weight="800" fill="${INK}">${'CEPA'[i]}</text>`).join('')}
    <rect x="44" y="98" width="190" height="62" rx="10" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>
    <text x="139" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="${INK}">${tiles} tuiles</text>
    <text x="139" y="148" text-anchor="middle" font-size="16" fill="${INK}">dont ${vowels} voyelles</text>
    <text x="139" y="238" text-anchor="middle" font-size="18" font-weight="800" fill="${INK}">Clara</text>
  </g>
  <g transform="translate(420 120)">
    <path d="M0 -76L72 -22L45 62H-45L-72 -22Z" fill="#e9f0ff" stroke="${BLUE}" stroke-width="4"/>
    <path d="M0 -44L40 22H-40Z" fill="#fff" stroke="${BLUE}" stroke-width="3"/>
    <text x="0" y="12" text-anchor="middle" font-size="24" font-weight="800" fill="${INK}">${faces}</text>
    <text x="0" y="104" text-anchor="middle" font-size="17" fill="${INK}">${faces} faces · au moins ${atLeast}</text>
    <text x="0" y="148" text-anchor="middle" font-size="18" font-weight="800" fill="${INK}">Ewen</text>
  </g>`;
};

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
