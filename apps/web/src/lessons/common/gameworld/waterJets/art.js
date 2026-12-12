/**
 * « La place aux jets d’eau » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue
 * for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage
 * start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { BLUE, INK } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a drop of water on his antenna. */
export const face =
  () => `<rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="30" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/>
  <path d="M32 18v-6" stroke="${INK}" stroke-width="2.5"/><path d="M32 1q-6 8 0 11q6 -3 0 -11z" fill="#9edcf6" stroke="${BLUE}" stroke-width="1.5"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card, viewBox 0 0 400 180): the ruler of discs with its
 * signs, the jet leaving the floor left of the centre and rising — its fall hidden by a cloud of spray —, the bucket of
 * the little ones with a « ? ». Nothing of the answer: no foot on the right, no number on the bucket.
 */
export const hookBox = '0 0 400 180';
export const hook = () => {
  const X = (x) => 150 + 26 * x;
  const discs = Array.from({ length: 13 }, (_, i) => i - 5)
    .map(
      (x) =>
        `<circle cx="${X(x)}" cy="150" r="${x ? 4 : 8}" fill="#d9b45a"/><text x="${X(x)}" y="170" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}">${x < 0 ? `−${-x}` : x}</text>`,
    )
    .join('');
  return `<rect width="400" height="180" rx="14" fill="#f4f2fb"/><path d="M0 150h400" stroke="#c9bba0" stroke-width="2"/>${discs}
  <path d="M${X(-1)} 150Q${X(0)} 40 ${X(2)} 36" fill="none" stroke="#3aa6d6" stroke-width="7" stroke-linecap="round"/>
  <ellipse cx="${X(3.2)} " cy="46" rx="34" ry="20" fill="#e9f6fd"/><text x="${X(3.2)}" y="54" text-anchor="middle" font-size="22" font-weight="900" fill="${BLUE}">?</text>
  <path d="M${X(5.5) - 14} 128h28l-4 20h-20z" fill="#ffd23f" stroke="${INK}" stroke-width="2"/><text x="${X(5.5)}" y="120" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}">?</text>`;
};

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
