/**
 * « La tour panoramique » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue
 * for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage
 * start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The tower itself: `tower.js`.
 */
import { AMBER, BLUE, INK, zeroSvg } from './tower';

/** Zéro's face on his card (viewBox 0 0 64 64). */
export const face =
  () => `<circle cx="32" cy="7" r="5" fill="${AMBER}"/><rect x="30" y="10" width="4" height="9" fill="${INK}"/>
  <rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="25" width="40" height="24" rx="10" fill="${INK}"/>
  <rect x="19" y="29" width="8" height="12" rx="4" fill="#6ff0ff"/><rect x="37" y="29" width="8" height="12" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card, viewBox 0 0 400 180): the tower, its express lift from
 * the car park to the terrace at level 21, the two readings of the cabin's screen, Yanis's phone with 13 s left.
 * Nothing of the answer: the level the cabin leaves from is not drawn.
 */
export const hookBox = '0 0 400 180';
export const hook = () => `<rect width="400" height="180" rx="14" fill="#eef6fd"/>
  <path d="M0 150h400" stroke="#b9c3d6" stroke-width="2"/><rect x="0" y="150" width="400" height="30" fill="#e6e9f0"/>
  <rect x="96" y="22" width="44" height="152" rx="4" fill="#fff" stroke="${BLUE}" stroke-width="3"/>
  <rect x="78" y="10" width="80" height="14" rx="6" fill="#dbe4ff" stroke="${BLUE}" stroke-width="2.5"/>
  <text x="166" y="22" font-size="13" font-weight="800" fill="${INK}">terrasse : niveau 21</text>
  <path d="M118 166V30" stroke="${AMBER}" stroke-width="3" stroke-dasharray="7 6"/>
  <rect x="108" y="120" width="20" height="24" rx="3" fill="#fff8e6" stroke="${AMBER}" stroke-width="2.5"/>
  <text x="166" y="112" font-size="14" font-weight="800" fill="${INK}">6 s : niveau 9</text>
  <text x="166" y="138" font-size="14" font-weight="800" fill="${INK}">2 s : niveau 1</text>
  <text x="166" y="168" font-size="13" font-weight="800" fill="#4a5578">parking : départ ?</text>
  ${zeroSvg(44, 150, 0.5)}
  <g transform="translate(352 46)"><rect x="-34" y="-30" width="68" height="112" rx="10" fill="#fff" stroke="${INK}" stroke-width="3"/>
  <rect x="-27" y="-20" width="54" height="72" rx="4" fill="#dbe4ff"/><circle cx="0" cy="66" r="7" fill="#e0405e"/>
  <text x="0" y="12" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}">▶ 13 s</text><text x="0" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="#4a5578">restantes</text></g>`;

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene (in the cabin, at his size). */
export const placeMode = () => '';
