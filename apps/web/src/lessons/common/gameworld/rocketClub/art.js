/**
 * « Le club fusée » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { AMBER, BLUE, INK, RED, personSvg } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), in the club's orange cap. */
export const face =
  () => `<circle cx="32" cy="7" r="5" fill="${AMBER}"/><rect x="30" y="10" width="4" height="9" fill="${INK}"/>
  <rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <path d="M7 22q25 -16 50 0l8 4h-58z" fill="#f08a3a" stroke="${INK}" stroke-width="2.5"/>
  <rect x="12" y="27" width="40" height="22" rx="10" fill="${INK}"/>
  <rect x="19" y="31" width="8" height="12" rx="4" fill="#6ff0ff"/><rect x="37" y="31" width="8" height="12" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card, viewBox 0 0 400 180): the mast and the rocket in
 * flight, its parachute ready; the gym and Inès on her balcony at 8 m with her camera. Nothing of the answer: no curve.
 */
export const hookBox = '0 0 400 180';
export const hook = () => `<rect width="400" height="180" rx="14" fill="#f2f7fd"/>
  <rect y="156" width="400" height="24" fill="#e3f1dc"/><path d="M0 156h400" stroke="#bcd7ae" stroke-width="2"/>
  <rect x="96" y="14" width="6" height="142" rx="2" fill="#f6dfe3" stroke="${RED}" stroke-width="1.5"/>
  <g transform="translate(99 70)"><path d="M-6 -18q6 -14 12 0z" fill="${RED}" stroke="${INK}" stroke-width="1.5"/>
    <rect x="-6" y="-18" width="12" height="26" rx="4" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-6 4l-6 8h6zM6 4l6 8h-6z" fill="${BLUE}" stroke="${INK}" stroke-width="1.5"/></g>
  <path d="M122 120v-56M116 72l6 -10l6 10" fill="none" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/>
  <path d="M140 66v56M134 114l6 10l6 -10" fill="none" stroke="${BLUE}" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 5"/>
  <rect x="270" y="30" width="120" height="126" fill="#f1e9df" stroke="#d9cbb8" stroke-width="2"/>
  <rect x="254" y="70" width="136" height="8" rx="3" fill="#e2d4c2" stroke="#c9b79e" stroke-width="2"/>
  ${personSvg(290, 70, { shirt: '#c58ad8', hair: '#3a2418', s: 0.32, cam: true })}
  <path d="M104 74H252" stroke="${RED}" stroke-width="2" stroke-dasharray="6 6"/>
  <text x="190" y="66" text-anchor="middle" font-size="14" font-weight="900" fill="${INK}">8 m</text>
  <text x="330" y="112" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}">gymnase</text>`;

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene (on the field, at his size). */
export const placeMode = () => '';
