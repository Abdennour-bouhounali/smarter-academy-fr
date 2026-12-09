/**
 * « Le club fusée » — the world's DRAWINGS (inline SVG strings, PURE: no DOM). PALE decor (GAME_WORLD.md §0 A2): the
 * sky, the grass of the sports field, the gym; dark ink and the brand blue for Zéro, the people, the mast, the grid and
 * the pieces he handles. THE SCENE SHARES THE GRAPH'S AXES (A9): the launch mast IS the height axis — the rocket rides it
 * at its height on the grid's own scale — and the field's time line is the other axis; the gym's balcony stands at its
 * height of the same grid. One viewBox for every place: W × H; one frame, orthonormal (`FRAME_G`).
 */
import { graph } from '../kit2d/graph';

export const W = 960;
export const H = 712; // kit2d’s scene box is 960 × 712 (`.k2-scene`)
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
export const RED = '#e0405e';
export const AMBER = '#f2b84b';
/** The ground of the field: every person's feet, the time axis. */
export const FLOOR = 600;

/** THE grid of every place: 12 s across, 9 m up, 40 px a unit both ways (orthonormal, GAME_WORLD.md §0 A19). */
export const FRAME_G = { gx: 330, gy: FLOOR, unit: 40, xMax: 12, yMax: 9, step: 1 };
export const gridOf = (id = '') => graph({ ...FRAME_G, xLabel: 'temps (s)', yLabel: 'hauteur (m)', id, prefix: 'rc' });

const fmt = (n) => Number(n.toFixed(2));

/** The height of a flight at t (PURE) — the same function as the story's (`story.js › heightOf`), from its data. */
export const heightAt = (F, t) => {
  if (F.kind === 'plain') return Math.max(0, t * (F.a - t));
  const peak = F.top * (F.a - F.top);
  return t <= F.top ? t * (F.a - t) : Math.max(0, peak - F.rate * (t - F.top));
};
export const landAt = (F) => (F.kind === 'plain' ? F.a : F.top + (F.top * (F.a - F.top)) / F.rate);

/** The trace of a flight from 0 to `t1` (a polyline in the grid's pixels). */
export function traceSvg(G, F, t1, { cls = 'rc-trace' } = {}) {
  const pts = [];
  const end = Math.min(t1, landAt(F));
  for (let t = 0; t <= end + 1e-9; t += 0.05) pts.push(`${fmt(G.px(t))},${fmt(G.py(heightAt(F, t)))}`);
  pts.push(`${fmt(G.px(end))},${fmt(G.py(heightAt(F, end)))}`);
  return `<polyline points="${pts.join(' ')}" class="${cls}" data-rc-trace="${fmt(end)}"/>`;
}

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;

/** Zéro, feet on (x, y), 150 px at scale 1, in the club's orange cap. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-rc-zero><g class="rc-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="5" r="5" fill="${AMBER}" stroke="${INK}" stroke-width="2"/><rect x="28" y="9" width="4" height="10" fill="${INK}"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M8 22q22 -16 44 0l10 4h-58z" fill="#f08a3a" stroke="${INK}" stroke-width="2.5"/>
      <rect x="12" y="26" width="36" height="21" rx="9" fill="${INK}"/>
      <rect class="rc-eye" x="18" y="30" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect class="rc-eye" x="35" y="30" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="17" y="66" width="26" height="22" rx="5" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>
      <path d="M24 77l6 -6l6 6" fill="none" stroke="#fff" stroke-width="2.5"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head (`s`: 150 px at 1). */
export const personSvg = (
  x,
  y,
  { name = '', shirt = '#19a3a8', hair = '#4a2f22', skin = '#e7b48f', s = 0.8, key = name, cam = false } = {},
) =>
  `<g transform="translate(${x} ${y})" data-rc-person="${key}"><g transform="scale(${s})">
    <path d="M-12 -46v40M12 -46v40" stroke="#3a4a6b" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-4" rx="10" ry="5" fill="${INK}"/><ellipse cx="12" cy="-4" rx="10" ry="5" fill="${INK}"/>
    <path d="M-26 -108q26 -12 52 0l-4 64h-44z" fill="${shirt}" stroke="${INK}" stroke-width="3"/>
    <path d="M-26 -104q-14 24 -8 48M26 -104q14 24 8 48" fill="none" stroke="${skin}" stroke-width="7" stroke-linecap="round"/>
    ${cam ? `<rect x="-40" y="-118" width="26" height="18" rx="4" fill="${INK}"/><circle cx="-27" cy="-109" r="5" fill="#8fd3ff"/>` : ''}
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-128" r="2.5" fill="${INK}"/><circle cx="7" cy="-128" r="2.5" fill="${INK}"/>
    <path d="M-6 -119q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${fmt(-156 * s - 6)}" text-anchor="middle" class="rc-name">${name}</text>` : ''}
  </g>`;

/** The field at the club's hour: a pale sky, the school far away, the grass, the gym on the right (its balcony at 8 m). */
export function fieldSvg(G, { balcony = 8, ines = false } = {}) {
  const by = G.py(balcony);
  return `<rect width="${W}" height="${H}" fill="#f2f7fd"/>
    <g opacity=".55"><rect x="20" y="420" width="250" height="180" rx="6" fill="#e6ebf5"/>
      <path d="M20 420l125 -60l125 60z" fill="#dfe5f2"/>
      ${[0, 1, 2, 3].map((i) => `<rect x="${44 + i * 56}" y="450" width="32" height="34" rx="3" fill="#f5f8fd"/>`).join('')}</g>
    <rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#e3f1dc"/>
    <path d="M0 ${FLOOR}h${W}" stroke="#bcd7ae" stroke-width="3"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${i * 180 - 40} ${H}l60 -${H - FLOOR - 20}" stroke="#d3e8c8" stroke-width="3"/>`).join('')}
    <g data-rc-gym>
      <rect x="850" y="${G.py(9)}" width="110" height="${FLOOR - G.py(9)}" fill="#f1e9df" stroke="#d9cbb8" stroke-width="2"/>
      <path d="M846 ${G.py(9)}h118" stroke="#c9b79e" stroke-width="5"/>
      <path d="M905 ${G.py(9)}v-40" stroke="#b9a892" stroke-width="3"/><circle cx="905" cy="${G.py(10)}" r="5" fill="#b9a892"/>
      ${[0, 1].map((i) => `<rect x="${868 + i * 48}" y="${G.py(5) - 26}" width="30" height="40" rx="3" fill="#fbf7f1" stroke="#d9cbb8"/>`).join('')}
      <rect x="836" y="${by}" width="124" height="10" rx="3" fill="#e2d4c2" stroke="#c9b79e" stroke-width="2"/>
      <path d="M836 ${by}v-26h124" fill="none" stroke="#c9b79e" stroke-width="2.5"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${846 + i * 20} ${by}v-26" stroke="#d9cbb8" stroke-width="2"/>`).join('')}
      <rect x="884" y="${FLOOR - 64}" width="40" height="64" rx="4" fill="#e8dccc" stroke="#d9cbb8"/>
      ${ines ? personSvg(896, by, { name: 'Inès', shirt: '#c58ad8', hair: '#3a2418', s: 0.48, cam: true }) : ''}
    </g>`;
}

/** The grid of the field, its frame veiled so the sky shows through (the mast and the rocket ride along its left side). */
export const gridSvg = (G) => `<g class="rc-gridbox">${G.svg}</g>`;

/** The launch mast, ON the height axis: its pad on the ground, its rail up to the top of the grid. */
export const mastSvg = (G) =>
  `<g data-rc-mast><rect x="${G.gx - 5}" y="${G.py(9) - 14}" width="10" height="${FLOOR - G.py(9) + 14}" rx="3" fill="#f6dfe3" stroke="${RED}" stroke-width="2"/>
    <path d="M${G.gx - 26} ${FLOOR}h52l-8 -12h-36z" fill="#cfd8e8" stroke="${INK}" stroke-width="2"/></g>`;

/** The water rocket at height h on the mast (`chute`: its parachute open above it). Its waist ring marks the height. */
export function rocketSvg(G, h, { chute = false, flame = false } = {}) {
  const y = fmt(G.py(h));
  const x = G.gx;
  return `<g transform="translate(${x} ${y})" data-rc-rocket="${fmt(h)}">
    ${chute ? `<path d="M-30 -64q30 -36 60 0z" fill="#ffd66e" stroke="${INK}" stroke-width="2"/><path d="M-30 -64l22 34M30 -64l-22 34M0 -82v52" stroke="${INK}" stroke-width="1.5"/>` : ''}
    <path d="M-9 -30q9 -22 18 0z" fill="${RED}" stroke="${INK}" stroke-width="2"/>
    <rect x="-9" y="-30" width="18" height="40" rx="5" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
    <path d="M-9 4l-9 12h9zM9 4l9 12h-9z" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>
    ${flame ? `<path d="M-6 12q6 22 12 0z" fill="#8fd3ff" opacity=".9"/>` : ''}
    <circle r="6" fill="${AMBER}" stroke="${INK}" stroke-width="2" class="rc-ring"/>
  </g>`;
}

/** A point he laid (`ok`: on the plan; `his`: where HIS numbers put it). */
export const dotSvg = (G, t, h, { cls = '', key = '' } = {}) =>
  `<g class="rc-dot ${cls}" data-rc-dot="${key || `${t},${h}`}"><circle cx="${fmt(G.px(t))}" cy="${fmt(G.py(h))}" r="7"/></g>`;

/** A dashed reading: from (t, 0) up to the curve, then across to the mast. */
export const readingSvg = (G, t, h, { cls = '' } = {}) =>
  `<g class="rc-read ${cls}" data-rc-read="${t},${fmt(h)}">
    <path d="M${fmt(G.px(t))} ${FLOOR}V${fmt(G.py(h))}H${G.gx}" class="rc-read__path"/>
    <circle cx="${fmt(G.px(t))}" cy="${fmt(G.py(h))}" r="6" class="rc-read__dot"/></g>`;

/** A level line across the grid from the gym (the balcony, the gutter, the antenna, the club's window). */
export const levelSvg = (G, y, { label = '' } = {}) =>
  `<g class="rc-level" data-rc-level="${y}"><path d="M${G.gx} ${fmt(G.py(y))}H850" class="rc-level__line"/>${label ? `<text x="${G.gx + 8}" y="${fmt(G.py(y) - 8)}" class="rc-level__label">${label}</text>` : ''}</g>`;

/** A flag planted on the time axis at t. */
export const flagSvg = (x, y, { id = '', cls = '' } = {}) =>
  `<g transform="translate(${fmt(x)} ${fmt(y)})" class="rc-flag ${cls}" ${id ? `data-rc-piece="${id}"` : ''}>
    <rect x="-16" y="-58" width="34" height="62" fill="transparent"/>
    <path d="M0 0v-54" stroke="${INK}" stroke-width="3"/><path d="M0 -54h22l-6 9l6 9h-22z" fill="${RED}" stroke="${INK}" stroke-width="2"/></g>`;

/** The bucket of flags. */
export const bucketSvg = (x, y) =>
  `<g transform="translate(${x} ${y})" data-rc-bucket><path d="M-30 -30h60l-8 40h-44z" fill="#cfe0ff" stroke="${INK}" stroke-width="2.5"/>
    <text x="0" y="-2" text-anchor="middle" class="rc-small">drapeaux</text></g>`;

/** The video's playhead, under the time axis at t (a tab he drags). */
export const playheadSvg = (G, t, { id = 'playhead' } = {}) =>
  `<g transform="translate(${fmt(G.px(t))} ${FLOOR + 36})" class="rc-playhead" data-rc-piece="${id}">
    <rect x="-28" y="-14" width="56" height="44" fill="transparent"/>
    <path d="M0 -12l12 14h-24z" fill="${BLUE}"/><rect x="-24" y="2" width="48" height="26" rx="8" fill="${BLUE}"/>
    <text x="0" y="21" text-anchor="middle" class="rc-playhead__text">${fmt(t)} s</text></g>`;

/**
 * A TABLE of values on a sheet at (x, y): `xs` its first row, `ys` the second (null: an empty cell), `head` its two row
 * names, `cw` a column's width. `pick`: the columns he can carry (`data-rc-piece="col<t>"`).
 */
export function tableSvg(x, y, { xs, ys, head = ['t', 'h(t)'], cw = 32, title = '', pick = [], mark = {} }) {
  const hw = 58;
  const rh = 38;
  const w = hw + cw * xs.length;
  let s = `<g transform="translate(${x} ${y})" data-rc-table>
    <rect x="-12" y="${title ? -40 : -12}" width="${w + 24}" height="${rh * 2 + (title ? 52 : 24)}" rx="10" fill="#fffdf6" stroke="#d8cca9" stroke-width="2"/>
    ${title ? `<text x="${(w / 2).toFixed(0)}" y="-14" text-anchor="middle" class="rc-table__title">${title}</text>` : ''}
    <rect width="${w}" height="${rh * 2}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
    <path d="M0 ${rh}h${w}M${hw} 0v${rh * 2}" stroke="${INK}" stroke-width="1.5"/>
    <text x="${hw / 2}" y="${rh / 2 + 6}" text-anchor="middle" class="rc-cell rc-cell--head">${head[0]}</text>
    <text x="${hw / 2}" y="${rh * 1.5 + 6}" text-anchor="middle" class="rc-cell rc-cell--head">${head[1]}</text>`;
  xs.forEach((t, i) => {
    const cx = hw + cw * i;
    const can = pick.includes(t);
    const m = mark[t] ?? '';
    s += `<g class="rc-col ${can ? 'is-pick' : ''} ${m}" ${can ? `data-rc-piece="col${t}"` : ''} data-rc-col="${t}">
      <rect x="${cx}" y="0" width="${cw}" height="${rh * 2}" class="rc-col__bg"/>
      ${i ? `<path d="M${cx} 0v${rh * 2}" stroke="${INK}" stroke-width="1"/>` : ''}
      <text x="${cx + cw / 2}" y="${rh / 2 + 6}" text-anchor="middle" class="rc-cell">${String(t).replace('.', ',')}</text>
      <text x="${cx + cw / 2}" y="${rh * 1.5 + 6}" text-anchor="middle" class="rc-cell" data-rc-cell="${t}">${ys[i] === null || ys[i] === undefined ? '' : String(ys[i]).replace('.', ',')}</text></g>`;
  });
  return `${s}</g>`;
}

/** A column carried as a point-chip « (t ; h) ». */
export const chipSvg = (x, y, t, h, { id = '' } = {}) =>
  `<g transform="translate(${fmt(x)} ${fmt(y)})" class="rc-chip" ${id ? `data-rc-piece="${id}"` : ''}>
    <rect x="-38" y="-18" width="76" height="36" rx="18" fill="#fff" stroke="${BLUE}" stroke-width="3"/>
    <text x="0" y="7" text-anchor="middle" class="rc-chip__text">(${t} ; ${h})</text></g>`;
