/**
 * « La fête foraine » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind (the story's):
 * 'roue' — a lamp of the wheel dragged, the angle typed, the sens pressed: its image drawn on its circle; 'plaque' — a
 * stand's footprint on the car park's grid, the turret dragged from node to node, the angle and the sens: its image;
 * 'soleil' — a sun of n rays, one ray's tip and corner dragged: the angle between rays, the strip, the plexiglas. A bench
 * only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { angleOf, dist, norm360, polar, rot, rotPoly, round, signed, texN, txtN } from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';
const INK = '#16203d';
const ARROW = { cw: '↻', ccw: '↺' };

const btn = (id, label, x, y, w = 150, on = false) =>
  `<g data-press="${id}" transform="translate(${x} ${y})"><rect width="${w}" height="40" rx="10" fill="${on ? BLUE : '#fff'}" stroke="${BLUE}" stroke-width="2"/>${textSvg(w / 2, 27, label, { size: 19, cls: on ? 'is-white' : '' })}</g>`;
const sensBtns = (v, x, y) =>
  btn('sens:cw', '↻ aiguilles', x, y, 150, v.sens === 'cw') +
  btn('sens:ccw', '↺ inverse', x + 165, y, 150, v.sens === 'ccw');
const arc = (cx, cy, r, a0, d, color = BLUE) => {
  if (Math.abs(d) < 0.5) return '';
  const n = Math.max(2, Math.ceil(Math.abs(d) / 6));
  let p = '';
  for (let i = 0; i <= n; i += 1) {
    const a = ((a0 + (d * i) / n) * Math.PI) / 180;
    p += `${i ? 'L' : 'M'}${round(cx + r * Math.cos(a), 2)} ${round(cy - r * Math.sin(a), 2)}`;
  }
  return `<path d="${p}" fill="none" stroke="${color}" stroke-width="3"/>`;
};

// ───────────────────────── 'roue': a lamp of the wheel and its image ─────────────────────────

/** The bench's wheel: hub at (190, 185), 20 px a metre, lamps 1 to 8 m from the hub. */
const R = { x: 190, y: 185, k: 20, max: 8 };
const rPx = ([x, y]) => [round(R.x + R.k * x, 2), round(R.y - R.k * y, 2)];

/** The image of the lamp (PURE): its angle and its place, in metres. */
export function lampImage(v) {
  const to = norm360(v.a + signed(v.alpha, v.sens));
  return { to, at: polar(v.r, to) };
}

function roueBench() {
  return {
    tag: 'Déplace l’ampoule, règle l’angle et le sens',
    first: { r: 6, a: 30, alpha: 60, sens: 'ccw' },
    vars: [
      { id: 'r', before: '$OM =$', after: 'm', min: 1, max: R.max, size: 2, hook: 'data-ff-lab-r' },
      { id: 'alpha', before: 'angle', after: '°', min: 0, max: 360, size: 3, hook: 'data-ff-lab-alpha' },
    ],
    cases: [
      { label: '$90^\\circ$ ↺', set: { alpha: 90, sens: 'ccw' } },
      { label: 'Dans l’autre sens', set: (v) => ({ sens: v.sens === 'cw' ? 'ccw' : 'cw' }) },
      { label: 'Un demi-tour', set: { alpha: 180 } },
      { label: 'Un tour complet', set: { alpha: 360 } },
    ],
    quests: [
      { ask: "Envoie l’image $M'$ juste sous le moyeu.", ok: (v) => lampImage(v).to === 270 && v.alpha !== 0 },
      { ask: "Trouve une rotation de $M$ qui laisse $M'$ sur $M$.", ok: (v) => v.alpha === 360 },
    ],
    settle: (v) => ({ r: clamp(Math.round(v.r), 1, R.max), alpha: clamp(Math.round(v.alpha), 0, 360) }),
    view: VIEW,
    drag: {
      m: ([x, y]) => {
        const p = [(x - R.x) / R.k, (R.y - y) / R.k];
        return { r: clamp(Math.round(dist(p)), 1, R.max), a: norm360(Math.round(angleOf(p) / 5) * 5) };
      },
    },
    press: { sens: (v, arg) => ({ sens: arg }) },
    draw: (v) => {
      const { to, at } = lampImage(v);
      const M = rPx(polar(v.r, v.a));
      const Mi = rPx(at);
      let svg = `<circle cx="${R.x}" cy="${R.y}" r="${R.max * R.k + 6}" fill="#f1f6fd" stroke="#b7c0d3" stroke-width="5"/>`;
      svg += `<circle cx="${R.x}" cy="${R.y}" r="${v.r * R.k}" fill="none" stroke="${BLUE}" stroke-width="2" stroke-dasharray="6 6"/>`;
      svg += `<line x1="${R.x}" y1="${R.y}" x2="${M[0]}" y2="${M[1]}" stroke="${BLUE}" stroke-width="3"/>`;
      svg += `<line x1="${R.x}" y1="${R.y}" x2="${Mi[0]}" y2="${Mi[1]}" stroke="${ORANGE}" stroke-width="3"/>`;
      svg += arc(R.x, R.y, 34, v.a, signed(v.alpha, v.sens), ORANGE);
      svg += `<circle cx="${R.x}" cy="${R.y}" r="7" fill="${INK}"/>${textSvg(R.x - 16, R.y + 22, 'O', { size: 18 })}`;
      svg += `<circle cx="${Mi[0]}" cy="${Mi[1]}" r="10" fill="#ffcf33" stroke="${ORANGE}" stroke-width="3"/>${textSvg(Mi[0] + 22, Mi[1] - 10, 'M’', { size: 20 })}`;
      svg += `<g data-drag="m" transform="translate(${M[0]} ${M[1]})"><circle r="28" fill="transparent"/><circle r="11" fill="#ffcf33" stroke="${INK}" stroke-width="2"/></g>${textSvg(M[0] + 22, M[1] - 12, 'M', { size: 20 })}`;
      svg += sensBtns(v, 390, 300);
      svg += textSvg(390, 60, `OM = ${v.r} m, M à ${v.a}°`, { anchor: 'start', size: 18 });
      svg += textSvg(390, 92, `M’ à ${to}°`, { anchor: 'start', size: 18 });
      return {
        formula: `$OM' = OM = ${v.r}$ m $\\quad \\widehat{MOM'} = ${v.alpha}^\\circ$ ${ARROW[v.sens]}`,
        tone: 'ok',
        svg,
        lines: [
          "$M'$ reste sur le cercle de centre $O$ qui passe par $M$.",
          v.alpha === 360 || v.alpha === 0
            ? "Un tour complet : $M'$ revient sur $M$."
            : `L’angle se lit en $O$, de $M$ vers $M'$, ${v.sens === 'cw' ? 'dans le sens des aiguilles' : 'dans le sens inverse'}.`,
        ],
      };
    },
  };
}

// ───────────────────────── 'plaque': a footprint on the grid and its image ─────────────────────────

/** The bench's car park: 20 px a metre, its origin at (250, 185), x −12 to 12, y −8 to 8. */
const G = { x: 250, y: 185, k: 20, x0: -12, x1: 12, y0: -8, y1: 8 };
const gPx = ([x, y]) => [round(G.x + G.k * x, 2), round(G.y - G.k * y, 2)];
/** The stand's footprint: its counter is its first side [A, B]. */
const PLATE = [
  [1, 1],
  [4, 1],
  [4, 3],
  [2, 4],
];
const NAMES = ['A', 'B', 'C', 'D'];

/** The image of the footprint (PURE). */
export const plateImage = (v) => rotPoly(PLATE, signed(v.alpha, v.sens), [v.ox, v.oy]);
const onNodes = (poly) =>
  poly.every((p) => Math.abs(p[0] - Math.round(p[0])) < 1e-6 && Math.abs(p[1] - Math.round(p[1])) < 1e-6);

function plaqueBench() {
  return {
    tag: 'Déplace la tourelle, règle l’angle et le sens',
    first: { ox: 0, oy: 0, alpha: 60, sens: 'ccw' },
    vars: [{ id: 'alpha', before: 'angle', after: '°', min: 0, max: 360, size: 3, hook: 'data-ff-lab-alpha' }],
    cases: [
      { label: 'Le stand : $90^\\circ$ ↺', set: { ox: 0, oy: 0, alpha: 90, sens: 'ccw' } },
      { label: 'Un demi-tour', set: { alpha: 180 } },
      { label: 'Le centre sur un sommet', set: { ox: 1, oy: 1 } },
      { label: 'La guérite : $60^\\circ$ ↻', set: { ox: 0, oy: 0, alpha: 60, sens: 'cw' } },
    ],
    quests: [
      {
        ask: 'Trouve un angle pour que tous les sommets de l’image tombent sur des nœuds.',
        ok: (v) => v.alpha % 360 !== 0 && onNodes(plateImage(v)),
      },
      { ask: 'Place la tourelle pour que le sommet $A$ ne bouge pas.', ok: (v) => v.ox === 1 && v.oy === 1 },
    ],
    settle: (v) => ({ alpha: clamp(Math.round(v.alpha), 0, 360) }),
    view: VIEW,
    drag: {
      o: ([x, y]) => ({
        ox: clamp(Math.round((x - G.x) / G.k), -6, 6),
        oy: clamp(Math.round((G.y - y) / G.k), -6, 6),
      }),
    },
    press: { sens: (v, arg) => ({ sens: arg }) },
    draw: (v) => {
      const img = plateImage(v);
      let svg = `<rect x="${gPx([G.x0, 0])[0]}" y="${gPx([0, G.y1])[1]}" width="${(G.x1 - G.x0) * G.k}" height="${(G.y1 - G.y0) * G.k}" fill="#eef0f4"/>`;
      for (let x = G.x0; x <= G.x1; x += 1)
        svg += `<line x1="${gPx([x, 0])[0]}" y1="${gPx([0, G.y1])[1]}" x2="${gPx([x, 0])[0]}" y2="${gPx([0, G.y0])[1]}" stroke="#d6dbe6" stroke-width="1"/>`;
      for (let y = G.y0; y <= G.y1; y += 1)
        svg += `<line x1="${gPx([G.x0, 0])[0]}" y1="${gPx([0, y])[1]}" x2="${gPx([G.x1, 0])[0]}" y2="${gPx([0, y])[1]}" stroke="#d6dbe6" stroke-width="1"/>`;
      const poly = (P, fill, stroke) =>
        `<polygon points="${P.map((p) => gPx(p).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/><line x1="${gPx(P[0])[0]}" y1="${gPx(P[0])[1]}" x2="${gPx(P[1])[0]}" y2="${gPx(P[1])[1]}" stroke="${stroke}" stroke-width="7"/>`;
      svg += poly(PLATE, '#dfe8fb', BLUE) + poly(img, '#fff3c4', ORANGE);
      PLATE.forEach((p, i) => {
        const [x, y] = gPx(p);
        svg += textSvg(x, y - 8, NAMES[i], { size: 15 });
      });
      img.forEach((p, i) => {
        const [x, y] = gPx(p);
        svg += textSvg(x, y - 8, `${NAMES[i]}’`, { size: 15 });
      });
      const [ox, oy] = gPx([v.ox, v.oy]);
      svg += gripSvg('o', ox, oy, 'xy');
      svg += sensBtns(v, 390, 320);
      const [a, b] = img;
      return {
        formula: `$\\big((AB), (A'B')\\big) = ${v.alpha % 180 === 0 ? (v.alpha % 360 === 0 ? 0 : 180) : v.alpha > 180 ? 360 - v.alpha : v.alpha}^\\circ$`,
        tone: 'ok',
        svg,
        lines: [
          `$A'B' = AB = 3$ ; $B'$ $(${texN(round(b[0], 2))} ; ${texN(round(b[1], 2))})$.`,
          `La tourelle en $(${v.ox} ; ${v.oy})$ : chaque sommet tourne de ${v.alpha}° ${ARROW[v.sens]} autour d’elle.`,
          `$A'$ $(${texN(round(a[0], 2))} ; ${texN(round(a[1], 2))})$ : les images des sommets, reliées.`,
        ],
      };
    },
  };
}

// ───────────────────────── 'soleil': a sun of n rays ─────────────────────────

/** One ray's measures (PURE): its sides, its base, its area; the sun's angle, strip, plexiglas, the tips' distance. */
export function sunOf(v) {
  const side = round(Math.hypot(v.h, v.half), 9);
  const base = round(2 * v.half, 9);
  const area = round(v.half * v.h, 9);
  const mid = Math.max(0.6, round(v.half / Math.sin(Math.PI / v.n) + 0.08, 3));
  const tip = round(mid + v.h, 9);
  return {
    side,
    base,
    area,
    mid,
    tip,
    angle: round(360 / v.n, 9),
    strip: round(v.n * (2 * side + base), 9),
    plexi: round(v.n * area, 9),
    garland: round(2 * tip * Math.sin(Math.PI / v.n), 9),
  };
}

function soleilBench() {
  return {
    tag: 'Change le nombre de rayons, tire la pointe et le coin d’un rayon',
    first: { n: 8, h: 1.2, half: 0.9 },
    vars: [{ id: 'n', before: 'rayons', after: '', min: 3, max: 12, size: 2, hook: 'data-ff-lab-n' }],
    cases: [
      { label: 'L’arche : $6$ rayons', set: { n: 6, h: 1.2, half: 0.9 } },
      { label: '$5$ rayons', set: { n: 5, h: 0.6, half: 0.45 } },
      { label: '$8$ rayons', set: { n: 8, h: 0.6, half: 0.25 } },
      { label: '$9$ rayons', set: { n: 9, h: 0.7, half: 0.5 } },
    ],
    quests: [
      { ask: 'Un soleil qui prend exactement $12$ m de ruban.', ok: (v) => Math.abs(sunOf(v).strip - 12) < 1e-6 },
      {
        ask: 'Un soleil dont la guirlande entre deux pointes mesure autant que la tige du centre à une pointe.',
        ok: (v) => v.n === 6,
      },
    ],
    settle: (v) => ({
      n: clamp(Math.round(v.n), 3, 12),
      h: clamp(round(v.h, 2), 0.2, 1.6),
      half: clamp(round(v.half, 2), 0.1, 1),
    }),
    view: VIEW,
    drag: {
      tip: ([x, y], v) => {
        const s = sunOf(v);
        const k = 150 / (s.tip + 0.1);
        const d = Math.hypot(x - 190, y - 185) / k;
        return { h: clamp(Math.round((d - s.mid) * 20) / 20, 0.2, 1.6) };
      },
      corner: ([, y], v) => {
        const s = sunOf(v);
        const k = 150 / (s.tip + 0.1);
        // the corner moves across the ray's axis (the first ray points to the right)
        return { half: clamp(Math.round((Math.abs(185 - y) / k) * 20) / 20, 0.1, 1) };
      },
    },
    press: {},
    draw: (v) => {
      const s = sunOf(v);
      const k = 150 / (s.tip + 0.1);
      const px = ([x, y]) => [round(190 + k * x, 2), round(185 - k * y, 2)];
      let svg = `<circle cx="190" cy="185" r="${round(k * (s.mid - 0.05), 2)}" fill="#ffe7a3" stroke="${BLUE}" stroke-width="2"/>`;
      for (let i = 0; i < v.n; i += 1) {
        const a = (360 / v.n) * i;
        const P = [rot([s.mid, v.half], a), rot([s.tip, 0], a), rot([s.mid, -v.half], a)].map(px);
        svg += `<polygon points="${P.map((p) => p.join(',')).join(' ')}" fill="${i ? '#fff3c4' : '#ffd66b'}" stroke="${i ? ORANGE : BLUE}" stroke-width="${i ? 2 : 3}"/>`;
      }
      // the garland between the first two tips
      const [t1, t2] = [px(polar(s.tip, 0)), px(polar(s.tip, 360 / v.n))];
      svg += `<line x1="${t1[0]}" y1="${t1[1]}" x2="${t2[0]}" y2="${t2[1]}" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/>`;
      svg += gripSvg('tip', t1[0], t1[1], 'x');
      const c = px([s.mid, v.half]);
      svg += gripSvg('corner', c[0], c[1], 'y');
      svg += textSvg(400, 70, `un rayon : côtés ${txtN(s.side)} m, base ${txtN(s.base)} m`, {
        anchor: 'start',
        size: 17,
      });
      svg += textSvg(400, 100, `aire d’un rayon : ${txtN(s.area, 3)} m²`, { anchor: 'start', size: 17 });
      svg += textSvg(400, 130, `guirlande : ${txtN(s.garland)} m, tige : ${txtN(s.tip)} m`, {
        anchor: 'start',
        size: 17,
      });
      return {
        formula: `$360^\\circ \\div ${v.n} = ${texN(s.angle, 1)}^\\circ$`,
        tone: 'ok',
        svg,
        lines: [
          `Ruban : $${v.n} \\times ${texN(2 * s.side + s.base)} = ${texN(s.strip)}$ m.`,
          `Plexiglas : $${v.n} \\times ${texN(s.area, 3)} = ${texN(s.plexi, 3)}$ m².`,
          'Chaque rayon est l’image du précédent : mêmes longueurs, même aire.',
        ],
      };
    },
  };
}

const BENCHES = { roue: roueBench, plaque: plaqueBench, soleil: soleilBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'roue' } = {}) => ({
  prefix: 'ff',
  kind,
  ...BENCHES[kind](),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
