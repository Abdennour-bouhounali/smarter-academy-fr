/**
 * « La soirée des talents » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue
 * for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage
 * start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { INK } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a stage assistant's red bow tie under it. */
export const face =
  () => `<rect x="5" y="14" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="24" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="27" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="27" width="8" height="11" rx="4" fill="#6ff0ff"/>
  <path d="M20 54l12 5l-12 5zM44 54l-12 5l12 5z" fill="#e0405e" stroke="${INK}" stroke-width="1.5"/>
  <circle cx="32" cy="6" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M32 11v3" stroke="${INK}" stroke-width="2"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card, viewBox 0 0 400 180): Inès's top hat, a sealed
 * envelope — the number nobody knows — and her trick's five steps as arrows. Nothing of the answer.
 */
export const hookBox = '0 0 400 180';
export const hook = () => `<rect width="400" height="180" rx="14" fill="#f6f1ec"/>
  <rect x="26" y="96" width="64" height="44" rx="5" fill="#fff" stroke="#3b6cf6" stroke-width="2.5"/>
  <path d="M28 99l30 22l30 -22" fill="none" stroke="#3b6cf6" stroke-width="2"/>
  <text x="58" y="134" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}">?</text>
  ${['+ 4', '× ?', '− ?²', '÷ 4']
    .map(
      (t, i) =>
        `<path d="M${104 + i * 68} 118h22m-7 -6l7 6l-7 6" fill="none" stroke="#5a6788" stroke-width="2.5" stroke-linecap="round"/>
         <rect x="${130 + i * 68}" y="100" width="38" height="36" rx="8" fill="#fff" stroke="#3b6cf6" stroke-width="2"/>
         <text x="${149 + i * 68}" y="124" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}">${t}</text>`,
    )
    .join('')}
  <rect x="306" y="30" width="56" height="42" rx="4" fill="${INK}"/><rect x="294" y="70" width="80" height="8" rx="3" fill="${INK}"/>
  <rect x="306" y="48" width="56" height="7" fill="#e0405e"/>
  <text x="200" y="40" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}">Le tour d’Inès</text>`;

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene (on the stage). */
export const placeMode = () => '';
