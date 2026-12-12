/**
 * « La course d'orientation » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue
 * for shapes): Zéro's face on his card and the opening question's map. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's — Ligne Express's, exactly (GAME_WORLD.md §0 A20). The places'
 * drawings: `field.js`.
 */
import { BLUE, INK, crossing, mid, txtN } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a runner's headband. */
export const face =
  () => `<rect x="5" y="20" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <path d="M7 27h50" stroke="${BLUE}" stroke-width="6" stroke-linecap="round"/>
  <rect x="12" y="32" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="35" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="35" width="8" height="11" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

const P = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
/** A length written beside [pq], `side` ±1. */
const len = (p, q, text, side = 1) => {
  const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
  const c = mid(p, q);
  const x = c[0] - Math.sin(a) * side * 16;
  const y = c[1] + Math.cos(a) * side * 16;
  return `<text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}" paint-order="stroke" stroke="#fff" stroke-width="4">${text}</text>`;
};
const flag = (p, n, dx, dy) =>
  `<path d="M${P(p)}v-16" stroke="${INK}" stroke-width="2"/><path d="M${p[0]} ${p[1] - 16}h10v8h-10z" fill="#f08a24"/><text x="${p[0] + dx}" y="${p[1] + dy}" font-size="16" font-weight="900" fill="${INK}">${n}</text>`;

/**
 * The opening question's situation (kit2d draws it in its card): the wood's map, its two alleys crossing at the sign O,
 * the parallel paths, the lengths Mme Garnier has — nothing of EF.
 */
export const hookBox = '0 0 480 230';
export const hook = (story) => {
  const H = story.hook.map;
  const m = crossing({
    O: [236, 112],
    rayA: 196,
    turn: -1,
    OA: H.OA,
    OB: H.OB,
    AB: H.AB,
    OE: H.OE,
    OF: H.OF,
    px: 1.45,
  });
  const alley = (p, q) => `<path d="M${P(p)}L${P(q)}" stroke="#e8dfc9" stroke-width="12" stroke-linecap="round"/>`;
  const seg = (p, q) => `<path d="M${P(p)}L${P(q)}" stroke="${BLUE}" stroke-width="4" stroke-linecap="round"/>`;
  return `<rect width="480" height="230" rx="14" fill="#f1f6ea"/>
  ${alley(m.A, m.E)}${alley(m.B, m.F)}${seg(m.A, m.B)}${seg(m.E, m.F)}
  <circle cx="${m.O[0]}" cy="${m.O[1]}" r="4" fill="${INK}"/><text x="${m.O[0] - 4}" y="${m.O[1] + 24}" font-size="16" font-weight="900" fill="${INK}">O</text>
  ${flag(m.A, 'A', -18, 4)}${flag(m.B, 'B', -18, 4)}${flag(m.E, 'E', 8, 18)}${flag(m.F, 'F', 8, 4)}
  ${len(m.O, m.A, `${txtN(H.OA)} m`, 1)}${len(m.A, m.B, `${txtN(H.AB)} m`, 1)}${len(m.O, m.E, `${txtN(H.OE)} m`, 1)}
  <text x="${mid(m.E, m.F)[0].toFixed(1)}" y="${(mid(m.E, m.F)[1] - 12).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="900" fill="#c4610e">? m</text>`;
};

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
