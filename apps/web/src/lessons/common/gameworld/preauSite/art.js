/**
 * « Le chantier du préau » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's — Ligne Express's exactly (GAME_WORLD.md §0 A20): none of them is drawn
 * here. The places' drawings: `field.js`.
 */
import { BLUE, INK, beam, cosD, rightMark, round, sinD, tanD } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a site helmet. */
export const face = () => `<path d="M6 30q0 -26 26 -26q26 0 26 26z" fill="#ffd23f" stroke="${INK}" stroke-width="2.5"/>
  <rect x="2" y="24" width="60" height="6" rx="3" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>
  <rect x="5" y="28" width="54" height="32" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="34" width="40" height="18" rx="9" fill="${INK}"/>
  <rect x="19" y="37" width="8" height="10" rx="4" fill="#6ff0ff"/><rect x="37" y="37" width="8" height="10" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card): the préau's roof — the grand pan of 3 m at 25°, the
 * vertical montant, the petit pan at 35° — the numbers of the question, nothing of the answer (no length on the petit
 * pan). At 90 px a metre; the traverse on y 170.
 */
export const hookBox = '0 0 480 200';
export function hook() {
  const k = 90;
  const A = [40, 170];
  const sh = 3 * sinD(25);
  const H = [round(A[0] + 3 * cosD(25) * k, 1), 170];
  const S = [H[0], round(170 - sh * k, 1)];
  const B = [round(H[0] + (sh / tanD(35)) * k, 1), 170];
  const lab = (x, y, t) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="17" font-weight="800" fill="${INK}">${t}</text>`;
  return `<rect width="480" height="200" rx="14" fill="#f6f1e6"/>
    <rect x="0" y="176" width="480" height="24" fill="#ece3d1"/>
    ${beam(A, B, 10)}${beam(H, S, 10)}${beam(A, S, 10)}${beam(S, B, 10)}
    ${rightMark(H, [-1, 0], [0, -1], 12)}
    <path d="M${A[0] + 46} ${A[1]} A46 46 0 0 0 ${round(A[0] + 46 * cosD(25), 1)} ${round(A[1] - 46 * sinD(25), 1)}" fill="none" stroke="${BLUE}" stroke-width="2.5"/>
    <path d="M${B[0] - 40} ${B[1]} A40 40 0 0 1 ${round(B[0] - 40 * cosD(35), 1)} ${round(B[1] - 40 * sinD(35), 1)}" fill="none" stroke="${BLUE}" stroke-width="2.5"/>
    ${lab(A[0] + 74, A[1] - 8, '25°')}${lab(B[0] - 64, B[1] - 8, '35°')}
    ${lab((A[0] + S[0]) / 2 - 16, (A[1] + S[1]) / 2 - 12, '3 m')}${lab((S[0] + B[0]) / 2 + 22, (S[1] + B[1]) / 2 - 10, '?')}
    ${lab(A[0] - 12, A[1] + 22, 'A')}${lab(H[0], H[1] + 24, 'H')}${lab(B[0] + 12, B[1] + 22, 'B')}${lab(S[0], S[1] - 12, 'S')}`;
}

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
