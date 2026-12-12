/**
 * « La chocolaterie » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's — Ligne Express's exactly (GAME_WORLD.md §0 A20): none is drawn here.
 * The places' drawings: `field.js`.
 */
import { BLUE, INK, ballSvg, label } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a white toque. */
export const face =
  () => `<path d="M14 22q-8 -18 8 -18q5 -6 10 -2q8 -6 14 2q14 0 8 18z" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
  <rect x="5" y="20" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="30" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card): the big ball of 9 cm and one truffle of 3 cm, their
 * diameters drawn — the numbers of the question, nothing of the answer (no truffle counted).
 */
export const hookBox = '0 0 480 190';
const dim = (x1, x2, y, text) =>
  `<path d="M${x1} ${y}H${x2}M${x1} ${y - 7}v14M${x2} ${y - 7}v14" stroke="${BLUE}" stroke-width="3"/>${label((x1 + x2) / 2, y + 24, text, { size: 16 })}`;
export const hook = () =>
  `<rect width="480" height="190" rx="14" fill="#fbf6ee"/>${ballSvg(150, 82, 68, { seam: false })}${dim(82, 218, 166, '9 cm')}${ballSvg(370, 128, 23)}${dim(347, 393, 166, '3 cm')}<text x="370" y="84" text-anchor="middle" class="cw-name">une truffe</text>`;

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
