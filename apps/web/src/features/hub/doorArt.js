/**
 * THE DRAWINGS OF A LESSON'S DOORS (owner, 2026-12-09: three doors, « a huge innovation and creativity »; his choice of
 * 2026-12-10: « Le quartier ») — the lesson seen from above as a small district, Zéro standing, a gear, the pale sky the
 * pages behind the doors share. PURE: every function returns an SVG string drawn in code, in the hub's colours.
 * Classes are prefixed `hb-` like hub.css / hubDoors.css, which animate them. STUDENT_HUB.md §1quater.
 */
import { cloud, skyline } from './hubArt';
import { zHead } from './zeroBike';

const INK = '#3b6cf6';
const ZINK = '#16203d';
const CREAM = '#ffffff';

/** Zéro's head alone (he speaks from a panel). */
export const zFace = () => `<svg class="hb-zs" viewBox="0 0 100 100"><g transform="translate(50,56)">${zHead(0, 0, 0)}</g></svg>`;

/** Zéro standing: he points (default), walks (`hb-walk`) or cheers (`hb-cheer`). */
export function zStand(cls = '') {
  const L = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  return `<svg class="hb-zw ${cls}" viewBox="0 0 130 200"><ellipse cx="62" cy="191" rx="42" ry="6" fill="rgba(22,32,61,.16)"/><g class="hb-zwb">
   <g class="hb-lgb">${L('M54 128L50 182', ZINK, 12)}${L('M54 128L50 182', '#c7cfea', 5)}${L('M42 186h18', ZINK, 10)}</g>
   <g class="hb-lgf">${L('M70 128L74 182', ZINK, 12)}${L('M70 128L74 182', CREAM, 5)}${L('M66 186h20', ZINK, 10)}${L('M66 186h20', '#e86fa3', 4)}</g>
   <g class="hb-arb">${L('M40 92L27 122', ZINK, 11)}${L('M40 92L27 122', CREAM, 4.5)}<circle cx="26" cy="125" r="7.5" fill="${CREAM}" stroke="${ZINK}" stroke-width="3"/></g>
   <rect x="37" y="74" width="50" height="56" rx="21" fill="${CREAM}" stroke="${ZINK}" stroke-width="4"/><ellipse cx="62" cy="102" rx="7.5" ry="9.5" fill="none" stroke="#19a3a8" stroke-width="4.5"/>
   <g class="hb-arf">${L('M86 92L110 76', ZINK, 11)}${L('M86 92L110 76', CREAM, 4.5)}<circle cx="113" cy="74" r="7.5" fill="${CREAM}" stroke="${ZINK}" stroke-width="3"/></g>
   ${zHead(62, 44, 6)}</g></svg>`;
}

/** A gear that turns (hubDoors.css › .hb-gear). */
export function gear(cx, cy, r, n = 8, fill = '#ffd25e') {
  let t = '';
  for (let k = 0; k < n; k++)
    t += `<rect x="${cx - r * 0.17}" y="${cy - r * 1.3}" width="${r * 0.34}" height="${r * 0.52}" rx="${r * 0.08}" fill="${fill}" stroke="${INK}" stroke-width="2.5" transform="rotate(${(k * 360) / n} ${cx} ${cy})"/>`;
  return `<g class="hb-gear">${t}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${r * 0.36}" fill="#fff" stroke="${INK}" stroke-width="2.5"/></g>`;
}

/**
 * The sky of a page behind a door: the lesson's first hour, its pale town on the horizon and, under `road`, a pavement
 * (a page whose floor is lower than the stage passes a `road` past 732). It draws past the stage on every side.
 */
export function skyScene(road = 596) {
  return `<rect x="-700" y="-600" width="2766" height="1932" fill="url(#hb-g-dusk)"/><rect x="-700" y="-600" width="2766" height="601" fill="#cfd9ff"/>
  <circle cx="1180" cy="150" r="150" fill="#fff3c4" opacity=".4"/><circle cx="1180" cy="150" r="90" fill="#fff3c4"/>
  <g class="hb-drift">${cloud(230, 120, 1.2, 0.95)}${cloud(760, 70, 0.8, 0.9)}</g>
  <g transform="translate(-112)"><g opacity=".45">${skyline(1480, road, 60, 200, 61, '#c3cdf0', '#fff7d6')}</g><g opacity=".7">${skyline(1480, road, 30, 110, 18, '#dfe3f5', '#ffe9a8')}</g></g>
  <rect x="-700" y="${road}" width="2766" height="10" fill="#eceff8"/><rect x="-700" y="${road + 10}" width="2766" height="${1340 - road}" fill="url(#hb-g-eveRoad)"/><rect x="-700" y="${road + 8}" width="2766" height="4" fill="#9aa3c0"/>`;
}

/* ---------- « Le quartier » : an isometric island, 14 tiles of 64 × 32, its top corner at (683, 222) ---------- */
const TW = 64;
const TH = 32;
const CX = 683;
const CY = 222;
const N = 14;
/** A point of the island on the stage: tile (x, y), `z` pixels up. */
const isoPoint = (x, y, z = 0) => [CX + ((x - y) * TW) / 2, CY + ((x + y) * TH) / 2 - z];
const P = isoPoint;
const pp = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
const poly = (ps, fill, st = INK, sw = 3) =>
  `<path d="M${ps.map(pp).join('L')}Z" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>`;
/** A block: its two visible walls and its roof (`c` = roof, left wall, right wall). */
const box = (x, y, w, d, h, c, z = 0) =>
  poly([P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)], c[1]) +
  poly([P(x + w, y + d, z + h), P(x + w, y, z + h), P(x + w, y, z), P(x + w, y + d, z)], c[2]) +
  poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], c[0]);
// a drawing laid on a wall (40 units a tile, y down from the wall's top): the left wall, the right wall
const onL = (x, y, d, h, s) => `<g transform="matrix(${TW / 80} ${TH / 80} 0 1 ${pp(P(x, y + d, h))})">${s}</g>`;
const onR = (x, y, w, d, h, s) => `<g transform="matrix(${TW / 80} ${-TH / 80} 0 1 ${pp(P(x + w, y + d, h))})">${s}</g>`;
const R = (x, y, w, h, f, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${INK}" stroke-width="2.5" ${extra}/>`;
const T = (x, y, t, s = 13, f = ZINK) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="700" fill="${f}" letter-spacing=".6">${t}</text>`;
const tree = (x, y) => {
  const p = P(x, y);
  return `<g transform="translate(${p[0].toFixed(1)},${p[1].toFixed(1)})"><ellipse cy="1" rx="13" ry="5" fill="rgba(22,32,61,.12)"/><rect x="-3" y="-20" width="6" height="20" fill="#c9a58a"/><circle cy="-32" r="17" fill="#bfe3cc" stroke="#7cc79a" stroke-width="2.5"/><circle cx="-5" cy="-37" r="6" fill="#d8f0e0"/></g>`;
};
const GRASS = '#e2f1e3';

// the four buildings: [x, y, width, depth, height]
const DEP = [2.3, 2.3, 4, 3.6, 112];
const ATE = [8.6, 2.8, 3, 2.6, 56];
const CIN = [2.8, 8.6, 2.6, 3, 64];
const BUR = [7.8, 7.8, 3.2, 3.2, 70];
const roofOf = (a) => P(a[0] + a[2] / 2, a[1] + a[3] / 2, a[4]);
/** Where a billboard's rope lands: the middle of its building's roof. */
export const QUARTIER_ROOF = { depot: roofOf(DEP), labo: roofOf(ATE), revision: roofOf(CIN), entrainement: roofOf(BUR) };

/** The island's ground: its two cliffs, the grass, the loop road with its dashes, the square in the middle. */
export function quartierGround() {
  return `<ellipse cx="683" cy="704" rx="400" ry="22" fill="rgba(22,32,61,.08)"/>
   ${poly([P(0, N), P(N, N), P(N, N, -28), P(0, N, -28)], '#cfd6ee')}${poly([P(N, N), P(N, 0), P(N, 0, -28), P(N, N, -28)], '#bcc5e6')}${poly([P(0, 0), P(N, 0), P(N, N), P(0, N)], GRASS)}
   ${poly([P(1, 1), P(13, 1), P(13, 13), P(1, 13)], '#c9cfe0', '#9aa3c0', 2.5)}${poly([P(2, 2), P(12, 2), P(12, 12), P(2, 12)], '#f3f1fc', '#9aa3c0', 2.5)}
   <path d="M${[P(1.5, 1.5), P(12.5, 1.5), P(12.5, 12.5), P(1.5, 12.5)].map(pp).join('L')}Z" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="12 11"/>
   ${poly([P(6, 6), P(8, 6), P(8, 8), P(6, 8)], GRASS, '#7cc79a', 2)}`;
}

// THE DEPOT IS THE LESSON'S GAME: the tallest and widest building, a lit shutter, its name in lights, a « play » disc on
// its roof under a beacon (owner, 2026-12-10: « the Depot must look the main building »)
const depot = () => {
  const [x, y, w, d, h] = DEP;
  const c = P(x + w / 2, y + d / 2, h);
  const bulbs = [14, 36, 58, 80, 102, 124, 146].map((bx, k) => `<circle class="hb-bulb" style="animation-delay:-${(k % 3) * 0.4}s" cx="${bx}" cy="8" r="4" fill="#ffd25e" stroke="${INK}" stroke-width="1.5"/>`).join('');
  return (
    box(x, y, w, d, h, ['#fff3c4', '#c9d6ff', '#a9b9f5']) +
    box(x + 0.25, y + 0.25, w - 0.5, d - 0.5, 10, ['#ffe9a8', '#ffd25e', '#f2b84b'], h) +
    onL(x, y, d, h, bulbs + `<rect x="16" y="16" width="128" height="26" rx="6" fill="#e86fa3" stroke="${INK}" stroke-width="2.5"/>` + T(80, 35, 'LA LEÇON', 17, '#fff') + R(30, 50, 100, h - 50, '#ffd25e') + `<path d="M30 ${h}V62h100V${h}" fill="#fff7d6" stroke="${INK}" stroke-width="2.5"/>` + R(30, 50, 100, 14, '#3b6cf6') + [0, 1, 2].map((k) => `<path d="M34 ${72 + k * 9}h92" stroke="#ffd25e" stroke-width="2.5"/>`).join('')) +
    onR(x, y, w, d, h, [14, 50, 86, 122].map((wx) => R(wx, 22, 24, 28, '#fff3c4', 'rx="3"')).join('') + [14, 50, 86, 122].map((wx) => R(wx, 62, 24, 24, '#fff7d6', 'rx="3"')).join('')) +
    `<g class="hb-q-disc"><ellipse cx="${c[0].toFixed(1)}" cy="${(c[1] - 10).toFixed(1)}" rx="50" ry="25" fill="#3b6cf6" stroke="#2a50c8" stroke-width="3"/><path d="M${(c[0] - 14).toFixed(1)} ${(c[1] - 22).toFixed(1)}l34 12l-34 12z" fill="#ffd25e" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></g>`
  );
};
const atelier = () => {
  const chimney = P(10.95, 3.45, 84);
  return `${box(...ATE, ['#dff5e6', '#c5ecd3', '#a9dfbd'])}${box(10.7, 3.2, 0.5, 0.5, 24, ['#fff', '#eef2ff', '#dfe6ff'], 56)}
    ${onL(ATE[0], ATE[1], ATE[3], ATE[4], R(18, 14, 84, 42, '#fff') + R(18, 14, 84, 10, '#8fd3a9') + gear(60, 40, 9))}${onR(...ATE, T(52, 22, 'LABO', 15) + R(34, 30, 36, 26, '#fff3c4', 'rx="3"'))}
    <g transform="translate(${chimney[0].toFixed(1)},${chimney[1].toFixed(1)})"><circle class="hb-puff" r="8" fill="#fff"/><circle class="hb-puff" style="animation-delay:1.3s" r="8" fill="#fff"/></g>`;
};
const cinema = () =>
  `${box(...CIN, ['#cdeeee', '#b4e4e5', '#9ad6d8'])}
    ${onL(CIN[0], CIN[1], CIN[3], CIN[4], `<rect x="8" y="6" width="88" height="18" rx="5" fill="#19a3a8" stroke="#127a7e" stroke-width="2.5"/>` + T(52, 20, 'RÉVISION', 11.5, '#fff') + R(36, 32, 32, 32, '#fff3c4'))}
    ${onR(...CIN, R(12, 10, 96, 42, '#fff', 'rx="4"') + `<path d="M50 20v22l20-11z" fill="#19a3a8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`)}`;
const bureau = () => {
  const fp = P(9.4, 9.4, 70);
  return `${box(...BUR, ['#f1effe', '#e6e3fd', '#d5d0fa'])}
    ${onL(BUR[0], BUR[1], BUR[3], BUR[4], `<rect x="4" y="4" width="112" height="12" fill="#7a6ff0" stroke="#5a50c8" stroke-width="2"/>` + [10, 32, 80, 102].map((x) => R(x, 20, 8, 50, '#fff')).join('') + `<path d="M48 70V46a12 12 0 0 1 24 0V70Z" fill="#fff3c4" stroke="${INK}" stroke-width="2.5"/>`)}
    ${onR(...BUR, `<rect x="4" y="4" width="112" height="12" fill="#7a6ff0" stroke="#5a50c8" stroke-width="2"/>` + T(60, 36, 'BREVET', 14) + [20, 52, 84].map((x) => R(x, 44, 16, 18, '#fff3c4', 'rx="2"')).join(''))}
    <path d="M${pp(fp)}v-38" stroke="${ZINK}" stroke-width="3.5" stroke-linecap="round"/><g class="hb-flagw"><path d="M${(fp[0] + 2).toFixed(1)} ${(fp[1] - 37).toFixed(1)}h30l-8 9 8 9h-30z" fill="#7a6ff0" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></g>`;
};
const fountain = () => {
  const fo = P(7, 7);
  return `<ellipse cx="${fo[0]}" cy="${fo[1]}" rx="24" ry="12" fill="#cfe6ff" stroke="${INK}" stroke-width="2.5"/><ellipse cx="${fo[0]}" cy="${fo[1] - 3}" rx="8" ry="4" fill="#fff" class="hb-pulse"/>`;
};
// where a door's building stands when the lesson has no such door: a small wood
const WOOD = {
  labo: [[9.4, 3.4], [10.6, 4.4], [9.8, 4.9]],
  revision: [[3.4, 9.6], [4.6, 10.4], [3.8, 11]],
  entrainement: [[8.6, 8.6], [9.8, 9.6], [8.8, 10.2]],
};
const BUILD = { labo: atelier, revision: cinema, entrainement: bureau };

/**
 * The buildings, back to front. `doors` = the ids of the doors this lesson has (`revision`, `labo`, `entrainement`):
 * each has its building, drawn as a group `[data-q="<id>"]` the screen makes a link of; the depot is `[data-q="depot"]`.
 */
export function quartierBuildings(doors = []) {
  const place = (id) =>
    doors.includes(id) ? `<g class="hb-q-b" data-q="${id}">${BUILD[id]()}</g>` : WOOD[id].map(([x, y]) => tree(x, y)).join('');
  return `<g class="hb-q-b" data-q="depot">${depot()}</g>${tree(2.9, 7.2)}${tree(7.2, 2.9)}${tree(6.9, 6.3)}${place('labo')}${fountain()}${tree(11.2, 6.6)}${tree(7.6, 6.4)}${tree(6.6, 11.2)}${place('revision')}${place('entrainement')}`;
}

/** Where the lamp of step `k` of `n` stands: along the two near sides of the loop. */
function lampPlace(k, n) {
  const t = ((k + 0.5) / n) * 2;
  return t < 1 ? [2.5 + t * 9.5, 13.35] : [13.35, 12 - (t - 1) * 9.5];
}
/** One lamp per step of the lesson (up to 12): lit when the step is done, beating on the one he is at. */
export function quartierLamps(steps, done, started) {
  if (!steps || steps > 12) return '';
  let out = '';
  for (let k = 0; k < steps; k++) {
    const p = P(...lampPlace(k, steps));
    const on = k < done;
    const now = started && k === done;
    out += `<path d="M${pp(p)}v-38" stroke="#8e98cf" stroke-width="4" stroke-linecap="round"/>${on || now ? `<circle cx="${p[0]}" cy="${p[1] - 44}" r="19" fill="${now ? '#fde4ee' : '#fff3c4'}" opacity=".6"/>` : ''}
    <circle class="${now ? 'hb-pulse' : ''}" cx="${p[0]}" cy="${p[1] - 44}" r="11" fill="${on ? '#ffd25e' : now ? '#e86fa3' : '#fff'}" stroke="${INK}" stroke-width="2.5"/>${T(p[0], p[1] - 39.5, k + 1, 12, now ? '#fff' : ZINK)}`;
  }
  return out;
}
/** The dotted rope from a billboard's corner `(x, y)` to its building's roof `r`. */
export const quartierRope = (x, y, r) =>
  `<path d="M${x} ${y}Q${(x + r[0]) / 2} ${Math.min(y, r[1]) - 26} ${pp(r)}" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="1 8"/><circle cx="${r[0]}" cy="${r[1]}" r="6" fill="#fff" stroke="${INK}" stroke-width="3"/>`;
/**
 * The loop Zéro rides, as CSS transforms for a 96 px wide Zéro on his bike (his wheels touch the ground at 48, 77 of
 * his box): four legs in order, each `{ from, to }`. On a leg he is slanted like the road (an isometric road rises 1
 * for 2: 26.565°) and faces the way he goes.
 */
export function quartierLoop() {
  // the two roads in FRONT of the buildings, there and back: behind them he would ride out of sight and come out over
  // a roof (seen 2026-12-10)
  const corner = [P(1.5, 12.5), P(12.5, 12.5), P(12.5, 1.5)];
  // the slant of each leg on the screen, and the way he faces (1: to the right)
  const leg = [
    { a: 0, b: 1, skew: 26.565, face: 1 },
    { a: 1, b: 2, skew: -26.565, face: 1 },
    { a: 2, b: 1, skew: -26.565, face: -1 },
    { a: 1, b: 0, skew: 26.565, face: -1 },
  ];
  const at = (p, { skew, face }) =>
    `translate(${(p[0] - 48).toFixed(1)}px, ${(p[1] - 77).toFixed(1)}px) skewY(${skew}deg) scaleX(${face})`;
  return leg.map((l) => ({ from: at(corner[l.a], l), to: at(corner[l.b], l) }));
}
