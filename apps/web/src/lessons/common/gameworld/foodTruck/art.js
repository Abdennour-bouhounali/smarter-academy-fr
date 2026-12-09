/**
 * « Le food-truck de Léa » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `truck.js`.
 */
import { AMBER, BLUE, INK, personSvg, zeroSvg } from './truck';

/** Zéro's face on his card (viewBox 0 0 64 64). */
export const face =
  () => `<circle cx="32" cy="7" r="5" fill="${AMBER}"/><rect x="30" y="10" width="4" height="9" fill="${INK}"/>
  <rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="25" width="40" height="24" rx="10" fill="${INK}"/>
  <rect x="19" y="29" width="8" height="12" rx="4" fill="#6ff0ff"/><rect x="37" y="29" width="8" height="12" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card, viewBox 0 0 400 180): Léa's truck and its board, the
 * football team's captain with the order (9 wraps) and the kitty (40 €). Nothing of the answer: no price is drawn.
 */
export const hookBox = '0 0 400 180';
export const hook = () => `<rect width="400" height="180" rx="14" fill="#f3f6fc"/>
  <rect y="150" width="400" height="30" fill="#ecebe3"/><path d="M0 150h400" stroke="#d3d0c2" stroke-width="2"/>
  <rect x="14" y="30" width="206" height="112" rx="16" fill="#fdf3e6" stroke="#e4cfb4" stroke-width="2.5"/>
  <rect x="86" y="50" width="124" height="60" rx="6" fill="#fffaf1" stroke="#e4cfb4" stroke-width="2"/>
  <circle cx="54" cy="142" r="14" fill="#dcd8cc"/><circle cx="182" cy="142" r="14" fill="#dcd8cc"/>
  <g transform="translate(20 40)"><rect width="74" height="72" rx="6" fill="#fffdf6" stroke="#cdbf9b" stroke-width="2"/>
  <text x="37" y="22" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}">4 € / wrap</text>
  <text x="37" y="45" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}">livraison</text>
  <text x="37" y="61" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}">3 €</text></g>
  ${zeroSvg(148, 110, 0.42)}
  ${personSvg(278, 150, { shirt: '#3b6cf6', hair: '#2a2320', s: 0.62 })}
  <g transform="translate(300 34)"><rect width="88" height="40" rx="8" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>
  <text x="44" y="26" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}">9 wraps</text></g>
  <g transform="translate(330 96)"><path d="M-22 -8h44v40q0 10 -10 10h-24q-10 0 -10 -10z" fill="#eef6fd" stroke="${INK}" stroke-width="2.5"/>
  <rect x="-26" y="-14" width="52" height="8" rx="3" fill="${AMBER}" stroke="${INK}" stroke-width="2"/>
  <text x="0" y="22" text-anchor="middle" font-size="14" font-weight="900" fill="${INK}">40 €</text></g>`;

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene (behind the counter, at his size). */
export const placeMode = () => '';
