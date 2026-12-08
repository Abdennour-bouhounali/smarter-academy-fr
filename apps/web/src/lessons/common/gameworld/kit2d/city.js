/**
 * « LIGNE EXPRESS » — THE LIVING CITY (GAME_WORLD.md « Ligne Express », « The evening passes »). The evening is ONE
 * street he rides along while the day ends: the hour of each stop (`EVENING`), the stars and the moon, clouds and
 * birds, a row of shops whose windows light up one after the other, people on the pavement, the landmark of each stop
 * (the depot, the charging station, the GPS gantry, the relay point, the crêperie, the last arch), what he meets on
 * the road (a ramp, a boost pad, a car, a van), a firework. PURE: SVG strings, drawn in code, never a generated image.
 * The decor stays PALE at every hour (owner, 2026-12-02): the night is a lavender one, never navy.
 */
import { seeded } from './rideArt';

const INK = '#16203d';

/**
 * THE HOUR OF EACH STOP, in the order of the evening (check-up, station, GPS, convoy, crêperie, last round): the sky's
 * three colours, the two skylines, the road, where the sun and the moon stand (0 = top of the frame, 768 = bottom; the
 * skyline hides what is under ~430), how much the stars show, the clouds' tint.
 */
export const EVENING = [
  {
    name: 'fin d’après-midi',
    sky: ['#cfd9ff', '#ffe3d3', '#fff1e0'],
    far: '#c3cdf0',
    mid: '#dfe3f5',
    road: ['#c9cfe0', '#b3bad0'],
    sun: 250,
    sunC: '#fff3c4',
    moon: 560,
    stars: 0,
    cloud: '#ffffff',
    kerb: '#eceff8',
  },
  {
    name: 'coucher du soleil',
    sky: ['#c9c8f5', '#ffd0c2', '#ffe6c9'],
    far: '#bcc3ec',
    mid: '#dcdcf2',
    road: ['#c9cde0', '#b4b8d0'],
    sun: 330,
    sunC: '#ffdfa6',
    moon: 560,
    stars: 0,
    cloud: '#fff1e8',
    kerb: '#ecebf6',
  },
  {
    name: 'crépuscule',
    sky: ['#b9b6ee', '#f6c1d4', '#ffdcc8'],
    far: '#aeb4e6',
    mid: '#d3d2ef',
    road: ['#c6c8de', '#b1b3cd'],
    sun: 420,
    sunC: '#ffc9a0',
    moon: 520,
    stars: 0.25,
    cloud: '#ffe3ea',
    kerb: '#e8e6f4',
  },
  {
    name: 'heure bleue',
    sky: ['#9aa3e6', '#c9b9ee', '#f3cfe0'],
    far: '#a0a8e0',
    mid: '#c8c9ec',
    road: ['#c0c3dc', '#abaecb'],
    sun: 560,
    sunC: '#ffc9a0',
    moon: 320,
    stars: 0.6,
    cloud: '#e6defa',
    kerb: '#e3e2f3',
  },
  {
    name: 'début de nuit',
    sky: ['#9ba4e6', '#b6b2ec', '#dfcaf0'],
    far: '#9ea6de',
    mid: '#bcbee8',
    road: ['#b9bcd8', '#a5a8c8'],
    sun: 560,
    sunC: '#ffc9a0',
    moon: 210,
    stars: 0.85,
    cloud: '#d6d2f6',
    kerb: '#dedef2',
  },
  {
    name: 'nuit tombée',
    sky: ['#959fe3', '#b0afea', '#d7c6ef'],
    far: '#99a2dc',
    mid: '#b7b9e6',
    road: ['#b6b9d6', '#a2a5c6'],
    sun: 560,
    sunC: '#ffc9a0',
    moon: 185,
    stars: 0.93,
    cloud: '#d0cdf4',
    kerb: '#dbdbf1',
  },
  {
    name: 'nuit',
    sky: ['#8f99e0', '#abace8', '#d0c2ee'],
    far: '#959eda',
    mid: '#b2b5e4',
    road: ['#b3b6d4', '#9fa2c4'],
    sun: 560,
    sunC: '#ffc9a0',
    moon: 160,
    stars: 1,
    cloud: '#cbc8f2',
    kerb: '#d9d9f0',
  },
];

/** The stars of the top of the sky, twinkling (their group's opacity is the hour's). */
export function stars(w, seed = 11) {
  const r = seeded(seed);
  let out = '';
  for (let i = 0; i < 70; i += 1) {
    const x = r() * w;
    const y = 70 + r() * 300;
    const s = 1 + r() * 1.8;
    out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s.toFixed(1)}" fill="#fff" class="lx-star" style="animation-delay:${(r() * 4).toFixed(2)}s"/>`;
  }
  return out;
}

/** The moon: a pale disc, its halo, three seas. Its centre at (0, 0). */
export const MOON = `<circle r="96" fill="#fffbe8" opacity=".18"/><circle r="52" fill="#fffbe8"/><circle cx="-16" cy="-12" r="10" fill="#ece6cf"/><circle cx="14" cy="14" r="14" fill="#ece6cf"/><circle cx="18" cy="-22" r="6" fill="#ece6cf"/>`;

/** Clouds that drift from right to left, each at its own pace (CSS `lx-drift`, the frame's width in `--fw`). */
export function clouds() {
  const one = (y, s, dur, delay) =>
    `<g class="lx-cloud" style="animation-duration:${dur}s;animation-delay:${delay}s"><g transform="translate(0 ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="70" ry="24"/><ellipse cx="-34" cy="-14" rx="34" ry="24"/><ellipse cx="16" cy="-24" rx="42" ry="30"/><ellipse cx="54" cy="-8" rx="30" ry="20"/></g></g>`;
  return one(150, 1, 110, -20) + one(230, 0.7, 150, -95) + one(110, 0.55, 190, -140) + one(290, 0.85, 130, -60);
}

/** A flock of birds that crosses the sky now and then (while there is daylight). */
export function birds() {
  const b = (x, y) =>
    `<path class="lx-bird" d="M${x - 9} ${y} q5 -8 9 0 q4 -8 9 0" fill="none" stroke="#7d86b8" stroke-width="2.4" stroke-linecap="round"/>`;
  return `<g class="lx-flock">${b(0, 0)}${b(28, -14)}${b(34, 16)}${b(62, -4)}${b(74, 22)}</g>`;
}

const BODY = ['#f7dcd2', '#dbe7f7', '#e6def6', '#dcefe3', '#fbeacb', '#f6d6e2'];
const AWN = ['#e86fa3', '#3b6cf6', '#19a3a8', '#f2b84b', '#7a6ff0'];
/** A window: its glass, and its light (`lx-win--k`: lit from the hour k on). */
const pane = (x, y, w, h, k) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#c3cdea"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#fff1b8" class="lx-win lx-win--${k}"/>`;

/**
 * THE STREET: a row of shops and little houses standing on the pavement (y = 0 is their foot), one tile `w` wide,
 * three times side by side so it loops. Awnings, doors, shop windows; each window lights up at its own hour.
 */
export function street(w, seed) {
  const r = seeded(seed);
  let x = 16;
  let out = '';
  while (x < w - 150) {
    const bw = Math.round(130 + r() * 90);
    const bh = Math.round(84 + r() * 60);
    const body = BODY[Math.floor(r() * BODY.length)];
    const awn = AWN[Math.floor(r() * AWN.length)];
    const shop = r() < 0.62;
    let g = `<rect y="${-bh}" width="${bw}" height="${bh}" rx="4" fill="${body}"/><rect x="-4" y="${-bh - 8}" width="${bw + 8}" height="11" rx="3" fill="#c9cfe6"/>`;
    // the upper floor's windows
    if (bh > 104) for (let wx = 14; wx < bw - 28; wx += 38) g += pane(wx, -bh + 14, 20, 24, 1 + Math.floor(r() * 5));
    if (shop) {
      g += pane(10, -48, bw - 58, 34, Math.floor(r() * 3));
      g += `<rect x="${bw - 40}" y="-48" width="28" height="48" rx="3" fill="#9aa3cc"/><circle cx="${bw - 18}" cy="-24" r="2.4" fill="#fff"/>`;
      g += `<path d="M-6 -66 h${bw + 12} l-5 15 h${-(bw + 2)} z" fill="${awn}" opacity=".9"/>`;
      for (let sx = 6; sx < bw - 4; sx += 26)
        g += `<rect x="${sx}" y="-66" width="12" height="15" fill="#fff" opacity=".55"/>`;
    } else {
      g += `<path d="M${Math.round(bw / 2 - 14)} 0 v-32 a14 14 0 0 1 28 0 v32 z" fill="#9aa3cc"/>`;
      g += pane(12, -52, 22, 26, 1 + Math.floor(r() * 5));
      g += pane(bw - 34, -52, 22, 26, 1 + Math.floor(r() * 5));
    }
    out += `<g transform="translate(${x} 0)">${g}</g>`;
    x += bw + (r() < 0.35 ? 34 + Math.round(r() * 50) : 8);
  }
  return [0, 1, 2].map((k) => `<g transform="translate(${k * w} 0)">${out}</g>`).join('');
}

/** People and street furniture on the pavement (y = 0 is the ground), one tile `w` wide, three times. */
export function life(w, seed) {
  const r = seeded(seed);
  const TINT = ['#e86fa3', '#3b6cf6', '#19a3a8', '#f2b84b', '#7a6ff0'];
  const person = (x, tint, s) =>
    `<g transform="translate(${x} 0) scale(${s})"><g class="lx-walker" style="animation-delay:${(-r() * 1.2).toFixed(2)}s"><path d="M-4 -18 v18 M4 -18 v18" stroke="#7a84ad" stroke-width="4" stroke-linecap="round"/><rect x="-9" y="-44" width="18" height="28" rx="8" fill="${tint}" opacity=".8"/><circle cy="-52" r="8" fill="#f5d6bd"/></g></g>`;
  const bench = (x) =>
    `<g transform="translate(${x} 0)"><rect x="-26" y="-18" width="52" height="5" rx="2" fill="#b79d86"/><rect x="-26" y="-30" width="52" height="5" rx="2" fill="#b79d86"/><path d="M-20 -18 v18 M20 -18 v18" stroke="#8f98b8" stroke-width="4"/></g>`;
  const box = (x) =>
    `<g transform="translate(${x} 0)"><rect x="-9" y="-34" width="18" height="26" rx="4" fill="#f2b84b" opacity=".85"/><rect x="-2" y="-8" width="4" height="8" fill="#8f98b8"/><rect x="-6" y="-28" width="12" height="3" rx="1.5" fill="#fff"/></g>`;
  let out = '';
  for (let x = 120; x < w - 60; x += 210 + r() * 160) {
    const k = r();
    if (k < 0.55) out += person(x.toFixed(0), TINT[Math.floor(r() * TINT.length)], (0.9 + r() * 0.2).toFixed(2));
    else if (k < 0.8) out += bench(x.toFixed(0));
    else out += box(x.toFixed(0));
  }
  return [0, 1, 2].map((k) => `<g transform="translate(${k * w} 0)">${out}</g>`).join('');
}

const sign = (text, y, w, fill = INK) =>
  `<rect x="${-w / 2}" y="${y}" width="${w}" height="30" rx="8" fill="${fill}"/><text y="${y + 21}" text-anchor="middle" class="lx-land__sign">${text}</text>`;
const flag = (x, y, c) =>
  `<path d="M${x} ${y} v-34 h26 l-7 8 l7 8 h-26" fill="${c}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;

/**
 * THE LANDMARK OF A STOP: what he sees coming at the end of the ride, and brakes in front of. Its foot at (0, 0) — the
 * pavement —, ~300 wide, at most 260 tall.
 */
export function landmark(id) {
  if (id === 'check')
    // the depot of the couriers: a garage door half open, parcels inside
    return `<g class="lx-land"><rect x="-150" y="-190" width="300" height="190" rx="8" fill="#dbe4fb"/><rect x="-158" y="-204" width="316" height="22" rx="6" fill="#3b6cf6"/>
      <rect x="-104" y="-128" width="208" height="128" rx="6" fill="#aab6e0"/>${[0, 1, 2, 3].map((k) => `<rect x="-104" y="${-128 + k * 22}" width="208" height="3" fill="#8f9cd0"/>`).join('')}
      <rect x="-104" y="-52" width="208" height="52" fill="#39436e"/><rect x="-80" y="-34" width="36" height="34" rx="3" fill="#e9c08f" stroke="${INK}" stroke-width="2.5"/><rect x="-36" y="-26" width="28" height="26" rx="3" fill="#e9c08f" stroke="${INK}" stroke-width="2.5"/>
      ${sign('LIGNE EXPRESS', -176, 190)}</g>`;
  if (id === 'borne')
    // the charging station: a canopy, two chargers, a lit sign
    return `<g class="lx-land"><rect x="-150" y="-178" width="300" height="20" rx="8" fill="#3b6cf6"/><rect x="-150" y="-160" width="300" height="8" fill="#9db4fb"/>
      <rect x="-132" y="-154" width="10" height="154" fill="#9fb0d8"/><rect x="122" y="-154" width="10" height="154" fill="#9fb0d8"/>
      ${[-58, 46].map((x) => `<g transform="translate(${x} 0)"><rect x="-22" y="-112" width="44" height="112" rx="10" fill="#3b6cf6" stroke="${INK}" stroke-width="3"/><rect x="-14" y="-102" width="28" height="22" rx="5" fill="#0d2233"/><circle cy="-56" r="11" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M3 -64 L-5 -54 H1 L-3 -46 L6 -58 H0 Z" fill="#ffd25e"/></g>`).join('')}
      ${sign('🔌 RECHARGE', -214, 170)}</g>`;
  if (id === 'gps')
    // the avenue of the GPS: a gantry, a dish that pings, a milestone « 0 m »
    return `<g class="lx-land"><rect x="-140" y="-190" width="12" height="190" fill="#9fb0d8"/><rect x="128" y="-190" width="12" height="190" fill="#9fb0d8"/>
      <g transform="translate(96 -214)"><path d="M-26 0 a26 26 0 0 0 52 0 z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M0 0 l14 -22" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="-25" r="5" fill="#ffd25e" stroke="${INK}" stroke-width="2"/></g>
      <g class="lx-land__ping" transform="translate(112 -239)"><circle r="10" fill="none" stroke="#19a3a8" stroke-width="3"/><circle r="20" fill="none" stroke="#19a3a8" stroke-width="2" opacity=".5"/></g>
      <rect x="-22" y="-46" width="44" height="46" rx="8" fill="#fff" stroke="${INK}" stroke-width="3"/><text y="-17" text-anchor="middle" class="lx-land__small">0 m</text>
      ${sign('🛰️ AVENUE DU GPS', -200, 230, '#19a3a8')}</g>`;
  if (id === 'convoi')
    // the relay point: a tent of the team, flags, parcels on its table
    return `<g class="lx-land"><path d="M-140 -110 L0 -190 L140 -110 Z" fill="#e86fa3" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-70 -150 L0 -190 L70 -150 L60 -110 H-60 Z" fill="#fff" opacity=".45"/>
      <rect x="-128" y="-110" width="8" height="110" fill="#9fb0d8"/><rect x="120" y="-110" width="8" height="110" fill="#9fb0d8"/>
      <rect x="-70" y="-48" width="140" height="48" rx="6" fill="#fff" stroke="${INK}" stroke-width="3"/><rect x="-52" y="-74" width="34" height="26" rx="3" fill="#e9c08f" stroke="${INK}" stroke-width="2.5"/><rect x="-10" y="-70" width="28" height="22" rx="3" fill="#e9c08f" stroke="${INK}" stroke-width="2.5"/>
      ${flag(-150, -150, '#f2b84b')}${flag(146, -150, '#7a6ff0')}
      ${sign('🤝 POINT RELAIS', -104, 200, '#e86fa3')}</g>`;
  if (id === 'crepe')
    // the crêperie: a warm shop, a striped awning, crêpes in its window
    return `<g class="lx-land"><rect x="-150" y="-196" width="300" height="196" rx="8" fill="#fbe3c9"/><rect x="-158" y="-208" width="316" height="18" rx="6" fill="#d9a777"/>
      <path d="M-160 -132 h320 l-10 30 h-300 z" fill="#ff8a5c"/>${[-140, -84, -28, 28, 84].map((x) => `<path d="M${x} -132 h28 l-2 30 h-28 z" fill="#fff" opacity=".75"/>`).join('')}
      <rect x="-128" y="-94" width="150" height="70" rx="6" fill="#fff3bf" stroke="#d9a777" stroke-width="4"/><circle cx="-88" cy="-52" r="16" fill="#f2c57c" stroke="#d9a777" stroke-width="3"/><circle cx="-50" cy="-48" r="16" fill="#f2c57c" stroke="#d9a777" stroke-width="3"/><circle cx="-14" cy="-52" r="16" fill="#f2c57c" stroke="#d9a777" stroke-width="3"/>
      <rect x="52" y="-94" width="64" height="94" rx="6" fill="#b9825a"/><rect x="62" y="-84" width="44" height="34" rx="4" fill="#fff3bf"/><circle cx="104" cy="-42" r="3" fill="#fff"/>
      ${sign('🥞 CRÊPERIE', -180, 170, '#b9825a')}</g>`;
  // the last arch: chequered, with bunting
  const sq = Array.from(
    { length: 12 },
    (_, k) => `<rect x="${-144 + k * 24}" y="${-206 + (k % 2) * 13}" width="24" height="13" fill="${INK}"/>`,
  ).join('');
  return `<g class="lx-land"><rect x="-150" y="-200" width="14" height="200" fill="#9fb0d8"/><rect x="136" y="-200" width="14" height="200" fill="#9fb0d8"/><rect x="-150" y="-210" width="300" height="34" rx="6" fill="#fff" stroke="${INK}" stroke-width="3"/>${sq}
    ${[-110, -66, -22, 22, 66, 110].map((x, k) => `<path d="M${x - 14} -170 h28 l-14 22 z" fill="${AWN[k % AWN.length]}"/>`).join('')}
    ${sign('🏁 DERNIÈRE TOURNÉE', -252, 260)}</g>`;
}

/** What he meets on the road, drawn with its foot on the lane's line at (0, 0). */
export const ROAD_ART = {
  bolt: '<g class="lx-coin"><circle r="18" fill="#ffd25e" stroke="#16203d" stroke-width="3"/><path d="M3 -11 L-6 2 H1 L-3 12 L7 -2 H0 Z" fill="#16203d"/></g>',
  parcel:
    '<g class="lx-coin"><rect x="-18" y="-18" width="36" height="32" rx="4" fill="#e9c08f" stroke="#16203d" stroke-width="3"/><path d="M-18 -6 h36 M0 -18 v32" stroke="#16203d" stroke-width="2"/></g>',
  cone: '<ellipse cy="-1" rx="22" ry="5" fill="#16203d" opacity=".14"/><path d="M-16 0 L0 -40 L16 0 Z" fill="#ff8a5c" stroke="#16203d" stroke-width="3"/><rect x="-20" y="-3" width="40" height="7" rx="3" fill="#16203d"/><path d="M-9 -18 h18" stroke="#fff" stroke-width="5"/>',
  // a ramp: he rides up it and flies
  ramp: '<ellipse cx="6" cy="0" rx="58" ry="6" fill="#16203d" opacity=".12"/><path d="M-52 0 L44 -44 L44 0 Z" fill="#7a6ff0" stroke="#16203d" stroke-width="3" stroke-linejoin="round"/><path d="M-24 -6 l14 -8 M-2 -16 l14 -8 M20 -26 l14 -8" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  // a boost pad: chevrons painted on the road
  pad: '<g class="lx-pad"><rect x="-46" y="-9" width="92" height="16" rx="8" fill="#19a3a8" opacity=".9"/><path d="M-30 -5 l10 6 l-10 6 M-6 -5 l10 6 l-10 6 M18 -5 l10 6 l-10 6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>',
  // a little car and a van, seen from the side, riding the same way as him — slower
  car: (c) =>
    `<ellipse cy="-2" rx="72" ry="7" fill="#16203d" opacity=".14"/><path d="M-70 -14 q0 -22 22 -24 l14 -22 q4 -6 12 -6 h36 q9 0 14 7 l16 21 q26 2 26 24 v6 h-140 z" fill="${c}" stroke="#16203d" stroke-width="3" stroke-linejoin="round"/><path d="M-28 -40 l10 -16 h20 v16 z M10 -40 v-16 h16 l12 16 z" fill="#eaf1ff" stroke="#16203d" stroke-width="2.5" stroke-linejoin="round"/><circle cx="-40" cy="-8" r="13" fill="#16203d"/><circle cx="-40" cy="-8" r="6" fill="#dfe6ff"/><circle cx="40" cy="-8" r="13" fill="#16203d"/><circle cx="40" cy="-8" r="6" fill="#dfe6ff"/><rect x="62" y="-26" width="8" height="7" rx="2" fill="#fff3bf"/><rect x="-71" y="-26" width="6" height="7" rx="2" fill="#ff8a8a"/>`,
  van: (c) =>
    `<ellipse cy="-2" rx="84" ry="7" fill="#16203d" opacity=".14"/><path d="M-82 -14 v-58 q0 -8 8 -8 h92 q8 0 12 6 l22 30 q30 4 30 26 v10 h-164 z" fill="${c}" stroke="#16203d" stroke-width="3" stroke-linejoin="round"/><path d="M22 -70 h10 l18 26 h-28 z" fill="#eaf1ff" stroke="#16203d" stroke-width="2.5" stroke-linejoin="round"/><rect x="-70" y="-64" width="78" height="28" rx="5" fill="#fff" opacity=".5"/><circle cx="-46" cy="-8" r="14" fill="#16203d"/><circle cx="-46" cy="-8" r="6" fill="#dfe6ff"/><circle cx="48" cy="-8" r="14" fill="#16203d"/><circle cx="48" cy="-8" r="6" fill="#dfe6ff"/><rect x="74" y="-28" width="8" height="8" rx="2" fill="#fff3bf"/>`,
};
export const CAR_TINTS = ['#a9d2b6', '#f6c1d4', '#bcd0fb', '#fbe0a8', '#d5c8f6'];

/** A firework: a ring of rays that opens and fades (CSS `lx-firework`), at (x, y) in the sky. */
export function firework(x, y, c) {
  const rays = Array.from({ length: 14 }, (_, k) => {
    const a = (k / 14) * Math.PI * 2;
    return `<line x1="${(Math.cos(a) * 14).toFixed(1)}" y1="${(Math.sin(a) * 14).toFixed(1)}" x2="${(Math.cos(a) * 62).toFixed(1)}" y2="${(Math.sin(a) * 62).toFixed(1)}"/>`;
  }).join('');
  return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><g class="lx-firework" stroke="${c}" stroke-width="5" stroke-linecap="round">${rays}<circle r="6" fill="${c}" stroke="none"/></g></g>`;
}
