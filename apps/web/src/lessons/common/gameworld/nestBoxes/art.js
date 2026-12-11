/**
 * « L’atelier des nichoirs » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue
 * for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage
 * start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { BLUE, INK } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), workshop goggles pushed up on his head. */
export const face =
  () => `<rect x="12" y="8" width="40" height="12" rx="6" fill="#dbe6ff" stroke="${BLUE}" stroke-width="2.5"/>
  <rect x="5" y="20" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="30" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card): M. Brunet's panel TO SCALE (2 px per cm), its two
 * sides labelled — the numbers of the question, nothing of the answer (no square drawn on it).
 */
export const hookBox = '0 0 480 190';
export const hook = (story) => {
  const { a, b } = story.hook.panel;
  const u = 2;
  const x = 240 - (a * u) / 2;
  const y = 26;
  return `<rect width="480" height="190" rx="14" fill="#f4f6fc"/>
  <rect x="${x}" y="${y}" width="${a * u}" height="${b * u}" rx="3" fill="#f3e2c0" stroke="${BLUE}" stroke-width="3"/>
  ${[1, 2, 3].map((k) => `<path d="M${x + 6} ${y + k * 36}h${a * u - 12}" stroke="#e6cfa3" stroke-width="2"/>`).join('')}
  <text x="240" y="${y - 8}" text-anchor="middle" font-size="17" font-weight="800" fill="${INK}">${a} cm</text>
  <text x="${x + a * u + 10}" y="${y + (b * u) / 2 + 6}" font-size="17" font-weight="800" fill="${INK}">${b} cm</text>`;
};

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
