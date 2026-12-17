/**
 * HIS GARDEN (« Ma progression »; founder, 2026-12-17) — a planted bed per chapter, a plant per lesson: the language of the
 * islands of « Mes leçons » (a seed, a sprout, a tree) with two more signs: a young plant for the lesson he is in, a drop
 * over a lesson that has a savoir-faire to work again. Pure SVG strings coloured by the variables of `port.css`, like
 * `portArt.js`; `coast` and `plant` are its island and its plants, at the sizes of a garden.
 */
import { fitText } from './portArt';
import { zeroAt } from './portZero';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pa = (d, f = 'none', e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const ci = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const CARD = 'var(--card)';

/* ---------- the ground and the plants ---------- */
/** The outline of an island: `w`, `h` half its sizes, `dy` how far down (its edge is the same outline, lower). */
export const coast = (x, y, w, h, dy, f) =>
  `<path class="pt-coast" d="M${x - w} ${y + dy}C${x - w * 1.02} ${y - h * 0.8 + dy} ${x - w * 0.4} ${y - h * 1.15 + dy} ${x + w * 0.1} ${y - h + dy}S${x + w * 1.05} ${y - h * 0.5 + dy} ${x + w} ${y + h * 0.1 + dy} ${x + w * 0.3} ${y + h * 1.1 + dy} ${x - w * 0.2} ${y + h + dy} ${x - w * 0.98} ${y + h * 0.7 + dy} ${x - w} ${y + dy}Z" fill="${f}"/>`;
/** What the ground looks like: every lesson finished, started, not started. */
export const GROUND = { full: 'var(--c1)', now: 'color-mix(in srgb,var(--c1) 55%,var(--sand))', off: 'var(--sand)' };

const leaves = (x, y, r) =>
  pa(`M${x} ${y}c${-r * 0.65} 0 ${-r * 0.7} ${-r * 0.5} ${-r * 0.65} ${-r * 0.55}c${r * 0.55} 0 ${r * 0.65} ${r * 0.3} ${r * 0.65} ${r * 0.55}Zc${r * 0.65} 0 ${r * 0.7} ${-r * 0.5} ${r * 0.65} ${-r * 0.55}c${-r * 0.55} 0 ${-r * 0.65} ${r * 0.3} ${-r * 0.65} ${r * 0.55}Z`, 'var(--c1)');
/** A lesson: `done` a tree, `now` a young plant, `todo` a sprout, `soon` a seed. `r`: the radius of a tree's crown. */
export function plant(x, y, kind, r = 17) {
  const shade = `<ellipse cx="${x}" cy="${y + 1}" rx="${r * 0.75}" ry="${r * 0.2}" fill="var(--on)" stroke="none" opacity=".16"/>`;
  if (kind === 'done') return `${shade}${pa(`M${x} ${y}V${y - r}`, 'none', 'stroke-width="4.5"')}${ci(x, y - r * 1.7, r, 'var(--s5)')}`;
  if (kind === 'soon') return `${shade}<ellipse cx="${x}" cy="${y - 4}" rx="${r * 0.42}" ry="${r * 0.3}" fill="${CARD}" stroke-width="2.5"/>`;
  if (kind === 'now') return `${shade}<g stroke-width="2.6">${pa(`M${x} ${y}V${y - r * 1.7}`)}${leaves(x, y - r * 0.55, r * 1.15)}${leaves(x, y - r * 1.5, r * 1.05)}</g>`;
  return `${shade}<g stroke-width="2.4">${pa(`M${x} ${y}V${y - r * 0.6}`)}${leaves(x, y - r * 0.5, r * 1.05)}</g>`;
}
/** « À travailler »: the drop that asks for water. */
export const drop = (x, y, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${pa('M0-11C6-3 8 0 8 4A8 8 0 0 1-8 4C-8 0-6-3 0-11Z', 'var(--c4)', 'stroke-width="2.6"')}</g>`;

/* ---------- the garden ---------- */
export const GARDEN_MAX = 16;
/** The place of the sign and of Zéro: the last column, its two lower rows. */
export const SIGN = { x: 962, w: 262 };
const TOP = 160;
const ROW = 182;
const LEFT = 36;
/**
 * Where the `n` beds stand: three rows read from left to right; the last column's lower rows are kept for the sign.
 * @returns {{ x: number, y: number, w: number }[]} `x`: the middle of a bed, `y`: the top of its row, `w`: what it may take
 */
export function bedsLayout(n) {
  const cols = Math.max(4, Math.ceil((Math.min(n, GARDEN_MAX) + 2) / 3));
  const w = (SIGN.x - 14 - LEFT) / (cols - 1);
  const spots = [];
  for (let row = 0; row < 3; row += 1)
    for (let col = 0; col < cols; col += 1) {
      const last = col === cols - 1;
      if (last && row > 0) continue;
      spots.push({ x: last ? SIGN.x + SIGN.w / 2 : LEFT + w * (col + 0.5), y: TOP + row * ROW, w: last ? Math.min(SIGN.w, w + 20) : w });
    }
  return spots.slice(0, n);
}

/** How high over its foot a plant carries its drop. */
const LIFT = { done: 2.3, now: 2.5, todo: 1.6, soon: 1.2 };
/** Where `n` plants stand in a bed, in parts of its half width and half height. */
function spotsOf(n) {
  if (n === 1) return [[0, 0.24]];
  const wide = Math.min(0.72, 0.24 * n);
  return Array.from({ length: n }, (_, k) => [-wide + (2 * wide * k) / (n - 1), k % 2 ? 0.56 : 0.08]);
}
/**
 * A chapter's bed. `kinds`: a plant per lesson; `thirsty[i]`: its drop; `faint[i]`: the search or the filter left it out;
 * `tint`: the colour of its theme, on the bed's edge; `look`: its ground.
 */
export function bed({ x, y, w, number, title, look, kinds, thirsty, faint, tint }) {
  const hw = Math.min(104, w / 2 - 8);
  const hh = 44;
  const cy = y + 60;
  const r = Math.min(17, hw * 0.165, (hw * 1.5) / Math.max(1, kinds.length - 1) / 1.35);
  const { size, lines } = fitText(title, w - 8, 2, 18, 15);
  const full = look === 'full';
  const spots = spotsOf(kinds.length);
  return (
    coast(x, cy, hw, hh, 14, tint) +
    coast(x, cy, hw, hh, 0, GROUND[look]) +
    kinds
      .map((kind, i) => ({ kind, i, px: x + spots[i][0] * hw, py: cy + spots[i][1] * hh }))
      .sort((a, b) => a.py - b.py)
      .map(({ kind, i, px, py }) => `<g${faint[i] ? ' opacity=".25"' : ''}>${plant(px, py, kind, r)}${thirsty[i] ? drop(px + r * 0.95, py - r * LIFT[kind], r / 17) : ''}</g>`)
      .join('') +
    ci(x - hw + 12, cy + 44, 17, full ? 'var(--k2)' : CARD) +
    `<text class="pt-u" x="${x - hw + 12}" y="${cy + 51}" font-size="19" text-anchor="middle" ${full ? 'style="fill:#fff"' : ''}>${number ?? '+'}</text>` +
    `<text class="pt-u pt-bedname" x="${x}" y="${cy + 82}" font-size="${size}" text-anchor="middle">${lines.map((line, k) => `<tspan x="${x}" dy="${k ? size * 1.12 : 0}">${esc(line)}</tspan>`).join('')}</text>`
  );
}

const tuft = (x, y) => pa(`M${x - 7} ${y - 9}Q${x - 4} ${y - 3} ${x - 2} ${y}M${x} ${y - 13}V${y}M${x + 7} ${y - 9}Q${x + 4} ${y - 3} ${x + 2} ${y}`, 'none', 'stroke="var(--s5)" stroke-width="3"');
/** The lawn under the beds, and the post of the sign. */
export const lawn = () =>
  pa('M-1200 124Q-500 112 120 124T1258 120T2500 124V1700H-1200Z', 'color-mix(in srgb,var(--c1) 42%,var(--card))') +
  [[-120, 260], [-160, 520], [-200, 420], [1310, 220], [1380, 470], [1300, 640], [-190, 700]].map(([x, y]) => tuft(x, y)).join('') +
  `<rect x="${SIGN.x + 228}" y="570" width="15" height="128" rx="3" fill="var(--c2)"/>`;

/** Zéro and his watering can, over a sprout. */
export const gardener = (hat) => {
  const [x, y] = [SIGN.x + 6, 613];
  return (
    `<ellipse cx="${x + 45}" cy="${y + 90}" rx="32" ry="5" fill="var(--on)" stroke="none" opacity=".16"/>` +
    zeroAt('point', hat, x, y, 86) +
    `<g transform="translate(${x + 63} ${y + 86}) rotate(12) scale(.92)">` +
    pa('M3-3C4-26 14-32 22-30', 'none', 'stroke-width="4.5"') +
    pa('M48-18 82-46 88-40 52-2Z', 'var(--c3)') +
    pa('M75-52 97-34 100-43 84-57Z', 'var(--c3)') +
    pa('M18-34H50L54 2H14Z', 'var(--c3)') +
    '</g>' +
    [[158, 66], [170, 72], [162, 80]].map(([dx, dy]) => `<g class="pt-drip">${drop(x + dx, y + dy, 0.5)}</g>`).join('') +
    plant(x + 166, y + 92, 'todo', 17)
  );
};

/* ---------- the signs of the lists ---------- */
/** A state of a savoir-faire (a box of 24): each has its own drawing, never its colour alone. */
export const MARK = {
  mastered: `${ci(12, 12, 10, 'var(--k2)')}${pa('M7.5 12.5 11 16 17 9', 'none', 'stroke="#fff" stroke-width="3"')}`,
  reinforce: `${ci(12, 12, 10, CARD)}${pa('M12 2A10 10 0 0 0 12 22Z', '#f2b84b')}`,
  gap: `${ci(12, 12, 10, 'var(--c3)')}${pa('M12 7V13M12 17V17.1', 'none', 'stroke-width="3.2"')}`,
  unassessed: ci(12, 12, 9.5, CARD, 'stroke-dasharray="3.4 4"'),
};
/** A plant alone, in a box of 52 × 52 (its foot at 26, 46). */
export const potted = (kind) => plant(26, 45, kind, 14);
