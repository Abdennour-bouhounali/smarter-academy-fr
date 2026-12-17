/**
 * « Ma boussole » — THE JOURNEY'S OWN DRAWINGS, as SVG strings coloured by the variables of `port.css` (founder,
 * 2026-12-17: the port): the sky, the far shore and its houses, the quay he rides on and the sea under it, the compass
 * rose with a petal per stop, the kiosk whose board asks the question, the sign before a stop, the terminus, the toys of
 * the road. Zéro on his bike is kit2d's (`kit2d/rideArt.js`). Drawn in code, never an image.
 */
import { cloud } from '../../hub/portArt';

const INK = 'var(--on)';
const BLUE = 'var(--k1)';
const CARD = 'var(--card)';
export const W = 1366;
export const H = 768;
/** The ground line (the road below it) and where Zéro rides. */
export const G = 620;
export const BX = 340;
/** The kiosk's board on the stage when he has braked in front of it. */
export const SCREEN = { x: 500, y: 176, w: 826, h: 376 };
/** The colours of the stops' kiosks. */
export const ROOF = ['var(--c3)', 'var(--c5)', 'var(--c1)', 'var(--c4)', 'var(--c2)', 'var(--c6)'];
/** The kiosk after his answer (never red). */
export const BAND = { right: 'var(--c1)', wrong: 'var(--c2)', unsure: 'var(--c4)' };

const STAR_PATH = 'M0 -17 L5 -6 L17 -5 L8 3 L11 15 L0 9 L-11 15 L-8 3 L-17 -5 L-5 -6Z';

const PETAL = { right: 'var(--s5)', unsure: 'var(--c4)', wrong: 'var(--c2)' };
/** THE COMPASS ROSE: n petals, one per stop of the round; `done` = the kinds so far; `cur` blinks. */
export function rose(n, done = [], cur = -1, r = 24) {
  let s = `<circle r="${r + 4}" fill="${CARD}" stroke="${INK}" stroke-width="2.6"/>`;
  for (let i = 0; i < n; i += 1) {
    const c = i === cur ? 'var(--s6)' : i < done.length ? PETAL[done[i]] : CARD;
    s += `<path class="cj-pt${i === cur ? ' cj-cur' : ''}" transform="rotate(${(i * 360) / n})" d="M0 ${-r} L${r * 0.3} ${-r * 0.3} L0 0 L${-r * 0.3} ${-r * 0.3}Z" fill="${c}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
  }
  return `${s}<circle r="3.4" fill="${INK}"/>`;
}

/** The big rose of the arrival, its needle swinging and settling. */
export const bigRose = () =>
  `${rose(8, ['right', 'unsure', 'wrong', 'unsure', 'right', 'unsure', 'wrong', 'unsure'], -1, 26)}<g class="cj-needle"><path d="M0 -3.4 L21 0 L0 3.4Z" fill="var(--c3)" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M0 -3.4 L-21 0 L0 3.4Z" fill="#fff" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/></g><circle r="3.4" fill="${INK}"/>`;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** A long name on a band of `room` px at `size` px: cut with « … » (an estimate of the bold glyphs' width). */
function fitText(s, room, size) {
  const max = Math.floor(room / (size * 0.62));
  const t = String(s);
  return t.length <= max ? t : `${t.slice(0, Math.max(1, max - 1)).trimEnd()}…`;
}

/**
 * A KIOSK of the quay (`x`: the left edge of its board in the world): two posts, an awning, the chapter's name with its
 * number, the board (the question is laid over it); without a `title`, the plain kiosk of the opening and of the round's
 * end. The whole frame takes the colour of his answer.
 */
export function shelter(x, { num = '', title = '', color }) {
  const { y, w, h } = SCREEN;
  const n = 14;
  const step = (w + 28) / n;
  // without a name there is nothing between the awning and the board
  const top = title ? y - 72 : y - 36;
  const awning = Array.from(
    { length: n },
    (_, i) =>
      `<path d="M${(-14 + i * step).toFixed(1)} ${top - 12}h${step.toFixed(1)}v22a${(step / 2).toFixed(1)} 15 0 0 1 ${(-step).toFixed(1)} 0z" fill="${i % 2 ? CARD : 'var(--c3)'}"/>`,
  ).join('');
  const name = `<circle cx="38" cy="${y - 24}" r="18" fill="${CARD}"/>
    <g stroke="none" fill="${INK}" font-weight="700"><text x="38" y="${y - 16.5}" text-anchor="middle" font-size="22">${num}</text><text x="68" y="${y - 15}" font-size="26">${esc(fitText(title, w - 100, 24))}</text></g>
    <g opacity=".25" fill="none"><circle cx="${w / 2}" cy="${y + h / 2 - 8}" r="62"/><path d="M${w / 2} ${y + h / 2 - 52} l15 44 l-15 44 l-15 -44z"/></g>`;
  return `<g transform="translate(${x} 0)" stroke="${INK}" stroke-width="3" stroke-linejoin="round" data-cj-shelter>
    <rect x="60" y="${y + h - 20}" width="20" height="${G - y - h + 22}" fill="${BLUE}"/><rect x="${w - 80}" y="${y + h - 20}" width="20" height="${G - y - h + 22}" fill="${BLUE}"/>
    <rect class="cj-band" x="0" y="${top}" width="${w}" height="${y + h - top}" rx="22" fill="${color}"/>
    <rect x="12" y="${y}" width="${w - 24}" height="${h - 12}" rx="14" fill="${CARD}"/>
    ${awning}
    ${title ? name : ''}
  </g>`;
}

/** The sign before a stop: « Prochain arrêt » and the chapter's name. */
export const sign = (x, l1, l2) => `<g transform="translate(${x} ${G})" stroke="${INK}" stroke-width="3">
  <rect x="-7" y="-170" width="14" height="172" fill="${BLUE}"/><rect x="-146" y="-256" width="292" height="96" rx="18" fill="${CARD}"/>
  <g stroke="none" text-anchor="middle" fill="${INK}" font-weight="700"><text y="-220" font-size="18" fill="var(--soft)">${esc(l1)}</text><text y="-185" font-size="23">${esc(fitText(l2, 262, 20))}</text></g></g>`;

/** Two copies side by side: a layer that loops every W. */
const twice = (s) => `<g>${s}</g><g transform="translate(${W} 0)">${s}</g>`;

// ───────────── the toys of the stretches (stretches.js lays them, rideEngine.js makes them answer) ─────────────

/** A turbo pad on the road: three yellow chevrons on blue, glowing. */
export const turboPad = (x) => `<g transform="translate(${x} ${G})" class="cj-turbo">
  <rect x="-80" y="-7" width="160" height="16" rx="8" fill="${BLUE}" stroke="${INK}" stroke-width="3"/>
  ${[-44, -6, 32].map((d) => `<path d="M${d} -4 l14 5 l-14 5" fill="none" stroke="var(--c2)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
  <rect x="-62" y="-52" width="124" height="34" rx="12" fill="var(--c2)" stroke="${INK}" stroke-width="3"/>
  <text x="0" y="-28" text-anchor="middle" font-size="18" font-weight="700" fill="${INK}" >Turbo</text></g>`;

/** A ramp: he rides up it and it throws him high. */
export const ramp = (x) => `<g transform="translate(${x} ${G})">
  <path d="M-90 1 L40 -74 L40 1 Z" fill="var(--c2)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M-46 -24 L-30 -34 M-6 -48 L10 -57 M26 -66 L36 -72" stroke="${BLUE}" stroke-width="6" stroke-linecap="round"/>
  <rect x="34" y="-74" width="12" height="75" fill="${BLUE}" stroke="${INK}" stroke-width="3"/></g>`;

const BALLOON = ['var(--c6)', 'var(--c4)', 'var(--c2)', 'var(--c5)'];
/** A balloon to pop by jumping (it bobs; popped, it bursts into sparks). */
export const balloon = (x, y, c, id) => `<g class="cj-bal" data-cj-bal="${id}" transform="translate(${x} ${y})">
  <g class="cj-bal__in" style="--d:${(id * 230) % 1600}"><path d="M0 32 q-6 16 4 26 q8 9 -2 18" fill="none" stroke="var(--on)" stroke-width="2"/>
  <ellipse rx="25" ry="31" fill="${BALLOON[c % 4]}" stroke="${INK}" stroke-width="3"/><path d="M-4 30 h8 l-4 6 Z" fill="${INK}"/>
  <ellipse cx="-9" cy="-13" rx="6" ry="10" fill="#fff" opacity=".55"/></g></g>`;

/** A traffic cone (touched: it tips, he wobbles — nothing more). */
export const cone = (
  x,
  id,
) => `<g class="cj-cone" data-cj-cone="${id}" transform="translate(${x} ${G})"><g class="cj-cone__in">
  <rect x="-24" y="-8" width="48" height="9" rx="3" fill="var(--c3)" stroke="${INK}" stroke-width="3"/>
  <path d="M-15 -8 L-4 -58 L4 -58 L15 -8 Z" fill="var(--c3)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-10 -26 L10 -26 L8 -36 L-8 -36 Z" fill="#fff"/></g></g>`;

/** A puddle (ridden through: a splash, nothing more). */
export const puddle = (x, id) => `<g class="cj-puddle" data-cj-cone="${id}" transform="translate(${x} ${G})">
  <ellipse cx="0" cy="4" rx="58" ry="10" fill="var(--c4)" stroke="var(--on)" stroke-width="2.5"/>
  <ellipse cx="-16" cy="2" rx="16" ry="3" fill="#fff" opacity=".7"/><ellipse cx="22" cy="6" rx="9" ry="2" fill="#fff" opacity=".6"/>
  <g class="cj-splash">${[-30, -10, 12, 32].map((d, i) => `<circle cx="${d}" cy="-6" r="${4 + (i % 2) * 2}" fill="var(--c4)" style="--sx:${d * 0.9}px"/>`).join('')}</g></g>`;

/** LOW BUNTING across the road: duck under it (↓), or a held jump for the stars above. */
export function bunting(x0, x1, id) {
  const y = G - 222;
  const sag = 22;
  const n = Math.max(4, Math.floor((x1 - x0) / 46));
  const flags = Array.from({ length: n }, (_, i) => {
    const f = (i + 0.5) / n;
    const fx = x0 + f * (x1 - x0);
    const fy = y + 4 * sag * f * (1 - f);
    return `<path d="M${(fx - 13).toFixed(0)} ${fy.toFixed(0)} L${(fx + 13).toFixed(0)} ${fy.toFixed(0)} L${fx.toFixed(0)} ${(fy + 30).toFixed(0)} Z" fill="${ROOF[i % ROOF.length]}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  }).join('');
  return `<g class="cj-bunt" data-cj-bunt="${id}">
  <rect x="${x0 - 6}" y="${y - 40}" width="12" height="${G - y + 40}" rx="5" fill="${BLUE}" stroke="${INK}" stroke-width="3"/>
  <rect x="${x1 - 6}" y="${y - 40}" width="12" height="${G - y + 40}" rx="5" fill="${BLUE}" stroke="${INK}" stroke-width="3"/>
  <path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y + 2 * sag} ${x1} ${y}" fill="none" stroke="${INK}" stroke-width="3"/>
  <g class="cj-bunt__flags">${flags}</g></g>`;
}

/** The friendly passers-by: a bird on a lamp (it flies off), a cat on a wall (its tail), a kid who waves. */
export function passer(x, kind, id) {
  if (kind === 'bird') {
    return `<g class="cj-pass cj-pass--bird" data-cj-pass="${id}" transform="translate(${x} ${G})">
  <rect x="-5" y="-250" width="10" height="250" rx="4" fill="var(--k1)"/><path d="M0 -250 q0 -16 26 -16" fill="none" stroke="var(--k1)" stroke-width="8"/>
  <g class="cj-bird"><g transform="translate(26 -276)"><ellipse rx="15" ry="11" fill="${BLUE}" stroke="${INK}" stroke-width="2.5"/>
  <circle cx="11" cy="-7" r="8" fill="${BLUE}" stroke="${INK}" stroke-width="2.5"/><circle cx="13" cy="-8" r="2" fill="${INK}"/>
  <path d="M18 -6 l8 2 l-8 3z" fill="var(--c2)" stroke="${INK}" stroke-width="1.5"/><path class="cj-wing" d="M-6 -2 q-6 -16 -18 -10 q6 8 18 10z" fill="var(--c4)" stroke="${INK}" stroke-width="2"/></g></g></g>`;
  }
  if (kind === 'cat') {
    return `<g class="cj-pass cj-pass--cat" data-cj-pass="${id}" transform="translate(${x} ${G})">
  <rect x="-110" y="-74" width="220" height="74" fill="var(--sand)" stroke="${INK}" stroke-width="3"/>
  ${[-80, -30, 20, 70].map((d) => `<path d="M${d} -74 v74" stroke="color-mix(in srgb,var(--on) 30%,var(--sand))" stroke-width="2"/>`).join('')}<path d="M-110 -50 h220 M-110 -25 h220" stroke="color-mix(in srgb,var(--on) 30%,var(--sand))" stroke-width="2"/>
  <g transform="translate(10 -74)"><path class="cj-tail" d="M22 -10 q26 -6 22 -34" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
  <ellipse cx="0" cy="-16" rx="26" ry="16" fill="#3a3f58"/><circle cx="-22" cy="-34" r="14" fill="#3a3f58"/>
  <path d="M-33 -44 l3 -12 l7 9z M-18 -46 l4 -11 l5 10z" fill="#3a3f58"/><circle class="cj-eye" cx="-27" cy="-35" r="2.6" fill="var(--c2)"/><circle class="cj-eye" cx="-18" cy="-35" r="2.6" fill="var(--c2)"/></g></g>`;
  }
  return `<g class="cj-pass cj-pass--kid" data-cj-pass="${id}" transform="translate(${x} ${G})">
  <rect x="-14" y="-62" width="12" height="62" rx="5" fill="${INK}"/><rect x="4" y="-62" width="12" height="62" rx="5" fill="${INK}"/>
  <rect x="-20" y="-118" width="42" height="62" rx="14" fill="var(--c3)" stroke="${INK}" stroke-width="3"/>
  <circle cx="1" cy="-140" r="20" fill="#f4c9a8" stroke="${INK}" stroke-width="3"/><path d="M-18 -146 q19 -22 38 0" fill="#7a4f2a"/>
  <circle cx="-6" cy="-140" r="2.4" fill="${INK}"/><circle cx="8" cy="-140" r="2.4" fill="${INK}"/><path d="M-5 -131 q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2"/>
  <g class="cj-arm" style="transform-origin:-18px -110px"><path d="M-18 -110 l-22 -30" stroke="var(--c3)" stroke-width="11" stroke-linecap="round"/><circle cx="-41" cy="-142" r="7" fill="#f4c9a8" stroke="${INK}" stroke-width="2.5"/></g></g>`;
}

/** The sky's evening: one flat warm wash laid over the day, as the round goes on (`setDusk`). */
export const duskLayer = () =>
  `<rect data-cj-dusk x="-20" y="-600" width="${W + 40}" height="${G + 600}" fill="var(--c6)" opacity="0"/>`;

/** THE TERMINUS: an arch, its flags in the line's colours. */
export const arch = (x) => `<g transform="translate(${x} 0)">
  <rect x="0" y="${G - 390}" width="18" height="390" rx="8" fill="${BLUE}" stroke="${INK}" stroke-width="3"/><rect x="430" y="${G - 390}" width="18" height="390" rx="8" fill="${BLUE}" stroke="${INK}" stroke-width="3"/>
  <rect x="-22" y="${G - 440}" width="492" height="80" rx="22" fill="${CARD}" stroke="${INK}" stroke-width="3"/><text x="224" y="${G - 386}" text-anchor="middle" font-size="40" font-weight="700" fill="${INK}" >Terminus</text>
  ${[0, 1, 2, 3, 4, 5, 6].map((k) => `<path d="M${30 + k * 62} ${G - 360} l22 0 l-11 26z" fill="${ROOF[k % 6]}" stroke="${INK}" stroke-width="2"/>`).join('')}</g>`;

/** A yellow bump on the road: he bounces over it (it never costs anything). */
export const bump = (x) =>
  `<path d="M${x - 44} ${G + 1} q44 -30 88 0z" fill="var(--c2)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${x - 14} ${G - 12} l10 12 M${x + 8} ${G - 13} l10 12" stroke="${INK}" stroke-width="3"/>`;

/** A star on the road (`i` staggers its twinkle). */
export const star = (x, y, i) =>
  `<g class="cj-star" data-cj-star="${i}" transform="translate(${x} ${y})"><path class="cj-star__s" style="--d:${(i * 130) % 900}" d="${STAR_PATH}" fill="var(--c2)" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/></g>`;

/** The line of the far shore: its houses stand there, a strip of sea before the quay. */
const SHORE = G - 34;
/** The decor is pale: what he rides through stands out. */
const mist = (c, p = 42) => `color-mix(in srgb,${c} ${p}%,var(--bg))`;
const FAR = `color-mix(in srgb,${INK} 46%,var(--bg))`;

export function hills() {
  let d = `M0 ${SHORE}`;
  for (let x = 0; x <= W; x += 22)
    d += ` L${x} ${(SHORE - 96 - 40 * Math.sin((x / W) * Math.PI * 4) - 18 * Math.sin((x / W) * Math.PI * 10 + 1)).toFixed(0)}`;
  return twice(`<path d="${d} L${W} ${SHORE}Z" fill="${mist('var(--c1)', 30)}"/>`);
}

export const clouds = () => twice(cloud(200, 150, 0.9) + cloud(690, 104, 0.7) + cloud(1130, 236, 0.6));

const ROOFS = [
  (x, y, w) => `M${x - 7} ${y}L${x + w / 2} ${y - 46}L${x + w + 7} ${y}Z`,
  (x, y, w) => `M${x - 5} ${y}L${x + 14} ${y - 34}H${x + w - 14}L${x + w + 5} ${y}Z`,
  (x, y, w) => `M${x} ${y}V${y - 16}H${x + w * 0.25}V${y - 34}H${x + w * 0.75}V${y - 16}H${x + w}V${y}Z`,
  (x, y, w) => `M${x + 8} ${y}Q${x + w / 2} ${y - 72} ${x + w - 8} ${y}Z`,
];
function farHouse(x, w, h, k) {
  const y = SHORE - h;
  const pane = (px, py) =>
    `<rect x="${px - 13}" y="${py}" width="26" height="32" rx="9" fill="${mist('var(--card)', 70)}"/><path d="M${px} ${py}v32M${px - 13} ${py + 17}h26"/>`;
  const rows = Array.from({ length: Math.floor((h - 70) / 48) }, (_, r) =>
    [0.22, 0.5, 0.78].map((f) => pane(x + w * f, y + 18 + r * 48)).join(''),
  ).join('');
  return `<path d="${ROOFS[k % 4](x, y, w)}" fill="${mist(ROOF[(k + 2) % 6], 60)}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${mist(ROOF[k % 6])}"/>${rows}<path d="M${x + w / 2 - 15} ${SHORE}v-30q0-16 15-16t15 16v30z" fill="${mist(BLUE, 55)}"/>`;
}
/** The houses of the port on the far shore, and the sea between them and the quay. */
const town = () =>
  twice(
    `<g stroke="${FAR}" stroke-width="2.5" stroke-linejoin="round" fill="none">${[
      [10, 150, 190],
      [172, 132, 146],
      [316, 160, 206],
      [488, 126, 158],
      [690, 150, 176],
      [852, 132, 214],
      [996, 156, 150],
      [1164, 138, 196],
    ]
      .map(([x, w, h], k) => farHouse(x, w, h, k))
      .join('')}</g>`,
  ) +
  `<rect x="-20" y="${SHORE}" width="${2 * W + 40}" height="60" fill="var(--c4)"/><path d="M0 ${SHORE}H${2 * W}" stroke="${FAR}" stroke-width="2.5"/>`;

/** The bollards along the quay. */
const moorings = () =>
  twice(
    [120, 575, 1030]
      .map(
        (x) =>
          `<g transform="translate(${x} ${G})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-13 0v-26h26v26z" fill="var(--c5)"/><rect x="-20" y="-38" width="40" height="14" rx="7" fill="var(--c5)"/></g>`,
      )
      .join(''),
  );

/** The quay under his wheels: it goes by at his speed. */
export const dashes = () =>
  `<rect x="-20" y="${G}" width="${2 * W + 40}" height="46" fill="var(--c2)" stroke="${INK}" stroke-width="3"/>` +
  twice(
    Array.from(
      { length: 15 },
      (_, i) =>
        `<path d="M${((i * W) / 15 + 40).toFixed(1)} ${G + 4}v38" stroke="${INK}" stroke-width="3" opacity=".25"/>`,
    ).join(''),
  );

/** The sea at the foot of the quay: its waves pass a little faster. */
export const front = () =>
  twice(
    [
      [90, 706],
      [430, 738],
      [760, 700],
      [1120, 732],
    ]
      .map(
        ([x, y]) =>
          `<path d="M${x} ${y}q14-13 28 0t28 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
      )
      .join(''),
  );

/** The sky, and its sun that goes down over the round. */
export const skyDefs = () =>
  `<rect class="cj-sky" width="${W}" height="${H}"/><g data-cj-sun><circle cx="1010" cy="160" r="46" fill="var(--s6)" stroke="${FAR}" stroke-width="2.5"/></g>`;

/**
 * The ride (rideEngine.js) lays its road with kit2d's town and pavement: the port takes their place in the same layers,
 * which go on moving as the engine moves them.
 */
export function dressRide(host) {
  const put = (layer, art) => {
    const node = host.querySelector(`[data-cj-layer="${layer}"]`);
    if (node) node.innerHTML = art;
  };
  put(2, '');
  put(3, town());
  put(4, moorings());
}

/** Behind « Ta classe » and « Ta carte »: the far shore, the sea the line of chapters crosses, the quay of the keys. */
export const voyageSea = () =>
  `<rect x="-20" y="-600" width="${W + 40}" height="800" fill="var(--bg)"/><g transform="translate(0 178) scale(.36) translate(0 ${-SHORE})">${town()}<g transform="translate(${2 * W} 0)">${town()}</g></g>
  <g stroke="${INK}" stroke-width="3"><rect x="-20" y="178" width="${W + 40}" height="412" fill="var(--c4)"/><rect x="-20" y="590" width="${W + 40}" height="900" fill="var(--c2)"/>${[...Array(10)].map((_, k) => `<path d="M${70 + k * 140} 594v22" opacity=".25"/>`).join('')}</g>` +
  [
    [40, 214],
    [1290, 206],
    [300, 384],
    [560, 372],
    [820, 388],
    [1030, 376],
    [24, 400],
    [1290, 560],
  ]
    .map(
      ([x, y]) =>
        `<path d="M${x} ${y}q14-13 28 0t28 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
    )
    .join('');
