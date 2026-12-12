/**
 * « Les jeunes sapeurs-pompiers » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2); dark ink and the brand blue for Zéro, the people and what he handles; the trucks a soft red,
 * the water blue. One viewBox for every place: W × H (kit2d's scene box). Design:
 * docs/reports/DESIGN_2D_GRANDEURS_COMPOSEES.md.
 *   la grande échelle   the station's yard: the ladder rising VERTICALLY on the right (20 px a metre, 0 to 30 m), the
 *                       column where copies of ONE piece are stacked beside it, the control desk (a lever, a
 *                       stopwatch, the unit tiles), the drill's bâche and a measuring cup, a spring balance and a
 *                       platform scale; a label « ? / ? » where the tiles are dropped;
 *   la citerne          the drill ground: the fourgon's tank in section (3 000 L, ten slices of 300 L), the pump and its
 *                       timer dial, the drill's bâche (2 100 L) on the same scale; the road to the station, graduated;
 *   le tableau aimanté  the instructor's magnetic whiteboard: number magnets, unit cards (a fraction each: they flip,
 *                       and two equal units, one up one down, cancel), the result's tag, the tray of spare units.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
const BLUE = '#3b6cf6';
const WATER = '#5aa9f0';
const RED = '#f2b8b1';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** A number kept to 9 decimals (0,1 + 0,2 is 0,3 here). */
export const round = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d;
/** A number as a sentence writes it (« 1,5 », « 2 100 »): a comma, up to `d` decimals, thousands apart. */
export const txtN = (x, d = 3) => fr(x, d);
/** A number in KaTeX (`1{,}5`, `2\,100`). */
export const texN = (x, d = 3) =>
  fr(x, d)
    .replace('−', '-')
    .replace(',', '{,}')
    .replace(/[\s  ]/g, '\\,');
/** A value snapped to a step, kept between lo and hi. */
export const snapTo = (x, step, lo, hi) => round(Math.max(lo, Math.min(hi, Math.round(x / step) * step)), 6);

// ── the units: a map { unit: exponent } (« m/s » is { m: 1, s: -1 }) ──

/** A unit written (« m/s », « L²/min », « 1/min », « kg ») → its map. PURE. */
export function unitOf(text) {
  const out = {};
  const [top, bot = ''] = String(text).split('/');
  const add = (part, sign) =>
    part
      .split(/[·.]/)
      .filter((u) => u && u !== '1')
      .forEach((u) => {
        const m = u.match(/^(.+?)(²|³)?$/);
        const e = m[2] === '²' ? 2 : m[2] === '³' ? 3 : 1;
        out[m[1]] = (out[m[1]] ?? 0) + sign * e;
        if (!out[m[1]]) delete out[m[1]];
      });
  add(top, 1);
  add(bot, -1);
  return out;
}
const sup = (e) => (e === 2 ? '²' : e === 3 ? '³' : '');
/** A unit's map → its writing (« m/s », « L²/min », « 1/min »), the units in the order they came. PURE. */
export function unitText(map) {
  const up = Object.entries(map).filter(([, e]) => e > 0);
  const down = Object.entries(map).filter(([, e]) => e < 0);
  const t = up.map(([u, e]) => `${u}${sup(e)}`).join('·');
  if (!down.length) return t || '1';
  return `${t || '1'}/${down.map(([u, e]) => `${u}${sup(-e)}`).join('·')}`;
}
/** A unit's map in KaTeX: a fraction when it has a bottom (`\dfrac{\text{L}^2}{\text{min}}`). PURE. */
export function unitTex(map) {
  const part = (list) =>
    list.map(([u, e]) => `\\text{${u}}${Math.abs(e) > 1 ? `^${Math.abs(e)}` : ''}`).join(' \\cdot ');
  const up = Object.entries(map).filter(([, e]) => e > 0);
  const down = Object.entries(map).filter(([, e]) => e < 0);
  if (!down.length) return up.length ? part(up) : '1';
  return `\\dfrac{${up.length ? part(up) : '1'}}{${part(down)}}`;
}
/** Two units multiplied, divided (exponents added, taken away; a unit at 0 leaves). PURE. */
export function unitMul(a, b, sign = 1) {
  const out = { ...a };
  for (const [u, e] of Object.entries(b)) {
    out[u] = (out[u] ?? 0) + sign * e;
    if (!out[u]) delete out[u];
  }
  return out;
}
export const unitDiv = (a, b) => unitMul(a, b, -1);
/** What a unit measures, said (« une durée », « un débit », « rien de connu »). PURE. */
export function kindOf(map) {
  const t = unitText(map);
  return (
    {
      m: 'une distance',
      km: 'une distance',
      s: 'une durée',
      min: 'une durée',
      h: 'une durée',
      L: 'un volume',
      kg: 'une masse',
      'm/s': 'une vitesse',
      'm/min': 'une vitesse',
      'L/min': 'un débit',
      'kg/L': 'une masse volumique',
    }[t] ?? 'rien de connu'
  );
}

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
/** Zéro on foot, feet on (x, y), 150 px at scale 1: the cadet's red helmet over his visor. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-fc-zero><g class="fc-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M4 26q0 -24 26 -24q26 0 26 24z" fill="#e0483e" stroke="${INK}" stroke-width="2.5"/>
      <rect x="2" y="24" width="56" height="6" rx="3" fill="#e0483e" stroke="${INK}" stroke-width="2"/>
      <rect x="12" y="31" width="36" height="17" rx="8" fill="${INK}"/>
      <rect x="18" y="34" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="34" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#33498a" stroke="${INK}" stroke-width="3.5"/>
      <rect x="10" y="82" width="40" height="6" rx="3" fill="#ffd23f"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 4 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head; the JSP's navy jacket with its yellow band. */
const personSvg = (x, y, { name = '', top = '#5b74b5', hair = '#4a2f22', skin = '#e7b48f', cap = '', s = 0.8 } = {}) =>
  `<g transform="translate(${x} ${y})" data-fc-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#4a5a86" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <rect x="-26" y="-72" width="52" height="7" fill="#ffd23f"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    ${cap ? `<path d="M-21 -138q21 -26 42 0z" fill="${cap}" stroke="${INK}" stroke-width="2.5"/><rect x="-6" y="-141" width="34" height="6" rx="3" fill="${cap}" stroke="${INK}" stroke-width="2"/>` : ''}
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="fc-name">${name}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  'Sergente Morel': { top: '#3e5592', hair: '#5a4636', cap: '#33498a', skin: '#e2a98a' },
  Clara: { top: '#5b74b5', hair: '#a5672d' },
  Yanis: { top: '#5b74b5', hair: '#1f1a1a', skin: '#c99672' },
  Théo: { top: '#5b74b5', hair: '#8a5a2b', skin: '#f0c6a4' },
};
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.8) => personSvg(x, y, { name, ...LOOK[name], s });

const text = (x, y, s, cls = 'fc-num', anchor = 'middle', extra = '') =>
  `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}"${extra}>${s}</text>`;

// ─────────────────────────────── place 1: the big ladder ───────────────────────────────

export const GROUND = 690;
/** The ladder: its foot at (880, 690), 20 px a metre, 30 m at y = 90. */
export const LAD = { x: 880, k: 20, top: 30 };
export const ly = (m) => round(GROUND - LAD.k * m, 3);
/** The column where the copies of ONE piece are stacked, beside the ladder, on its scale (room up to 32 m). */
export const COL = { x0: 776, x1: 836 };
/** The control desk at the ground, its lever (a grip 60 × 90) and its stopwatch (r = 50). */
const DESK = { x: 560, y: 600, w: 140, h: 90 };
export const LEVER = { x: 590, y: 505, w: 60, h: 90 };
const WATCH = { cx: 630, cy: 440, r: 50 };
/** The drill's bâche (0 to 1 000 L, 0,5 px a litre) and the measuring cup beside it (0 to 250 L, the same scale). */
export const BACHE = { x0: 200, x1: 420, k: 0.5, cap: 1000 };
export const CUP = { x0: 440, x1: 500, k: 0.5, cap: 250 };
const by1 = (v) => round(GROUND - BACHE.k * v, 3);
/** The spring balance (0 to 3 kg, 100 px a kg) and the platform scale whose dial reads 0 to 60 kg. */
export const SPRING = { x: 140, top: 190, rest: 250, k: 100, max: 3 };
const SCALE = { x0: 290, x1: 450, top: 650, dial: [230, 560], r: 46, max: 60 };
/** The label « ? / ? » on which the unit tiles are dropped, by goal: its top-left corner. */
export const LABEL = { ladder: [606, 190], hose: [232, 96], sand: [300, 380], slip: [230, 250] };
/** The two unit tiles lie on the desk. */
export const TILES = [
  [583, 640],
  [663, 640],
];

/** The yard's decor: the station's pale wall, the open bay doors, the yard's ground. */
export const yardDecor = () => `<rect width="${W}" height="${H}" fill="#f4f3ef"/>
  <rect x="0" y="40" width="${W}" height="250" fill="#ece6dc"/>
  <g fill="#e2dccf">${[40, 250, 460].map((x) => `<rect x="${x}" y="80" width="170" height="210" rx="6"/>`).join('')}</g>
  <g stroke="#d9d2c3" stroke-width="2">${[40, 250, 460].flatMap((x) => [0, 1, 2, 3].map((k) => `<line x1="${x}" y1="${110 + k * 50}" x2="${x + 170}" y2="${110 + k * 50}"/>`)).join('')}</g>
  <rect x="0" y="290" width="${W}" height="${H - 290}" fill="#efede8"/>
  <rect x="0" y="${GROUND}" width="${W}" height="${H - GROUND}" fill="#e3e0d8"/>`;

/** The ladder truck's rear and the ladder risen to h metres, its height written at its top; `ghostH`: a run to compare. */
export function ladderSvg(h, { nacelle = false } = {}) {
  const top = ly(Math.max(1.2, h));
  let rungs = '';
  for (let m = 0.6; m < Math.max(1.2, h) - 0.1; m += 0.6)
    rungs += `<line x1="${LAD.x - 11}" y1="${ly(m)}" x2="${LAD.x + 11}" y2="${ly(m)}"/>`;
  // the scale beside the ladder: a mark each metre, a long one every 5 m, the metres written
  let scale = '';
  for (let m = 0; m <= LAD.top; m += 1)
    scale += `<line class="fc-tick" x1="${LAD.x + 22}" y1="${ly(m)}" x2="${LAD.x + (m % 5 ? 30 : 38)}" y2="${ly(m)}"/>`;
  for (let m = 5; m <= LAD.top; m += 5) scale += text(LAD.x + 44, ly(m) + 6, m, 'fc-num fc-num--small', 'start');
  return `<g data-fc-ladder>
    <rect x="846" y="636" width="112" height="54" rx="8" fill="${RED}"/><circle cx="868" cy="690" r="13" fill="#555c6b"/><circle cx="934" cy="690" r="13" fill="#555c6b"/>
    ${scale}
    <g class="fc-ladder"><line x1="${LAD.x - 11}" y1="${GROUND - 6}" x2="${LAD.x - 11}" y2="${top}"/><line x1="${LAD.x + 11}" y1="${GROUND - 6}" x2="${LAD.x + 11}" y2="${top}"/>${rungs}</g>
    ${nacelle ? `<rect x="${LAD.x - 22}" y="${top - 24}" width="44" height="24" rx="4" class="fc-nacelle"/>` : ''}
    ${h > 0 ? text(LAD.x, top - (nacelle ? 34 : 12), `${txtN(h, 2)} m`, 'fc-read') : ''}
    ${text(LAD.x + 44, 72, 'm', 'fc-num fc-num--small', 'start')}
  </g>`;
}

/** The desk: its lever (`held`: pulled), the stopwatch (`t` read in `unit`, its hand turning), the tiles' tray. */
export function deskSvg({ t = 0, unit = 's', held = false, live = false } = {}) {
  const { x, y, w, h } = DESK;
  const { cx, cy, r } = WATCH;
  const turn = (t % 60) * 6;
  const shown = unit === 's' ? `${txtN(t, 1)} s` : `${txtN(t, 1)} min`;
  return `<g data-fc-desk>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="fc-desk"/>
    <g class="fc-lever ${held ? 'is-held' : ''} ${live ? 'is-live' : ''}" data-fc-handle="lever">
      <rect x="${LEVER.x - 10}" y="${LEVER.y - 10}" width="${LEVER.w + 20}" height="${LEVER.h + 16}" class="fc-hit"/>
      <line x1="${LEVER.x + 30}" y1="${y}" x2="${LEVER.x + 30 + (held ? 18 : 0)}" y2="${LEVER.y + 40}" class="fc-lever__stick"/>
      <rect x="${LEVER.x + (held ? 18 : 0)}" y="${LEVER.y + (held ? 14 : 0)}" width="${LEVER.w}" height="${LEVER.h - 30}" rx="16" class="fc-lever__grip"/>
    </g>
    <circle cx="${cx}" cy="${cy}" r="${r}" class="fc-watch"/><rect x="${cx - 8}" y="${cy - r - 12}" width="16" height="12" rx="3" class="fc-watch__top"/>
    <line x1="${cx}" y1="${cy}" x2="${round(cx + (r - 10) * Math.sin((turn * Math.PI) / 180), 2)}" y2="${round(cy - (r - 10) * Math.cos((turn * Math.PI) / 180), 2)}" class="fc-watch__hand"/>
    ${text(cx, cy + 24, shown, 'fc-watch__read')}
  </g>`;
}

/** ONE piece of `p` metres at the foot of the column, its top a grip; its copies stacked when run (`shown` of them). */
export function stackSvg({ p, shown = 0, k = LAD.k, x0 = COL.x0, x1 = COL.x1, unit = 's', live = false, label = '' }) {
  const ph = p * k;
  let out = '';
  for (let i = 0; i < Math.max(1, shown); i += 1) {
    const yb = GROUND - i * ph;
    out += `<rect x="${x0}" y="${round(yb - ph, 2)}" width="${x1 - x0}" height="${round(ph, 2)}" class="fc-piece ${i ? 'is-copy' : ''}"/>`;
    if (ph >= 18) out += text((x0 + x1) / 2, round(yb - ph / 2 + 5, 2), `1 ${unit}`, 'fc-piece__t');
  }
  if (!shown && live)
    out += `<g class="fc-grip" data-fc-handle="piece"><rect x="${x0 - 6}" y="${round(GROUND - ph - 12, 2)}" width="${x1 - x0 + 12}" height="24" rx="10"/><path d="M${(x0 + x1) / 2 - 6} ${GROUND - ph - 4}l6 -6l6 6" class="fc-grip__arrow"/></g>`;
  if (shown) {
    const yTop = GROUND - shown * ph;
    out += text(x0 - 8, round(Math.max(60, yTop) + 6, 2), `${shown} × ${txtN(p, 2)}${label}`, 'fc-count', 'end');
  } else if (live || p) out += text(x0 - 8, round(GROUND - ph + 6, 2), `${txtN(p, 2)}${label}`, 'fc-read', 'end');
  return `<g data-fc-stack data-n="${shown}">${out}</g>`;
}

/** The drill's transparent bâche with v litres, its graduations every 100 L; `ghost`: n copies of a slice of `s` L. */
export function bacheSvg(v, { slice = 0, shown = 0, mark = null } = {}) {
  const { x0, x1 } = BACHE;
  let grad = '';
  for (let l = 0; l <= BACHE.cap; l += 100) {
    grad += `<line class="fc-tick" x1="${x0 - (l % 500 ? 8 : 14)}" y1="${by1(l)}" x2="${x0}" y2="${by1(l)}"/>`;
    if (l % 500 === 0 && l) grad += text(x0 - 18, by1(l) + 6, `${txtN(l)} L`, 'fc-num fc-num--small', 'end');
  }
  let ghost = '';
  for (let i = 0; i < shown; i += 1) {
    const yb = by1(i * slice);
    ghost += `<rect x="${x0 + 30}" y="${round(yb - slice * BACHE.k, 2)}" width="${x1 - x0 - 60}" height="${round(slice * BACHE.k, 2)}" class="fc-slice"/>`;
    if (slice * BACHE.k >= 18)
      ghost += text((x0 + x1) / 2, round(yb - (slice * BACHE.k) / 2 + 6, 2), '1 min', 'fc-piece__t');
  }
  if (shown)
    ghost += text(
      x1 + 10,
      round(Math.max(110, by1(shown * slice)) + 6, 2),
      `${shown} × ${txtN(slice)} L`,
      'fc-count',
      'start',
    );
  return `<g data-fc-bache>
    <rect x="${x0}" y="${by1(v)}" width="${x1 - x0}" height="${round(v * BACHE.k, 2)}" class="fc-water"/>
    ${grad}<path d="M${x0} ${by1(BACHE.cap) - 10}V${GROUND}H${x1}V${by1(BACHE.cap) - 10}" class="fc-tank"/>
    ${text((x0 + x1) / 2, by1(BACHE.cap) - 18, 'la bâche', 'fc-caption')}
    ${v ? text(x0 + 8, by1(v) - 8, `${txtN(v)} L`, 'fc-read', 'start') : ''}
    ${mark !== null ? `<line x1="${x0 - 4}" y1="${by1(mark)}" x2="${x1 + 4}" y2="${by1(mark)}" class="fc-his"/>` : ''}
    ${ghost}</g>`;
}

/** The measuring cup: ONE minute's slice of `s` litres, its level a grip. */
export function cupSvg(s, live = false) {
  const { x0, x1, k, cap } = CUP;
  const yl = round(GROUND - s * k, 2);
  return `<g data-fc-cup>
    <rect x="${x0}" y="${yl}" width="${x1 - x0}" height="${round(s * k, 2)}" class="fc-water"/>
    <path d="M${x0} ${GROUND - cap * k}V${GROUND}H${x1}V${GROUND - cap * k}" class="fc-tank"/>
    ${text((x0 + x1) / 2, GROUND - cap * k - 30, 'la mesure', 'fc-caption')}
    ${text((x0 + x1) / 2, GROUND - cap * k - 10, '1 minute', 'fc-caption fc-caption--small')}
    ${live ? `<g class="fc-grip" data-fc-handle="cup"><rect x="${x0 - 0}" y="${yl - 12}" width="60" height="24" rx="10"/><path d="M${(x0 + x1) / 2 - 6} ${yl - 2}l6 -6l6 6M${(x0 + x1) / 2 - 6} ${yl + 2}l6 6l6 -6" class="fc-grip__arrow"/></g>` : ''}
    ${text(x1 + 8, yl + 6, `${txtN(s)} L`, 'fc-read', 'start')}
  </g>`;
}

/** The spring balance on its stand: a one-litre scoop of `m` kg (the spring stretched 100 px a kg). */
export function springSvg(m, live = false, what = 'sable') {
  const { x, top, rest, k, max } = SPRING;
  const yS = round(rest + m * k, 2);
  let coils = `M${x} ${top + 20}`;
  const n = 10;
  for (let i = 1; i <= n; i += 1)
    coils += `L${x + (i % 2 ? 12 : -12)} ${round(top + 20 + ((yS - top - 30) * i) / n, 2)}`;
  coils += `L${x} ${yS - 10}`;
  let grad = '';
  for (let g = 0; g <= max * 10; g += 1) {
    const yy = round(rest + (g / 10) * k + 22, 2);
    grad += `<line class="fc-tick" x1="${x + 44}" y1="${yy}" x2="${x + (g % 5 ? 52 : 58)}" y2="${yy}"/>`;
    if (g % 10 === 0) grad += text(x + 64, yy + 5, `${g / 10} kg`, 'fc-num fc-num--small', 'start');
  }
  return `<g data-fc-spring>
    <rect x="${x - 60}" y="${top - 10}" width="120" height="12" rx="5" class="fc-stand"/><line x1="${x - 50}" y1="${top}" x2="${x - 50}" y2="${GROUND}" class="fc-stand__post"/>
    ${grad}<path d="${coils}" class="fc-spring"/>
    <path d="M${x - 24} ${yS - 10}h48l-6 36h-36z" class="fc-scoop"/><rect x="${x - 21}" y="${yS + 2}" width="42" height="20" fill="#d8c29a"/>
    ${text(x, yS + 46, `1 L de ${what}`, 'fc-caption fc-caption--small')}
    ${live ? `<g class="fc-grip" data-fc-handle="spring"><rect x="${x - 30}" y="${yS - 18}" width="60" height="44" rx="12" class="fc-hit"/><circle cx="${x + 30}" cy="${yS + 10}" r="11"/></g>` : ''}
    ${text(x + 44, yS + 20, `${txtN(m, 2)} kg`, 'fc-read', 'start')}
  </g>`;
}

/** The platform scale: what lies on it (a bag of `n` scoops, the 20 L bag, the jerrycan), its dial reading `kg`. */
export function scaleSvg({ kg = 0, load = '', count = null } = {}) {
  const { x0, x1, top, dial, r, max } = SCALE;
  const a = ((Math.min(kg, max) / max) * 270 - 135) * (Math.PI / 180);
  let ticks = '';
  for (let k = 0; k <= max; k += 10) {
    const b = ((k / max) * 270 - 135) * (Math.PI / 180);
    ticks += `<line class="fc-tick" x1="${round(dial[0] + (r - 12) * Math.sin(b), 2)}" y1="${round(dial[1] - (r - 12) * Math.cos(b), 2)}" x2="${round(dial[0] + (r - 3) * Math.sin(b), 2)}" y2="${round(dial[1] - (r - 3) * Math.cos(b), 2)}"/>`;
  }
  const bag =
    load === 'jerry'
      ? `<rect x="${x0 + 40}" y="${top - 74}" width="70" height="74" rx="10" class="fc-jerry"/><rect x="${x0 + 60}" y="${top - 86}" width="30" height="14" rx="4" class="fc-jerry"/>${text(x0 + 75, top - 30, '20 L', 'fc-bag__t')}`
      : load
        ? `<path d="M${x0 + 30} ${top}q-10 -70 20 -80h60q30 10 20 80z" class="fc-bag"/>${text(x0 + 80, top - 30, load, 'fc-bag__t')}`
        : '';
  return `<g data-fc-scale>
    <rect x="${x0}" y="${top}" width="${x1 - x0}" height="16" rx="5" class="fc-scale"/><rect x="${x0 + 20}" y="${top + 16}" width="${x1 - x0 - 40}" height="${GROUND - top - 16}" class="fc-scale__base"/>
    ${bag}
    <line x1="${dial[0]}" y1="${dial[1] + r}" x2="${dial[0]}" y2="${GROUND}" class="fc-stand__post"/>
    <circle cx="${dial[0]}" cy="${dial[1]}" r="${r}" class="fc-watch"/>${ticks}
    <line x1="${dial[0]}" y1="${dial[1]}" x2="${round(dial[0] + (r - 14) * Math.sin(a), 2)}" y2="${round(dial[1] - (r - 14) * Math.cos(a), 2)}" class="fc-watch__hand"/>
    ${text(dial[0], dial[1] + 26, `${txtN(kg, 2)} kg`, 'fc-watch__read')}
    ${count !== null ? text((x0 + x1) / 2, top - 96, count, 'fc-count') : ''}
  </g>`;
}

/** The label of a quotient: its number, then two slots for the unit tiles (top, bottom). */
export function labelSvg(at, value, slots = [null, null], { tone = '' } = {}) {
  const [x, y] = at;
  const slot = (i, u) =>
    `<rect x="${x + 82}" y="${y + 8 + i * 54}" width="62" height="44" rx="8" class="fc-slot ${u ? 'is-full' : ''}" data-fc-slot="${i}"/>${
      u ? '' : text(x + 113, y + 38 + i * 54, '?', 'fc-slot__q')
    }`;
  return `<g data-fc-label class="fc-label ${tone}">
    <rect x="${x}" y="${y}" width="156" height="114" rx="12" class="fc-label__card"/>
    ${text(x + 42, y + 66, value, 'fc-label__n')}
    ${slot(0, slots[0])}<line x1="${x + 80}" y1="${y + 57}" x2="${x + 146}" y2="${y + 57}" class="fc-label__bar"/>${slot(1, slots[1])}
  </g>`;
}
/** A unit tile (a piece he carries) at (x, y): its centre. */
export const tileSvg = (id, u, [x, y], cls = '') =>
  `<g class="fc-tile ${cls}" data-fc-piece="${id}" transform="translate(${x} ${y})"><rect x="-28" y="-21" width="56" height="42" rx="8"/>${text(0, 8, u, 'fc-tile__t')}</g>`;
/** The centre of the label's slot i. */
export const slotAt = (at, i) => [at[0] + 113, at[1] + 30 + i * 54];

/** A slip of measures (a piece) at its centre (x, y): « 560 L en 4 min ». */
export const slipSvg = (id, words, [x, y], cls = '') =>
  `<g class="fc-slip ${cls}" data-fc-piece="${id}" transform="translate(${x} ${y})"><rect x="-86" y="-22" width="172" height="44" rx="8"/>${text(0, 7, words, 'fc-slip__t')}</g>`;

/**
 * A run compared (PRÉVOIR, the trap): on a vertical gauge of `total` (a measure, drawn as a bar), `n` copies of HIS
 * piece of `p` stacked beside it. `x`: the gauge's left; `k`: pixels for one unit of the measure.
 */
export function gaugeSvg({ x, total, n, p, k, name, unit, per, shown = n }) {
  const top = round(GROUND - total * k, 2);
  let out = `<rect x="${x}" y="${top}" width="56" height="${round(total * k, 2)}" class="fc-gauge"/>`;
  out += text(x + 28, top - 30, name, 'fc-caption');
  out += text(x + 28, top - 10, `${txtN(total)} ${unit}`, 'fc-read');
  const ph = p * k;
  for (let i = 0; i < shown; i += 1) {
    const yb = GROUND - i * ph;
    out += `<rect x="${x + 70}" y="${round(yb - ph, 2)}" width="56" height="${round(Math.max(ph, 0.5), 2)}" class="fc-piece is-copy"/>`;
    if (ph >= 18) out += text(x + 98, round(yb - ph / 2 + 5, 2), `1 ${per}`, 'fc-piece__t');
  }
  if (shown)
    out += text(
      x + 136,
      round(Math.max(80, GROUND - shown * ph) + 6, 2),
      `${shown} × ${txtN(p)} ${unit}`,
      'fc-count',
      'start',
    );
  return `<g data-fc-gauge>${out}</g>`;
}

// ─────────────────────────────── place 2: the tank ───────────────────────────────

/** The fourgon's tank (3 000 L in 560 px: a slice of 300 L is 56 px) and the drill's bâche (2 100 L), one scale. */
export const TANK = { x0: 40, x1: 240, top: 130, cap: 3000 };
export const POOL = { x0: 640, x1: 880, brim: 298, cap: 2100 };
export const KL = 560 / 3000;
export const ty = (v) => round(GROUND - v * KL, 3);
/** The pump's timer: centre (440, 520), r 100; 0 min at −150° and 30° a minute to 10 min at +150° (no overlap). */
export const DIAL = { cx: 440, cy: 520, r: 100, max: 10, step: 30, from: -150 };
export const dialAngle = (m) => DIAL.from + DIAL.step * m;
/** The minutes the pointer names on the dial: a whole number from 0 to 10 (the nearest). */
export function dialAt([x, y]) {
  const deg = (Math.atan2(x - DIAL.cx, DIAL.cy - y) * 180) / Math.PI;
  return Math.max(0, Math.min(DIAL.max, Math.round((deg - DIAL.from) / DIAL.step)));
}
export const knobAt = (m) => {
  const a = (dialAngle(m) * Math.PI) / 180;
  return [round(DIAL.cx + DIAL.r * Math.sin(a), 2), round(DIAL.cy - DIAL.r * Math.cos(a), 2)];
};

/** The drill ground's decor: the pale yard, the town far behind. */
export const groundDecor = () => `<rect width="${W}" height="${H}" fill="#f3f5f8"/>
  <g fill="#e4e8ef">${[20, 160, 330, 520, 700, 860].map((x, i) => `<rect x="${x}" y="${60 + (i % 3) * 18}" width="${110 + (i % 2) * 30}" height="${200 - (i % 3) * 18}" rx="4"/>`).join('')}</g>
  <rect x="0" y="260" width="${W}" height="${H - 260}" fill="#eef0ee"/>
  <rect x="0" y="${GROUND}" width="${W}" height="${H - GROUND}" fill="#e1e4de"/>`;

/** The tank in section with `v` litres, its ten slices drawn faint; the bâche with `w` litres (overflow above 2 100). */
export function tankSvg({ v = 3000, w = 0, flying = null, mark = null, markText = '' } = {}) {
  const { x0, x1, top } = TANK;
  let lines = '';
  for (let k = 1; k < 10; k += 1)
    lines += `<line x1="${x0}" y1="${ty(k * 300)}" x2="${x1}" y2="${ty(k * 300)}" class="fc-sliceLine"/>`;
  const over = Math.max(0, w - POOL.cap);
  const inPool = Math.min(w, POOL.cap);
  let poolGrad = '';
  for (let l = 0; l <= POOL.cap; l += 300) {
    poolGrad += `<line class="fc-tick" x1="${POOL.x1}" y1="${ty(l)}" x2="${POOL.x1 + 10}" y2="${ty(l)}"/>`;
    if (l % 600 === 0 || l === POOL.cap)
      poolGrad += text(POOL.x1 + 14, ty(l) + 5, `${txtN(l)}`, 'fc-num fc-num--small', 'start');
  }
  return `<g data-fc-tankview>
    <rect x="${x0 - 8}" y="${top - 20}" width="${x1 - x0 + 16}" height="${GROUND - top + 20}" rx="16" fill="${RED}"/>
    <rect x="${x0}" y="${top}" width="${x1 - x0}" height="${GROUND - top}" class="fc-tank__in"/>
    <rect x="${x0}" y="${ty(v)}" width="${x1 - x0}" height="${round(v * KL, 2)}" class="fc-water"/>${lines}
    ${text((x0 + x1) / 2, top - 30, 'la citerne · 3 000 L', 'fc-caption')}
    ${text((x0 + x1) / 2, Math.max(ty(v) + 26, top + 26), `${txtN(v)} L`, 'fc-read')}
    <path d="M${x1} 660 C 300 660 300 640 330 640 M 550 430 C 600 380 620 240 ${POOL.x0 + 40} 250" class="fc-hose"/>
    <rect x="${POOL.x0}" y="${ty(inPool)}" width="${POOL.x1 - POOL.x0}" height="${round(inPool * KL, 2)}" class="fc-water"/>
    ${over ? `<ellipse cx="${(POOL.x0 + POOL.x1) / 2}" cy="${GROUND + 6}" rx="${Math.min(200, 150 + over / 20)}" ry="14" class="fc-water fc-spill" data-fc-spill/><rect x="${POOL.x0 - 6}" y="${POOL.brim - 14}" width="${POOL.x1 - POOL.x0 + 12}" height="14" class="fc-water fc-spill"/>` : ''}
    <path d="M${POOL.x0} ${POOL.brim}V${GROUND}H${POOL.x1}V${POOL.brim}" class="fc-tank"/>${poolGrad}
    ${text((POOL.x0 + POOL.x1) / 2, POOL.brim - 40, 'la bâche · 2 100 L', 'fc-caption')}
    ${w ? text(POOL.x0 + 10, Math.max(ty(inPool) - 10, POOL.brim - 16), `${txtN(w)} L`, 'fc-read', 'start') : ''}
    ${mark !== null ? `<line x1="${POOL.x0 - 10}" y1="${ty(Math.min(mark, 3300))}" x2="${POOL.x1}" y2="${ty(Math.min(mark, 3300))}" class="fc-his"/>${text(POOL.x0 - 14, ty(Math.min(mark, 3300)) + 6, markText, 'fc-his__t', 'end')}` : ''}
    ${flying ? `<rect x="${flying[0] - 30}" y="${flying[1] - 14}" width="60" height="28" rx="6" class="fc-water fc-flying"/>` : ''}
  </g>`;
}

/** The pump with its timer dial set to `m` minutes, its plate « 300 L/min » (or the débit he sets: `rate`). */
export function pumpSvg({ m = 0, rate = 300, live = false, knob = false, counter = '' } = {}) {
  const { cx, cy, r } = DIAL;
  let marks = '';
  for (let k = 0; k <= DIAL.max; k += 1) {
    const a = (dialAngle(k) * Math.PI) / 180;
    marks += `<line class="fc-tick" x1="${round(cx + (r - 16) * Math.sin(a), 2)}" y1="${round(cy - (r - 16) * Math.cos(a), 2)}" x2="${round(cx + (r - 4) * Math.sin(a), 2)}" y2="${round(cy - (r - 4) * Math.cos(a), 2)}"/>`;
    marks += text(
      round(cx + (r - 32) * Math.sin(a), 2),
      round(cy - (r - 32) * Math.cos(a) + 6, 2),
      k,
      'fc-num fc-num--small',
    );
  }
  const [kx, ky] = knobAt(m);
  return `<g data-fc-pump>
    <rect x="320" y="395" width="240" height="255" rx="18" class="fc-pump"/>
    <rect x="356" y="350" width="168" height="40" rx="8" class="fc-plate ${knob ? 'is-live' : ''}" data-fc-handle="${knob ? 'plate' : ''}"/>${text(440, 377, `${txtN(rate)} L/min`, 'fc-plate__t')}
    <circle cx="${cx}" cy="${cy}" r="${r}" class="fc-dial"/>${marks}
    <line x1="${cx}" y1="${cy}" x2="${kx}" y2="${ky}" class="fc-dial__hand"/>
    ${text(cx, cy + 40, `${m} min`, 'fc-read')}
    <g class="fc-knob ${live ? 'is-live' : ''}" data-fc-handle="dial"><circle cx="${kx}" cy="${ky}" r="30" class="fc-hit"/><circle cx="${kx}" cy="${ky}" r="22"/></g>
    ${counter ? text(440, 335, counter, 'fc-count') : ''}
  </g>`;
}

/** The road to the station, graduated in km: 0 to `km` from x = 30 to 930. */
export const road = (km) => ({ x0: 30, x1: 930, y: 560, k: 900 / km, km });
export const rx = (R, m) => round(R.x0 + (m / 1000) * R.k, 3);
/** The road's position for a pointer's x: every 100 m. */
export const roadAt = (R, x) => Math.max(0, Math.min(R.km * 1000, Math.round(((x - R.x0) / R.k) * 10) * 100));
/** The fourgon on the road at `m` metres (its front); `ghost`: Théo's, pale. */
const fourgonSvg = (R, m, ghost = false) => {
  const x = rx(R, m);
  return `<g class="fc-fourgon ${ghost ? 'is-ghost' : ''}" transform="translate(${x} ${R.y - 6})"><rect x="-86" y="-46" width="62" height="40" rx="6"/><rect x="-26" y="-36" width="26" height="30" rx="6"/><circle cx="-66" cy="-4" r="9" class="fc-wheel"/><circle cx="-14" cy="-4" r="9" class="fc-wheel"/></g>`;
};
/**
 * The road: its km marks, the segments of `seg` metres run (one a minute, `shown` of them, from `from`), his flag at
 * `flag`, the station at `station`; `parts`: [[from, to, label]] already run (the trip in two parts).
 */
export function roadSvg(
  R,
  {
    at = 0,
    seg = 0,
    shown = 0,
    from = 0,
    flag = null,
    flagLive = false,
    station = null,
    ghost = null,
    parts = [],
  } = {},
) {
  let marks = '';
  for (let k = 0; k <= R.km; k += 1)
    marks += `<line class="fc-tick" x1="${rx(R, k * 1000)}" y1="${R.y + 14}" x2="${rx(R, k * 1000)}" y2="${R.y + 30}"/>${text(rx(R, k * 1000), R.y + 54, `${k} km`, 'fc-num')}`;
  for (let k = 0; k < R.km * 10; k += 1)
    if (k % 10)
      marks += `<line class="fc-tick fc-tick--fine" x1="${rx(R, k * 100)}" y1="${R.y + 14}" x2="${rx(R, k * 100)}" y2="${R.y + 21}"/>`;
  let segs = '';
  for (let i = 0; i < shown; i += 1) {
    const a = rx(R, from + i * seg);
    const b = rx(R, from + (i + 1) * seg);
    segs += `<rect x="${a}" y="${R.y + 2}" width="${round(b - a, 2)}" height="10" class="fc-seg ${i % 2 ? 'is-odd' : ''}"/>`;
    if (b - a >= 50) segs += text((a + b) / 2, R.y - 64, '1 min', 'fc-caption fc-caption--small');
  }
  for (const [a, b, label] of parts)
    segs += `<rect x="${rx(R, a)}" y="${R.y + 2}" width="${round(rx(R, b) - rx(R, a), 2)}" height="10" class="fc-seg is-done"/>${text((rx(R, a) + rx(R, b)) / 2, R.y + 84, label, 'fc-caption fc-caption--small')}`;
  return `<g data-fc-road>
    <rect x="0" y="${R.y - 2}" width="${W}" height="16" class="fc-road"/>${marks}${segs}
    ${station !== null ? `<g transform="translate(${rx(R, station)} ${R.y})"><rect x="-34" y="-120" width="68" height="70" rx="6" class="fc-station"/><path d="M-40 -120l40 -24l40 24z" class="fc-station"/>${text(0, -84, 'caserne', 'fc-caption fc-caption--small')}<line x1="0" y1="-50" x2="0" y2="0" class="fc-his"/></g>` : ''}
    ${ghost !== null ? fourgonSvg(R, ghost, true) : ''}
    ${fourgonSvg(R, at)}
    ${flag !== null ? `<g class="fc-flag ${flagLive ? 'is-live' : ''}" data-fc-handle="flag" transform="translate(${rx(R, flag)} ${R.y})"><rect x="-22" y="-120" width="44" height="130" class="fc-hit"/><line x1="0" y1="0" x2="0" y2="-96" class="fc-flag__pole"/><path d="M0 -96h34l-8 12l8 12h-34z" class="fc-flag__cloth"/>${text(0, -104, `${txtN(flag)} m`, 'fc-read')}</g>` : ''}
  </g>`;
}

/** A horizontal measure run (PRÉVOIR's other cases): `n` segments of `p` along a ruler from 0 to `max`. */
export function rulerSvg({ max, unit, name, n = 0, p = 0, target = null, his = null, y = 470 }) {
  const k = 860 / max;
  const X = (v) => round(60 + v * k, 2);
  let out = `<rect x="60" y="${y}" width="860" height="14" rx="4" class="fc-road"/>`;
  const step = max <= 40 ? 5 : max <= 80 ? 10 : max <= 400 ? 50 : 500;
  // the unit is written with the last number (« 50 kg »), right-aligned on its mark: never on top of it
  for (let v = 0; v <= max + 1e-9; v += step) {
    const last = v + step > max + 1e-9;
    out += `<line class="fc-tick" x1="${X(v)}" y1="${y + 16}" x2="${X(v)}" y2="${y + 30}"/>${
      last
        ? text(X(v) + 12, y + 52, `${txtN(v)} ${unit}`, 'fc-num fc-num--small', 'end')
        : text(X(v), y + 52, `${txtN(v)}`, 'fc-num fc-num--small')
    }`;
  }
  for (let i = 0; i < n; i += 1)
    out += `<rect x="${X(i * p)}" y="${y - 30}" width="${round(p * k, 2)}" height="26" class="fc-seg ${i % 2 ? 'is-odd' : ''}"/>`;
  // the count ends where the pieces end, left of it: HIS mark (a dashed line) never crosses it
  if (n) out += text(Math.max(X(n * p) - 10, 230), y - 44, `${n} × ${txtN(p)} ${unit}`, 'fc-count', 'end');
  if (target !== null)
    out += `<line x1="${X(target)}" y1="${y - 70}" x2="${X(target)}" y2="${y + 20}" class="fc-target"/>`;
  if (his !== null)
    out += `<line x1="${X(Math.min(his, max))}" y1="${y - 70}" x2="${X(Math.min(his, max))}" y2="${y + 20}" class="fc-his"/>`;
  out += text(60, y - 110, name, 'fc-caption', 'start');
  return `<g data-fc-ruler>${out}</g>`;
}

// ─────────────────────────────── place 3: the magnet board ───────────────────────────────

/** The training room's whiteboard over the whole scene, its thin grid. */
export const boardDecor = () => `<rect width="${W}" height="${H}" fill="#ece9e2"/>
  <rect x="14" y="14" width="${W - 28}" height="${H - 28}" rx="10" fill="#fbfcfe" stroke="#c9cfdb" stroke-width="6"/>
  <g stroke="#eef1f7" stroke-width="1">${Array.from({ length: 23 }, (_, i) => `<line x1="${20 + i * 40}" y1="20" x2="${20 + i * 40}" y2="${H - 20}"/>`).join('')}${Array.from({ length: 17 }, (_, i) => `<line x1="20" y1="${20 + i * 40}" x2="${W - 20}" y2="${20 + i * 40}"/>`).join('')}</g>`;

/** Where the calculation's magnets stand: the first number, the operation, the second number. */
export const ROW = { y: 150, a: 340, op: 520, b: 700 };
/** A unit card under a number magnet: 110 × 120, its top and its bottom (a plain unit sits over an invisible « 1 »). */
const CARD = { w: 110, h: 120, dy: 52 };
export const RESULT = { x: 620, y: 600 };
export const REST = { x: 340, y: 560 };
/** A token's centre: magnet `side` ('a' | 'b'), its 'top' or 'bot' row, its place `i` in that row of `n`. */
export const tokenAt = (side, row, i = 0, n = 1) => [
  round(ROW[side] + (i - (n - 1) / 2) * 52, 2),
  ROW.y + CARD.dy + (row === 'top' ? 34 : 92),
];

/** A number magnet with its unit card under it; `card`: { top: [units], bot: [units] }, `gone`: tokens cancelled. */
export function magnetSvg(side, number, card, { gone = [], live = false, flip = false } = {}) {
  const x = ROW[side];
  const y = ROW.y;
  let toks = '';
  for (const row of ['top', 'bot']) {
    const list = card[row];
    if (!list.length && row === 'top') toks += text(x, ROW.y + CARD.dy + 44, '1', 'fc-unit__one');
    list.forEach((u, i) => {
      const [tx, tyy] = tokenAt(side, row, i, list.length);
      const id = `${side}-${row}-${i}`;
      const off = gone.includes(id);
      toks += `<g class="fc-token ${off ? 'is-gone' : ''} ${live && !off ? 'is-live' : ''}" ${off ? '' : `data-fc-piece="${id}"`} transform="translate(${tx} ${tyy})"><rect x="-24" y="-22" width="48" height="44" rx="8"/>${text(0, 8, u, 'fc-token__t')}${off ? '<line x1="-22" y1="18" x2="22" y2="-18" class="fc-strike"/>' : ''}</g>`;
    });
  }
  return `<g data-fc-magnet="${side}">
    <rect x="${x - 75}" y="${y - 35}" width="150" height="70" rx="12" class="fc-magnet"/>${text(x, y + 12, number, 'fc-magnet__t')}
    <g class="fc-card ${flip ? 'is-flip' : ''}" ${flip ? `data-fc-flip="${side}"` : ''}>
      <rect x="${x - CARD.w / 2}" y="${y + CARD.dy}" width="${CARD.w}" height="${CARD.h}" rx="12" class="fc-card__bg"/>
      <line x1="${x - 40}" y1="${y + CARD.dy + 64}" x2="${x + 40}" y2="${y + CARD.dy + 64}" class="fc-card__bar"/>
      ${flip ? `<text class="fc-card__flip" x="${x + CARD.w / 2 - 4}" y="${y + CARD.dy + CARD.h + 22}" text-anchor="end">↻ retourner</text>` : ''}
    </g>${toks}
  </g>`;
}
/** The operation magnet (× or ÷). */
export const opSvg = (op, at = [ROW.op, ROW.y], id = '') =>
  `<g class="fc-op" ${id ? `data-fc-piece="${id}"` : ''} transform="translate(${at[0]} ${at[1]})"><rect x="-32" y="-32" width="64" height="64" rx="14"/>${text(0, 13, op, 'fc-op__t')}</g>`;
/** The result's tag « = … ? » and the slot for its unit; `unit`: the unit he set there, `n`: the number when known. */
export function resultSvg({ n = '…', unit = '', tone = '', live = false } = {}) {
  const { x, y } = RESULT;
  return `<g data-fc-result class="fc-result ${tone}">
    <rect x="${x - 180}" y="${y - 44}" width="340" height="88" rx="14" class="fc-result__card"/>
    ${text(x - 6, y + 12, `= ${n}`, 'fc-magnet__t', 'end')}
    <rect x="${x + 10}" y="${y - 30}" width="130" height="60" rx="10" class="fc-slot ${unit ? 'is-full' : ''} ${live ? 'is-live' : ''}" data-fc-slot="result"/>
    ${text(x + 75, y + 10, unit || '?', unit ? 'fc-token__t' : 'fc-slot__q')}
  </g>`;
}
/** A unit magnet of the tray (or the rest), a piece: « m/s », « 120 min ». */
export const unitMagnetSvg = (id, u, [x, y], cls = '') =>
  `<g class="fc-umag ${cls}" data-fc-piece="${id}" transform="translate(${x} ${y})"><rect x="-45" y="-26" width="90" height="52" rx="10"/>${text(0, 8, u, 'fc-token__t')}</g>`;
/** The tray of spare unit magnets on the board's left edge: [[id, unit]], one column. */
const TRAY = { x: 75, y0: 70, dy: 60 };
export const trayAt = (i) => [TRAY.x, TRAY.y0 + i * TRAY.dy];

// ─────────────────────────────── the opening question ───────────────────────────────

/** The truck's tank of 3 200 L, the lance and the 1 200 L it poured in 3 minutes — the question's numbers, nothing more. */
export const hookSvg = () => `<rect width="480" height="190" rx="14" fill="#f4f6fc"/>
  <rect x="24" y="40" width="190" height="110" rx="12" fill="${RED}"/><rect x="40" y="56" width="120" height="80" rx="8" fill="#fff"/>
  <rect x="40" y="70" width="120" height="66" rx="6" fill="${WATER}" opacity="0.8"/>
  <text x="100" y="110" text-anchor="middle" class="fc-num">3 200 L</text>
  <circle cx="60" cy="152" r="14" fill="#555c6b"/><circle cx="180" cy="152" r="14" fill="#555c6b"/>
  <path d="M214 110 C 270 110 280 70 330 70" fill="none" stroke="${BLUE}" stroke-width="7" stroke-linecap="round"/>
  <rect x="326" y="60" width="36" height="16" rx="5" fill="${INK}"/>
  <path d="M362 68 q40 10 46 60" fill="none" stroke="${WATER}" stroke-width="5" stroke-dasharray="6 5"/>
  <text x="360" y="40" text-anchor="middle" class="fc-caption">la lance</text>
  <text x="400" y="160" text-anchor="middle" class="fc-read">1 200 L en 3 min</text>`;
