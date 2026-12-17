/**
 * THE ARCADE (« Espace jeux »; founder, 2026-12-17) — a machine per game, the cup and the rocket on the floor. Pure SVG
 * strings coloured by the variables of `port.css`, like `portArt.js`.
 */
import { fitText } from './portArt';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const HUE = ['var(--c1)', 'var(--c4)', 'var(--c5)', 'var(--c3)', 'var(--c2)', 'var(--c6)'];
const CARD = 'var(--card)';

/** A life: full, or the outline of a lost one (a box of 24). */
export const heart = (on = true) =>
  `<path d="M12 21C4 15 2 11 2 7.6C2 4.6 4.3 2.6 7 2.6c2 0 3.6 1 5 3 1.4-2 3-3 5-3 2.7 0 5 2 5 5C22 11 20 15 12 21Z" fill="${on ? '#f2708a' : 'none'}" stroke="var(--on)" stroke-width="2.2" stroke-linejoin="round" ${on ? '' : 'opacity=".45"'}/>`;
const rocket = (x, y, rot = 0, s = 1, c = 'var(--c3)') =>
  `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><path d="M-48-8L-80 0L-48 8Z" fill="var(--c2)" stroke="var(--on)" stroke-width="3.5" stroke-linejoin="round"/><path d="M-40-16L-62-32L-50-4ZM-40 16L-62 32L-50 4Z" fill="${c}" stroke="var(--on)" stroke-width="4" stroke-linejoin="round"/><path d="M-46 0C-46-22 10-30 52 0C10 30-46 22-46 0Z" fill="#fff" stroke="var(--on)" stroke-width="5" stroke-linejoin="round"/><circle cx="8" cy="0" r="11" fill="var(--c4)" stroke="var(--on)" stroke-width="4"/></g>`;

/** A ship of the hangar (a box of 160 × 80, from −90, −40). */
export const shipArt = (colour) => rocket(0, 0, 0, 1, colour);

/* ---------- one picture per game (a box of 276 × 106), by the game's id ---------- */
// prettier-ignore
const T = (x, y, t, s = 22) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-family="var(--fh)" font-weight="700" stroke="none" fill="var(--ink)">${t}</text>`;
const rock = (x, y, r) =>
  `<path d="M${x - r} ${y}q${r * 0.1}-${r * 0.9} ${r}-${r}q${r * 0.9} ${r * 0.1} ${r} ${r}q-${r * 0.1} ${r * 0.9}-${r} ${r}q-${r * 0.9}-${r * 0.1}-${r}-${r}Z" fill="#fff" stroke="var(--on)" stroke-width="3.5"/>`;
// prettier-ignore
const GAME = {
  orbit: () => `<rect width="276" height="106" fill="var(--bg)"/><ellipse cx="120" cy="56" rx="62" ry="34" fill="none" stroke="#fff" stroke-width="3.5" stroke-dasharray="6 8"/><ellipse cx="120" cy="56" rx="104" ry="48" fill="none" stroke="#fff" stroke-width="3.5" stroke-dasharray="6 8"/><circle cx="120" cy="56" r="20" fill="var(--c2)" stroke="var(--on)" stroke-width="3.5"/>${rocket(204, 28, 24, 0.42)}${rock(40, 72, 11)}<path d="M236 76l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="var(--c2)" stroke="var(--on)" stroke-width="2.5" stroke-linejoin="round"/>`,
  defense: () => `<rect width="276" height="106" fill="var(--bg)"/><circle cx="138" cy="176" r="110" fill="var(--c1)" stroke="var(--on)" stroke-width="3.5"/>${[[84, 84, -28], [138, 66, 0], [192, 84, 28]].map(([x, y, a]) => `<g transform="translate(${x},${y}) rotate(${a})"><rect x="-4" y="-24" width="8" height="20" fill="var(--on)"/><rect x="-13" y="-8" width="26" height="16" rx="5" fill="#fff" stroke="var(--on)" stroke-width="3.5"/></g>`).join('')}<g fill="var(--c3)" stroke="var(--on)" stroke-width="3" stroke-linejoin="round"><path d="M40 14l12 20H28z"/><path d="M138 8l12 20h-24z"/><path d="M232 18l12 20h-24z"/></g><path d="M138 40V30M92 58L58 36" stroke="var(--c2)" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="6 6"/>`,
  explorer: () => `<rect width="276" height="106" fill="var(--sand)"/><g stroke="var(--on)" stroke-width="3.5"><rect x="14" y="76" width="70" height="16" rx="8" fill="var(--c1)"/><rect x="108" y="56" width="62" height="16" rx="8" fill="var(--c1)"/><rect x="196" y="72" width="70" height="16" rx="8" fill="var(--c1)"/></g><g fill="var(--k1)" stroke="var(--on)" stroke-width="3" stroke-linejoin="round"><path d="M130 30l10 10-10 10-10-10z"/><path d="M160 24l8 8-8 8-8-8z"/></g><circle cx="46" cy="54" r="12" fill="#fff" stroke="var(--on)" stroke-width="3.5"/><rect x="38" y="64" width="16" height="13" rx="5" fill="var(--c3)" stroke="var(--on)" stroke-width="3"/><path d="M58 46Q84 20 112 46" fill="none" stroke="var(--on)" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round"/>${rocket(232, 48, -90, 0.36)}`,
  sniper: () => `<rect width="276" height="106" fill="var(--c5)"/>${rock(104, 28, 22)}${rock(172, 34, 22)}${T(104, 35, '3 × 4', 15)}${T(172, 41, '15 − 3', 14)}<circle cx="104" cy="28" r="29" fill="none" stroke="var(--k1)" stroke-width="4" stroke-dasharray="9 7"/><rect x="92" y="72" width="92" height="27" rx="13" fill="var(--c2)" stroke="var(--on)" stroke-width="3"/>${T(138, 91, 'cible : 12', 15)}`,
  odd: () => `<rect width="276" height="106" fill="var(--c6)"/><circle cx="218" cy="30" r="16" fill="var(--c2)"/><path d="M0 46h26V28h22v18h16V20h24v26h100V30h22v16h18V24h24v22h24v8H0Z" fill="var(--c5)"/><rect y="52" width="276" height="54" fill="var(--sand)"/><path d="M124 52L20 106M134 52L92 106M142 52L184 106M152 52L256 106" stroke="var(--on)" stroke-width="3.5"/><path d="M118 55L38 100h34l50-45Z" fill="var(--on)"/><path d="M56 88h20v-7H66ZM76 75h16v-6H84Z" fill="var(--c4)"/>${[[166, 66, 4], [174, 78, 5], [184, 94, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--c2)" stroke="var(--on)" stroke-width="2.5"/>`).join('')}<ellipse cx="138" cy="102" rx="14" ry="3.5" fill="var(--on)" opacity=".15"/><rect x="130" y="84" width="6" height="16" rx="3" fill="var(--on)"/><rect x="140" y="82" width="6" height="13" rx="3" fill="var(--on)" transform="rotate(-18 143 88)"/><rect x="126" y="62" width="24" height="25" rx="9" fill="#fff" stroke="var(--on)" stroke-width="3.5"/><circle cx="138" cy="54" r="10" fill="#fff" stroke="var(--on)" stroke-width="3.5"/><path d="M138 44v-5" stroke="var(--on)" stroke-width="3"/><circle cx="138" cy="37" r="3" fill="#f2b84b"/>`,
  mental: () => `<rect width="276" height="106" fill="var(--c4)"/><path d="M0 38h276M0 71h276" stroke="#fff" stroke-width="3" stroke-dasharray="10 12"/><rect x="76" y="7" width="76" height="26" rx="9" fill="var(--card)" stroke="var(--on)" stroke-width="3"/>${T(114, 26, '47 + 38', 15)}${rocket(116, 56, 0, 0.4)}${[['75', 21], ['85', 54], ['95', 87]].map(([t, y]) => `<rect x="160" y="${y - 12}" width="40" height="25" rx="9" fill="${t === '85' ? 'var(--s6)' : 'var(--card)'}" stroke="var(--on)" stroke-width="3"/>${T(180, y + 7, t, 16)}`).join('')}`,
};
/** The picture of a game, or a plain sky for a game this page does not know yet. */
const gameArt = (id) => (GAME[id] ? GAME[id]() : `<rect width="276" height="106" fill="var(--bg)"/>${rocket(150, 56, -12, 0.6)}`);

/* ---------- the room ---------- */
const FLOOR_Y = 548;
export const arcadeFloor = () =>
  `<rect x="-1200" y="${FLOOR_Y}" width="3700" height="1100" fill="var(--c2)"/><path d="M-1200 ${FLOOR_Y + 22}H2500" fill="none" opacity=".3"/>`;

/** Where the machines stand: `counts` per group → `[{ x, w }]` per group, a wider step between the groups. */
export function machineLayout(counts) {
  const n = counts.reduce((a, b) => a + b, 0);
  const aisle = counts.length > 1 ? 30 : 0;
  const w = Math.min(230, (1178 - aisle - (n - counts.length) * 10) / Math.max(1, n));
  const used = n * w + (n - counts.length) * 10 + aisle;
  let x = (1258 - used) / 2;
  return counts.map((count) => {
    const group = Array.from({ length: count }, (_, k) => ({ x: x + k * (w + 10), w }));
    x += count * w + (count - 1) * 10 + aisle;
    return group;
  });
}

const lines = (words, x, y, size, cls, extra = '') =>
  `<text class="${cls}" x="${x}" y="${y}" font-size="${size}" text-anchor="middle" ${extra}>${words.map((line, k) => `<tspan x="${x}" dy="${k ? size * 1.16 : 0}">${esc(line)}</tspan>`).join('')}</text>`;

/**
 * A game's machine: its name lit on top, its picture on the screen, what it trains, his best on its foot. `open` false: the
 * screen is off and `skill` says why. `life`: a heart on its key, a run costs one.
 */
export function machine({ x, w, id, name, skill, stat, open, play, hue, life }) {
  const c = x + w / 2;
  const top = 150;
  const body = open ? HUE[hue % HUE.length] : `color-mix(in srgb,${HUE[hue % HUE.length]} 30%,${CARD})`;
  const title = fitText(name, w - 34, 2, 21);
  const said = fitText(skill, w - 26, 4, 15.5, 13);
  const sw = w - 28;
  const sh = 118;
  return (
    // the cabinet and the two lips of its sides
    `<path d="M${x} ${top + 16}Q${x} ${top} ${x + 16} ${top}H${x + w - 16}Q${x + w} ${top} ${x + w} ${top + 16}V${FLOOR_Y + 14}H${x}Z" fill="${body}"/>` +
    `<g class="pt-sign"><rect x="${x + 10}" y="${top + 10}" width="${w - 20}" height="58" rx="12" fill="${CARD}"/></g>` +
    lines(title.lines, c, top + (title.lines.length > 1 ? 33 : 46), title.size, 'pt-u') +
    // the screen: the picture cut at the middle of its width
    `<rect x="${x + 8}" y="${top + 78}" width="${w - 16}" height="${sh + 16}" rx="14" fill="var(--k1)"/>` +
    `<svg x="${x + 14}" y="${top + 84}" width="${sw}" height="${sh + 4}" viewBox="0 0 276 106" preserveAspectRatio="xMidYMid slice" ${open ? '' : 'style="filter:grayscale(1);opacity:.5"'}>${gameArt(id)}</svg>` +
    `<rect x="${x + 14}" y="${top + 84}" width="${sw}" height="${sh + 4}" rx="9" fill="none"/>` +
    lines(said.lines, c, top + 240, said.size, 'pt-v', open ? 'style="fill:var(--ink)"' : 'style="fill:var(--ink);font-weight:800"') +
    (open
      ? `<g class="pt-disc"><rect x="${x + 18}" y="${top + 314}" width="${w - 36}" height="46" rx="14" fill="var(--ad)"/><rect x="${x + 18}" y="${top + 314}" width="${w - 36}" height="41" rx="14" fill="var(--acc)" stroke-width="0"/><rect x="${x + 18}" y="${top + 314}" width="${w - 36}" height="46" rx="14" fill="none"/>${lines([play], c - (life ? 14 : 0), top + 342, 21, 'pt-u', 'style="fill:#fff"')}${life ? `<svg x="${c + 26}" y="${top + 323}" width="24" height="24" viewBox="0 0 24 24">${heart()}</svg>` : ''}</g>`
      : '') +
    lines([stat], c, FLOOR_Y - 8, fitText(stat, w - 20, 1, 16, 13).size, 'pt-v', 'style="fill:var(--ink)"')
  );
}

const THING = {
  cup: () =>
    '<path d="M34 8H94V44Q94 80 64 80T34 44Z" fill="var(--s6)"/><path d="M34 20H12Q12 52 36 54M94 20H116Q116 52 92 54M64 80V98" fill="none"/><path d="M38 98H90V118H38Z" fill="var(--k1)"/>',
  rocket: (colour) => `<g transform="translate(64 62) rotate(-38) scale(.84)">${rocket(0, 0, 0, 1, colour)}</g>`,
};
/** A thing on the floor, with its plate: what it opens is said on it. */
export const floorThing = (id, x, name, line, colour = 'var(--c3)') =>
  `<svg x="${x}" y="572" width="128" height="124" viewBox="0 0 128 124" overflow="visible">${THING[id](colour)}</svg>` +
  `<g class="pt-sign"><rect x="${x + 146}" y="596" width="350" height="76" rx="18" fill="${CARD}"/></g>` +
  `<text class="pt-u" x="${x + 168}" y="630" font-size="27">${esc(name)}</text><text class="pt-v" x="${x + 168}" y="656" font-size="17">${esc(line)}</text>`;
