/**
 * « Ma boussole » — THE JOURNEY'S OWN DRAWINGS, as SVG strings, in the kit's style (pale decor, shapes in the brand blue,
 * dark ink for text and outlines): what kit2d does not draw — the compass rose with a petal per stop, a shelter whose
 * screen asks the question, the sign before a stop, the terminus, the road's stars and bumps, the hills, the bushes in
 * front. Zéro on his bike, the skyline and the pavement are kit2d's (`kit2d/rideArt.js`). Drawn in code, never an image.
 */

const INK = '#16203d';
const BLUE = '#3b6cf6';
export const W = 1366;
export const H = 768;
/** The ground line (the road below it) and where Zéro rides. */
export const G = 620;
export const BX = 340;
/** The shelter's screen on the stage when he has braked in front of it. */
export const SCREEN = { x: 540, y: 196, w: 760, h: 336 };
/** The colours of the stops' roofs (the line's palette). */
export const ROOF = ['#e86fa3', '#7a6ff0', '#19a3a8', '#3b6cf6', '#e8893a', '#2fbf71'];
/** The band of a shelter after his answer (never red). */
export const BAND = { right: '#2fbf71', wrong: '#f5b638', unsure: '#9fb0d8' };

const STAR_PATH = 'M0 -17 L5 -6 L17 -5 L8 3 L11 15 L0 9 L-11 15 L-8 3 L-17 -5 L-5 -6Z';

const PETAL = { right: '#ffd25e', unsure: '#dfe5fb', wrong: '#9db4f7' };
/** THE COMPASS ROSE: n petals, one per stop of the round; `done` = the kinds so far; `cur` blinks. */
export function rose(n, done = [], cur = -1, r = 24) {
  let s = `<circle r="${r + 4}" fill="#fff" stroke="${BLUE}" stroke-width="3"/>`;
  for (let i = 0; i < n; i += 1) {
    const c = i === cur ? '#ffd25e' : i < done.length ? PETAL[done[i]] : '#eef1fc';
    s += `<path class="cj-pt${i === cur ? ' cj-cur' : ''}" transform="rotate(${(i * 360) / n})" d="M0 ${-r} L${r * 0.3} ${-r * 0.3} L0 0 L${-r * 0.3} ${-r * 0.3}Z" fill="${c}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
  }
  return `${s}<circle r="3.4" fill="${INK}"/>`;
}

/** The big rose of the arrival, its needle swinging and settling. */
export const bigRose = () =>
  `${rose(8, [], -1, 26)}<g class="cj-needle"><path d="M0 -3.4 L21 0 L0 3.4Z" fill="#e86fa3" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M0 -3.4 L-21 0 L0 3.4Z" fill="#fff" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/></g><circle r="3.4" fill="${INK}"/>`;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** A long name on a band of `room` px at `size` px: cut with « … » (an estimate of the bold glyphs' width). */
function fitText(s, room, size) {
  const max = Math.floor(room / (size * 0.62));
  const t = String(s);
  return t.length <= max ? t : `${t.slice(0, Math.max(1, max - 1)).trimEnd()}…`;
}

/**
 * A SHELTER of the line (`x`: the left edge of its screen in the world): two posts, a coloured roof, the band
 * « ARRÊT · <chapter> » with its number, the white screen (the question is laid over it), a bench.
 */
export function shelter(x, { num, title, color }) {
  const { y, w, h } = SCREEN;
  const label = fitText(`ARRÊT · ${String(title).toUpperCase()}`, w - 90, 22);
  return `<g transform="translate(${x} 0)" data-cj-shelter>
    <rect x="16" y="${y - 50}" width="14" height="${G - y + 50}" rx="6" fill="#9fb0d8"/><rect x="${w - 30}" y="${y - 50}" width="14" height="${G - y + 50}" rx="6" fill="#9fb0d8"/>
    <rect x="-34" y="${y - 92}" width="${w + 68}" height="46" rx="20" fill="${color}" stroke="${INK}" stroke-width="3.5"/>
    <rect x="-28" y="${y - 87}" width="${w + 56}" height="13" rx="6" fill="#fff" opacity=".28"/>
    <rect class="cj-band" x="0" y="${y - 46}" width="${w}" height="48" fill="${color}" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="34" cy="${y - 22}" r="17" fill="#fff"/><text x="34" y="${y - 14.5}" text-anchor="middle" font-size="20" font-weight="700" fill="${INK}">${num}</text>
    <text class="cj-bt" x="64" y="${y - 14}" font-size="22" font-weight="700" fill="#fff" letter-spacing=".4">${esc(label)}</text>
    <rect x="0" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    <g opacity=".5"><circle cx="${w / 2}" cy="${y + h / 2 - 22}" r="46" fill="#eef2ff" stroke="#c9d3f5" stroke-width="4"/><path d="M${w / 2} ${y + h / 2 - 56} l11 34 l-11 34 l-11 -34z" fill="#c9d3f5"/><text x="${w / 2}" y="${y + h / 2 + 62}" text-anchor="middle" font-size="22" font-weight="700" fill="#9fb0d8" letter-spacing="2">${esc(fitText(String(title).toUpperCase(), w - 120, 22))}</text></g>
    <rect x="80" y="${G - 76}" width="${w - 160}" height="12" rx="6" fill="#aebbe8"/><rect x="120" y="${G - 66}" width="10" height="66" fill="#aebbe8"/><rect x="${w - 130}" y="${G - 66}" width="10" height="66" fill="#aebbe8"/>
  </g>`;
}

/** The sign before a stop: « Prochain arrêt » and the chapter's name. */
export const sign = (x, l1, l2) => `<g transform="translate(${x} ${G})">
  <rect x="-5" y="-170" width="10" height="170" rx="4" fill="${INK}"/><rect x="-140" y="-252" width="280" height="94" rx="16" fill="#fff" stroke="${BLUE}" stroke-width="5"/>
  <text x="0" y="-216" text-anchor="middle" font-size="17" font-weight="700" fill="#5c6689">${esc(l1)}</text><text x="0" y="-182" text-anchor="middle" font-size="21" font-weight="700" fill="${INK}">${esc(fitText(l2, 250, 21))}</text></g>`;

/** The balloons' gate where the parcels' zone starts. */
export const zoneGate = (x) => `<g transform="translate(${x} ${G})">
  ${[0, 1, 2]
    .map(
      (k) =>
        `<path d="M${k * 26 - 26} -130 q-4 60 ${k * 4} 130" fill="none" stroke="#5b6588" stroke-width="2"/><ellipse cx="${k * 26 - 26}" cy="-150" rx="16" ry="20" fill="${['#ff8fb1', '#7ec8ff', '#ffd25e'][k]}" stroke="${INK}" stroke-width="3"/>`,
    )
    .join('')}</g>`;

/** THE TERMINUS: an arch, its flags in the line's colours. */
export const arch = (x) => `<g transform="translate(${x} 0)">
  <rect x="0" y="${G - 390}" width="18" height="390" rx="8" fill="${BLUE}" stroke="${INK}" stroke-width="3"/><rect x="430" y="${G - 390}" width="18" height="390" rx="8" fill="${BLUE}" stroke="${INK}" stroke-width="3"/>
  <rect x="-22" y="${G - 440}" width="492" height="80" rx="22" fill="#ffd25e" stroke="${INK}" stroke-width="3.5"/><text x="224" y="${G - 386}" text-anchor="middle" font-size="40" font-weight="700" fill="${INK}" letter-spacing="3">TERMINUS</text>
  ${[0, 1, 2, 3, 4, 5, 6].map((k) => `<path d="M${30 + k * 62} ${G - 360} l22 0 l-11 26z" fill="${ROOF[k % 6]}" stroke="${INK}" stroke-width="2"/>`).join('')}</g>`;

/** A yellow bump on the road: he bounces over it (it never costs anything). */
export const bump = (x) =>
  `<path d="M${x - 44} ${G + 1} q44 -30 88 0z" fill="#ffd25e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${x - 14} ${G - 12} l10 12 M${x + 8} ${G - 13} l10 12" stroke="${INK}" stroke-width="3"/>`;

/** A star on the road (`i` staggers its twinkle). */
export const star = (x, y, i) =>
  `<g class="cj-star" data-cj-star="${i}" transform="translate(${x} ${y})"><path class="cj-star__s" style="--d:${(i * 130) % 900}" d="${STAR_PATH}" fill="#ffd25e" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/></g>`;

/** Two copies side by side: a layer that loops every W. */
const twice = (s) => `<g>${s}</g><g transform="translate(${W} 0)">${s}</g>`;

export function hills() {
  let d = `M0 ${G}`;
  for (let x = 0; x <= W; x += 22)
    d += ` L${x} ${(G - 140 - 46 * Math.sin((x / W) * Math.PI * 4) - 22 * Math.sin((x / W) * Math.PI * 10 + 1)).toFixed(0)}`;
  return twice(`<path d="${d} L${W} ${G}Z" fill="#e6e4fb"/>`);
}

export const clouds = () =>
  twice(
    `<g opacity=".92"><ellipse cx="240" cy="132" rx="84" ry="22" fill="#fff"/><ellipse cx="300" cy="116" rx="56" ry="20" fill="#fff"/><ellipse cx="760" cy="86" rx="70" ry="18" fill="#fff"/><ellipse cx="1180" cy="222" rx="62" ry="16" fill="#fff"/></g>`,
  );

export const front = () =>
  twice(
    [90, 470, 820, 1180]
      .map(
        (x, i) =>
          `<ellipse cx="${x}" cy="${H + 10}" rx="${90 + (i % 2) * 30}" ry="34" fill="#b6c2ec"/><ellipse cx="${x + 70}" cy="${H + 16}" rx="60" ry="26" fill="#a9b7e6"/>`,
      )
      .join(''),
  );

export const dashes = () =>
  twice(
    Array.from({ length: 10 }, (_, i) => `<rect x="${(i * 136.6 + 20).toFixed(1)}" y="${G + 80}" width="72" height="10" rx="5" fill="#fff" opacity=".85"/>`).join(''),
  );

/** The sky, the sun and its halo. */
export const skyDefs = () => `<defs><linearGradient id="cj-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6dcff"/><stop offset=".58" stop-color="#f0e4f7"/><stop offset="1" stop-color="#ffe6d6"/></linearGradient>
  <radialGradient id="cj-halo"><stop offset="0" stop-color="#fff6cf"/><stop offset="1" stop-color="#fff6cf" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#cj-sky)"/><circle cx="1010" cy="160" r="150" fill="url(#cj-halo)"/><circle cx="1010" cy="160" r="46" fill="#ffe08a"/>`;
