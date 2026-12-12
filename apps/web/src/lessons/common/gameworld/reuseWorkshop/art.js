/**
 * « La recyclerie du quartier » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand
 * blue for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the
 * stage start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { BLUE, INK, louSvg, who } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a workshop cap. */
export const face = () => `<path d="M10 22q22 -20 44 0z" fill="#c9d8fb" stroke="${INK}" stroke-width="2.5"/>
  <rect x="5" y="20" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="30" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card): the warehouse's big door, Sami and Lou on her balance
 * bike with their ages — the numbers of the question, nothing of the answer.
 */
export const hookBox = '0 0 480 200';
export const hook = (story) => `<rect width="480" height="200" rx="14" fill="#f6efe9"/>
  <rect x="150" y="20" width="180" height="160" rx="6" fill="#eef0fb" stroke="#dcd6e6" stroke-width="4"/>
  ${Array.from({ length: 7 }, (_, i) => `<path d="M150 ${40 + i * 20}h180" stroke="#dcd6e6" stroke-width="2"/>`).join('')}
  <text x="240" y="14" text-anchor="middle" font-size="14" font-weight="800" fill="${BLUE}">♻ la recyclerie</text>
  <rect y="180" width="480" height="20" fill="#eceaf2"/>
  ${who('Sami', 96, 186, 0.8)}
  ${louSvg(376, 186, 1)}
  <text x="96" y="58" text-anchor="middle" font-size="17" font-weight="900" fill="${INK}">${story.hook.people.sami} ans</text>
  <text x="376" y="68" text-anchor="middle" font-size="17" font-weight="900" fill="${INK}">${story.hook.people.lou} ans</text>`;

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
