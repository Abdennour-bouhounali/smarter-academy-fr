/**
 * « Le moulin à papier » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { BLUE, INK } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), the mill's paper cap. */
export const face =
  () => `<rect x="5" y="20" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="30" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/>
  <path d="M10 20l22 -17l22 17z" fill="#fffdf6" stroke="${BLUE}" stroke-width="2.5" stroke-linejoin="round"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card): a pack of 250 sheets, 2,5 cm thick, beside the mill's
 * wall of 10 m — the numbers of the question, nothing of the answer (no pile drawn up the wall).
 */
export const hookBox = '0 0 480 190';
export const hook = () => {
  let pack = '';
  for (let i = 0; i < 6; i += 1)
    pack += `<rect x="${60 + i * 2}" y="${142 - i * 5}" width="120" height="5" rx="1" fill="#fff" stroke="${BLUE}" stroke-width="1.2"/>`;
  return `<rect width="480" height="190" rx="14" fill="#f4f6fc"/>
  <rect x="0" y="160" width="480" height="30" fill="#efe6d4"/>
  ${pack}
  <path d="M196 117v30M190 117h12M190 147h12" stroke="${INK}" stroke-width="2"/>
  <text x="208" y="137" font-size="15" font-weight="800" fill="${INK}">2,5 cm</text>
  <text x="120" y="108" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}">250 feuilles</text>
  <rect x="330" y="20" width="110" height="140" rx="4" fill="#f8f3ea" stroke="#d8c8a8" stroke-width="3"/>
  <path d="M322 24l63 -18l63 18z" fill="#e6d6b8"/>
  <circle cx="452" cy="118" r="30" fill="none" stroke="#b9d3ea" stroke-width="4"/>
  <path d="M300 20v140M294 20h12M294 160h12" stroke="${INK}" stroke-width="2"/>
  <text x="290" y="96" text-anchor="end" font-size="15" font-weight="800" fill="${INK}">10 m</text>
  <text x="385" y="100" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">le moulin</text>`;
};

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
