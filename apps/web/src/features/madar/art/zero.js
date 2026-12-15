import { zHead } from '../../hub/zeroBike.js';
import { C } from './palette.js';

/**
 * ZÉRO IN « ESPACE JEUX » — the robot of the hub (his head is the hub's own drawing, `features/hub/zeroBike.js › zHead`),
 * drawn the way he travels in each game: astride his rocket, on foot, at a post. PURE: SVG strings drawn in code, used
 * as DOM pictures (`ZeroArt`) and, baked once, as canvas sprites (`art/sprites.js`).
 *
 * Zéro leads (owner, 2026-12-02): on a vehicle his HEAD is the foremost point — nothing of the rocket reaches a star or
 * a rock before him. His outline is the dark ink; everything else is outlined in the brand blue.
 */
const INK = C.line;
const Z = C.ink;

/** A limb: a dark stroke, a light one over it (the hub's own way). */
const limb = (d, w = 11, fill = C.cream) =>
  `<path d="${d}" fill="none" stroke="${Z}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w - 6.5}" stroke-linecap="round" stroke-linejoin="round"/>`;
const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="7.5" fill="${C.cream}" stroke="${Z}" stroke-width="3"/>`;
const torso = (x, y) =>
  `<rect x="${x - 25}" y="${y - 27}" width="50" height="54" rx="21" fill="${C.cream}" stroke="${Z}" stroke-width="4"/><ellipse cx="${x + 3}" cy="${y + 1}" rx="7.5" ry="9.5" fill="none" stroke="${C.turq}" stroke-width="4.5"/>`;

/**
 * Zéro's head with a MOOD. `happy` is the hub's head as it is; the others redraw the visor over it:
 * `blink`, `hurt` (crossed eyes, a wavy mouth), `wow` (round eyes, open mouth), `focus` (a flat, busy mouth).
 */
function zFace(cx, cy, look = 8, mood = 'happy') {
  const head = zHead(cx, cy, look);
  if (mood === 'happy') return head;
  const vx = cx + look;
  const visor = `<ellipse cx="${vx}" cy="${cy + 2}" rx="25" ry="19" fill="${Z}"/>`;
  const eye = '#6ff0ff';
  if (mood === 'blink')
    return `${head}${visor}<path d="M${vx - 14} ${cy}h10M${vx + 5} ${cy}h10" stroke="${eye}" stroke-width="3" stroke-linecap="round"/><path d="M${vx - 7} ${cy + 11}q8 6 16 0" fill="none" stroke="${eye}" stroke-width="2.6" stroke-linecap="round"/>`;
  if (mood === 'hurt')
    return `${head}${visor}<path d="M${vx - 14} ${cy - 5}l9 9m0-9l-9 9M${vx + 5} ${cy - 5}l9 9m0-9l-9 9" stroke="${eye}" stroke-width="3" stroke-linecap="round"/><path d="M${vx - 8} ${cy + 13}q4-5 8 0t8 0" fill="none" stroke="${eye}" stroke-width="2.6" stroke-linecap="round"/>`;
  if (mood === 'wow')
    return `${head}${visor}<circle cx="${vx - 9}" cy="${cy - 1}" r="6.5" fill="${eye}"/><circle cx="${vx + 10}" cy="${cy - 1}" r="6.5" fill="${eye}"/><circle cx="${vx - 7}" cy="${cy - 3}" r="2" fill="#fff"/><circle cx="${vx + 12}" cy="${cy - 3}" r="2" fill="#fff"/><ellipse cx="${vx + 1}" cy="${cy + 13}" rx="5" ry="3.6" fill="${eye}"/>`;
  // focus
  return `${head}${visor}<ellipse cx="${vx - 9}" cy="${cy}" rx="4.6" ry="5.4" fill="${eye}"/><ellipse cx="${vx + 10}" cy="${cy}" rx="4.6" ry="5.4" fill="${eye}"/><path d="M${vx - 16} ${cy - 9}l12 3M${vx + 17} ${cy - 9}l-12 3" stroke="${eye}" stroke-width="2.4" stroke-linecap="round"/><path d="M${vx - 5} ${cy + 12}h12" stroke="${eye}" stroke-width="2.6" stroke-linecap="round"/>`;
}

const svg = (box, body, attrs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" ${attrs}>${body}</svg>`;

/* ------------------------------------------------------------------ the rockets of the hangar */

/**
 * The six rockets: the hub's rocket (a white hull, a blue line), each with its colour and its own fins. Nose to +x,
 * origin at the hull's centre, the hull from −88 to +100. `SHIP_LOOK[id]` = { colour, fins, mark }.
 */
const FINS = {
  // swept back
  arrow: (c) => `<path d="M-70-30L-116-66L-94-8ZM-70 30L-116 66L-94 8Z" fill="${c}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`,
  // wide wings
  wing: (c) => `<path d="M-30-38L-92-92L-110-80L-76-20ZM-30 38L-92 92L-110 80L-76 20Z" fill="${c}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`,
  // a round tail
  round: (c) => `<path d="M-64-34C-96-74-128-58-108-22ZM-64 34C-96 74-128 58-108 22Z" fill="${c}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`,
  // a delta
  delta: (c) => `<path d="M10-44L-112-84L-84-14ZM10 44L-112 84L-84 14Z" fill="${c}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`,
  // a ring, as a little planet has
  ring: (c) => `<ellipse cx="-18" cy="0" rx="34" ry="72" fill="none" stroke="${INK}" stroke-width="15"/><ellipse cx="-18" cy="0" rx="34" ry="72" fill="none" stroke="${c}" stroke-width="7"/>`,
  // two fins a side
  twin: (c) => `<path d="M-66-32L-110-70L-92-10ZM-66 32L-110 70L-92 10ZM-14-42L-50-78L-38-34ZM-14 42L-50 78L-38 34Z" fill="${c}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`,
};
export const SHIP_LOOK = Object.freeze({
  sahm: { colour: C.coral, fins: 'arrow' },
  saqr: { colour: C.turq, fins: 'wing' },
  mudhannab: { colour: C.sun, fins: 'round' },
  nayzak: { colour: C.plum, fins: 'delta' },
  falak: { colour: C.leaf, fins: 'ring' },
  majarra: { colour: C.line, fins: 'twin', rainbow: true },
});
const HULL = 'M-88 0C-88-44 20-58 100 0C20 58-88 44-88 0Z';

/** The rocket alone (no flame: the canvas draws it alive; `flame` adds a still one for a picture). */
export function rocketBody(id, { locked = false, flame = false } = {}) {
  const look = SHIP_LOOK[id] ?? SHIP_LOOK.sahm;
  const c = locked ? '#d5dcf5' : look.colour;
  const line = locked ? '#aebdf3' : INK;
  const fire = flame && !locked ? `<path d="M-90-15L-150 0L-90 15Z" fill="${C.sun}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-92-7L-122 0L-92 7Z" fill="#fff"/>` : '';
  // A band across the hull, cut to the hull's own curve (its half-height near x is about 37.3 + 0.06·(x + 35)).
  const half = (x) => 37.3 + 0.06 * (x + 35);
  const band = (x0, x1, fill) => `<path d="M${x0}${-half(x0).toFixed(1)}L${x1}${-half(x1).toFixed(1)}V${half(x1).toFixed(1)}L${x0} ${half(x0).toFixed(1)}Z" fill="${fill}"/>`;
  const stripe = look.rainbow && !locked
    ? `${band(-46, -36, C.coral)}${band(-33, -23, C.sun)}${band(-20, -10, C.leaf)}`
    : band(-40, -20, c);
  return `${fire}${FINS[look.fins](c).replaceAll(INK, line)}
  <path d="${HULL}" fill="${C.cream}"/>${stripe}
  <path d="${HULL}" fill="none" stroke="${line}" stroke-width="9" stroke-linejoin="round"/>
  <path d="M30-26Q62-22 82-6" fill="none" stroke="${locked ? '#eef2ff' : C.pale}" stroke-width="7" stroke-linecap="round"/>`;
}

/** Zéro astride his rocket, leaning forward: his head ahead of the nose. `mood` as `zFace`. Origin: the hull's centre. */
export function zeroPilot(id, mood = 'happy', { cargo = false } = {}) {
  // Le colis de la tournée, sanglé derrière lui.
  const parcel = cargo
    ? `<g transform="rotate(-4 -58 -52)"><rect x="-82" y="-72" width="44" height="38" rx="5" fill="#e9c08f" stroke="${INK}" stroke-width="5"/><path d="M-60-72v38M-82-54h44" stroke="${C.cream}" stroke-width="5"/><path d="M-66-80q6-8 12 0" fill="none" stroke="${C.coral}" stroke-width="5" stroke-linecap="round"/></g>`
    : '';
  return svg(
    '-160 -170 290 250',
    `${limb('M6-34L40-12L30 8', 12, '#c7cfea')}
    ${parcel}${rocketBody(id)}
    ${limb('M-4-30L26-2L8 26', 12)}<path d="M-2 29h24" stroke="${Z}" stroke-width="10" stroke-linecap="round"/><path d="M-2 29h24" stroke="${C.coral}" stroke-width="4" stroke-linecap="round"/>
    <path d="M70-18L76-44" stroke="${Z}" stroke-width="7" stroke-linecap="round"/><path d="M66-46h20" stroke="${Z}" stroke-width="8" stroke-linecap="round"/>
    <g transform="rotate(16 6 -50)">${torso(6, -52)}</g>
    ${limb('M20-64Q50-62 74-46')}${hand(76, -45)}
    ${zFace(64, -106, 8, mood)}`,
  );
}

/** The rocket of a list (the hangar, the ranking): alone, or with Zéro on it. */
export function shipPicture(id, { locked = false, pilot = false } = {}) {
  if (pilot && !locked) return zeroPilot(id).replace('<svg ', '<svg aria-hidden="true" ');
  return svg('-160 -100 290 200', rocketBody(id, { locked, flame: true }), 'aria-hidden="true"');
}

/* ------------------------------------------------------------------ Zéro on foot (« L'explorateur ») */

/**
 * Zéro walking, seen from the side, facing +x. Origin: between his feet, on the ground. About 90 wide and 176 tall.
 * `a` swings the legs and the arms (−1 … 1), `lift` bends the knees (a jump), `mood` as `zFace`.
 * `compact`: the platformer's Zéro — the same head on a short body and short legs (about 90 wide, 136 tall without
 * the antenna), so the drawing is the size of what collides: a tall, thin runner would put his head through a ceiling.
 * `arms`: `swing` (they follow the legs), `up` (a jump), `out` (a fall: spread, for balance),
 * `grip` (both hands on a bar at the height `bar`).
 */
export function zeroWalker({ a = 0, lift = 0, mood = 'happy', arms = 'swing', compact = false, bar = 0 } = {}) {
  const hip = [0, (compact ? -30 : -50) + lift * 6];
  const thigh = compact ? 15 : 26;
  const stride = compact ? 19 : 22;
  const leg = (s) => {
    const kx = hip[0] + s * (compact ? 10 : 13) + lift * 8;
    const ky = hip[1] + thigh - lift * 6;
    const fx = hip[0] + s * stride - lift * 6;
    const fy = -6 - Math.max(0, -s) * (compact ? 7 : 9) - lift * (compact ? 11 : 16);
    return `${limb(`M${hip[0]} ${hip[1]}L${kx.toFixed(1)} ${ky.toFixed(1)}L${fx.toFixed(1)} ${fy.toFixed(1)}`, 12)}<path d="M${(fx - 5).toFixed(1)} ${(fy + 3).toFixed(1)}h20" stroke="${Z}" stroke-width="10" stroke-linecap="round"/><path d="M${(fx - 5).toFixed(1)} ${(fy + 3).toFixed(1)}h20" stroke="${C.coral}" stroke-width="4" stroke-linecap="round"/>`;
  };
  const ty = (compact ? -54 : -74) + lift * 4;
  const arm = (s, front) => {
    if (arms === 'up') return `${limb(`M${front ? 14 : -8} ${ty - 16}L${front ? 34 : -30} ${ty - 52}`)}${hand(front ? 36 : -32, ty - 56)}`;
    if (arms === 'out') return `${limb(`M${front ? 16 : -10} ${ty - 12}L${front ? 44 : -40} ${ty - 22}`)}${hand(front ? 47 : -43, ty - 23)}`;
    if (arms === 'grip') {
      const side = front ? 1 : -1;
      const x = 2 + side * 44;
      return `${limb(`M${2 + side * 16} ${ty - 10}L${x + side * 4} ${(ty - 10 + bar) / 2 + 8}L${x} ${bar}`)}${hand(x, bar)}`;
    }
    const hx = 8 + s * 24;
    const hy = ty + 22 - Math.abs(s) * 8;
    return `${limb(`M6 ${ty - 14}Q${(6 + s * 16).toFixed(1)} ${ty + 6} ${hx.toFixed(1)} ${hy.toFixed(1)}`)}${hand(hx.toFixed(1), hy.toFixed(1))}`;
  };
  return svg(
    '-70 -190 150 200',
    `${arm(-a, false)}${leg(-a)}${leg(a)}${torso(2, ty)}${arm(a, true)}${zFace(8, ty - (compact ? 50 : 56), 8, mood)}`,
  );
}

/* ------------------------------------------------------------------ Zéro as a picture beside a card */

/**
 * Zéro's bust for a card (the mission, the results, a pause): head, shoulders, one arm. `pose`: `hello` (a hand up),
 * `cheer` (both up), `sad` (arms down, hurt face), `think`. viewBox 0 0 160 170.
 */
export function zeroBust(pose = 'hello') {
  const mood = pose === 'sad' ? 'hurt' : pose === 'cheer' ? 'wow' : pose === 'think' ? 'focus' : 'happy';
  const up = (x, dir) => `${limb(`M${x} 118L${x + dir * 26} 76`)}${hand(x + dir * 28, 72)}`;
  const down = (x, dir) => `${limb(`M${x} 118Q${x + dir * 18} 138 ${x + dir * 14} 158`)}${hand(x + dir * 14, 160)}`;
  const left = pose === 'cheer' ? up(58, -1) : down(58, -1);
  const right = pose === 'hello' || pose === 'cheer' ? `<g class="mg-wave">${up(102, 1)}</g>` : pose === 'think' ? `${limb('M102 118Q124 112 112 92')}${hand(111, 90)}` : down(102, 1);
  return svg('0 0 160 170', `${left}${torso(80, 136)}${right}${zFace(80, 62, pose === 'sad' ? 0 : 6, mood)}`, 'class="mg-zero" aria-hidden="true"');
}

/**
 * Zéro at the refuelling pump (the station's picture): the pump shows a heart — a right answer fills one.
 * `mood` as `zFace`. viewBox 0 0 300 190.
 */
export function stationArt(mood = 'happy') {
  const heart = 'M12 21s-7.5-4.6-9.6-9.4C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.6.8-1.4 2.3-2.6 4.4-2.6 3.6 0 5.7 3.7 4.2 7.1C19.5 16.4 12 21 12 21z';
  return svg(
    '0 0 300 190',
    `<ellipse cx="150" cy="180" rx="138" ry="8" fill="rgba(59,108,246,.14)"/>
    <path d="M204 104C150 96 176 168 126 150" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <path d="M204 104C150 96 176 168 126 150" fill="none" stroke="${C.pale}" stroke-width="4" stroke-linecap="round"/>
    <rect x="186" y="164" width="106" height="16" rx="8" fill="${C.pale}" stroke="${INK}" stroke-width="5"/>
    <rect x="196" y="20" width="86" height="150" rx="16" fill="${C.cream}" stroke="${INK}" stroke-width="6"/>
    <rect x="208" y="34" width="62" height="52" rx="10" fill="${C.tint}" stroke="${INK}" stroke-width="4"/>
    <g transform="translate(222 43) scale(1.42)"><path d="${heart}" fill="${C.coral}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/></g>
    <rect x="208" y="98" width="62" height="11" rx="5.5" fill="${C.sun}" stroke="${INK}" stroke-width="3"/>
    <rect x="208" y="118" width="40" height="9" rx="4.5" fill="${C.pale}"/><rect x="208" y="134" width="52" height="9" rx="4.5" fill="${C.pale}"/>
    ${limb('M62 132Q44 150 48 170')}${hand(48, 172)}
    ${torso(84, 148)}
    ${limb('M104 130Q120 132 124 148')}${hand(125, 150)}
    ${zFace(84, 74, 8, mood)}`,
    'class="mg-zero" aria-hidden="true"',
  );
}

/** Zéro's head alone (a chip, a bubble's tail). viewBox 0 0 100 100. */
export const zeroHead = (mood = 'happy') => svg('0 0 100 100', zFace(50, 60, 6, mood), 'class="mg-zero" aria-hidden="true"');
