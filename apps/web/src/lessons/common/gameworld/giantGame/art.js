/**
 * « Le jeu géant » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings:
 * `field.js`.
 */
import { BLUE, CORNER, GAME, INK, planeOn, tileSvg, txt } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), the ludothèque's lanyard round his neck. */
export const face =
  () => `<rect x="5" y="14" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="24" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="27" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="27" width="8" height="11" rx="4" fill="#6ff0ff"/>
  <path d="M20 52l12 9l12 -9" fill="none" stroke="${BLUE}" stroke-width="3"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card): the game tile (20 px per cm) with its three corner
 * colours and its sides written, and Ilyes's « tuile du centre » sketched — its blue and yellow corners and the 104 cm
 * between them; nothing of the answer.
 */
export const hookBox = '0 0 440 200';
export const hook = () => {
  const p = planeOn(GAME, 'R', 'B', 40, 180, 16);
  const t = p.tri(GAME);
  const big = `<path d="M220 186H420" stroke="${BLUE}" stroke-width="3"/><path d="M220 186L300 40M420 186L300 40" stroke="${BLUE}" stroke-width="2" stroke-dasharray="7 6"/>
  <circle cx="220" cy="186" r="8" fill="${CORNER.B}"/><circle cx="420" cy="186" r="8" fill="${CORNER.J}"/>`;
  return `<rect width="440" height="200" rx="14" fill="#f8f4ea"/>
  ${tileSvg(t, { colors: { J: CORNER.J, R: CORNER.R, B: CORNER.B }, r: 12 })}
  ${txt(88, 198, '6 cm', { size: 14 })}${txt(30, 120, '9 cm', { size: 14 })}${txt(150, 110, '8 cm', { size: 14 })}
  ${big}${txt(320, 176, '104 cm', { size: 16 })}${txt(320, 26, '?', { size: 20 })}`;
};

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
