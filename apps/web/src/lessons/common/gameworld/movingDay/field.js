/**
 * « Le jour du déménagement » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): cream walls, pale wood, a pale sky; dark ink for text, the brand blue for what he handles and
 * for the figures, HIS tries orange. One viewBox for every place: W × H (kit2d's scene box). Design:
 * docs/reports/DESIGN_2D_DEMONTRER_EN_GEOMETRIE.md.
 *
 * EXACT (design « Rules shared by the three places »): every figure at its written scale —
 *   le magasin    the displays at 5 px a cm (the desk) or 6 px a cm (the shelves), the furniture's labels ON it;
 *   la rampe      the street from the side, 3 px a cm: R on the pavement, the van's floor T above F;
 *   sous le toit  the attic's cross-section, 2 px a cm: A the eaves corner, E above M, the hatch's hinge H.
 * The property cards play HIS lit labels (`playCard`); the block's gap, the pole's height under the slope and the
 * hatch's knock are computed here and checked by `movingDay.test.js`.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
const BLUE = '#3b6cf6';
const WOOD = '#e9d3b0';
export const WOOD_D = '#c9a877';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** A number kept to 9 decimals. */
export const round = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d;
/** A number as a sentence writes it (« 1,5 »). */
export const txtN = (x, d = 3) => fr(x, d);
/** A number in KaTeX (`1{,}5`). */
export const texN = (x, d = 3) =>
  fr(x, d)
    .replace('−', '-')
    .replace(',', '{,}')
    .replace(/[\s  ]/g, '\\,');
const rad = (deg) => (deg * Math.PI) / 180;

/**
 * THE CARD PLAYS HIS LABELS: each socket of the card takes one lit label of its kind. → { stall: kind, one } (a socket
 * left empty — `one`: some of that kind lit, not enough; `asked`: the missing kind is what Margaux asks), or
 * { ok: true, used } (the display's proof for this card, all its labels lit), or { other: talkKey } (the card is full
 * but proves something else). `display`: { labels: [{ id, kind }], proof: { card: [ids] }, other: { card: key | fn },
 * asked }. PURE.
 */
export function playCard(card, lit, display) {
  const on = display.labels.filter((l) => lit.includes(l.id));
  const need = {};
  for (const k of card.needs) need[k] = (need[k] ?? 0) + 1;
  for (const k of card.needs) {
    const have = on.filter((l) => l.kind === k).length;
    if (have < need[k]) return { stall: k, one: have > 0, asked: display.asked === k };
  }
  const proof = display.proof?.[card.id];
  if (proof && proof.every((id) => lit.includes(id))) return { ok: true, used: proof };
  const other = display.other?.[card.id];
  return { other: typeof other === 'function' ? other(lit) : (other ?? 'other') };
}
/** The talk key of a stalled card (`playCard`'s answer). PURE. */
export const stallKey = (s) =>
  s.asked
    ? 'stallAsked'
    : `stall${s.stall[0].toUpperCase()}${s.stall.slice(1)}${s.one && (s.stall === 'droit' || s.stall === 'angle') ? 'One' : ''}`;

/** The third angle of a triangle. PURE. */
export const thirdAngle = (a, b) => round(180 - a - b, 9);
/** The block under the ramp: CD = TF × RD ÷ RF (Thalès, R the vertex). PURE. */
export const blockOf = (TF, RF, RD) => round((TF * RD) / RF, 9);
/** The height of the straight slope at a distance x from A (ME over AM). PURE. */
export const slopeAt = (x, ME, AM) => round((ME * x) / AM, 9);
/** The height of the BROKEN slope: A → B (bx, by) → E (AM, ME). PURE. */
export const brokenAt = (x, ME, AM, [bx, by]) =>
  x <= bx ? round((by * x) / bx, 9) : round(by + ((ME - by) * (x - bx)) / (AM - bx), 9);
/**
 * The hatch hinged at `at` (cm from A), of length `len`, lying toward M and turned up: the angle (degrees, to the
 * hundredth) where its tip first meets the slope, or null when it stands upright free. `height(x)`: the slope. PURE.
 */
export function knockOf(at, len, height) {
  for (let t = 0; t <= 9000; t += 1) {
    const a = rad(t / 100);
    const x = at + len * Math.cos(a);
    if (len * Math.sin(a) >= height(x) - 1e-9) return t / 100;
  }
  return null;
}

// ─────────────────────────────── shared drawings ───────────────────────────────

const text = (x, y, s, cls = 'mv-num', anchor = 'middle') =>
  `<text class="${cls}" x="${round(x, 2)}" y="${round(y, 2)}" text-anchor="${anchor}">${s}</text>`;
const line = (x1, y1, x2, y2, cls = 'mv-fig') =>
  `<line class="${cls}" x1="${round(x1, 2)}" y1="${round(y1, 2)}" x2="${round(x2, 2)}" y2="${round(y2, 2)}"/>`;
const leg = (dx) =>
  `<path d="M${dx} -48v40" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${dx} -48v40" stroke="#33498a" stroke-width="8" stroke-linecap="round"/><ellipse cx="${dx}" cy="-4" rx="10" ry="5" fill="#2b2f3a"/>`;
/** Zéro on foot, his feet on (x, y): the robot carrying a small cardboard box. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-mv-zero><g class="mv-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <rect x="6" y="14" width="48" height="38" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="25" width="36" height="17" rx="8" fill="${INK}"/>
      <rect x="18" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <path d="M30 14v-9" stroke="${INK}" stroke-width="3"/><circle cx="30" cy="4" r="4" fill="${WOOD_D}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="${BLUE}" stroke="${INK}" stroke-width="3.5"/>
      <rect x="14" y="70" width="32" height="24" rx="3" fill="${WOOD}" stroke="${INK}" stroke-width="2.5"/><path d="M14 78h32" stroke="${WOOD_D}" stroke-width="3"/>
      <path d="M6 74q-6 6 8 6M54 74q6 6 -8 6" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

const LOOK = {
  Margaux: { top: '#e0a33a', hair: '#5a3a22', skin: '#f0c7a5' },
  Élise: { top: '#7b9b4a', hair: '#5a3a22', skin: '#f0c7a5' },
  Lucien: { top: '#6a86c9', hair: '#1f1a18', skin: '#b9825c' },
  Anaïs: { top: '#c45d5d', hair: '#c98a3a', skin: '#e9bb98' },
  Rémi: { top: '#8a6ac9', hair: '#1f1a18', skin: '#e9bb98' },
};
/** A person of the story, feet on (x, y); the name ABOVE the head. */
export const who = (name, x, y, s = 0.8) => {
  const { top = '#5b74b5', hair = '#4a2f22', skin = '#e7b48f' } = LOOK[name] ?? {};
  return `<g transform="translate(${x} ${y})" data-mv-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#4a5a86" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-127" r="2.4" fill="${INK}"/><circle cx="7" cy="-127" r="2.4" fill="${INK}"/>
    <path d="M-7 -117q7 5 14 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
  </g>${text(0, -s * 160, name, 'mv-name')}</g>`;
};

/** A LABEL standing on a thing: a chip he taps (≥ 44 px), lit or not; its words are a KaTeX plate. */
export const chipSvg = (id, x, y, w, { lit = false, cls = '', tap = 'lab' } = {}) =>
  `<g data-mv-tap="${tap}:${id}" class="mv-chip ${lit ? 'is-lit' : ''} ${cls}"><rect x="${round(x - w / 2, 2)}" y="${y - 22}" width="${w}" height="44" rx="12"/></g>`;
/** A dimension line with its two ticks. */
const dimSvg = (x1, y1, x2, y2) =>
  `${line(x1, y1, x2, y2, 'mv-dim')}${line(x1 - (y2 - y1 ? 7 : 0), y1 - (y2 - y1 ? 0 : 7), x1 + (y2 - y1 ? 7 : 0), y1 + (y2 - y1 ? 0 : 7), 'mv-dim')}${line(x2 - (y2 - y1 ? 7 : 0), y2 - (y2 - y1 ? 0 : 7), x2 + (y2 - y1 ? 7 : 0), y2 + (y2 - y1 ? 0 : 7), 'mv-dim')}`;
/** A right-angle mark at (x, y), its two arms along (ux, uy) and (vx, vy). */
const squareMark = (x, y, [ux, uy], [vx, vy], s = 16) =>
  `<path class="mv-square" d="M${x + s * ux} ${y + s * uy}L${x + s * ux + s * vx} ${y + s * uy + s * vy}L${x + s * vx} ${y + s * vy}"/>`;
/** A ruler of the scale: `cm` written over `px` pixels. */
const rulerSvg = (x, y, px, cm) =>
  `<g class="mv-ruler">${line(x, y, x + px, y, 'mv-ruler__bar')}${line(x, y - 6, x, y + 6, 'mv-ruler__bar')}${line(x + px, y - 6, x + px, y + 6, 'mv-ruler__bar')}${text(x + px / 2, y - 10, `${cm} cm`, 'mv-small')}</g>`;
/** A grip he drags (≥ 44 px). */
const gripSvg = (name, x, y) =>
  `<g data-mv-grip="${name}" class="mv-grip"><circle cx="${round(x, 2)}" cy="${round(y, 2)}" r="24" class="mv-grip__ring"/><circle cx="${round(x, 2)}" cy="${round(y, 2)}" r="9" class="mv-grip__dot"/></g>`;

// ─────────────────────────────── place 1: the DIY store ───────────────────────────────

/** The binder and the question's arrow, on the right of the scene. */
const CARD_BOX = { x: 628, w: 320, h: 62, top: 246, step: 70 };
export const SLOT = { x: 628, y: 162, w: 320, h: 62 };
/** The card's place in the binder (its order dealt anew). */
export const cardAt = (i) => [CARD_BOX.x + CARD_BOX.w / 2, CARD_BOX.top + i * CARD_BOX.step + CARD_BOX.h / 2];
/** A property card: its frame (its words are a plate). `ghost`: the card in his hand, its name written. */
export const cardSvg = (cx, cy, { id = '', cls = '', ghost = '' } = {}) =>
  `<g ${id ? `data-mv-piece="${id}"` : ''} class="mv-card ${cls}"><rect x="${round(cx - CARD_BOX.w / 2, 2)}" y="${round(cy - CARD_BOX.h / 2, 2)}" width="${CARD_BOX.w}" height="${CARD_BOX.h}" rx="10"/>${ghost ? text(cx, cy + 6, ghost, 'mv-card__ghost') : ''}</g>`;
/** The question card hung from the display, its arrow and the slot where a card goes. */
export const askCardSvg = (filled) =>
  `<g class="mv-ask"><rect x="${SLOT.x}" y="64" width="${SLOT.w}" height="78" rx="12" class="mv-ask__card"/>
   <path d="M${SLOT.x + SLOT.w / 2} 142v18" class="mv-arrow"/>
   <rect x="${SLOT.x}" y="${SLOT.y}" width="${SLOT.w}" height="${SLOT.h}" rx="10" class="mv-slot ${filled ? 'is-filled' : ''}"/></g>`;

/** The store's decor: a cream wall, a pale floor, the aisle's sign. */
export const storeDecor = () => `<rect width="${W}" height="${H}" fill="#f7f2ea"/>
  <rect x="0" y="690" width="${W}" height="22" fill="#e8e1d4"/><path d="M0 690H${W}" stroke="#cfc4b0" stroke-width="3"/>
  <rect x="600" y="0" width="360" height="${H}" fill="#f1ebe0"/>`;

/** The desk's display (side view, 5 px a cm): the wall on the left, the hinge H at its height. */
const DESK = { s: 5, wall: 120, floor: 690 };
export const hingeOf = (S) => [DESK.wall, DESK.floor - DESK.s * S.hinge];
/** The plateau's tip at `deg` (0: folded up against the wall, 90: open). */
export const plateauTip = (S, deg) => {
  const [hx, hy] = hingeOf(S);
  return [
    round(hx + DESK.s * S.plateau * Math.sin(rad(deg)), 3),
    round(hy - DESK.s * S.plateau * Math.cos(rad(deg)), 3),
  ];
};
export function deskSvg(S, deg, { grip = false } = {}) {
  const [hx, hy] = hingeOf(S);
  const [tx, ty] = plateauTip(S, deg);
  const r = DESK.s * S.plateau;
  const wardX = DESK.wall + DESK.s * S.wardrobe;
  return `<rect x="${DESK.wall - 22}" y="60" width="22" height="630" fill="#e6dccb" stroke="#cfc4b0"/>
    <rect x="${wardX}" y="230" width="${600 - wardX - 10}" height="460" fill="#efe6d6" stroke="${WOOD_D}" stroke-width="3" class="mv-wardrobe"/>
    ${text(wardX + (600 - wardX - 10) / 2, 300, 'armoire', 'mv-small')}
    <path d="M${hx} ${hy - r}A${r} ${r} 0 0 1 ${hx + r} ${hy}" class="mv-arc"/>
    <path d="M${hx} ${hy}L${hx} ${DESK.floor}" class="mv-dim"/>
    <rect x="${hx - 4}" y="${hy - 4}" width="8" height="${DESK.floor - hy + 4}" fill="${WOOD}" stroke="${WOOD_D}"/>
    ${line(hx, hy, tx, ty, 'mv-plateau')}
    <circle cx="${hx}" cy="${hy}" r="7" class="mv-hinge"/>
    ${dimSvg(DESK.wall, 676, wardX, 676)}
    ${grip ? gripSvg('plateau', tx, ty) : ''}
    ${rulerSvg(170, 640, 50, 10)}`;
}

/** The wall shelves (front view, 6 px a cm): the rail, two tablets, their brackets. */
export const SHELF = { s: 6, rail: 110, y1: 250 };
export function shelvesSvg(S, { level = false, tilt = 0, marks = [true, true] } = {}) {
  const L = SHELF.s * S.tablet;
  const y2 = SHELF.y1 + SHELF.s * S.gap;
  const x0 = SHELF.rail;
  const drop = round(L * Math.tan(rad(tilt)), 3);
  const bracket = (y) => `<path d="M${x0} ${y + 6}l46 0l-46 46z" fill="${WOOD}" stroke="${WOOD_D}" stroke-width="2"/>`;
  return `<rect x="${x0 - 18}" y="120" width="18" height="520" fill="${WOOD}" stroke="${WOOD_D}" stroke-width="3"/>
    <rect x="${x0}" y="${SHELF.y1 - 6}" width="${L}" height="12" fill="${WOOD}" stroke="${BLUE}" stroke-width="3"/>
    <path d="M${x0} ${y2 - 6}L${x0 + L} ${y2 - 6 + drop}L${x0 + L} ${y2 + 6 + drop}L${x0} ${y2 + 6}z" fill="${WOOD}" stroke="${BLUE}" stroke-width="3"/>
    ${bracket(SHELF.y1)}${bracket(y2)}
    ${marks[0] ? squareMark(x0, SHELF.y1 + 6, [1, 0], [0, 1]) : ''}${marks[1] ? squareMark(x0, y2 + 6, [1, 0], [0, 1]) : ''}
    ${dimSvg(x0 + L + 40, SHELF.y1, x0 + L + 40, y2)}
    ${
      level
        ? `<g class="mv-level"><rect x="${x0 + 120}" y="${SHELF.y1 - 30}" width="140" height="22" rx="6"/><circle cx="${x0 + 190}" cy="${SHELF.y1 - 19}" r="7" class="mv-bubble"/>
      <g transform="rotate(${tilt} ${x0} ${y2})"><rect x="${x0 + 120}" y="${y2 - 30}" width="140" height="22" rx="6"/><circle cx="${x0 + 214}" cy="${y2 - 19}" r="7" class="mv-bubble"/></g></g>`
        : ''
    }
    ${rulerSvg(150, 650, 60, 10)}`;
}

/** The corner shelves: two triangles of the angles written (top view), the big one and the small one. */
export function cornerSvg(S) {
  const tri = (x, y, side, [a, b]) => {
    // base from (x, y) to (x + side, y); the angle a at its left, b at its right
    const c = thirdAngle(a, b);
    const left = (side * Math.sin(rad(b))) / Math.sin(rad(c));
    const top = [x + left * Math.cos(rad(a)), y - left * Math.sin(rad(a))];
    return `<path d="M${x} ${y}L${x + side} ${y}L${round(top[0], 2)} ${round(top[1], 2)}z" fill="${WOOD}" stroke="${BLUE}" stroke-width="3"/>`;
  };
  return `${tri(40, 560, 300, S.big)}${tri(360, 560, 200, S.small)}${rulerSvg(60, 640, 60, 10)}`;
}
/** The TV wall bracket: the pivot O on the wall, the arm of 43 cm turned by 75°. */
export function tvSvg(S) {
  const O = [120, 380];
  const r = 5 * S.arm;
  const end = [O[0] + r * Math.cos(rad(-S.turn)), O[1] + r * Math.sin(rad(-S.turn))];
  return `<rect x="98" y="120" width="22" height="520" fill="#e6dccb" stroke="#cfc4b0"/>
    ${line(O[0], O[1], O[0] + r, O[1], 'mv-ghostline')}${line(O[0], O[1], round(end[0], 2), round(end[1], 2), 'mv-plateau')}
    <path d="M${O[0] + 60} ${O[1]}A60 60 0 0 0 ${round(O[0] + 60 * Math.cos(rad(-S.turn)), 2)} ${round(O[1] + 60 * Math.sin(rad(-S.turn)), 2)}" class="mv-arc"/>
    <rect x="${round(end[0] - 10, 2)}" y="${round(end[1] - 60, 2)}" width="20" height="120" rx="4" fill="${INK}"/>
    <circle cx="${O[0]}" cy="${O[1]}" r="7" class="mv-hinge"/>${rulerSvg(160, 650, 50, 10)}`;
}
/** The nesting tables pushed into the corner O (top view, 5 px a cm). */
export function nestSvg(S) {
  const O = [80, 620];
  const b = 5 * S.big;
  const s = 5 * S.small;
  return `<path d="M${O[0]} ${O[1]}h${b}v-${b * 0.7}h-${b}z" fill="${WOOD}" stroke="${BLUE}" stroke-width="3"/>
    <path d="M${O[0]} ${O[1]}h${round(s, 2)}v-${round(s * 0.7, 2)}h-${round(s, 2)}z" fill="#f4e6cf" stroke="${BLUE}" stroke-width="3" stroke-dasharray="8 5"/>
    <circle cx="${O[0]}" cy="${O[1]}" r="7" class="mv-hinge"/>${rulerSvg(400, 660, 50, 10)}`;
}
/** The ladder shelf: a trapezoid, its tablets parallel, its two back straps crossing at O. */
export function ladderSvg(S) {
  const s = 3;
  const yT = 120;
  const yB = yT + s * S.height;
  const cx = 300;
  const t = [cx - (s * S.top) / 2, cx + (s * S.top) / 2];
  const b = [cx - (s * S.bottom) / 2, cx + (s * S.bottom) / 2];
  const oy = yT + s * S.o;
  return `<path d="M${t[0]} ${yT}L${b[0]} ${yB}M${t[1]} ${yT}L${b[1]} ${yB}" stroke="${WOOD_D}" stroke-width="8"/>
    ${line(t[0], yT, t[1], yT, 'mv-plateau')}${line(b[0], yB, b[1], yB, 'mv-plateau')}
    ${line(t[0], yT, b[1], yB, 'mv-strap')}${line(t[1], yT, b[0], yB, 'mv-strap')}
    <circle cx="${cx}" cy="${oy}" r="6" class="mv-hinge"/>${rulerSvg(60, 680, 30, 10)}`;
}
/** The bathroom shelf (reverse): a rail, two tablets, ONE right angle marked; the corners he may tap. */
const BATH = { rail: 160, y1: 260, y2: 470, len: 300, floor: 640 };
export function bathSvg(laid) {
  const { rail, y1, y2, len, floor } = BATH;
  return `<rect x="${rail - 16}" y="150" width="16" height="${floor - 150}" fill="${WOOD}" stroke="${WOOD_D}" stroke-width="3"/>
    <rect x="${rail}" y="${y1 - 6}" width="${len}" height="12" fill="${WOOD}" stroke="${BLUE}" stroke-width="3"/>
    <rect x="${rail}" y="${y2 - 6}" width="${len}" height="12" fill="${WOOD}" stroke="${BLUE}" stroke-width="3"/>
    ${squareMark(rail, y1 + 6, [1, 0], [0, 1])}
    ${laid.map((c) => (c === 'other' ? squareMark(rail, y2 + 6, [1, 0], [0, 1]) : c === 'floor' ? squareMark(rail, floor, [1, 0], [0, -1]) : squareMark(rail + len, y2 + 6, [-1, 0], [0, 1]))).join('')}
    <path d="M0 ${floor}H600" stroke="#cfc4b0" stroke-width="3"/>`;
}
/** Where he may lay the square on the bathroom shelf. */
export const BATH_CORNERS = {
  other: [BATH.rail + 26, BATH.y2 + 30],
  floor: [BATH.rail + 26, BATH.floor - 26],
  front: [BATH.rail + BATH.len - 26, BATH.y2 + 30],
};
export const cornerTap = (id, [x, y]) =>
  `<g data-mv-tap="corner:${id}" class="mv-corner"><circle cx="${x}" cy="${y}" r="24"/></g>`;

// ─────────────────────────────── place 2: the ramp ───────────────────────────────

/** The street at 3 px a cm: R the ramp's foot on the pavement, F under the van's floor edge T. */
export const RAMP = { s: 3, Rx: 300, floor: 690 };
export const rampPts = (S) => {
  const R = [RAMP.Rx, RAMP.floor];
  const F = [RAMP.Rx + RAMP.s * S.RF, RAMP.floor];
  const T = [F[0], RAMP.floor - RAMP.s * S.TF];
  const D = [RAMP.Rx + RAMP.s * S.RD, RAMP.floor];
  return { R, F, T, D };
};
export const streetDecor = () => `<rect width="${W}" height="${H}" fill="#eaf2fb"/>
  <rect x="0" y="0" width="${W}" height="420" fill="#f4efe6"/>
  <rect x="0" y="690" width="${W}" height="22" fill="#d9d4ca"/><path d="M0 690H${W}" stroke="#bdb5a6" stroke-width="3"/>`;
/** The van's back, the ramp, the chalk cross, the block (standing at D, or lying), HIS sawn block dashed. */
export function rampSvg(S, { block = 'lying', sag = false, his = null, cut = null } = {}) {
  const { R, F, T, D } = rampPts(S);
  const mid = [(R[0] + T[0]) / 2, (R[1] + T[1]) / 2 + (sag ? 14 : 0)];
  // a block taller than the plank's height at D lifts it: the plank rests on the block's top and on the van, and its
  // foot leaves the ground at R (exact: the line through T and the block's top, followed back to R's abscissa)
  const support = block === 'standing' ? 66 : block === 'cut' ? cut : null;
  const lifted = support !== null && support > (S.TF * S.RD) / S.RF + 0.01;
  const topY = RAMP.floor - RAMP.s * (support ?? 0);
  const footY = lifted ? round(T[1] + ((topY - T[1]) * (T[0] - R[0])) / (T[0] - D[0]), 2) : R[1];
  const plank = lifted
    ? `M${R[0]} ${footY}L${T[0]} ${T[1]}`
    : sag
      ? `M${R[0]} ${R[1]}Q${mid[0]} ${mid[1] + 14} ${T[0]} ${T[1]}`
      : `M${R[0]} ${R[1]}L${T[0]} ${T[1]}`;
  const cd = RAMP.s * (cut ?? 0);
  const standing =
    block === 'standing' || block === 'cut'
      ? `<rect x="${D[0] - 14}" y="${round(RAMP.floor - (block === 'cut' ? cd : RAMP.s * 66), 2)}" width="28" height="${round(block === 'cut' ? cd : RAMP.s * 66, 2)}" class="mv-block"/>${squareMark(D[0] + 14, RAMP.floor, [1, 0], [0, -1], 14)}`
      : '';
  const hisBlock =
    his !== null
      ? `<rect x="${D[0] - 14}" y="${round(RAMP.floor - RAMP.s * his, 2)}" width="28" height="${round(RAMP.s * his, 2)}" class="mv-block is-his"/>`
      : '';
  return `<rect x="${F[0]}" y="424" width="${W - F[0]}" height="${RAMP.floor - 424 - 20}" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <rect x="${F[0]}" y="${T[1]}" width="${W - F[0]}" height="10" fill="#cfd6e6"/>
    <circle cx="${F[0] + 60}" cy="${RAMP.floor - 18}" r="18" fill="#2b2f3a"/>
    ${squareMark(F[0], RAMP.floor, [-1, 0], [0, -1], 14)}
    <path d="${plank}" class="mv-ramp"/>
    <path d="M${D[0] - 12} ${RAMP.floor + 2}l24 14M${D[0] + 12} ${RAMP.floor + 2}l-24 14" stroke="#fff" stroke-width="4"/>
    ${standing}${hisBlock}
    ${dimSvg(R[0], 704, F[0], 704)}
    ${rulerSvg(40, 440, 150, 50)}`;
}
/** The lying block on the pavement, at (x, y) its centre. */
export const lyingBlock = (x, y, { id = '' } = {}) =>
  `<g ${id ? `data-mv-piece="${id}"` : ''} class="mv-piece"><rect x="${round(x - 99, 2)}" y="${round(y - 14, 2)}" width="198" height="28" class="mv-block"/></g>`;

/** Lucien's clipboard: two rows of three slots (« On sait que » holds two strips in row 2). */
const CLIP = { x: 16, y: 64, w: 584, h: 346 };
export const SLOTS = {
  s1: { row: 1, role: 'sait', x: 140, y: 112, w: 452, h: 44 },
  o1: { row: 1, role: 'or', x: 140, y: 162, w: 452, h: 44 },
  d1: { row: 1, role: 'donc', x: 140, y: 212, w: 452, h: 44 },
  s2a: { row: 2, role: 'sait', x: 140, y: 268, w: 224, h: 44 },
  s2b: { row: 2, role: 'sait', x: 368, y: 268, w: 224, h: 44 },
  o2: { row: 2, role: 'or', x: 140, y: 318, w: 452, h: 44 },
  d2: { row: 2, role: 'donc', x: 140, y: 362, w: 452, h: 44 },
};
export const slotCentre = (id) => [SLOTS[id].x + SLOTS[id].w / 2, SLOTS[id].y + SLOTS[id].h / 2];
export const clipSvg = (rows, blink = '') => {
  const word = (y, s) => text(30, y + 28, s, 'mv-clip__word', 'start');
  let s = `<rect x="${CLIP.x}" y="${CLIP.y}" width="${CLIP.w}" height="${CLIP.h}" rx="14" class="mv-clip"/>
    <rect x="${CLIP.x + 230}" y="${CLIP.y - 8}" width="120" height="18" rx="6" fill="#b8c2d8"/>
    ${text(CLIP.x + 290, CLIP.y + 32, 'Fiche de chargement', 'mv-clip__title')}`;
  for (const [id, sl] of Object.entries(SLOTS)) {
    if (sl.row > rows) continue;
    if (id === 's1' || id === 's2a') s += word(sl.y, 'On sait que');
    if (sl.role === 'or') s += word(sl.y, 'Or');
    if (sl.role === 'donc') s += word(sl.y, 'Donc');
    s += `<rect x="${sl.x}" y="${sl.y}" width="${sl.w}" height="${sl.h}" rx="8" class="mv-stripslot ${blink === id ? 'is-blink' : ''}"/>`;
  }
  if (rows > 1) s += `<path d="M120 236q-26 22 0 46" class="mv-chain"/>`;
  return s;
};
/** The tray of strips on the right. */
export const TRAY = { x: 785, top: 96, step: 58, w: 330, h: 50 };
export const trayAt = (i) => [TRAY.x, TRAY.top + i * TRAY.step];
export const stripSvg = (cx, cy, w, { id = '', cls = '', ghost = '' } = {}) =>
  `<g ${id ? `data-mv-piece="${id}"` : ''} class="mv-strip ${cls}"><rect x="${round(cx - w / 2, 2)}" y="${round(cy - 22, 2)}" width="${w}" height="44" rx="8"/>${ghost ? text(cx, cy + 6, ghost, 'mv-strip__ghost') : ''}</g>`;

/** The van's side wall (reverse of place 2): an upright, two rails, the right angles he may tap. */
const WALL_MARKS = {
  u: [220, 200],
  x: [220, 400],
  f: [520, 600],
};
export function vanWallSvg(on) {
  return `<rect x="40" y="120" width="620" height="520" rx="14" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <rect x="212" y="140" width="16" height="480" fill="${WOOD}" stroke="${WOOD_D}" stroke-width="2"/>
    ${line(228, 200, 620, 200, 'mv-plateau')}${line(228, 400, 620, 400, 'mv-plateau')}
    ${line(380, 600, 520, 600, 'mv-fig')}${line(520, 600, 520, 460, 'mv-fig')}
    ${Object.entries(WALL_MARKS)
      .map(
        ([id, [x, y]]) =>
          `<g data-mv-tap="mark:${id}" class="mv-corner ${on.includes(id) ? 'is-lit' : ''}"><circle cx="${x + 24}" cy="${y + 24}" r="24"/></g>${on.includes(id) ? squareMark(id === 'f' ? x : x + 8, y, id === 'f' ? [-1, 0] : [1, 0], id === 'f' ? [0, -1] : [0, 1]) : ''}`,
      )
      .join('')}`;
}

// ─────────────────────────────── place 3: under the roof ───────────────────────────────

/** The attic's section at 2 px a cm: A the eaves corner on the floor. */
export const ATTIC = { s: 2, Ax: 150, floor: 650 };
export const apx = ([x, y]) => [round(ATTIC.Ax + ATTIC.s * x, 3), round(ATTIC.floor - ATTIC.s * y, 3)];
export const atticDecor = () => `<rect width="${W}" height="${H}" fill="#f6f1e8"/>
  <rect x="0" y="${ATTIC.floor}" width="${W}" height="${H - ATTIC.floor}" fill="#e3d6bf"/><path d="M0 ${ATTIC.floor}H${W}" stroke="${WOOD_D}" stroke-width="4"/>`;
/** The roof: straight (A → E) or broken at B; the flat ceiling right of E; the back wall (ME). */
export function roofSvg(S, { broken = false, plank = false } = {}) {
  const A = apx([0, 0]);
  const E = apx([S.AM, S.ME]);
  const M = apx([S.AM, 0]);
  const B = apx([S.bend.x, S.bend.y]);
  const slope = broken ? `M${A[0]} ${A[1]}L${B[0]} ${B[1]}L${E[0]} ${E[1]}` : `M${A[0]} ${A[1]}L${E[0]} ${E[1]}`;
  return `<path d="${slope}L${W} ${E[1]}L${W} 0L0 0L0 ${A[1]}z" fill="#e9e1d2"/>
    <path d="${slope}L${W} ${E[1]}" class="mv-roof"/>
    ${line(M[0], M[1], E[0], E[1], 'mv-ghostline')}${squareMark(M[0], M[1], [-1, 0], [0, -1])}
    ${plank ? `${line(A[0], A[1] - 6, E[0], E[1] - 6, 'mv-plank')}` : ''}
    ${text(A[0] - 14, A[1] + 26, 'A', 'mv-pt')}${text(E[0] + 4, E[1] - 12, 'E', 'mv-pt')}${text(M[0] + 14, M[1] + 26, 'M', 'mv-pt')}
    ${broken ? text(B[0] - 16, B[1] - 8, 'B', 'mv-pt') : ''}
    ${rulerSvg(760, 690, 100, 50)}`;
}
/** The hatch hinged at `at` cm from A, `len` cm long, turned by `deg` (0: lying toward M). */
export const hatchTip = (at, len, deg) => apx([at + len * Math.cos(rad(deg)), len * Math.sin(rad(deg))]);
export function hatchSvg(at, len, deg, { grip = false, cls = '' } = {}) {
  const Hp = apx([at, 0]);
  const [tx, ty] = hatchTip(at, len, deg);
  return `${line(Hp[0], Hp[1], tx, ty, `mv-hatch ${cls}`)}<circle cx="${Hp[0]}" cy="${Hp[1]}" r="7" class="mv-hinge"/>
    ${text(Hp[0], Hp[1] + 28, 'H', 'mv-pt')}${grip ? gripSvg('hatch', tx, ty) : ''}`;
}
/** The telescopic pole standing at `at` cm from A, `h` cm high (its top on the slope). */
export const poleSvg = (at, h, { id = '', cls = '' } = {}) => {
  const [x, y0] = apx([at, 0]);
  const y1 = apx([at, h])[1];
  return `<g ${id ? `data-mv-piece="${id}"` : ''} class="mv-pole ${cls}"><rect x="${x - 7}" y="${y1}" width="14" height="${round(y0 - y1, 2)}" rx="4"/><rect x="${x - 22}" y="${y0 - 8}" width="44" height="8" rx="3"/></g>`;
};
/** The candidate lengths of the « ? »: dashed segments he taps. */
export const pickSvg = (S, on) => {
  const Hp = apx([S.AH, 0]);
  const top = apx([S.AH, slopeAt(S.AH, S.ME, S.AM)]);
  const A = apx([0, 0]);
  const E = apx([S.AM, S.ME]);
  const M = apx([S.AM, 0]);
  const seg = (id, x1, y1, x2, y2) =>
    `<g data-mv-tap="pick:${id}" class="mv-pick ${on.includes(id) ? 'is-lit' : ''}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="mv-pick__hit"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="mv-pick__line"/></g>`;
  return `${seg('debout', Hp[0] - 26, Hp[1], Hp[0] - 26, Hp[1] - ATTIC.s * S.hatch)}${seg('place', Hp[0] + 26, Hp[1], Hp[0] + 26, top[1])}${seg('pente', A[0] + 40, A[1] - 26, E[0] - 30, E[1] - 26 + 4)}${seg('sol', A[0] + 200, M[1] + 26, M[0] - 10, M[1] + 26)}`;
};
/** The knee wall at `at` cm from A, up to the slope; the desk on it: hinge, plateau closed up. */
export function kneeWallSvg(S) {
  const [x, y0] = apx([S.wall, 0]);
  const top = apx([S.wall, slopeAt(S.wall, S.ME, S.AM)]);
  const hinge = apx([S.wall, S.hinge]);
  const tip = apx([S.wall, S.hinge + S.plateau]);
  return `<rect x="${x - 16}" y="${top[1]}" width="16" height="${round(y0 - top[1], 2)}" fill="#e6dccb" stroke="#cfc4b0"/>
    ${line(x + 6, hinge[1], x + 6, tip[1], 'mv-plateau')}<circle cx="${x + 6}" cy="${hinge[1]}" r="6" class="mv-hinge"/>`;
}

// ─────────────────────────────── the opening question ───────────────────────────────

/** The wardrobe lying on its back under the ceiling (0,8 px a cm) — nothing of the answer. */
export const hookSvg = () => {
  const s = 0.8;
  const floor = 200;
  const ceil = round(floor - 220 * s, 2);
  return `<rect width="440" height="220" fill="#f6f1e8"/>
    <rect x="0" y="${floor}" width="440" height="20" fill="#e3d6bf"/>
    <path d="M0 ${ceil}H440" stroke="${INK}" stroke-width="3"/>
    <rect x="120" y="${round(floor - 63 * s, 2)}" width="${round(216 * s, 2)}" height="${round(63 * s, 2)}" fill="${WOOD}" stroke="${BLUE}" stroke-width="3"/>
    ${text(120 + 108 * s, floor - 63 * s + 30, '216 cm', 'mv-small')}${text(100, floor - 20, '63 cm', 'mv-small')}
    ${dimSvg(400, ceil, 400, floor)}${text(372, 110, '220 cm', 'mv-small')}
    <circle cx="120" cy="${floor}" r="5" fill="${INK}"/>${text(110, floor + 16, 'P', 'mv-pt')}`;
};
