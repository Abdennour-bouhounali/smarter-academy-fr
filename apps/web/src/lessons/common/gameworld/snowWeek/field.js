/**
 * « Une semaine à la neige » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): the rental shop's wall, the snow park, the chalet's night; dark ink and the brand blue for Zéro,
 * the people and the pieces he handles. One viewBox for every place: W × H (kit2d's scene box).
 *   « La location »  THE TILL: its forward track (days → × 7 → + 4 → €) and, under it, its RETURN track (€ → ? → ? →
 *                     days): each return slot stands under the step it undoes; the tiles he lays are copies.
 *   « La catapulte » THE SNOW PARK on a grid of 9 m × 5 m, 70 px a metre BOTH ways (orthonormal, §0 A19): the snow IS
 *                     the distance axis, the ball flies at its height on the same scale; Noé's bucket slides on the snow.
 *   « Le chalet »    THE TERRACE at night on a grid of 12 h × 9 cm, 40 px a unit both ways: the graduated stake stands
 *                     beside the height axis on its scale (A9) — the snow rises on it at its height of the grid.
 */
import { graph } from '../kit2d/graph';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
const BLUE = '#3b6cf6';
export const RED = '#e0405e';
const AMBER = '#f2b84b';

const fmt = (n) => Number(n.toFixed(2));
/** A number as it is written in French (a decimal comma), at most two decimals. */
export const fr = (n) => String(fmt(n)).replace('.', ',').replace('-', '−');
/** A number that is not a whole hundredth is said « environ … ». */
export const about = (n) => (Math.abs(n * 100 - Math.round(n * 100)) < 1e-6 ? fr(n) : `environ ${fr(n)}`);

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;

/** Zéro, feet on (x, y), 150 px at scale 1, in his wool hat and scarf. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-sw-zero><g class="sw-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M6 30q0 -22 24 -22q24 0 24 22z" fill="${RED}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M6 28h48" stroke="#fff" stroke-width="3"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M8 58q22 10 44 0v8q-22 10 -44 0z" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>
      <path d="M40 64v22l8 -2v-18z" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head; `bucket`: a pail held in front; `beanie`: a hat. */
export const personSvg = (
  x,
  y,
  {
    name = '',
    shirt = '#19a3a8',
    hair = '#4a2f22',
    skin = '#e7b48f',
    s = 0.8,
    key = name,
    beanie = '',
    bucket = false,
  } = {},
) =>
  `<g transform="translate(${x} ${y})" data-sw-person="${key}"><g transform="scale(${s})">
    <path d="M-12 -46v40M12 -46v40" stroke="#3a4a6b" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-4" rx="11" ry="6" fill="${INK}"/><ellipse cx="12" cy="-4" rx="11" ry="6" fill="${INK}"/>
    <path d="M-28 -108q28 -12 56 0l-4 66h-48z" fill="${shirt}" stroke="${INK}" stroke-width="3"/>
    <path d="M-28 -104q-14 24 -8 48M28 -104q14 24 8 48" fill="none" stroke="${shirt}" stroke-width="9" stroke-linecap="round"/>
    ${bucket ? `<path d="M-22 -58h44l-6 40h-32z" fill="#cfe0ff" stroke="${INK}" stroke-width="3"/><path d="M-22 -58q22 -22 44 0" fill="none" stroke="${INK}" stroke-width="2.5"/>` : ''}
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    ${
      beanie
        ? `<path d="M-21 -132q0 -24 21 -24q21 0 21 24z" fill="${beanie}" stroke="${INK}" stroke-width="2.5"/><circle cx="0" cy="-158" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/>`
        : `<path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>`
    }
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -118q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${fmt(-170 * s - 6)}" text-anchor="middle" class="sw-name">${name}</text>` : ''}
  </g>`;

// ─────────────────────────────── « La location »: the till ───────────────────────────────

/** The till's price for x days (PURE): f(x) = a·x + b. */
export const priceOf = (F, x) => F.a * x + F.b;

/** The four steps a tile can be, and what each does to a number (PURE). */
const OPS = {
  minus: { sign: '−', run: (v, n) => v - n },
  plus: { sign: '+', run: (v, n) => v + n },
  div: { sign: '÷', run: (v, n) => v / n },
  times: { sign: '×', run: (v, n) => v * n },
};
const tileText = (t) => `${OPS[t.op].sign} ${t.n}`;
/** The return track played (PURE): the amount through the first slot (under « + b »), then the second (under « × a »). */
export const runBack = (amount, [first, second]) => OPS[second.op].run(OPS[first.op].run(amount, first.n), second.n);

/** Where the till's boxes stand: the forward track on top, the return track under it, the tray of tiles below. */
const TILL = {
  fy: 214, // the forward track's middle
  by: 384, // the return track's middle
  ty: 530, // the tray's middle
  xs: [130, 330, 530, 730], // the four columns: days, × a, + b, €
  bw: 132,
  bh: 74,
};
export const slotAt = (i) => [TILL.xs[2 - i], TILL.by]; // slot 0 under « + b », slot 1 under « × a »
export const trayAt = (i) => [190 + i * 150, TILL.ty];

/** The shop: a pale wall, a rack of skis, the counter at the bottom. */
export function shopSvg() {
  const skis = [0, 1, 2, 3, 4]
    .map(
      (i) =>
        `<rect x="${862 + i * 18}" y="120" width="10" height="330" rx="5" fill="${['#c9d8f5', '#f3d3d9', '#d7ecd9', '#f5e3c4', '#dcd5f2'][i]}" stroke="#b9c3d8"/>`,
    )
    .join('');
  return `<rect width="${W}" height="${H}" fill="#f4f6fb"/>
    <rect y="0" width="${W}" height="70" fill="#e9eef8"/>
    <text x="430" y="46" text-anchor="middle" class="sw-shopname">LOCATION DE SKIS</text>
    <g opacity=".75">${skis}<path d="M854 150h96M854 400h96" stroke="#b9c3d8" stroke-width="4"/></g>
    <rect x="0" y="610" width="${W}" height="102" fill="#e8dccc"/><path d="M0 610h${W}" stroke="#c9b79e" stroke-width="4"/>`;
}

const box = (x, y, text, { cls = '', w = TILL.bw, key = '' } = {}) =>
  `<g class="sw-box ${cls}" ${key ? `data-sw-box="${key}"` : ''}><rect x="${x - w / 2}" y="${y - TILL.bh / 2}" width="${w}" height="${TILL.bh}" rx="14"/>
    <text x="${x}" y="${y + 9}" text-anchor="middle" class="sw-box__text">${text}</text></g>`;
const arrow = (x1, x2, y, cls = '') =>
  `<path d="M${x1} ${y}H${x2}" class="sw-arrow ${cls}"/><path d="M${x2} ${y}l${x2 > x1 ? -10 : 10} -7v14z" class="sw-arrowhead ${cls}"/>`;

/**
 * THE TILL. `fwd`: { x, mid, out } the forward values shown (null: empty), `lit` the column lit (0..3, -1 none);
 * `back`: { amount, slots: [tile|null, tile|null], mid, out, lit, ok } the return track; `F`: {a, b}.
 */
export function tillSvg(F, fwd, back) {
  const [cx0, cx1, cx2, cx3] = TILL.xs;
  const half = TILL.bw / 2;
  const v = (n) => (n === null || n === undefined ? '' : about(n).replace('environ ', '≈ '));
  let s = `<g data-sw-till>
    <rect x="50" y="140" width="780" height="320" rx="22" fill="#fff" stroke="#cdd6ea" stroke-width="3"/>
    <text x="70" y="168" class="sw-label">la caisse →</text>
    <text x="70" y="${TILL.by - 50}" class="sw-label">← le retour</text>`;
  // the forward track
  s += box(cx0, TILL.fy, fwd.x === null ? 'jours' : `${v(fwd.x)} j`, {
    cls: fwd.lit === 0 ? 'is-lit' : '',
    key: 'days',
  });
  s += arrow(cx0 + half, cx1 - half, TILL.fy);
  s += box(cx1, TILL.fy, `× ${F.a}`, { cls: `is-step ${fwd.lit === 1 ? 'is-lit' : ''}`, key: 'times' });
  s += arrow(cx1 + half, cx2 - half, TILL.fy);
  s += box(cx2, TILL.fy, `+ ${F.b}`, { cls: `is-step ${fwd.lit === 2 ? 'is-lit' : ''}`, key: 'plus' });
  s += arrow(cx2 + half, cx3 - half, TILL.fy);
  s += box(cx3, TILL.fy, fwd.out === null ? '€' : `${v(fwd.out)} €`, {
    cls: fwd.lit === 3 ? 'is-lit' : '',
    key: 'price',
  });
  if (fwd.mid !== null)
    s += `<text x="${(cx1 + cx2) / 2}" y="${TILL.fy - 14}" text-anchor="middle" class="sw-mid" data-sw-mid="fwd">${v(fwd.mid)}</text>`;
  // the return track: right to left
  s += box(cx3, TILL.by, back.amount === null ? '€' : `${v(back.amount)} €`, { key: 'amount' });
  s += arrow(cx3 - half, cx2 + half, TILL.by, 'is-back');
  back.slots.forEach((t, i) => {
    const [x, y] = slotAt(i);
    s += t
      ? box(x, y, tileText(t), { cls: `is-tile ${back.lit === i + 1 ? 'is-lit' : ''}`, key: `slot${i}` })
      : `<g class="sw-slot" data-sw-slot="${i}"><rect x="${x - half}" y="${y - TILL.bh / 2}" width="${TILL.bw}" height="${TILL.bh}" rx="14"/><text x="${x}" y="${y + 9}" text-anchor="middle">?</text></g>`;
  });
  s += arrow(cx2 - half, cx1 + half, TILL.by, 'is-back');
  s += arrow(cx1 - half, cx0 + half, TILL.by, 'is-back');
  s += box(cx0, TILL.by, back.out === null ? 'jours' : `${v(back.out)} j`, {
    cls: back.ok === true ? 'is-ok' : back.ok === false ? 'is-no' : '',
    key: 'back-days',
  });
  if (back.mid !== null)
    s += `<text x="${(cx1 + cx2) / 2}" y="${TILL.by - 14}" text-anchor="middle" class="sw-mid" data-sw-mid="back">${v(back.mid)}</text>`;
  return `${s}</g>`;
}

/** A tile of the tray (`data-sw-piece="<id>"`), or the copy in his hand. */
export const tileSvg = (x, y, t, { id = '' } = {}) =>
  `<g transform="translate(${fmt(x)} ${fmt(y)})" class="sw-tile" ${id ? `data-sw-piece="${id}"` : ''}>
    <rect x="-56" y="-30" width="112" height="60" rx="14"/>
    <text x="0" y="10" text-anchor="middle" class="sw-tile__text">${tileText(t)}</text></g>`;

/** A paper ticket. */
export const ticketSvg = (x, y, amount, { cls = '', label = 'TICKET' } = {}) =>
  `<g transform="translate(${x} ${y})" class="sw-ticket ${cls}" data-sw-ticket="${amount}">
    <path d="M-50 -60h100v112l-10 -8l-10 8l-10 -8l-10 8l-10 -8l-10 8l-10 -8l-10 8l-10 -8l-10 8z" fill="#fffdf4" stroke="#c9b79e" stroke-width="2"/>
    <text x="0" y="-34" text-anchor="middle" class="sw-ticket__head">${label}</text>
    <path d="M-36 -22h72" stroke="#e2d4c2" stroke-width="2"/>
    <text x="0" y="16" text-anchor="middle" class="sw-ticket__sum">${String(amount).replace('.', ',')} €</text></g>`;

// ─────────────────────────────── « La catapulte »: the snow park ───────────────────────────────

/** The snow of the park: the distance axis. */
export const SNOW_Y = 580;
/** THE grid of the snow park: 9 m across, 5 m up, 70 px a metre both ways. */
export const PARK = { gx: 170, gy: SNOW_Y, unit: 70, xMax: 9, yMax: 5, step: 1 };
export const parkGrid = (id = '') =>
  graph({ ...PARK, xLabel: 'distance (m)', yLabel: 'hauteur (m)', id, prefix: 'sw' });

/** The ball's height x metres from the catapult (PURE): h(x) = k(x + p)(r − x); `p` 0 for a throw from the snow. */
export const ballAt = (F, x) => F.k * (x + (F.p ?? 0)) * (F.r - x);
/** The formula of a throw as it is written (KaTeX). */
export const ballTex = (F) => {
  const k = String(F.k).replace('.', '{,}');
  return F.p ? `${k}(x + ${F.p})(${F.r} - x)` : `${k}x(${F.r} - x)`;
};

/** The park at noon: a pale sky, far slopes, the snow. */
export function parkSvg() {
  return `<rect width="${W}" height="${H}" fill="#f2f7fd"/>
    <g opacity=".6"><path d="M0 300l140 -150l120 110l160 -170l200 210l150 -120l190 160v120H0z" fill="#e4ebf6"/>
      <path d="M380 120l40 -30l30 24" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/></g>
    <rect y="${SNOW_Y}" width="${W}" height="${H - SNOW_Y}" fill="#fbfdff"/>
    <path d="M0 ${SNOW_Y}h${W}" stroke="#c9d6ea" stroke-width="3"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<ellipse cx="${60 + i * 150}" cy="${SNOW_Y + 70}" rx="60" ry="8" fill="#eef3fb"/>`).join('')}`;
}

/** The snow hill behind the catapult: its top at x = 0, 4 m high, on the grid's own scale. */
export const hillSvg = (G) =>
  `<path d="M${G.px(-2.3)} ${SNOW_Y}Q${G.px(-1.6)} ${G.py(4)} ${G.px(-0.3)} ${G.py(4)}H${G.px(0)}V${SNOW_Y}z" fill="#fff" fill-opacity=".6" stroke="#c9d6ea" stroke-width="3" data-sw-hill/>`;

/** The grid of a place, its frame veiled so the decor shows through. */
export const gridSvg = (G) => `<g class="sw-gridbox">${G.svg}</g>`;

/** The catapult at the origin (`top`: standing on the hill, its arm at that height). */
export const catapultSvg = (G, top = 0) => {
  const x = G.px(0);
  const y = G.py(top);
  return `<g transform="translate(${x} ${y})" data-sw-catapult>
    <path d="M-44 0h40l-6 -24h-28z" fill="#e8dccc" stroke="${INK}" stroke-width="2.5"/>
    <path d="M-24 -24l20 -28" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="-2" cy="-56" r="9" fill="#cfe0ff" stroke="${INK}" stroke-width="2.5"/></g>`;
};

/** The flight of a throw from x0 to x1 (a polyline). */
export function arcSvg(G, F, x1, { x0 = 0, cls = 'sw-arc', key = '' } = {}) {
  const pts = [];
  for (let x = x0; x <= x1 + 1e-9; x += 0.05) pts.push(`${fmt(G.px(x))},${fmt(G.py(Math.max(0, ballAt(F, x))))}`);
  pts.push(`${fmt(G.px(x1))},${fmt(G.py(Math.max(0, ballAt(F, x1))))}`);
  return `<polyline points="${pts.join(' ')}" class="${cls}" ${key ? `data-sw-arc="${key}"` : ''}/>`;
}

/** The snowball at (x, its height). */
export const ballSvg = (G, x, y) =>
  `<circle cx="${fmt(G.px(x))}" cy="${fmt(G.py(y))}" r="11" class="sw-ball" data-sw-ball="${fmt(x)},${fmt(y)}"/>`;

/** A bucket standing on the snow at x (`cls` 'is-found': a ball landed in it). */
export const bucketSvg = (G, x, { cls = '', key = '' } = {}) =>
  `<g transform="translate(${fmt(G.px(x))} ${SNOW_Y})" class="sw-bucket ${cls}" data-sw-bucket="${key || fmt(x)}">
    <path d="M-20 -32h40l-6 32h-28z"/><path d="M-20 -32q20 -20 40 0" fill="none" stroke="${INK}" stroke-width="2.5"/></g>`;

/** Noé holding his bucket at x on the snow (`data-sw-piece="noe"`: he is dragged along the snow). */
export const noeSvg = (G, x, { piece = true } = {}) =>
  `<g ${piece ? 'data-sw-piece="noe"' : ''} class="sw-noe" data-sw-noe="${fmt(x)}">
    <rect x="${fmt(G.px(x) - 40)}" y="${SNOW_Y - 150}" width="80" height="200" fill="transparent"/>
    ${personSvg(G.px(x), SNOW_Y, { name: 'Noé', shirt: '#5aa7d8', beanie: AMBER, s: 0.72, bucket: true })}
    <text x="${fmt(G.px(x))}" y="${SNOW_Y + 48}" text-anchor="middle" class="sw-pos">↔ ${fr(x)} m</text></g>`;

/**
 * THE TWO GAUGES of the factors at x: each a bar from its zero line (up when positive, down when negative), its value
 * written, ringed in green when it is 0. Drawn at the top right of the park, above the grid.
 */
export function gaugesSvg(names, [a, b]) {
  const one = (x, name, v, key) => {
    const zero = Math.abs(v) < 1e-9;
    const len = Math.max(-30, Math.min(30, v * 5));
    return `<g transform="translate(${x} 112)" class="sw-gauge ${zero ? 'is-zero' : ''}" data-sw-gauge="${key}:${fmt(v)}">
      <rect x="-66" y="-58" width="132" height="116" rx="14" class="sw-gauge__box"/>
      <text x="0" y="-34" text-anchor="middle" class="sw-gauge__name">${name}</text>
      <path d="M-34 4h68" stroke="#9aa7c4" stroke-width="2"/>
      <rect x="-12" y="${fmt(len > 0 ? 4 - len : 4)}" width="24" height="${fmt(Math.abs(len))}" rx="3" class="sw-gauge__bar"/>
      <text x="0" y="50" text-anchor="middle" class="sw-gauge__val">${fr(v)}</text></g>`;
  };
  return `<g data-sw-gauges>${one(735, names[0], a, 'a')}${one(880, names[1], b, 'b')}
    <text x="808" y="40" text-anchor="middle" class="sw-label">les deux facteurs</text></g>`;
}

// ─────────────────────────────── « Le chalet »: the night ───────────────────────────────

/** The terrace's floor: the time axis. */
export const DECK_Y = 600;
/** THE grid of the terrace: 12 h across, 9 cm up, 40 px a unit both ways. */
export const NIGHT = { gx: 330, gy: DECK_Y, unit: 40, xMax: 12, yMax: 9, step: 1 };
export const nightGrid = (id = '') => graph({ ...NIGHT, xLabel: 'temps (h)', yLabel: 'neige (cm)', id, prefix: 'sw' });

/** The snow on the terrace x hours after it starts (PURE): d(x) = a·x + b. */
export const snowAt = (F, x) => F.a * x + F.b;

/** The chalet at night: a soft sky, falling flakes, the chalet's lit window, the terrace's boards. */
export function nightSvg() {
  const flakes = Array.from({ length: 26 }, (_, i) => {
    const x = (i * 137) % W;
    const y = 30 + ((i * 89) % 480);
    return `<circle cx="${x}" cy="${y}" r="${2 + (i % 3)}" fill="#fff" opacity=".85"/>`;
  }).join('');
  return `<rect width="${W}" height="${H}" fill="#e4e9f6"/>
    <g opacity=".7"><rect x="20" y="300" width="220" height="300" fill="#efe4d6" stroke="#d9cbb8" stroke-width="2"/>
      <path d="M0 310l130 -110l130 110z" fill="#fbfdff" stroke="#d9cbb8" stroke-width="2"/>
      <rect x="70" y="380" width="60" height="60" rx="4" fill="#ffe7a8" stroke="#d9cbb8"/><path d="M100 380v60M70 410h60" stroke="#d9cbb8" stroke-width="2"/>
      <rect x="160" y="470" width="50" height="130" rx="4" fill="#e6d6c2" stroke="#d9cbb8"/></g>
    <g class="sw-flakes">${flakes}</g>
    <rect y="${DECK_Y}" width="${W}" height="${H - DECK_Y}" fill="#efe4d6"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${i * 130} ${DECK_Y}v${H - DECK_Y}" stroke="#e2d4c2" stroke-width="3"/>`).join('')}
    <path d="M0 ${DECK_Y}h${W}" stroke="#c9b79e" stroke-width="3"/>`;
}

/** Where the stake stands: just left of the height axis's numbers, on the same scale (A9: its links are horizontal). */
const stakeX = (G) => G.gx - 64;

/** The graduated stake beside the height axis, the snow risen on it to d cm (`clock`: the hour shown above it). */
export function stakeSvg(G, d, { clock = null } = {}) {
  const x = stakeX(G);
  const top = G.py(9) - 10;
  const sy = G.py(d);
  return `<g data-sw-stake="${fmt(d)}">
    <rect x="${x - 7}" y="${top}" width="14" height="${DECK_Y - top}" rx="4" fill="#fff6e6" stroke="${AMBER}" stroke-width="2"/>
    ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => `<path d="M${x - 7} ${G.py(k)}h6" stroke="${AMBER}" stroke-width="2"/>`).join('')}
    <rect x="${x - 20}" y="${fmt(sy)}" width="40" height="${fmt(DECK_Y - sy)}" rx="6" class="sw-snowpile"/>
    <path d="M${x - 24} ${fmt(sy)}H${G.gx}" stroke="${BLUE}" stroke-width="2.5" stroke-dasharray="4 4"/>
    ${clock === null ? '' : `<text x="${x}" y="${top - 12}" text-anchor="middle" class="sw-clock" data-sw-clock="${fmt(clock)}">🕒 ${fr(clock)} h</text>`}
  </g>`;
}

/** The curve of the snow from 0 to `t1` hours. */
export const snowTraceSvg = (G, F, t1) =>
  `<path d="M${G.px(0)} ${fmt(G.py(snowAt(F, 0)))}L${fmt(G.px(t1))} ${fmt(G.py(snowAt(F, t1)))}" class="sw-trace" data-sw-trace="${fmt(t1)}"/>`;

/** A reading on the curve: from the height axis across to the time read, then down to the time axis. */
export const readSvg = (G, t, y, { cls = '', key = '' } = {}) =>
  `<g class="sw-read ${cls}" data-sw-read="${key || `${fmt(t)},${fmt(y)}`}">
    <path d="M${G.gx} ${fmt(G.py(y))}H${fmt(G.px(t))}V${DECK_Y}" class="sw-read__path"/>
    <circle cx="${fmt(G.px(t))}" cy="${fmt(G.py(y))}" r="6" class="sw-read__dot"/></g>`;

/** A point of the curve, calculated (`is-ok`) or HIS (`is-his`). */
export const dotSvg = (G, t, y, { cls = '', key = '' } = {}) =>
  `<g class="sw-dot ${cls}" data-sw-dot="${key || `${fmt(t)},${fmt(y)}`}"><circle cx="${fmt(G.px(t))}" cy="${fmt(G.py(y))}" r="7"/></g>`;
