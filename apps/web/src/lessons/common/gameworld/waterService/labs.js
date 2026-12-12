/**
 * « Le service des eaux » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind (`{ kind,
 * first }`, the story's): 'bande' — the strip of one hour, its end dragged, cut to a minute then to a second;
 * 'horloge' — the pump bench's clock wound, the water of those seconds poured; 'cube' — a cage swept by a row, a floor,
 * a cube of small units. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { UNITS, perMinOf, pourFor, round, sweep, texN, txtN, unitTex } from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';
const INK = '#16203d';

const btn = (id, label, x, y, w = 150, on = false) =>
  `<g data-press="${id}" transform="translate(${x} ${y})"><rect width="${w}" height="40" rx="10" fill="${on ? BLUE : '#fff'}" stroke="${BLUE}" stroke-width="2"/>${textSvg(w / 2, 26, label, { size: 20, cls: on ? 'is-white' : '' })}</g>`;

// ───────────────────────── 'bande': the strip of one hour, cut ─────────────────────────

/** The strip: 700 px for the bench's top speed, 129,6 km/h; its end dragged snaps every 0,9 km/h (typed: a tenth). */
const S = { x0: 10, len: 700, y: 90, h: 40, top: 129.6, snap: 0.9 };
const sX = (v) => S.x0 + (S.len * v) / S.top;

/** What a cut leaves (PURE): 0 the hour, 1 the minute, 2 the second → { m, s, unit }. */
export function partOf(v, cut) {
  const s = [3600, 60, 1][cut];
  return { m: round((v * 1000 * s) / 3600, 6), s, unit: ['m/h', 'm/min', 'm/s'][cut] };
}

function bandeBench(first = 43.2) {
  return {
    tag: 'Étire la bande d’une heure, puis coupe',
    first: { v: first, cut: 2 },
    vars: [
      { id: 'v', before: 'vitesse', after: 'km/h', min: 0.9, max: S.top, digits: 1, size: 5, hook: 'data-ws-lab-v' },
    ],
    cases: [
      { label: 'Le camion : $43{,}2$ km/h', set: { v: 43.2, cut: 2 } },
      { label: '$1$ m/s', set: { v: 3.6, cut: 2 } },
      { label: 'piège : couper une seule fois', set: { v: 43.2, cut: 1 } },
      { label: 'L’allure : $5$ min/km', set: { v: 12, cut: 2 } },
    ],
    quests: [
      { ask: 'Une pièce de 16 m par seconde : quelle vitesse en km/h ?', ok: (v) => v.v === 57.6 && v.cut === 2 },
      {
        ask: 'Règle la bande pour que la pièce d’une seconde mesure 8 m, la longueur du camion.',
        ok: (v) => v.v === 28.8 && v.cut === 2,
      },
    ],
    settle: (v) => ({ v: clamp(round(v.v, 1), S.snap, S.top) }),
    view: VIEW,
    drag: {
      end: ([x]) => ({
        v: clamp(round(Math.round(((x - S.x0) / S.len) * (S.top / S.snap)) * S.snap, 1), S.snap, S.top),
      }),
    },
    press: { cut: (v, arg) => ({ cut: Number(arg) }) },
    draw: (v) => {
      const p = partOf(v.v, v.cut);
      const end = sX(v.v);
      let svg = textSvg(S.x0, S.y - 14, `la distance d’une heure : ${txtN(round(v.v * 1000))} m`, {
        anchor: 'start',
        size: 20,
      });
      svg += `<rect x="${S.x0}" y="${S.y}" width="${end - S.x0}" height="${S.h}" rx="6" fill="#dfe8fb" stroke="${BLUE}" stroke-width="2"/>`;
      // the minute ticks of the hour
      for (let i = 1; i < 60; i += 1) {
        const x = S.x0 + ((end - S.x0) * i) / 60;
        svg += `<line x1="${x}" y1="${S.y + S.h - (i % 5 ? 8 : 16)}" x2="${x}" y2="${S.y + S.h}" stroke="${BLUE}" stroke-width="1"/>`;
      }
      svg += gripSvg('end', end, S.y + S.h / 2, 'x');
      // the part cut, shown at the plan's scale (10 px a metre, at most the view)
      const px = Math.min(680, p.m * 10);
      svg += textSvg(S.x0, 196, `la pièce de ${['1 h', '1 min', '1 s'][v.cut]}`, { anchor: 'start', size: 20 });
      svg += `<rect x="${S.x0}" y="206" width="${Math.max(px, 4)}" height="34" rx="5" fill="#fff3c4" stroke="${ORANGE}" stroke-width="2.5"/>`;
      svg += textSvg(
        S.x0 + Math.max(px, 4) / 2,
        229,
        p.m * 10 > 680 ? `${txtN(p.m)} m (plus long que le plan)` : `${txtN(p.m)} m`,
        { size: 20 },
      );
      svg +=
        btn('cut:0', 'Une heure', 10, 290, 150, v.cut === 0) +
        btn('cut:1', 'Une minute', 180, 290, 150, v.cut === 1) +
        btn('cut:2', 'Une seconde', 350, 290, 150, v.cut === 2);
      const formula =
        v.cut === 2
          ? `$\\dfrac{${texN(p.m)} \\text{ m}}{1 \\text{ s}} = ${texN(p.m)} \\text{ m/s}$`
          : `$\\dfrac{${texN(p.m)} \\text{ m}}{${p.s} \\text{ s}}$`;
      const lines =
        v.cut === 2
          ? [
              `$${texN(v.v)} \\text{ km/h} = ${texN(round(v.v * 1000))} \\text{ m} \\div 3\\,600 \\text{ s} = ${texN(p.m)} \\text{ m/s}$`,
              'Dans l’autre sens : $\\times 3{,}6$.',
            ]
          : [
              `Cette pièce dure ${v.cut ? 'une minute' : 'une heure'} : ce sont des ${p.unit}, pas des m/s.`,
              'Coupe jusqu’à la seconde.',
            ];
      return { formula, tone: v.cut === 2 ? 'ok' : 'no', svg, lines };
    },
  };
}

// ───────────────────────── 'horloge': the clock wound, the water poured ─────────────────────────

const C = { cx: 140, cy: 170, r: 110 };
const FLOWS = ['L/s', 'L/min', 'm³/h'];

function horlogeBench(first = 450) {
  return {
    tag: 'Remonte l’horloge : l’eau coule le temps remonté',
    first: { q: first, u: 'L/min', t: 60 },
    vars: [
      { id: 'q', before: 'débit', after: (v) => v.u, min: 0.1, max: 99999, digits: 2, size: 6, hook: 'data-ws-lab-q' },
      { id: 't', before: 'durée', after: 's', min: 1, max: 60, size: 2, hook: 'data-ws-lab-t' },
    ],
    cases: [
      { label: '$450$ L/min', set: { q: 450, u: 'L/min', t: 60 } },
      { label: '$27$ m³/h', set: { q: 27, u: 'm³/h', t: 60 } },
      { label: 'Le poteau : $1\\,000$ L/min', set: { q: 1000, u: 'L/min', t: 1 } },
      { label: 'piège : $\\times 60$ vers la seconde', set: { q: 27000, u: 'L/s', t: 1 } },
    ],
    quests: [
      {
        ask: 'Règle un débit qui remplit exactement une cage de 1 m³ en 8 min.',
        ok: (v) => perMinOf(v.q, v.u) === 125,
      },
      { ask: '0,6 m³/min : règle le même débit en litres par seconde.', ok: (v) => v.u === 'L/s' && v.q === 10 },
    ],
    settle: (v) => ({ t: clamp(Math.round(v.t), 1, 60) }),
    view: VIEW,
    drag: {
      hand: ([x, y]) => {
        const a = ((Math.atan2(x - C.cx, C.cy - y) * 180) / Math.PI + 360) % 360;
        return { t: clamp(Math.round(a / 6) || 60, 1, 60) };
      },
    },
    press: { unit: (v, arg) => ({ u: arg }) },
    draw: (v) => {
      const perMin = perMinOf(v.q, v.u);
      const perSec = round(perMin / 60, 6);
      const w = pourFor(perMin, v.t, { bucket: false });
      let svg = `<circle cx="${C.cx}" cy="${C.cy}" r="${C.r}" fill="#fff" stroke="${BLUE}" stroke-width="4"/>`;
      for (let i = 0; i < 60; i += 1) {
        const a = (i * 6 * Math.PI) / 180;
        const r0 = i % 5 ? C.r - 8 : C.r - 16;
        svg += `<line x1="${C.cx + r0 * Math.sin(a)}" y1="${C.cy - r0 * Math.cos(a)}" x2="${C.cx + (C.r - 2) * Math.sin(a)}" y2="${C.cy - (C.r - 2) * Math.cos(a)}" stroke="${INK}" stroke-width="${i % 5 ? 1 : 2}"/>`;
      }
      const a = (v.t * 6 * Math.PI) / 180;
      const hx = C.cx + (C.r - 22) * Math.sin(a);
      const hy = C.cy - (C.r - 22) * Math.cos(a);
      svg += `<path d="M${C.cx} ${C.cy} L${C.cx} ${C.cy - C.r + 4} A ${C.r - 4} ${C.r - 4} 0 ${v.t > 30 ? 1 : 0} 1 ${C.cx + (C.r - 4) * Math.sin(a)} ${C.cy - (C.r - 4) * Math.cos(a)} Z" fill="#dcecff" opacity="${v.t === 60 ? 0 : 0.8}"/>`;
      svg += `<line x1="${C.cx}" y1="${C.cy}" x2="${hx}" y2="${hy}" stroke="${ORANGE}" stroke-width="5" stroke-linecap="round"/>${gripSvg('hand', hx, hy, 'xy')}`;
      svg += textSvg(C.cx, C.cy + C.r + 28, `${v.t} s remontée${v.t > 1 ? 's' : ''}`, { size: 20 });
      // the water of those seconds: full cages of 1 m³, then the litres of the last
      const shown = Math.min(w.cages, 12);
      for (let i = 0; i < shown; i += 1) {
        const x = 300 + (i % 6) * 62;
        const y = 70 + Math.floor(i / 6) * 62;
        svg += `<rect x="${x}" y="${y}" width="54" height="54" rx="4" fill="#9cc7f2" stroke="${BLUE}" stroke-width="2"/>`;
      }
      if (w.part > 0) {
        const i = shown;
        const x = 300 + (i % 6) * 62;
        const y = 70 + Math.floor(i / 6) * 62;
        const h = Math.max(2, (54 * w.part) / 1000);
        if (i < 12)
          svg += `<rect x="${x}" y="${y}" width="54" height="54" rx="4" fill="#fff" stroke="${BLUE}" stroke-width="2"/><rect x="${x}" y="${y + 54 - h}" width="54" height="${h}" fill="#9cc7f2"/>`;
      }
      svg += textSvg(300, 240, `${txtN(w.litres)} L en ${v.t} s${w.cages > 12 ? ' (plus de 12 cages)' : ''}`, {
        anchor: 'start',
        size: 20,
      });
      FLOWS.forEach((u, k) => {
        svg += btn(`unit:${u}`, u, 300 + k * 130, 290, 116, v.u === u);
      });
      return {
        formula: `$\\dfrac{${texN(w.litres)} \\text{ L}}{${v.t} \\text{ s}} = ${texN(perSec)} \\text{ L/s}$`,
        tone: 'ok',
        svg,
        lines: [
          `$${[
            `${texN(v.q)} ${unitTex(v.u)}`,
            v.u !== 'L/min' && `${texN(perMin)} \\text{ L/min}`,
            v.u !== 'L/s' && `${texN(perSec)} \\text{ L/s}`,
          ]
            .filter(Boolean)
            .join(' = ')}$`,
          'Vers une durée plus courte, il coule moins : je divise.',
        ],
      };
    },
  };
}

// ───────────────────────── 'cube': a cage swept by small units ─────────────────────────

const BIGS = ['km', 'm', 'dm', 'cm'];
const SMALLS = ['m', 'dm', 'cm', 'mm'];
const ORIGIN = [140, 300];
const EDGE = 170;
const DEPTH = 60;

/** The name of an exponent's unit (PURE): d = 1 a length, 2 an area (²), 3 a volume (³). */
const unitOf = (u, d) => (d === 1 ? u : `${u}${d === 2 ? '²' : '³'}`);

function cubeBench(first = ['m', 'cm', 2]) {
  const [b0, s0, d0] = [].concat(first);
  return {
    tag: 'Balaie : une rangée, un fond, un cube',
    first: { big: b0, small: s0, d: d0, x: 1 },
    vars: [
      {
        id: 'x',
        before: 'mesure',
        after: (v) => unitOf(v.big, v.d),
        min: 0.001,
        max: 9999,
        digits: 3,
        size: 6,
        hook: 'data-ws-lab-x',
      },
    ],
    cases: [
      { label: 'm² → cm²', set: { big: 'm', small: 'cm', d: 2, x: 1 } },
      { label: 'm³ → L', set: { big: 'm', small: 'dm', d: 3, x: 1 } },
      { label: 'm³ → cm³', set: { big: 'm', small: 'cm', d: 3, x: 1 } },
      { label: 'piège : le tuyau de $40$ m', set: { big: 'm', small: 'cm', d: 1, x: 40 } },
      { label: 'dm³ → L', set: { big: 'dm', small: 'dm', d: 3, x: 1 } },
    ],
    quests: [
      { ask: '$1$ km² $= 10^{?}$ m² : balaie-le.', ok: (v) => v.big === 'km' && v.small === 'm' && v.d === 2 },
      { ask: '$1$ cm³ $= 10^{?}$ mm³ : balaie-le.', ok: (v) => v.big === 'cm' && v.small === 'mm' && v.d === 3 },
    ],
    settle: (v) => (UNITS[v.small] > UNITS[v.big] ? { small: v.big } : {}),
    view: VIEW,
    drag: {
      // the sweep's corner: to the right a row, then up-right into the depth, then up
      sweep: ([x, y]) => ({ d: y < ORIGIN[1] - EDGE - DEPTH / 2 ? 3 : x > ORIGIN[0] + EDGE + DEPTH / 2 ? 2 : 1 }),
    },
    press: {
      big: (v, arg) => ({ big: arg, ...(UNITS[v.small] > UNITS[arg] ? { small: arg } : {}) }),
      small: (v, arg) => (UNITS[arg] <= UNITS[v.big] ? { small: arg } : {}),
    },
    draw: (v) => {
      const { len, exp } = sweep(v.big, v.small, v.d);
      const [ox, oy] = ORIGIN;
      const P = (i, j, k) => `${ox + EDGE * i + DEPTH * j},${oy - EDGE * k - DEPTH * j}`;
      let svg = `<polygon points="${P(0, 0, 0)} ${P(1, 0, 0)} ${P(1, 0, 1)} ${P(0, 0, 1)}" fill="none" stroke="#c9d2e6" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      svg += `<polygon points="${P(0, 0, 1)} ${P(1, 0, 1)} ${P(1, 1, 1)} ${P(0, 1, 1)}" fill="none" stroke="#c9d2e6" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      svg += `<polygon points="${P(1, 0, 0)} ${P(1, 1, 0)} ${P(1, 1, 1)} ${P(1, 0, 1)}" fill="none" stroke="#c9d2e6" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      // what is swept: a row, a floor, the cube
      const t = 0.12;
      if (v.d === 1)
        svg += `<polygon points="${P(0, 0, 0)} ${P(1, 0, 0)} ${P(1, 0, t)} ${P(0, 0, t)}" fill="#dfe8fb" stroke="${BLUE}" stroke-width="2.5"/>`;
      if (v.d >= 2) {
        const k = v.d === 3 ? 1 : t;
        svg += `<polygon points="${P(0, 0, 0)} ${P(1, 0, 0)} ${P(1, 0, k)} ${P(0, 0, k)}" fill="#dfe8fb" stroke="${BLUE}" stroke-width="2.5"/>`;
        svg += `<polygon points="${P(0, 0, k)} ${P(1, 0, k)} ${P(1, 1, k)} ${P(0, 1, k)}" fill="#eef3fd" stroke="${BLUE}" stroke-width="2.5"/>`;
        svg += `<polygon points="${P(1, 0, 0)} ${P(1, 1, 0)} ${P(1, 1, k)} ${P(1, 0, k)}" fill="#cfdcf7" stroke="${BLUE}" stroke-width="2.5"/>`;
      }
      const grip =
        v.d === 1
          ? [ox + EDGE, oy - 10]
          : v.d === 2
            ? [ox + EDGE + DEPTH, oy - DEPTH - 10]
            : [ox + EDGE + DEPTH, oy - EDGE - DEPTH];
      svg += gripSvg('sweep', grip[0], grip[1], 'xy');
      svg += textSvg(
        ox + EDGE / 2,
        oy + 26,
        `1 ${v.big} = 10${len === 1 ? '' : `^${len}`} ${v.small}`.replace(/\^(\d)/, (m, n) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[n]),
        { size: 20 },
      );
      BIGS.forEach((u, k) => {
        svg += btn(`big:${u}`, u, 440 + k * 68, 40, 60, v.big === u);
      });
      SMALLS.forEach((u, k) => {
        svg += btn(`small:${u}`, u, 440 + k * 68, 120, 60, v.small === u);
      });
      svg +=
        textSvg(440, 30, 'grande unité', { anchor: 'start', size: 18 }) +
        textSvg(440, 110, 'petite unité', { anchor: 'start', size: 18 });
      const y = round(v.x * 10 ** exp, 6);
      svg += textSvg(440, 230, `${txtN(v.x)} ${unitOf(v.big, v.d)} = ${txtN(y)} ${unitOf(v.small, v.d)}`, {
        anchor: 'start',
        size: 20,
      });
      const word =
        v.d === 1
          ? 'une longueur : une direction'
          : v.d === 2
            ? 'une aire : deux directions'
            : 'un volume : trois directions';
      return {
        formula: `$1 ${unitTex(unitOf(v.big, v.d))} = 10^{${len * v.d}} ${unitTex(unitOf(v.small, v.d))}$`,
        tone: 'ok',
        svg,
        lines: [
          `${word[0].toUpperCase()}${word.slice(1)}, $${len} \\times ${v.d} = ${exp}$.`,
          exp ? 'Vers une unité plus petite, je multiplie.' : 'La même unité : rien ne change.',
        ],
      };
    },
  };
}

const BENCHES = { bande: bandeBench, horloge: horlogeBench, cube: cubeBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'bande', first } = {}) => ({
  prefix: 'ws',
  kind,
  ...BENCHES[kind](first),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
