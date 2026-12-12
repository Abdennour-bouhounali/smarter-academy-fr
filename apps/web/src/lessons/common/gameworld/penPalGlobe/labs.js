/**
 * « Le globe des correspondants » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind (`{ kind,
 * first }`, the story's): 'grand' — a sphere seen from the side and the plane of a circle cut on it, slid from the
 * centre or tilted: a great circle when the plane holds the centre; 'coord' — a point dragged on a globe, its latitude
 * lit along its meridian from the equator, its longitude along the equator from Greenwich; 'placer' — a parallel and a
 * meridian set by their numbers, the pin at their crossing, N / S and E / O flipped. A bench only shows: it never marks
 * him. Every drawing is the exact orthographic one of `field.js`.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import {
  circlePts,
  coordTex,
  curveSvg,
  globeSvg,
  latText,
  lonText,
  meridianC,
  parallelArcPts,
  parallelC,
  pinSvg,
  round,
  txtN,
  unproj,
  vec,
  wrap,
} from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';
const INK = '#16203d';
const D = Math.PI / 180;

// ───────────────────────── 'grand': the plane of a circle, slid or tilted ─────────────────────────

const SIDE = { cx: 230, cy: 185, k: 3.6 };

function grandBench() {
  return {
    tag: 'Glisse le plan du cercle, ou incline-le',
    first: { R: 20, d: 0, tilt: 0 },
    vars: [
      { id: 'R', before: 'rayon de la sphère', after: 'cm', min: 5, max: 40, size: 2, hook: 'data-gb-lab-r' },
      {
        id: 'd',
        before: 'plan à',
        after: 'cm du centre',
        min: 0,
        max: (v) => v.R - 1,
        digits: 1,
        size: 4,
        hook: 'data-gb-lab-d',
      },
    ],
    cases: [
      { label: 'l’équateur', set: { R: 20, d: 0, tilt: 0 } },
      { label: 'un méridien', set: { R: 20, d: 0, tilt: 90 } },
      { label: 'piège : le parallèle 60° N', set: { R: 20, d: 17.3, tilt: 0 } },
      { label: 'le fil tendu', set: { R: 20, d: 0, tilt: 40 } },
    ],
    quests: [
      {
        ask: 'Fais un grand cercle qui n’est ni l’équateur ni un méridien.',
        ok: (v) => v.d === 0 && v.tilt % 90 !== 0,
      },
      {
        ask: 'Sur une sphère de 13 cm, fais un cercle de 5 cm de rayon.',
        ok: (v) => v.R === 13 && Math.abs(Math.sqrt(v.R ** 2 - v.d ** 2) - 5) < 0.05,
      },
    ],
    settle: (v) => ({ R: clamp(Math.round(v.R), 5, 40), d: clamp(round(v.d, 1), 0, v.R - 1) }),
    view: VIEW,
    drag: {
      // the plane slid along its normal: his hand's height above the centre, in cm
      plane: ([x, y], v) => {
        const a = v.tilt * D;
        const along = ((x - SIDE.cx) * Math.sin(a) - (y - SIDE.cy) * Math.cos(a)) / SIDE.k / (40 / v.R / 2);
        return { d: clamp(round(Math.abs(along), 1), 0, v.R - 1) };
      },
    },
    press: { tilt: (v) => ({ tilt: [0, 40, 90].at(([0, 40, 90].indexOf(v.tilt) + 1) % 3) }) },
    draw: (v) => {
      const k = (SIDE.k * 40) / v.R / 2; // the sphere always drawn 144 px across
      const Rp = v.R * k;
      const r = Math.sqrt(v.R ** 2 - v.d ** 2);
      const a = v.tilt * D;
      // the plane's normal on the screen (up when the tilt is 0)
      const n = [Math.sin(a), -Math.cos(a)];
      const t = [Math.cos(a), Math.sin(a)];
      const c = [SIDE.cx + n[0] * v.d * k, SIDE.cy + n[1] * v.d * k];
      const e1 = [c[0] - t[0] * r * k, c[1] - t[1] * r * k];
      const e2 = [c[0] + t[0] * r * k, c[1] + t[1] * r * k];
      const great = v.d === 0;
      let svg = `<circle cx="${SIDE.cx}" cy="${SIDE.cy}" r="${round(Rp, 2)}" fill="#e6f0fb" stroke="${INK}" stroke-width="2"/>`;
      svg += `<circle cx="${SIDE.cx}" cy="${SIDE.cy}" r="4" fill="${INK}"/>${textSvg(SIDE.cx - 12, SIDE.cy + 20, 'O', { size: 16 })}`;
      // the circle cut, seen edge-on: a chord; its centre
      svg += `<line x1="${round(e1[0], 2)}" y1="${round(e1[1], 2)}" x2="${round(e2[0], 2)}" y2="${round(e2[1], 2)}" stroke="${great ? BLUE : ORANGE}" stroke-width="6" stroke-linecap="round"/>`;
      svg += `<circle cx="${round(c[0], 2)}" cy="${round(c[1], 2)}" r="5" fill="${great ? BLUE : ORANGE}"/>`;
      if (!great)
        svg += `<line x1="${SIDE.cx}" y1="${SIDE.cy}" x2="${round(c[0], 2)}" y2="${round(c[1], 2)}" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/>`;
      svg += gripSvg('plane', round(e2[0] + t[0] * 26, 2), round(e2[1] + t[1] * 26, 2), 'y');
      svg += `<g data-press="tilt" transform="translate(470 290)"><rect width="220" height="46" rx="12" fill="${BLUE}"/>${textSvg(110, 30, 'Incliner le plan ↻', { size: 16, cls: 'is-white' })}</g>`;
      svg += textSvg(580, 90, `rayon de la sphère : ${v.R} cm`, { size: 18 });
      svg += textSvg(580, 130, `rayon du cercle : ${great ? v.R : `≈ ${txtN(round(r, 1))}`} cm`, { size: 18 });
      svg += textSvg(580, 170, great ? 'centre du cercle : O' : `centre à ${txtN(v.d)} cm de O`, { size: 18 });
      svg += textSvg(580, 210, v.tilt ? `plan incliné de ${v.tilt}°` : 'plan horizontal', { size: 18 });
      const lines = great
        ? ['Le plan passe par O : le cercle a le centre et le rayon de la sphère.', 'C’est un grand cercle.']
        : [`Le centre du cercle est à ${txtN(v.d)} cm de O : son rayon est plus petit.`, 'C’est un petit cercle.'];
      return {
        formula: great
          ? `$r = R = ${v.R} \\text{ cm}$`
          : `$r \\approx ${txtN(round(r, 1)).replace(',', '{,}')} \\text{ cm} < ${v.R} \\text{ cm}$`,
        tone: great ? 'ok' : 'no',
        svg,
        lines,
      };
    },
  };
}

// ───────────────────────── 'coord': a point dragged on the globe ─────────────────────────

const G = { R: 150, cx: 210, cy: 190, e: 15 };
const viewOf = (lon) => ({ ...G, lon0: wrap(Math.round(lon * 0.6)) });

function coordBench([lat0 = 5, lon0 = -52] = []) {
  return {
    tag: 'Glisse le point sur le globe, ou tape ses nombres',
    first: { lat: lat0, lon: lon0 },
    vars: [
      { id: 'lat', before: 'latitude', after: '°', min: -90, max: 90, size: 3, hook: 'data-gb-lab-lat' },
      { id: 'lon', before: 'longitude', after: '°', min: -180, max: 180, size: 4, hook: 'data-gb-lab-lon' },
    ],
    cases: [
      { label: 'Cayenne', set: { lat: 5, lon: -52 } },
      { label: 'Kinshasa', set: { lat: -4, lon: 15 } },
      { label: 'piège : $(0^\\circ ; 0^\\circ)$', set: { lat: 0, lon: 0 } },
      { label: 'le pôle Nord', set: { lat: 90, lon: 0 } },
    ],
    quests: [
      { ask: 'Place un point de l’hémisphère sud, à l’ouest de Greenwich.', ok: (v) => v.lat < 0 && v.lon < 0 },
      {
        ask: 'Place un point à 30° de l’équateur et à 100° de Greenwich.',
        ok: (v) => Math.abs(v.lat) === 30 && Math.abs(v.lon) === 100,
      },
    ],
    settle: (v) => ({ lat: clamp(Math.round(v.lat), -90, 90), lon: wrap(Math.round(v.lon)) }),
    view: VIEW,
    drag: {
      point: ([x, y], v) => {
        const ll = unproj(x, y, viewOf(v.lon));
        return ll ? { lat: Math.round(ll[0]), lon: Math.round(ll[1]) } : {};
      },
    },
    draw: (v) => {
      const vv = viewOf(v.lon);
      let svg = globeSvg(vv, { bold: true, grid: true });
      // the longitude, along the equator from Greenwich; the latitude, along the meridian from the equator
      svg += curveSvg(parallelArcPts(0, 0, v.lon), vv, 'gb-lablon');
      svg += curveSvg(
        Array.from({ length: 61 }, (_, i) => vec((v.lat * i) / 60, v.lon)),
        vv,
        'gb-lablat',
      );
      svg += pinSvg(v.lat, v.lon, vv, { color: ORANGE });
      const q = vv;
      svg += `<g data-drag="point"><circle cx="${q.cx}" cy="${q.cy}" r="${q.R}" fill="transparent"/></g>`;
      svg += textSvg(560, 110, `latitude : ${latText(v.lat)}`, { size: 20 });
      svg += textSvg(560, 150, `longitude : ${lonText(v.lon)}`, { size: 20 });
      const lines = [
        v.lat === 0
          ? 'Sur l’équateur : latitude 0°.'
          : `${Math.abs(v.lat)}° ${v.lat < 0 ? 'au sud' : 'au nord'} de l’équateur, le long de son méridien.`,
        v.lon === 0
          ? 'Sur le méridien de Greenwich : longitude 0°.'
          : `Son méridien est à ${Math.abs(v.lon)}° ${v.lon < 0 ? 'à l’ouest' : 'à l’est'} de Greenwich.`,
      ];
      if (v.lat === 0 && v.lon === 0) lines.push('Ce point est en mer : ce n’est pas Greenwich, qui est à 51° N.');
      return { formula: coordTex(v.lat, v.lon), tone: 'ok', svg, lines };
    },
  };
}

// ───────────────────────── 'placer': a parallel, a meridian, their crossing ─────────────────────────

function placerBench([lat0 = -22, lon0 = 166] = []) {
  return {
    tag: 'Règle le parallèle et le méridien, retourne les lettres',
    first: { lat: lat0, lon: lon0 },
    vars: [
      { id: 'la', before: 'parallèle', after: '°', min: 0, max: 89, size: 2, hook: 'data-gb-lab-la' },
      { id: 'lo', before: 'méridien', after: '°', min: 0, max: 180, size: 3, hook: 'data-gb-lab-lo' },
    ],
    cases: [
      { label: 'Nouméa', set: { lat: -22, lon: 166 } },
      { label: 'Papeete', set: { lat: -18, lon: -150 } },
      { label: 'piège : $166^\\circ$ O', set: { lat: -22, lon: -166 } },
      { label: 'Québec', set: { lat: 47, lon: -71 } },
    ],
    quests: [
      {
        ask: 'Sur le parallèle de Nouméa, place un point à l’ouest de Greenwich.',
        ok: (v) => v.lat === -22 && v.lon < 0,
      },
      { ask: 'Place le point diamétralement opposé à Nouméa.', ok: (v) => v.lat === 22 && v.lon === -14 },
    ],
    // the fields hold the numbers; the letters are the presses; the state keeps the signed values
    settle: (v) => {
      const lat = v.la !== undefined && v.la !== Math.abs(v.lat) ? Math.sign(v.lat || 1) * v.la : v.lat;
      const lon = v.lo !== undefined && v.lo !== Math.abs(v.lon) ? Math.sign(v.lon || 1) * v.lo : v.lon;
      const L = clamp(Math.round(lat), -89, 89);
      const M = wrap(Math.round(lon));
      return { lat: L, lon: M, la: Math.abs(L), lo: Math.abs(M) };
    },
    view: VIEW,
    drag: {
      point: ([x, y], v) => {
        const ll = unproj(x, y, viewOf(v.lon));
        return ll ? { lat: Math.round(ll[0]), lon: Math.round(ll[1]), la: undefined, lo: undefined } : {};
      },
    },
    press: {
      ns: (v) => ({ lat: -v.lat, la: undefined }),
      eo: (v) => ({ lon: -v.lon, lo: undefined }),
    },
    draw: (v) => {
      const vv = viewOf(v.lon);
      let svg = globeSvg(vv, { bold: true });
      svg += curveSvg(circlePts(parallelC(v.lat), 200), vv, 'gb-labpar');
      svg += curveSvg(circlePts(meridianC(v.lon), 200), vv, 'gb-labmer');
      svg += pinSvg(v.lat, v.lon, vv, { color: ORANGE });
      svg += `<g data-drag="point"><circle cx="${vv.cx}" cy="${vv.cy}" r="${vv.R}" fill="transparent"/></g>`;
      const btn = (id, x, label) =>
        `<g data-press="${id}" transform="translate(${x} 290)"><rect width="150" height="46" rx="12" fill="${BLUE}"/>${textSvg(75, 30, label, { size: 16, cls: 'is-white' })}</g>`;
      svg += btn('ns', 400, v.lat < 0 ? 'S → N' : 'N → S') + btn('eo', 560, v.lon < 0 ? 'O → E' : 'E → O');
      svg += textSvg(555, 110, `parallèle ${latText(v.lat)}`, { size: 20 });
      svg += textSvg(555, 150, `méridien ${lonText(v.lon)}`, { size: 20 });
      return {
        formula: coordTex(v.lat, v.lon),
        tone: 'ok',
        svg,
        lines: [
          `Le parallèle ${latText(v.lat)} et le méridien ${lonText(v.lon)} se croisent en un seul point.`,
          'Changer une lettre, c’est passer de l’autre côté de l’équateur ou de Greenwich.',
        ],
      };
    },
  };
}

const BENCHES = { grand: grandBench, coord: coordBench, placer: placerBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'grand', first } = {}) => ({
  prefix: 'gb',
  kind,
  ...BENCHES[kind](first),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
