/**
 * « Une semaine à la neige » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue
 * for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage
 * start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { INK, RED, personSvg } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), in his red wool hat. */
export const face = () => `<circle cx="32" cy="7" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/>
  <rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <path d="M5 32q0 -24 27 -24q27 0 27 24z" fill="${RED}" stroke="${INK}" stroke-width="2.5"/>
  <path d="M5 30h54" stroke="#fff" stroke-width="3"/>
  <rect x="12" y="31" width="40" height="20" rx="9" fill="${INK}"/>
  <rect x="19" y="34" width="8" height="12" rx="4" fill="#6ff0ff"/><rect x="37" y="34" width="8" height="12" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card, viewBox 0 0 400 180): the rental counter, the skis, the
 * price board (7 € a day, 4 € of insurance) and mum's receipt of 39 €. Nothing of the answer: no number of days.
 */
export const hookBox = '0 0 400 180';
export const hook = () => `<rect width="400" height="180" rx="14" fill="#f4f6fb"/>
  ${[0, 1, 2, 3].map((i) => `<rect x="${24 + i * 16}" y="24" width="9" height="130" rx="4" fill="${['#c9d8f5', '#f3d3d9', '#d7ecd9', '#f5e3c4'][i]}" stroke="#b9c3d8"/>`).join('')}
  <rect x="120" y="22" width="150" height="66" rx="10" fill="#fff" stroke="#cdd6ea" stroke-width="2"/>
  <text x="195" y="48" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}">7 € par jour</text>
  <text x="195" y="72" text-anchor="middle" font-size="14" font-weight="800" fill="#4a5578">+ 4 € d’assurance</text>
  <rect y="130" width="400" height="50" fill="#e8dccc"/><path d="M0 130h400" stroke="#c9b79e" stroke-width="3"/>
  ${personSvg(358, 130, { shirt: '#e0405e', hair: '#2a2320', s: 0.5 })}
  <g transform="translate(282 132) rotate(-6)"><path d="M-40 -42h80v80l-8 -5l-8 5l-8 -5l-8 5l-8 -5l-8 5l-8 -5l-8 5l-8 -5l-8 5z" fill="#fffdf4" stroke="#c9b79e" stroke-width="2"/>
    <text x="0" y="-18" text-anchor="middle" font-size="14" font-weight="900" fill="#8a6a2c">TICKET</text>
    <text x="0" y="8" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}">39 €</text>
    <text x="0" y="28" text-anchor="middle" font-size="15" font-weight="800" fill="#4a5578">? jours</text></g>`;

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene (at the counter, on the snow, on the terrace). */
export const placeMode = () => '';
