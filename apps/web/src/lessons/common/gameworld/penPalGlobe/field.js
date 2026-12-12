/**
 * « Le globe des correspondants » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). Every globe
 * is EXACT: an orthographic drawing computed from the sphere (GAME_WORLD.md §0 A9). A point of latitude φ and longitude
 * λ (degrees, + = N / E), seen from longitude λ0 and elevation e, is drawn at
 *   x = R cos φ sin(λ − λ0),   y = R sin φ cos e − R cos φ cos(λ − λ0) sin e   (y up from the centre)
 * and is seen when cos φ cos(λ − λ0) cos e + sin φ sin e ≥ 0. Parallels, meridians and great circles are these points
 * joined — never an ellipse drawn by eye; the hidden half of a circle is dotted. The lands are Natural Earth's 110 m
 * outlines (`land110.js`, public domain), projected the same way. PALE decor (A2); the brand blue for the circles and
 * the handles, orange for HIS marks. Design: docs/reports/DESIGN_2D_SE_REPERER_SUR_UNE_SPHERE.md.
 *   le fil tendu          the CDI's « globe muet » (R = 20 cm at 14 px/cm), its drawn circles, two pins, the string,
 *                         Anouk's ribbon, two embroidery hoops on their hook;
 *   le méridien de laiton the médiathèque's desk globe (R = 15 cm at 18 px/cm) inside its graduated brass ring, the
 *                         towns as dots, a bead on the ring, the loupe;
 *   l'expo                the inflatable globe (R = 50 cm at 4,6 px/cm), its meridian arch on a graduated floor ring
 *                         and the parallel ring that slides on the arch; the pins.
 */
import { fr } from '../kit2d/num';
import { LAND } from './land110';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const SEA = '#e6f0fb';
const SAND = '#efe4c8';
const D = Math.PI / 180;

// ─────────────────────────────── the sphere (PURE) ───────────────────────────────

/** A number kept to 9 decimals. */
export const round = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d;
const r2 = (x) => Math.round(x * 100) / 100;
/** A number as a sentence writes it (« 17,9 »). */
export const txtN = (x, d = 1) => fr(x, d);
/** A longitude brought into (−180 ; 180]. */
export const wrap = (lon) => {
  const w = ((((lon + 180) % 360) + 360) % 360) - 180;
  return w === -180 ? 180 : round(w, 6);
};
/** The point of the unit sphere at (lat, lon). */
export const vec = (lat, lon) => [
  Math.cos(lat * D) * Math.cos(lon * D),
  Math.cos(lat * D) * Math.sin(lon * D),
  Math.sin(lat * D),
];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const scale = (a, k) => a.map((x) => x * k);
const add = (a, b) => a.map((x, i) => x + b[i]);
export const unit = (a) => scale(a, 1 / len(a));

/**
 * A point of space (in sphere radii: on the sphere, or off it — a hoop standing off) seen from a VIEW
 * { lon0, e, R, cx, cy } → { x, y, d }: the screen (y DOWN, the SVG's) and its depth (> 0: on Zéro's side).
 */
export function proj(p, v) {
  const c = Math.cos(v.lon0 * D);
  const s = Math.sin(v.lon0 * D);
  const X = p[0] * c + p[1] * s;
  const Y = -p[0] * s + p[1] * c;
  const Z = p[2];
  const ce = Math.cos(v.e * D);
  const se = Math.sin(v.e * D);
  return { x: v.cx + v.R * Y, y: v.cy - v.R * (Z * ce - X * se), d: X * ce + Z * se };
}
/** A point (lat, lon) of the sphere on the screen. */
export const at = (lat, lon, v) => proj(vec(lat, lon), v);
/** Is a point of space seen? On the sphere: its depth; off it: in front, or outside the sphere's disc. */
const seen = (q, v) => q.d >= -1e-9 || Math.hypot(q.x - v.cx, q.y - v.cy) > v.R * 1.0001;
/** The point of the sphere under a point of the screen (its visible side) → [lat, lon], or null outside the disc. */
export function unproj(x, y, v) {
  const Y = (x - v.cx) / v.R;
  const up = (v.cy - y) / v.R;
  const q = 1 - Y * Y - up * up;
  if (q < 0) return null;
  const d = Math.sqrt(q);
  const ce = Math.cos(v.e * D);
  const se = Math.sin(v.e * D);
  const X = d * ce - up * se;
  const Z = d * se + up * ce;
  return [Math.asin(Math.max(-1, Math.min(1, Z))) / D, wrap(v.lon0 + Math.atan2(Y, X) / D)];
}

// ── circles of space: { c (centre), n (unit normal), r } in sphere radii ──
export const parallelC = (lat) => ({ c: [0, 0, Math.sin(lat * D)], n: [0, 0, 1], r: Math.cos(lat * D) });
/** The meridian circle through longitude `lon` (and lon + 180). */
export const meridianC = (lon) => ({ c: [0, 0, 0], n: [-Math.sin(lon * D), Math.cos(lon * D), 0], r: 1 });
/** THE great circle through two points that are not opposite. */
export const greatC = (A, B) => ({ c: [0, 0, 0], n: unit(cross(A, B)), r: 1 });
/** The circle of angular radius `rho` (degrees) round the point P (a compass-string's circle). */
export const capC = (P, rho) => ({ c: scale(P, Math.cos(rho * D)), n: P, r: Math.sin(rho * D) });
/** A circle of the sphere is GREAT when its centre is the sphere's: its radius is then the sphere's. */
export const isGreat = (C) => len(C.c) < 1e-9 && Math.abs(C.r - 1) < 1e-9;

/** Two unit vectors that span a circle's plane. */
function basis(n) {
  const t = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const u = unit(cross(n, t));
  return [u, cross(n, u)];
}
/** `steps` points of a circle of space, in order. */
export function circlePts(C, steps = 240) {
  const [u, w] = basis(C.n);
  const out = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = (2 * Math.PI * i) / steps;
    out.push(add(C.c, add(scale(u, C.r * Math.cos(t)), scale(w, C.r * Math.sin(t)))));
  }
  return out;
}
/** The arc of a great circle from A to B (the short one), `steps` points. */
export function arcPts(A, B, steps = 80) {
  const o = Math.acos(Math.max(-1, Math.min(1, dot(A, B))));
  if (o < 1e-9) return [A, B];
  const out = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    out.push(add(scale(A, Math.sin((1 - t) * o) / Math.sin(o)), scale(B, Math.sin(t * o) / Math.sin(o))));
  }
  return out;
}
/** The arc of the parallel at `lat` from lon a to lon b (eastwards when b > a). */
export const parallelArcPts = (lat, a, b, steps = 80) =>
  Array.from({ length: steps + 1 }, (_, i) => vec(lat, a + ((b - a) * i) / steps));

/** Points of space → two SVG paths: what is seen (`solid`) and what is behind the sphere (`dotted`). */
function curve(points, v) {
  let solid = '';
  let dotted = '';
  let was = null;
  for (const p of points) {
    const q = proj(p, v);
    const s = seen(q, v);
    const xy = `${r2(q.x)} ${r2(q.y)}`;
    if (s) solid += `${was === true ? 'L' : 'M'}${xy}`;
    else dotted += `${was === false ? 'L' : 'M'}${xy}`;
    was = s;
  }
  return { solid, dotted };
}
/** A curve drawn: its seen part solid, its hidden part dotted (`cls` for both, `--back` for the dotted). */
export const curveSvg = (points, v, cls, extra = '') => {
  const { solid, dotted } = curve(points, v);
  return `${dotted ? `<path class="${cls} ${cls}--back" d="${dotted}"${extra}/>` : ''}${solid ? `<path class="${cls}" d="${solid}"${extra}/>` : ''}`;
};

// ── lengths on a sphere of radius R ──
/** The length of the short great-circle arc from A to B. */
export const arcLen = (R, A, B) => R * Math.acos(Math.max(-1, Math.min(1, dot(A, B))));
/** The length along the parallel at `lat` over `dLon` degrees. */
export const parallelLen = (R, lat, dLon) => R * Math.cos(lat * D) * Math.abs(dLon) * D;

/**
 * A HOOP of radius `hr` (sphere radii) laid on a circle C of the sphere: it FITS when its radius is the circle's; a
 * bigger hoop STANDS OFF the globe (a ring of air, in the circle's plane); a smaller one does not pass: it slides down
 * the globe and rests where the sphere is as wide as it (`rest`, its plane `√(1 − hr²)` from the centre).
 */
export function hoopOn(hr, C) {
  if (Math.abs(hr - C.r) < 1e-6) return { fit: 'fits', circle: C };
  if (hr > C.r) return { fit: 'off', circle: { c: C.c, n: C.n, r: hr } };
  const n = C.n[2] < -1e-9 || (Math.abs(C.n[2]) < 1e-9 && C.n[0] < 0) ? scale(C.n, -1) : C.n;
  const side = dot(C.c, n) < -1e-9 ? -1 : 1;
  return { fit: 'small', circle: { c: scale(n, side * Math.sqrt(1 - hr * hr)), n, r: hr } };
}

// ── coordinates said and written ──
/** « 21° S », « 55° E », « 0° » — O is the French « Ouest ». */
export const latText = (lat) => (lat === 0 ? '0°' : `${Math.abs(lat)}° ${lat < 0 ? 'S' : 'N'}`);
export const lonText = (lon) =>
  lon === 0 || lon === 180 ? `${Math.abs(lon)}°` : `${Math.abs(lon)}° ${lon < 0 ? 'O' : 'E'}`;
const latTex = (lat) => `${Math.abs(lat)}^\\circ${lat === 0 ? '' : `\\,\\text{${lat < 0 ? 'S' : 'N'}}`}`;
const lonTex = (lon) => `${Math.abs(lon)}^\\circ${lon === 0 || lon === 180 ? '' : `\\,\\text{${lon < 0 ? 'O' : 'E'}}`}`;
/** « $(21^\circ\,\text{S} ; 55^\circ\,\text{E})$ » */
export const coordTex = (lat, lon) => `$(${latTex(lat)} ; ${lonTex(lon)})$`;
/** Longitudes between two meridians, counted the short way (across 180° when it is shorter). */
export const lonGap = (a, b) => {
  const g = Math.abs(a - b) % 360;
  return g > 180 ? 360 - g : g;
};

// ── the lands ──
/** The lands seen from a view: each outline projected; a point on the far side is laid on the disc's edge. */
function landPath(v) {
  let d = '';
  for (const ring of LAND) {
    let any = false;
    let part = '';
    for (let i = 0; i < ring.length; i += 2) {
      const q = at(ring[i + 1], ring[i], v);
      let { x, y } = q;
      if (q.d < 0) {
        const k = v.R / Math.hypot(x - v.cx, y - v.cy || 1e-9);
        x = v.cx + (x - v.cx) * k;
        y = v.cy + (y - v.cy) * k;
      } else any = true;
      part += `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`;
    }
    if (any) d += `${part}Z`;
  }
  return d;
}
/** Is (lat, lon) inside one of the lands' outlines? (crossing count, PURE) */
export function onLand(lat, lon) {
  return LAND.some((r) => {
    let c = false;
    const n = r.length / 2;
    for (let i = 0, j = n - 1; i < n; j = i, i += 1) {
      const [xi, yi, xj, yj] = [r[2 * i], r[2 * i + 1], r[2 * j], r[2 * j + 1]];
      if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  });
}

// ─────────────────────────────── a globe drawn ───────────────────────────────

/** The sphere's disc, its lands (`land`), its faint lattice every 30° (`grid`), the equator and Greenwich bold (`bold`). */
export function globeSvg(v, { land = true, grid = false, bold = false, fill = SEA } = {}) {
  let s = `<circle cx="${v.cx}" cy="${v.cy}" r="${v.R}" fill="${fill}"/>`;
  if (land) s += `<path class="gb-land" d="${landPath(v)}" fill="${SAND}"/>`;
  if (grid) {
    for (const lat of [-60, -30, 30, 60]) s += curveSvg(circlePts(parallelC(lat), 160), v, 'gb-grid');
    for (let lon = 30; lon < 180; lon += 30) s += curveSvg(circlePts(meridianC(lon), 160), v, 'gb-grid');
  }
  if (bold) {
    s += curveSvg(circlePts(parallelC(0), 240), v, 'gb-equator');
    s += curveSvg(meridianHalf(0), v, 'gb-greenwich');
  }
  return `${s}<circle cx="${v.cx}" cy="${v.cy}" r="${v.R}" fill="none" class="gb-limb"/>`;
}
/** The half-meridian of longitude `lon`, pole to pole. */
const meridianHalf = (lon, steps = 120) =>
  Array.from({ length: steps + 1 }, (_, i) => vec(90 - (180 * i) / steps, lon));

/** A pin stuck in the globe at (lat, lon): its head, a letter; hidden when on the far side. */
export function pinSvg(lat, lon, v, { color = '#e0483e', label = '', id = '', cls = '' } = {}) {
  const q = at(lat, lon, v);
  if (q.d < 0) return '';
  return `<g class="gb-pin ${cls}" ${id ? `data-gb-pin="${id}"` : ''} transform="translate(${r2(q.x)} ${r2(q.y)})">
    <line x1="0" y1="0" x2="7" y2="-22" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="8" cy="-24" r="9" fill="${color}" stroke="${INK}" stroke-width="2"/>
    ${label ? `<text x="22" y="-26" class="gb-pin__t">${label}</text>` : ''}</g>`;
}
/** A town's dot and its name. */
export function townSvg(lat, lon, v, { name = '', hidden = false, cls = '' } = {}) {
  const q = at(lat, lon, v);
  if (q.d < 0) return '';
  return `<g class="gb-town ${cls}"><circle cx="${r2(q.x)}" cy="${r2(q.y)}" r="6"/>${
    name && !hidden
      ? `<text x="${r2(q.x - 12)}" y="${r2(q.y - 8)}" text-anchor="end" class="gb-town__t">${name}</text>`
      : hidden
        ? `<rect x="${r2(q.x - 56)}" y="${r2(q.y - 26)}" width="44" height="22" rx="6" class="gb-tab"/><text x="${r2(q.x - 34)}" y="${r2(q.y - 10)}" text-anchor="middle" class="gb-town__t">?</text>`
        : ''
  }</g>`;
}

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
/** Zéro on foot, feet on (x, y), 150 px at scale 1: the robot with an envelope under his arm. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-gb-zero><g class="gb-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <rect x="6" y="14" width="48" height="38" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <line x1="30" y1="14" x2="30" y2="2" stroke="${INK}" stroke-width="3"/><circle cx="30" cy="2" r="5" fill="${BLUE}"/>
      <rect x="12" y="25" width="36" height="17" rx="8" fill="${INK}"/>
      <rect x="18" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="${BLUE}" stroke="${INK}" stroke-width="3.5"/>
      <rect x="40" y="72" width="26" height="18" rx="2" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
      <path d="M40 72l13 10l13 -10" fill="none" stroke="${INK}" stroke-width="2"/>
      <path d="M6 74q-12 10 -8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

const personSvg = (x, y, { name = '', top = '#5b74b5', hair = '#4a2f22', skin = '#e7b48f', s = 0.8 } = {}) =>
  `<g transform="translate(${x} ${y})" data-gb-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#4a5a86" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="gb-name">${name}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  'Mme Kervella': { top: '#7a5c99', hair: '#3a2a22', skin: '#e2a98a' },
  'M. Dufresne': { top: '#55704f', hair: '#9a9a9a', skin: '#f0c6a4' },
  Anouk: { top: '#d0704a', hair: '#a5672d' },
  Sohan: { top: '#3f7f8f', hair: '#1f1a1a', skin: '#c99672' },
  Basile: { top: '#8a6b3a', hair: '#8a5a2b', skin: '#f0c6a4' },
};
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.8) => personSvg(x, y, { name, ...LOOK[name], s });

const text = (x, y, s, cls = 'gb-num', anchor = 'middle') =>
  `<text class="${cls}" x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}">${s}</text>`;

/** A room's pale wall and floor; `floor`: where the floor starts. */
const roomDecor = (floor = 640, wall = '#f5f1ea') => `<rect width="${W}" height="${H}" fill="${wall}"/>
  <rect x="0" y="${floor}" width="${W}" height="${H - floor}" fill="#e9e1d3"/>
  <line x1="0" y1="${floor}" x2="${W}" y2="${floor}" stroke="#d8cdb9" stroke-width="3"/>`;

// ─────────────────────────────── place 1: the taut string ───────────────────────────────

/** The CDI's « globe muet »: R = 20 cm drawn at 14 px a cm, seen from longitude 60°, 25° above the equator. */
const CM1 = 14;
export const V1 = { lon0: 60, e: 25, R: 20 * CM1, cx: 560, cy: 372 };
export const SPHERE1 = 20;
/** The two pins on the 60° N parallel, 120° apart. */
export const PIN_A = [60, 0];
export const PIN_B = [60, 120];
/** The hoops (diameters in cm) and where they hang, seen edge-on, on the hook at the right. */
export const HOOPS = { big: { d: 40, x: 880, y: 372 }, small: { d: 20, x: 930, y: 300 } };
/** The drawn circles of the globe muet: their id → the circle. */
export const CIRCLES1 = {
  equateur: parallelC(0),
  tableau: meridianC(0),
  n60: parallelC(60),
  s60: parallelC(-60),
};
/** The point of a circle nearest Zéro (where a hoop is dropped onto it), on the screen. */
export function padOf(C, v) {
  let best = null;
  for (const p of circlePts(C, 360)) {
    const q = proj(p, v);
    if (!best || q.d > best.d) best = q;
  }
  return [r2(best.x), r2(best.y)];
}
/** The library's room: a pale wall with shelves, a window. */
export const cdiDecor = () => `${roomDecor(650)}
  <g fill="#ebe3d4">${[40, 760].map((x) => `<rect x="${x}" y="90" width="150" height="380" rx="6"/>`).join('')}</g>
  <g stroke="#d9cdb6" stroke-width="3">${[40, 760].flatMap((x) => [0, 1, 2, 3].map((k) => `<line x1="${x}" y1="${170 + k * 90}" x2="${x + 150}" y2="${170 + k * 90}"/>`)).join('')}</g>
  <g>${[40, 760].flatMap((x) => [0, 1, 2, 3].flatMap((k) => [0, 1, 2, 3, 4, 5].map((b) => `<rect x="${x + 10 + b * 22}" y="${118 + k * 90}" width="16" height="50" rx="2" fill="${['#e8d7c4', '#d9e1ef', '#e6e0cf', '#dde8d9'][(b + k) % 4]}"/>`))).join('')}</g>
  <rect x="455" y="652" width="210" height="18" rx="6" fill="#d6c3a4"/><rect x="520" y="640" width="80" height="16" rx="4" fill="#c9b28c"/>`;
/** A hoop on its hook, seen edge-on (a tall thin ellipse), its tag. */
export function hoopHungSvg(id, { lifted = false } = {}) {
  const h = HOOPS[id];
  const ry = (h.d / 2) * CM1;
  return `<g class="gb-hoop gb-hoop--${id}${lifted ? ' is-lifted' : ''}" data-gb-piece="hoop-${id}">
    <ellipse cx="${h.x}" cy="${h.y}" rx="${id === 'big' ? 22 : 14}" ry="${ry}" class="gb-hoop__ring"/>
    <rect x="${h.x - 34}" y="${h.y - 16}" width="68" height="32" fill="transparent"/>
    <rect x="${h.x - 30}" y="${h.y - 14}" width="60" height="28" rx="7" class="gb-tag"/>
    <text x="${h.x}" y="${h.y + 6}" text-anchor="middle" class="gb-tag__t">${h.d} cm</text></g>`;
}
/** The hoop in his hand (a small ring and its tag), at (x, y). */
export const hoopHandSvg = (id, x, y) =>
  `<g class="gb-hoop gb-hoop--${id}" transform="translate(${r2(x)} ${r2(y)})"><circle r="${id === 'big' ? 34 : 22}" class="gb-hoop__ring"/><text y="6" text-anchor="middle" class="gb-tag__t">${HOOPS[id].d} cm</text></g>`;

// ─────────────────────────────── place 2: the brass meridian ───────────────────────────────

/** The desk globe: R = 15 cm at 18 px a cm, 15° above the equator; the brass ring is the meridian in FRONT (λ0). */
const CM2 = 18;
export const V2 = { e: 15, R: 15 * CM2, cx: 470, cy: 350 };
export const view2 = (lon0) => ({ ...V2, lon0 });
/** One degree of the ring, in px, at the front. */
const degPx = (R) => R * D;
/** The ring's point at latitude `lat` (y down) — under the ring, x is the centre's. */
export const ringY = (lat, v = V2) => r2(v.cy - v.R * Math.sin((lat - v.e) * D));
/** The latitude of a point of the ring at screen height y (the bead, the loupe). */
export const latAtRing = (y, v = V2) => Math.asin(Math.max(-1, Math.min(1, (v.cy - y) / v.R))) / D + v.e;

/** The brass ring in front, graduated: a mark each degree, a number each 10, `lit` the degrees lit from the equator. */
export function ringSvg(v, { lit = null } = {}) {
  let s = `<path class="gb-brass" d="M${v.cx} ${ringY(90, v) - 12}L${v.cx} ${v.cy + v.R}"/>`;
  for (let lat = -74; lat <= 90; lat += 1) {
    const y = ringY(lat, v);
    const on = lit !== null && ((lit >= 0 && lat >= 0 && lat <= lit) || (lit < 0 && lat <= 0 && lat >= lit));
    const long = lat % 10 === 0;
    s += `<line class="gb-mark${on ? ' is-on' : ''}" x1="${v.cx - (long ? 11 : 6)}" y1="${y}" x2="${v.cx + (long ? 11 : 6)}" y2="${y}"/>`;
    if (long && lat > -70) s += text(v.cx + 18, y + 6, Math.abs(lat), `gb-ringnum${on ? ' is-on' : ''}`, 'start');
  }
  return s;
}
/** The equator's graduation: a number every 10° from Greenwich, E and O, on the side facing Zéro. */
export function equatorMarks(v) {
  let s = '';
  for (let lon = -170; lon <= 180; lon += 10) {
    const q = at(0, lon, v);
    // only the numbers facing Zéro: near the globe's edge they would crowd
    if (q.d < 0.62) continue;
    s += `<line class="gb-mark" x1="${r2(q.x)}" y1="${r2(q.y - 7)}" x2="${r2(q.x)}" y2="${r2(q.y + 7)}"/>`;
    s += text(
      q.x,
      q.y + 26,
      lon === 0 ? '0' : `${Math.abs(lon)}${lon < 0 ? ' O' : lon === 180 ? '' : ' E'}`,
      'gb-eqnum',
    );
  }
  for (let lon = -179; lon <= 180; lon += 1) {
    if (lon % 10 === 0) continue;
    const q = at(0, lon, v);
    if (q.d < 0.25) continue;
    s += `<line class="gb-mark gb-mark--fine" x1="${r2(q.x)}" y1="${r2(q.y - 4)}" x2="${r2(q.x)}" y2="${r2(q.y + 4)}"/>`;
  }
  return s;
}
/** The loupe ×4: a round window showing the marks of the ring (or the equator) around `center`, each degree numbered. */
export function loupeSvg(x, y, center, { what = 'ring', id = 'loupe', k = 4, R = V2.R } = {}) {
  const step = degPx(R) * k;
  let s = `<g class="gb-loupe" data-gb-handle="${id}" transform="translate(${r2(x)} ${r2(y)})"><circle r="64" class="gb-loupe__glass"/>`;
  s += `<clipPath id="gb-clip-${id}"><circle r="60"/></clipPath><g clip-path="url(#gb-clip-${id})">`;
  const c = Math.round(center);
  for (let k2 = -4; k2 <= 4; k2 += 1) {
    const deg = c + k2;
    const off = (deg - center) * step;
    if (what === 'ring')
      s += `<line class="gb-mark" x1="-14" y1="${r2(-off)}" x2="14" y2="${r2(-off)}"/>${text(20, -off + 6, Math.abs(deg), 'gb-loupe__n', 'start')}`;
    // along the equator the numbers stand side by side: one in two, the marks each degree
    else
      s += `<line class="gb-mark" x1="${r2(off)}" y1="-14" x2="${r2(off)}" y2="14"/>${deg % 2 === 0 ? text(off, 36, Math.abs(deg), 'gb-loupe__n') : ''}`;
  }
  s += `</g><line x1="${what === 'ring' ? -40 : 0}" y1="${what === 'ring' ? 0 : -40}" x2="${what === 'ring' ? 40 : 0}" y2="${what === 'ring' ? 0 : 40}" class="gb-loupe__hair"/>`;
  return `${s}<circle r="64" class="gb-loupe__rim"/><rect x="40" y="40" width="16" height="44" rx="6" transform="rotate(-45 48 62)" class="gb-loupe__handle"/></g>`;
}
/** The map room: a pale wall, a long map cabinet, the window. */
export const roomDecor2 = () => `${roomDecor(640, '#f3f1ec')}
  <rect x="40" y="70" width="200" height="140" rx="8" fill="#e4ecf4"/><line x1="140" y1="70" x2="140" y2="210" stroke="#d3dce8" stroke-width="4"/>
  <rect x="760" y="420" width="180" height="220" rx="8" fill="#e9dfcd"/>
  ${[0, 1, 2, 3].map((k) => `<rect x="772" y="${434 + k * 50}" width="156" height="40" rx="4" fill="#efe7d8"/><rect x="835" y="${450 + k * 50}" width="30" height="7" rx="3" fill="#cdb894"/>`).join('')}
  <path d="M${V2.cx - 120} 640l40 -36h160l40 36z" fill="#d6c3a4"/>`;

// ─────────────────────────────── place 3: the exhibition ───────────────────────────────

/** The inflatable globe: R = 50 cm at 4,6 px a cm; the view follows the arch (its longitude is λ0). */
const CM3 = 4.6;
export const V3 = { e: 15, R: 50 * CM3, cx: 500, cy: 300 };
export const view3 = (lon0) => ({ ...V3, lon0 });
/** The floor ring under the globe: its height and radius (sphere radii). */
export const FLOOR = { z: -1.12, r: 1.22 };
const floorPt = (lon) => [FLOOR.r * Math.cos(lon * D), FLOOR.r * Math.sin(lon * D), FLOOR.z];
/** The floor ring drawn, graduated every 10° (E and O from Greenwich's 0, « 180 » labelled); `from`: the marks lit from that longitude to the arch, the short way. */
export function floorSvg(v, { from = null } = {}) {
  const pts = Array.from({ length: 241 }, (_, i) => floorPt((360 * i) / 240));
  let s = curveSvg(pts, v, 'gb-floor');
  for (let lon = -170; lon <= 180; lon += 10) {
    const q = proj(floorPt(lon), v);
    if (q.d < 0.2) continue;
    const lit = from !== null && between(lon, from, v.lon0);
    s += `<line class="gb-mark${lit ? ' is-on' : ''}" x1="${r2(q.x)}" y1="${r2(q.y - 6)}" x2="${r2(q.x)}" y2="${r2(q.y + 6)}"/>`;
    s += text(
      q.x,
      q.y + 26,
      lon === 0 ? '0' : lon === 180 ? '180' : `${Math.abs(lon)} ${lon < 0 ? 'O' : 'E'}`,
      `gb-eqnum${lit ? ' is-on' : ''}`,
    );
  }
  return s;
}
/** Is `lon` on the short way from a to b? */
export const between = (lon, a, b) => lonGap(a, lon) + lonGap(lon, b) <= lonGap(a, b) + 1e-6;
/** The meridian arch (a little bigger than the globe) at the front, its foot on the floor ring. */
export function archSvg(v) {
  const top = proj(scale(vec(90, v.lon0), 1.06), v);
  const foot = proj(floorPt(v.lon0), v);
  return `<g data-gb-handle="arch" class="gb-arch"><path class="gb-brass gb-brass--arch" d="M${r2(top.x)} ${r2(top.y)}L${r2(foot.x)} ${r2(foot.y)}"/>
    <rect x="${r2(foot.x - 26)}" y="${r2(foot.y - 22)}" width="52" height="44" rx="12" class="gb-foot"/>
    <path d="M${r2(foot.x - 16)} ${r2(foot.y)}h32M${r2(foot.x - 16)} ${r2(foot.y)}l7 -6M${r2(foot.x - 16)} ${r2(foot.y)}l7 6M${r2(foot.x + 16)} ${r2(foot.y)}l-7 -6M${r2(foot.x + 16)} ${r2(foot.y)}l-7 6" class="gb-foot__arrows"/></g>`;
}
/** The parallel ring at `lat` (its seen half bold, its hidden half dotted) and its grip on the arch. */
export function ringSlideSvg(lat, v) {
  const c = curveSvg(circlePts(parallelC(lat), 200), v, 'gb-ring');
  const g = at(lat, v.lon0, v);
  return `${c}<g data-gb-handle="ring" class="gb-ringgrip" transform="translate(${r2(g.x)} ${r2(g.y)})"><rect x="-26" y="-22" width="52" height="44" rx="12"/><path d="M0 -14v28M0 -14l-6 7M0 -14l6 7M0 14l-6 -7M0 14l6 -7" class="gb-foot__arrows"/></g>`;
}
/** The arch's own graduation along the front meridian (0 at the equator, 90 at the poles, N and S). */
export function archMarks(v) {
  let s = '';
  for (let lat = -60; lat <= 90; lat += 10) {
    const q = proj(scale(vec(lat, v.lon0), 1.06), v);
    s += `<line class="gb-mark" x1="${r2(q.x - 8)}" y1="${r2(q.y)}" x2="${r2(q.x + 8)}" y2="${r2(q.y)}"/>`;
    s += text(q.x - 14, q.y + 6, lat === 0 ? '0' : `${Math.abs(lat)} ${lat < 0 ? 'S' : 'N'}`, 'gb-ringnum', 'end');
  }
  return s;
}
/** The exhibition hall: photo panels on a pale wall. */
export const hallDecor = () => `${roomDecor(470, '#f6f3ee')}
  ${[30, 820].map((x) => `<rect x="${x}" y="80" width="120" height="380" rx="8" fill="#ece5d8"/>${[0, 1, 2].map((k) => `<rect x="${x + 18}" y="${100 + k * 120}" width="84" height="66" rx="4" fill="#dfe7f1"/><rect x="${x + 18}" y="${172 + k * 120}" width="84" height="10" rx="3" fill="#e2d6c0"/>`).join('')}`).join('')}`;

/** The opening question's picture: a small globe seen from 40° E, 10° above the equator, three pins A, B, C. */
const HOOK_VIEW = { lon0: 40, e: 10, R: 90, cx: 130, cy: 100 };
export const HOOK_PINS = { A: [-21, 55], B: [21, 55], C: [-55, 21] };
export function hookSvg() {
  const v = HOOK_VIEW;
  let s = `<rect width="440" height="200" rx="14" fill="#f4f6fc"/>${globeSvg(v, { bold: true })}`;
  for (const [k, [la, lo]] of Object.entries(HOOK_PINS)) s += pinSvg(la, lo, v, { label: k, color: BLUE });
  s += `<rect x="250" y="40" width="170" height="120" rx="10" fill="#fff" stroke="#c9d4f2" stroke-width="2"/>
    <text x="335" y="78" text-anchor="middle" class="gb-caption">la lettre d’Anouk</text>
    <text x="335" y="112" text-anchor="middle" class="gb-read">21° S et 55° E</text>
    <text x="335" y="142" text-anchor="middle" class="gb-caption gb-caption--small">équateur, Greenwich</text>`;
  return s;
}
