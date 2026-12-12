/**
 * « Le club d'agility » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's — Ligne Express's exactly (GAME_WORLD.md §0 A20): none of them is drawn
 * here. The places' drawings: `field.js`.
 */
import { BLUE, INK, arcSvg, label, squareSvg } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a club cap. */
export const face = () => `<path d="M8 28q0 -24 24 -24q24 0 24 24z" fill="${BLUE}" stroke="${INK}" stroke-width="2.5"/>
  <path d="M40 26h20" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <rect x="5" y="20" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="30" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/** The opening question's scale: 2,6 px a cm. */
export const HOOK = { k: 2.6, high: 45, angle: 20, foot: [70, 160] };
/** The hook's three corners: F the foot of the board (the 20° angle), R the right angle under the top, T the top. */
export function hookPts({ k, high, angle, foot } = HOOK) {
  const run = high / Math.tan((angle * Math.PI) / 180);
  const R = [foot[0] + run * k, foot[1]];
  return { F: foot, R, T: [R[0], R[1] - high * k] };
}

/**
 * The opening question's situation (kit2d draws it in its card): Rayan's wedge for the dogs' seesaw — its top 45 cm
 * above the ground, the board to make at 20° from the ground; the numbers of the question, nothing of the answer (the
 * board is dashed and asked « ? »).
 */
export const hookBox = '0 0 480 190';
export const hook = () => {
  const { F, R, T } = hookPts();
  return `<rect width="480" height="190" rx="14" fill="#f4f6fc"/><path d="M20 ${F[1]}H460" stroke="#cfd8c4" stroke-width="3"/>
  <polygon points="${R.join(',')} ${T.join(',')} ${R[0] + 40},${R[1]}" fill="#eadcc2" stroke="${INK}" stroke-width="1.5"/>
  <path d="M${R[0]} ${R[1]}V${T[1]}" stroke="${BLUE}" stroke-width="4"/>
  <path d="M${F[0]} ${F[1]}L${T[0]} ${T[1]}" stroke="${BLUE}" stroke-width="4" stroke-dasharray="10 7"/>
  ${squareSvg(R, F, T, 12)}${arcSvg(F, R, T, 46)}
  ${label(F[0] + 56, F[1] - 8, '20°', 'ag-label--angle', 'start')}
  ${label(R[0] + 14, (R[1] + T[1]) / 2 + 6, '45 cm', 'ag-label--h', 'start')}
  ${label((F[0] + T[0]) / 2 - 10, (F[1] + T[1]) / 2 - 14, '?', 'ag-label--q')}
  ${label(24, 30, 'la cale de Rayan', 'ag-label--small', 'start')}`;
};

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
