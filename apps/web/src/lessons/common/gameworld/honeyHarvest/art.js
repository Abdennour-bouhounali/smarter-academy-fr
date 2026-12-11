/**
 * « La récolte du rucher » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue
 * for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage
 * start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { BLUE, INK, txtN } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a beekeeper's veil hat. */
export const face = () => `<path d="M8 22q24 -22 48 0z" fill="#f7d774" stroke="${INK}" stroke-width="2.5"/>
  <rect x="5" y="20" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="30" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/** A beehive of the decor (pale), feet on (x, y). */
const hive = (x, y) =>
  `<rect x="${x - 34}" y="${y - 62}" width="68" height="18" rx="4" fill="#f6e3b0"/><rect x="${x - 30}" y="${y - 44}" width="60" height="40" rx="4" fill="#fbefc9" stroke="#e8d59a" stroke-width="2"/><rect x="${x - 8}" y="${y - 14}" width="16" height="5" rx="2" fill="#e8d59a"/><rect x="${x - 26}" y="${y - 4}" width="52" height="6" rx="2" fill="#e4dccb"/>`;
/** A stack of pots seen from the front: a small pot for the sign of a lot. */
const pot = (x, y) =>
  `<rect x="${x - 9}" y="${y - 8}" width="18" height="17" rx="5" fill="#f7d774" stroke="${BLUE}" stroke-width="2"/><rect x="${x - 7}" y="${y - 12}" width="14" height="5" rx="2" fill="${BLUE}"/>`;

/**
 * The opening question's situation (kit2d draws it in its card): the two apiaries, each with its hives and its lot of
 * pots — the numbers of the question, nothing of the answer (no square, no decomposition).
 */
export const hookBox = '0 0 480 190';
export const hook = (story) => `<rect width="480" height="190" rx="14" fill="#f4f6fc"/>
  ${story.hook.lots
    .map(({ name, pots }, k) => {
      const cx = 120 + k * 240;
      return `${hive(cx - 50, 118)}${hive(cx + 50, 118)}${[0, 1, 2, 3, 4].map((i) => pot(cx - 44 + i * 22, 146)).join('')}
      <text x="${cx}" y="40" text-anchor="middle" font-size="19" font-weight="900" fill="${INK}">${name}</text>
      <text x="${cx}" y="180" text-anchor="middle" font-size="17" font-weight="800" fill="${INK}">${txtN(pots)} pots</text>`;
    })
    .join('')}`;

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
