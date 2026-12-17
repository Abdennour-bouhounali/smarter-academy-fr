/**
 * THE SEA OF THE CLASSES (« Autres classes »; founder, 2026-12-17) — an island per class in the very drawing of « Mes
 * leçons », each bigger than the one before, only plants on them. Pure SVG strings coloured by the variables of `port.css`.
 */
import { GROUND, coast, plant } from './gardenArt';
import { boat } from './portArt';

const pa = (d, f = 'none', e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const CARD = 'var(--card)';

/** Where the islands lie, in the order of the school years: `w` half an island's width, `n` its plants. */
const BERTHS = [
  { x: 172, y: 478, w: 130, n: 4 },
  { x: 438, y: 282, w: 148, n: 5 },
  { x: 736, y: 486, w: 168, n: 6 },
  { x: 1024, y: 256, w: 196, n: 8 },
];
const berthOf = (k) => BERTHS[k % BERTHS.length];
const high = (w) => w * 0.5;

/** Two rows of plants, the ones in front between the ones behind, inside the island's outline. */
const spotsOf = ({ x, y, w, n }) =>
  Array.from({ length: n }, (_, k) => {
    const span = w * (n > 5 ? 0.68 : 0.6);
    return [x - span + (2 * span * k) / (n - 1), y + high(w) * (k % 2 ? 0.52 : 0.02)];
  });

/**
 * A class's island. `share`: how much of its year is done, 0 to 1 — its part of the plants are trees; `open`: it has
 * lessons (else seeds); `name`, `line`: its sign; `short`: « 3e », on the sign's corner.
 */
export function classIsle({ k, short, name, line, share = 0, open, mine }) {
  const berth = berthOf(k);
  const { x, y, w, n } = berth;
  const h = high(w);
  const trees = share > 0 ? Math.max(1, Math.floor(share * n)) : 0;
  const look = share >= 1 ? 'full' : share > 0 || mine ? 'now' : 'off';
  const signW = Math.max(210, line.length * 9.2 + 44);
  const signY = y + h + 38;
  return (
    coast(x, y, w, h, w * 0.1, 'var(--c2)') +
    coast(x, y, w, h, 0, GROUND[look]) +
    spotsOf(berth)
      .map((at, i) => [at, i < trees ? 'done' : open ? 'todo' : 'soon'])
      .sort((a, b) => a[0][1] - b[0][1])
      .map(([[px, py], kind]) => plant(px, py, kind, 14 + w * 0.062))
      .join('') +
    `<g class="pt-sign"><rect x="${x - signW / 2}" y="${signY}" width="${signW}" height="76" rx="16" fill="${CARD}"/></g>` +
    `<circle cx="${x - signW / 2 - 2}" cy="${signY + 6}" r="25" fill="${CARD}"/>` +
    `<text class="pt-u" x="${x - signW / 2 - 2}" y="${signY + 14}" font-size="22" text-anchor="middle">${esc(short)}</text>` +
    `<text class="pt-u" x="${x}" y="${signY + 34}" font-size="27" text-anchor="middle">${esc(name)}</text>` +
    `<text class="pt-v" x="${x}" y="${signY + 60}" font-size="17.5" text-anchor="middle">${esc(line)}</text>`
  );
}

/** The waves, the foam of each of the `n` islands, and the dotted way from one to the next. */
export function seaOfClasses(n) {
  const isles = Array.from({ length: n }, (_, k) => berthOf(k));
  const waves = [[70, 250], [250, 196], [590, 150], [620, 420], [1180, 520], [930, 520], [60, 680], [460, 660], [980, 690], [1200, 90], [-160, 300], [-240, 560], [1360, 330], [1440, 600], [1330, 720], [-120, 90], [700, -60], [300, -90]]
    .map(([x, y]) => pa(`M${x} ${y}q12-11 24 0t24 0`, 'none', 'stroke="#fff" stroke-width="4" opacity=".7"'))
    .join('');
  const foam = isles.map(({ x, y, w }) => `<ellipse cx="${x}" cy="${y + w * 0.14}" rx="${w * 1.09}" ry="${high(w) * 1.14}" fill="#fff" stroke="none" opacity=".5"/>`).join('');
  const way = isles
    .slice(1)
    .map((b, i) => {
      const a = isles[i];
      // up from the shore of one to the side of the next, or down from its side to the shore of the next
      const d =
        b.y < a.y
          ? `M${a.x + a.w * 0.35} ${a.y - high(a.w)}Q${a.x + a.w * 0.45} ${b.y + 30} ${b.x - b.w} ${b.y + 20}`
          : `M${a.x + a.w} ${a.y}Q${b.x - b.w * 0.1} ${a.y + 10} ${b.x} ${b.y - high(b.w)}`;
      return pa(d, 'none', 'stroke="#fff" stroke-width="6" stroke-dasharray="3 16"');
    })
    .join('');
  return waves + way + foam;
}

/** Zéro's boat, moored at the left of the island `k`. */
export const moored = (k, hat) => {
  const { x, y, w } = berthOf(k);
  return `<g transform="translate(${x - w - 52} ${y + 34}) scale(1.12)">${boat(hat)}</g>`;
};
