/**
 * « La savonnerie » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind (`{ kind,
 * first }`, the story's): 'etiquette' — the label (or the lid's triangle) and its image from the pinned corner, the
 * image's corner dragged to set k, the copies of the small label drawn over it, the ribbon × k and the paper × k²;
 * 'moule' — the brick soap and the enlarged mould filled with copies of it, k dragged, the count k³; the flat tray (one
 * direction only, no homothety); 'logiciel' — the sign's software: a triangle whose corner he drags, k from −3 to 3,
 * the angles measured on both, « Étirer » (no homothety). A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { angleAt, areaOf, cav, round, scalePoly, texN, txtN } from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';
const INK = '#16203d';
const GREY = '#8a93ab';
const LABEL = [4.4, 2.4];
const TRI = [
  [0, 2.6],
  [3, 2.6],
  [1.2, 0],
];
const poly = (pts, fill, stroke, dash = '') =>
  `<path d="M${pts.map(([x, y]) => `${round(x, 2)} ${round(y, 2)}`).join('L')}z" fill="${fill}" stroke="${stroke}" stroke-width="3"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;

// ───────────────────────── 'etiquette': the label, its image, its copies ─────────────────────────

function labelBench(k0 = 1.5) {
  return {
    tag: 'Tire le coin de la grande étiquette, ou règle le rapport',
    first: { k: k0, tri: 0 },
    vars: [
      { id: 'k', before: 'rapport $k$', min: 0.5, max: 3, digits: 2, size: 4, slider: true, hook: 'data-sv-lab-k' },
    ],
    cases: [
      { label: '$k = 2$', set: { k: 2 } },
      { label: '$k = 1{,}5$', set: { k: 1.5 } },
      { label: 'le triangle', set: (v) => ({ tri: v.tri ? 0 : 1 }) },
    ],
    quests: [
      {
        ask: 'Une étiquette avec deux fois plus de papier : quel $k$ ?',
        ok: (v) => !v.tri && Math.abs(v.k * v.k - 2) < 0.03,
      },
    ],
    settle: (v) => ({ k: clamp(round(v.k, 2), 0.5, 3) }),
    view: VIEW,
    drag: {
      corner: ([x], v, v0) => {
        const s = scaleOf(v0.k);
        return { k: clamp(round((x - 260) / (s * (v0.tri ? 3 : LABEL[0])), 2), 0.5, 3) };
      },
    },
    press: { tri: (v) => ({ tri: v.tri ? 0 : 1 }) },
    draw: (v) => {
      const s = scaleOf(v.k);
      const shape = v.tri
        ? TRI
        : [
            [0, 0],
            [LABEL[0], 0],
            [LABEL[0], LABEL[1]],
            [0, LABEL[1]],
          ];
      const at = (ox, oy, pts, m = 1) => pts.map(([x, y]) => [ox + s * m * x, oy + s * m * y]);
      const G = [260, 30];
      let svg = `<rect width="${VIEW[0]}" height="${VIEW[1]}" fill="#f7f2ea"/>`;
      svg += poly(at(20, 30, shape), '#fffaf0', BLUE);
      svg += textSvg(20, 22, v.tri ? '3,9 cm²' : '10,56 cm²', { size: 15, anchor: 'start' });
      const img = at(G[0], G[1], shape, v.k);
      svg += poly(img, '#eef2fb', GREY, '7 5');
      // the copies of the small one laid over the image, edge to edge from the pinned corner (cut at its edges)
      if (!v.tri) {
        const [w, h] = [s * LABEL[0], s * LABEL[1]];
        const [W2, H2] = [w * v.k, h * v.k];
        for (let x = w; x < W2 - 0.5; x += w)
          svg += `<line x1="${G[0] + x}" y1="${G[1]}" x2="${G[0] + x}" y2="${G[1] + H2}" stroke="${BLUE}" stroke-width="1.5" stroke-dasharray="4 4"/>`;
        for (let y = h; y < H2 - 0.5; y += h)
          svg += `<line x1="${G[0]}" y1="${G[1] + y}" x2="${G[0] + W2}" y2="${G[1] + y}" stroke="${BLUE}" stroke-width="1.5" stroke-dasharray="4 4"/>`;
      }
      svg += `<circle cx="${G[0]}" cy="${G[1]}" r="7" fill="${INK}"/>`;
      const [cx, cy] = img[v.tri ? 1 : 2];
      svg += gripSvg('corner', cx, cy, 'xy');
      svg += `<g data-press="tri" transform="translate(20 300)"><rect width="190" height="44" rx="12" fill="${BLUE}"/>${textSvg(95, 29, v.tri ? 'Étiquette' : 'Triangle', { size: 16, cls: 'sv-lab-white' })}</g>`;
      const A = areaOf(shape);
      const A2 = areaOf(scalePoly(shape, v.k));
      const per = v.tri ? null : 2 * (LABEL[0] + LABEL[1]);
      return {
        formula: `$\\mathcal{A}' = ${texN(v.k)}^2 \\times ${texN(A)} = ${texN(A2)} \\text{ cm}^2$`,
        tone: 'ok',
        svg,
        lines: [
          `Les longueurs sont multipliées par ${txtN(v.k)}${per ? ` : le ruban passe de ${txtN(per)} cm à ${txtN(round(per * v.k, 3))} cm` : ''}.`,
          `Le papier est multiplié par ${txtN(v.k)} × ${txtN(v.k)} = ${txtN(round(v.k * v.k, 4), 4)}.`,
        ],
      };
    },
  };
}
/** The scale (px a cm) that keeps the small label and its image in the view. */
const scaleOf = (k) => Math.min(30, 430 / (LABEL[0] * Math.max(k, 1)), 300 / (LABEL[1] * Math.max(k, 1)));

// ───────────────────────── 'moule': the brick soap and the enlarged mould ─────────────────────────

const BRICK = [7, 4.5, 2.5];
function mouldBench(k0 = 2) {
  return {
    tag: 'Tire le coin du moule, ou règle le rapport',
    first: { k: k0, flat: 0 },
    vars: [
      { id: 'k', before: 'rapport $k$', min: 0.5, max: 3, digits: 1, size: 3, slider: true, hook: 'data-sv-lab-k' },
    ],
    cases: [
      { label: '$k = 2$', set: { k: 2, flat: 0 } },
      { label: '$k = 1{,}5$', set: { k: 1.5, flat: 0 } },
      { label: 'le plateau', set: { k: 2, flat: 1 } },
    ],
    quests: [{ ask: 'Un moule qui contient $27$ savons : quel $k$ ?', ok: (v) => !v.flat && v.k === 3 }],
    settle: (v) => ({ k: clamp(round(v.k, 1), 0.5, 3) }),
    view: VIEW,
    drag: {
      corner: ([x], v, v0) => ({ k: clamp(round((x - 250) / (mScale(v0.k) * BRICK[0]), 1), 0.5, 3), flat: 0 }),
    },
    press: { flat: (v) => ({ flat: v.flat ? 0 : 1 }) },
    draw: (v) => {
      const s = mScale(v.k);
      const dims = v.flat ? [BRICK[0] * v.k, BRICK[1] * v.k, BRICK[2]] : BRICK.map((x) => x * v.k);
      const P = (O, [x, y, z]) => {
        const p = cav(O, [x, y, z]);
        return [O[0] + ((p[0] - O[0]) * s) / 20, O[1] + ((p[1] - O[1]) * s) / 20];
      };
      const box = (O, [a, b, c], fill, stroke, dash = '') =>
        poly([P(O, [0, 0, c]), P(O, [a, 0, c]), P(O, [a, b, c]), P(O, [0, b, c])], fill, stroke, dash) +
        poly([P(O, [a, 0, 0]), P(O, [a, b, 0]), P(O, [a, b, c]), P(O, [a, 0, c])], fill, stroke, dash) +
        poly([P(O, [0, 0, 0]), P(O, [a, 0, 0]), P(O, [a, 0, c]), P(O, [0, 0, c])], fill, stroke, dash);
      let svg = `<rect width="${VIEW[0]}" height="${VIEW[1]}" fill="#f4f0f8"/>`;
      const O1 = [30, 330];
      const O2 = [250, 330];
      svg += box(O1, BRICK, '#e9e3fb', BLUE);
      svg += textSvg(30, 350, '78,75 cm³', { size: 15, anchor: 'start' });
      svg += box(O2, dims, 'rgba(238,242,251,0.8)', GREY, '7 5');
      // the copies of the brick along each edge of the mould (cut at its walls)
      const marks = (n, unit, f) => {
        let s2 = '';
        for (let t = unit; t < n - 1e-6; t += unit) s2 += f(t);
        return s2;
      };
      svg += marks(dims[0], BRICK[0], (t) => {
        const [x1, y1] = P(O2, [t, 0, 0]);
        const [x2, y2] = P(O2, [t, 0, dims[2]]);
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${BLUE}" stroke-width="1.5" stroke-dasharray="4 4"/>`;
      });
      svg += marks(dims[2], BRICK[2], (t) => {
        const [x1, y1] = P(O2, [0, 0, t]);
        const [x2, y2] = P(O2, [dims[0], 0, t]);
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${BLUE}" stroke-width="1.5" stroke-dasharray="4 4"/>`;
      });
      const [gx, gy] = P(O2, [dims[0], 0, 0]);
      svg += gripSvg('corner', gx, gy, 'x');
      svg += `<g data-press="flat" transform="translate(520 20)"><rect width="180" height="44" rx="12" fill="${v.flat ? ORANGE : BLUE}"/>${textSvg(90, 29, v.flat ? 'Moule' : 'Plateau', { size: 16, cls: 'sv-lab-white' })}</g>`;
      const V2 = round(dims[0] * dims[1] * dims[2], 4);
      if (v.flat)
        return {
          formula: `$V' = ${texN(V2)} \\text{ cm}^3$`,
          tone: 'no',
          svg,
          lines: [
            'Le plateau garde la hauteur du moule : pas une homothétie.',
            `Son volume est multiplié par ${txtN(round(v.k * v.k, 3))} seulement.`,
          ],
        };
      return {
        formula: `$V' = ${texN(v.k)}^3 \\times 78{,}75 = ${texN(V2)} \\text{ cm}^3$`,
        tone: 'ok',
        svg,
        lines: [
          'La longueur, la largeur et la hauteur sont multipliées par le rapport.',
          `Le moule contient ${txtN(v.k)} × ${txtN(v.k)} × ${txtN(v.k)} = ${txtN(round(v.k ** 3, 3), 3)} savons.`,
        ],
      };
    },
  };
}
/** The scale (px a cm) that keeps the brick and its mould in the view. */
const mScale = (k) =>
  Math.min(20, 380 / (BRICK[0] * k + 0.5 * BRICK[1] * k), 260 / (BRICK[2] * k + 0.4 * BRICK[1] * k));

// ───────────────────────── 'logiciel': a triangle and its image from O, its angles ─────────────────────────

function softwareBench(k0 = -2) {
  const A = [1, 0.5];
  const B = [2.6, 0.5];
  const planOf = (v) => {
    const pts = [[0, 0], A, B, [v.cx, v.cy]].flatMap((p) => [p, [v.k * p[0], v.k * p[1]]]);
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const s = Math.min(60, 560 / Math.max(x1 - x0, 1e-9), 280 / Math.max(y1 - y0, 1e-9));
    return { s, ox: 330 - (s * (x0 + x1)) / 2, oy: 195 + (s * (y0 + y1)) / 2 };
  };
  const pxOf =
    (pl) =>
    ([x, y]) => [round(pl.ox + pl.s * x, 2), round(pl.oy - pl.s * y, 2)];
  return {
    tag: 'Règle le rapport, tire le coin C, ou étire',
    first: { k: k0, cx: 1.6, cy: 1.8, stretch: 0 },
    vars: [
      { id: 'k', before: 'rapport $k$', min: -3, max: 3, digits: 1, size: 3, slider: true, hook: 'data-sv-lab-k' },
    ],
    cases: [
      { label: '$k = -2$', set: { k: -2, stretch: 0 } },
      { label: '$k = 1{,}5$', set: { k: 1.5, stretch: 0 } },
      { label: 'étirée', set: { stretch: 1 } },
    ],
    quests: [
      {
        ask: 'Trouve un rapport pour lequel l’image a la même aire que le triangle.',
        ok: (v) => !v.stretch && Math.abs(v.k) === 1,
      },
    ],
    settle: (v) => ({ k: clamp(round(v.k, 1), -3, 3), cx: clamp(v.cx, -2, 4), cy: clamp(v.cy, 1, 3) }),
    view: VIEW,
    drag: {
      c: ([x, y], v, v0) => {
        const pl = planOf(v0);
        return { cx: Math.round(((x - pl.ox) / pl.s) * 5) / 5, cy: Math.round(((pl.oy - y) / pl.s) * 5) / 5 };
      },
    },
    press: { stretch: (v) => ({ stretch: v.stretch ? 0 : 1 }) },
    draw: (v) => {
      const pts = [A, B, [v.cx, v.cy]];
      const img = v.stretch ? scalePoly(pts, v.k).map(([x, y]) => [round(2 * x, 6), y]) : scalePoly(pts, v.k);
      const ppx = pxOf(planOf(v));
      let svg = `<rect width="${VIEW[0]}" height="${VIEW[1]}" fill="#fff"/>`;
      if (v.k !== 0) svg += poly(img.map(ppx), '#eef2fb', v.stretch ? ORANGE : GREY);
      svg += poly(pts.map(ppx), '#dfe8fb', BLUE);
      const [ox, oy] = ppx([0, 0]);
      svg += `<path d="M${ox - 7} ${oy - 7}l14 14M${ox + 7} ${oy - 7}l-14 14" stroke="${INK}" stroke-width="3"/>${textSvg(ox - 10, oy + 20, 'O', { size: 16, anchor: 'end' })}`;
      const [cx, cy] = ppx([v.cx, v.cy]);
      svg += gripSvg('c', cx, cy, 'xy');
      svg += `<g data-press="stretch" transform="translate(520 310)"><rect width="180" height="44" rx="12" fill="${v.stretch ? ORANGE : BLUE}"/>${textSvg(90, 29, v.stretch ? 'Annuler' : 'Étirer ↔', { size: 16, cls: 'sv-lab-white' })}</g>`;
      const a = [0, 1, 2].map((i) => txtN(angleAt(pts, i), 0));
      if (v.k === 0)
        return {
          formula: '$k = 0$',
          tone: 'no',
          svg,
          lines: ['Le rapport $0$ envoie tout sur $O$ : ce n’est pas une homothétie.'],
        };
      const b = [0, 1, 2].map((i) => txtN(angleAt(img, i), 0));
      const ratio = round(areaOf(img) / areaOf(pts), 4);
      if (v.stretch)
        return {
          formula: `$${a[2]}^\\circ \\longrightarrow ${b[2]}^\\circ$`,
          tone: 'no',
          svg,
          lines: ['Étirée en largeur seulement, la figure change d’angles : ce n’est pas une homothétie.'],
        };
      return {
        formula: `$\\widehat{C} = \\widehat{C'} = ${a[2]}^\\circ$`,
        tone: 'ok',
        svg,
        lines: [
          `Angles du triangle : ${a.join('°, ')}° ; de l’image : ${b.join('°, ')}°.`,
          `Les côtés sont multipliés par ${txtN(Math.abs(v.k))}, l’aire par ${txtN(ratio, 4)}.`,
        ],
      };
    },
  };
}

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'etiquette', first } = {}) => ({
  prefix: 'sv',
  kind,
  ...(kind === 'moule' ? mouldBench(first) : kind === 'logiciel' ? softwareBench(first) : labelBench(first)),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
