/**
 * « La fresque du préau » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue
 * for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage
 * start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { BLUE, INK, txtN } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a painter's cap. */
export const face =
  () => `<path d="M8 20q24 -20 48 0z" fill="${BLUE}" stroke="${INK}" stroke-width="2.5"/><path d="M50 15h12" stroke="${BLUE}" stroke-width="4" stroke-linecap="round"/>
  <rect x="5" y="20" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="30" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/** A wall of tiles of the decor, bare (its paint is not drawn: the picture would answer the question). */
const wall = (x, y) => {
  const [w, h] = [190, 70];
  const cols = Array.from({ length: 9 }, (_, i) => `<path d="M${x + ((i + 1) * w) / 10} ${y}v${h}"/>`).join('');
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fdfcf9"/><g stroke="#9fb5ef" stroke-width="1.2">${cols}<path d="M${x} ${y + h / 2}h${w}"/></g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${BLUE}" stroke-width="3"/>`;
};
/** A paint pot and its brush (the class is at work). */
const paintPot = (x, y) =>
  `<rect x="${x - 12}" y="${y - 20}" width="24" height="20" rx="3" fill="#e9eefc" stroke="${INK}" stroke-width="2"/><rect x="${x - 10}" y="${y - 24}" width="20" height="7" rx="3" fill="#8fb0fb"/><path d="M${x + 14} ${y - 4}l12 -26" stroke="#b07a4a" stroke-width="3" stroke-linecap="round"/>`;

/**
 * The opening question's situation (kit2d draws it in its card): the two classes' walls, each with its two numbers —
 * nothing of the answer (no paint, no share).
 */
export const hookBox = '0 0 480 190';
export const hook = (story) => `<rect width="480" height="190" rx="14" fill="#f4f6fc"/>
  ${story.hook.walls
    .map(({ name, painted, tiles }, k) => {
      const cx = 120 + k * 240;
      return `<text x="${cx}" y="34" text-anchor="middle" font-size="19" font-weight="900" fill="${INK}">${name}</text>${wall(cx - 95, 48)}${paintPot(cx + 80, 178)}
      <text x="${cx - 10}" y="140" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">${txtN(painted)} carreaux peints</text>
      <text x="${cx - 10}" y="164" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">sur ${txtN(tiles)}</text>`;
    })
    .join('')}`;

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
