/**
 * « La maquette du parc » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's — Ligne Express's, exactly (GAME_WORLD.md §0 A20). The places' drawings:
 * `field.js`.
 */
import { BLUE, INK, TINT } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a builder's orange helmet over his visor. */
export const face =
  () => `<rect x="5" y="20" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <path d="M4 28q0 -26 28 -26q28 0 28 26z" fill="#f59e2b" stroke="${INK}" stroke-width="2.5"/>
  <rect x="2" y="25" width="60" height="7" rx="3.5" fill="#f59e2b" stroke="${INK}" stroke-width="2"/>
  <rect x="12" y="34" width="40" height="17" rx="8" fill="${INK}"/>
  <rect x="19" y="37" width="8" height="10" rx="4" fill="#6ff0ff"/><rect x="37" y="37" width="8" height="10" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/** The opening question: the cabane's two views on the architect's sheet (1 m = 32 px) — nothing of the answer. */
export const hookBox = '0 0 480 200';
export const hook = () => {
  const u = 32;
  const t = (x, y, s, a = 'middle') =>
    `<text x="${x}" y="${y}" text-anchor="${a}" font-size="14" font-weight="800" fill="${INK}">${s}</text>`;
  // the front view: a house 3 m wide, walls 2 m, ridge 4 m — bottom left at (40 ; 170)
  const fx = 50;
  const fy = 170;
  const front = `<polygon points="${fx},${fy} ${fx + 3 * u},${fy} ${fx + 3 * u},${fy - 2 * u} ${fx + 1.5 * u},${fy - 4 * u} ${fx},${fy - 2 * u}" fill="${TINT.front}" stroke="${BLUE}" stroke-width="3" stroke-linejoin="round"/>`;
  // the top view: a rectangle 3 m wide, 4 m deep, the ridge line through its middle, front edge at the bottom
  const tx = 300;
  const ty = 170;
  const top = `<rect x="${tx}" y="${ty - 4 * u}" width="${3 * u}" height="${4 * u}" fill="${TINT.top}" stroke="${BLUE}" stroke-width="3"/><path d="M${tx + 1.5 * u} ${ty - 4 * u}v${4 * u}" stroke="${BLUE}" stroke-width="3"/>`;
  return `<rect x="2" y="2" width="476" height="196" rx="12" fill="#fff" stroke="#c9d4f2" stroke-width="2"/>
    ${front}${t(fx + 1.5 * u, 24, 'De face')}${t(fx + 1.5 * u, 192, '3 m')}${t(fx - 8, fy - u + 5, '2 m', 'end')}${t(fx + 3 * u + 10, fy - 3 * u, '4 m au faîte', 'start')}
    ${top}${t(tx + 1.5 * u, 24, 'De dessus')}${t(tx + 1.5 * u, 192, '3 m')}${t(tx + 3 * u + 10, ty - 2 * u + 5, '4 m', 'start')}`;
};

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
