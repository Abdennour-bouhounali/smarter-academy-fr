/**
 * « Ombres et lumière » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind (`{ kind,
 * first }`, the story's): 'lampe' — the lamp's foot O, a triangle whose corner he drags, k from 0,2 to 4, the rays and
 * the shadow live; 'agrandisseur' — the same through a lens, k from −5 to 5 (the side changes with the sign; −1 is the
 * half-turn); 'theatre' — the side view of the theatre, the puppet slid on its rail, the two quotients live and equal,
 * the puppet leaned (no homothety). A bench only shows: it never marks him. Every image is cast from its ray.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { castOnDrap, round, texN, txtN } from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';
const INK = '#16203d';
const GREY = '#8a93ab';

// ───────────────────────── 'lampe' and 'agrandisseur': a triangle and its image from O ─────────────────────────

const A = [2, 1];
const B = [4, 1];
/**
 * The plan: the triangle A, B fixed, C dragged, and its image; the scale FITS what is drawn (O, the triangle, its image)
 * in the view, at most 45 px a unit, so a small ratio and a large one are both seen whole. PURE.
 */
const planOf = (v) => {
  const pts = [[0, 0], A, B, [v.cx, v.cy]].flatMap((p) => [p, [v.k * p[0], v.k * p[1]]]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const s = Math.min(45, (VIEW[0] - 120) / Math.max(x1 - x0, 1e-9), (VIEW[1] - 90) / Math.max(y1 - y0, 1e-9));
  return { s, ox: VIEW[0] / 2 - (s * (x0 + x1)) / 2, oy: VIEW[1] / 2 + (s * (y0 + y1)) / 2 };
};
const pxOf =
  (pl) =>
  ([x, y]) => [round(pl.ox + pl.s * x, 2), round(pl.oy - pl.s * y, 2)];

function figureBench(kind, k0) {
  const neg = kind === 'agrandisseur';
  const lo = neg ? -5 : 0.2;
  const hi = neg ? 5 : 4;
  return {
    tag: neg ? 'Règle le rapport, ou tire le coin C' : 'Règle la lampe, ou tire le coin C',
    first: { k: k0, cx: 3, cy: 3 },
    vars: [
      { id: 'k', before: 'rapport $k$', min: lo, max: hi, digits: 1, size: 3, slider: true, hook: 'data-ol-lab-k' },
    ],
    cases: neg
      ? [
          { label: '$k = -5$', set: { k: -5 } },
          { label: '$k = -1$', set: { k: -1 } },
          { label: '$k = 0{,}5$', set: { k: 0.5 } },
        ]
      : [
          { label: '$k = 1{,}5$', set: { k: 1.5 } },
          { label: '$k = 0{,}5$', set: { k: 0.5 } },
          { label: '$k = 1$', set: { k: 1 } },
        ],
    quests: neg
      ? [
          {
            ask: 'Trouve $k$ pour que l’image soit la symétrique de la figure par rapport à $O$.',
            ok: (v) => v.k === -1,
          },
        ]
      : [{ ask: 'Fais une ombre deux fois plus petite que la figure.', ok: (v) => v.k === 0.5 }],
    settle: (v) => ({ k: clamp(round(v.k, 1), lo, hi), cx: clamp(v.cx, -4, 6), cy: clamp(v.cy, -4, 4) }),
    view: VIEW,
    drag: {
      c: ([x, y], v, v0) => {
        const pl = planOf(v0);
        return { cx: Math.round(((x - pl.ox) / pl.s) * 2) / 2, cy: Math.round(((pl.oy - y) / pl.s) * 2) / 2 };
      },
    },
    draw: (v) => {
      const ppx = pxOf(planOf(v));
      const C = [v.cx, v.cy];
      const pts = [A, B, C];
      // each image cast along its ray: O + k × (P − O), the ray drawn through O
      const img = pts.map(([x, y]) => [round(v.k * x, 6), round(v.k * y, 6)]);
      let svg = `<rect width="${VIEW[0]}" height="${VIEW[1]}" fill="${neg ? '#fbeeee' : '#fffdf2'}"/>`;
      for (let i = 0; i < 3; i += 1) {
        const far = [pts[i], img[i]].reduce((a, b) => (Math.hypot(...b) > Math.hypot(...a) ? b : a));
        const [x0, y0] = ppx(v.k < 0 ? img[i] : [0, 0]);
        const [x1, y1] = ppx(v.k < 0 ? pts[i] : far);
        svg += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#e6c74a" stroke-width="2"/>`;
      }
      const poly = (list, fill, stroke) =>
        `<path d="M${list.map((p) => ppx(p).join(' ')).join('L')}z" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`;
      if (v.k !== 0) svg += poly(img, neg ? '#f6e1dd' : '#d9dce6', GREY);
      svg += poly(pts, '#dfe8fb', BLUE);
      const [ox, oy] = ppx([0, 0]);
      svg += `<circle cx="${ox}" cy="${oy}" r="6" fill="${INK}"/>${textSvg(ox - 12, oy + 22, 'O', { size: 18, anchor: 'end' })}`;
      ['A', 'B', 'C'].forEach((n, i) => {
        const [x, y] = ppx(pts[i]);
        const [x2, y2] = ppx(img[i]);
        svg += textSvg(x + 10, y - 8, n, { size: 15, anchor: 'start' });
        if (v.k !== 0) svg += textSvg(x2 + 10, y2 - 8, `${n}’`, { size: 15, anchor: 'start', cls: 'ol-lab-grey' });
      });
      svg += gripSvg('c', ...ppx(C), 'xy');
      const OC = round(Math.hypot(...C), 2);
      const OC2 = round(Math.abs(v.k) * Math.hypot(...C), 2);
      const sign = (x, exact) => (round(x, 6) === round(exact, 2) ? '=' : '\\approx');
      const kind2 =
        v.k === 0
          ? 'le rapport $0$ envoie tout sur $O$ : ce n’est pas une homothétie'
          : v.k === 1
            ? 'le rapport $1$ laisse chaque point à sa place'
            : v.k === -1
              ? 'le rapport $-1$ : le demi-tour autour de $O$, la symétrie centrale'
              : Math.abs(v.k) > 1
                ? 'un agrandissement'
                : 'une réduction';
      const lines = [
        v.k < 0
          ? 'Chaque image est sur la droite qui passe par $O$, de l’autre côté.'
          : 'Chaque image est sur la demi-droite qui part de $O$.',
        `$OC ${sign(Math.hypot(...C), OC)} ${texN(OC)}$ et $OC' ${sign(Math.abs(v.k) * Math.hypot(...C), OC2)} ${texN(OC2)}$ : ${kind2}.`,
      ];
      return {
        formula: v.k < 0 ? `$OC' = ${texN(-v.k)} \\times OC$` : `$OC' = ${texN(v.k)} \\times OC$`,
        tone: v.k === 0 ? 'no' : 'ok',
        svg,
        lines,
      };
    },
  };
}

// ───────────────────────── 'theatre': the side view, the two quotients ─────────────────────────

/** The theatre: the lamp at (40, 330), 1 px a cm on both axes. */
const TV = { ox: 40, oy: 330, k: 1 };

function theatreBench(d0 = 110) {
  return {
    tag: 'Glisse la marionnette, ou change les mesures',
    first: { h: 28, d: d0, D: 385, tilt: 0 },
    vars: [
      { id: 'h', before: 'marionnette', after: 'cm', min: 10, max: 40, size: 2, hook: 'data-ol-lab-h' },
      { id: 'd', before: 'lampe → marionnette', after: 'cm', min: 80, max: 400, size: 3, hook: 'data-ol-lab-d' },
      { id: 'D', before: 'lampe → drap', after: 'cm', min: 200, max: 500, size: 3, hook: 'data-ol-lab-dd' },
    ],
    cases: [
      { label: 'le dragon', set: { h: 28, d: 110, D: 385, tilt: 0 } },
      { label: 'le chat', set: { h: 19, d: 90, D: 405, tilt: 0 } },
      { label: 'marionnette penchée', set: { tilt: 1 } },
    ],
    quests: [
      {
        ask: 'Une ombre de $1$ m pour une marionnette de $25$ cm.',
        ok: (v) => !v.tilt && v.h === 25 && round(castOnDrap(v.D, v.d, v.h), 6) === 100,
      },
    ],
    settle: (v) => ({
      h: clamp(Math.round(v.h), 10, 40),
      D: clamp(Math.round(v.D), 200, 500),
      d: clamp(Math.round(v.d), 80, Math.min(400, Math.round(v.D) - 20)),
    }),
    view: VIEW,
    drag: { puppet: ([x]) => ({ d: Math.round((x - TV.ox) / TV.k / 5) * 5 }) },
    press: { tilt: (v) => ({ tilt: v.tilt ? 0 : 1 }) },
    draw: (v) => {
      const lean = v.tilt ? -0.6 * v.h : 0;
      const top = [v.d + lean, v.h];
      // the ray from the lamp through the puppet's top, followed to the drap
      const s = castOnDrap(v.D, top[0], v.h);
      const X = (cm) => round(TV.ox + TV.k * cm, 2);
      const Y = (cm) => round(TV.oy - TV.k * cm, 2);
      let svg = `<rect width="${VIEW[0]}" height="${VIEW[1]}" fill="#f1effa"/>`;
      svg += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(v.D)}" y2="${Y(Math.min(s, 320))}" stroke="#e6c74a" stroke-width="2"/>`;
      svg += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(v.D)}" y2="${Y(0)}" stroke="${GREY}" stroke-width="2" stroke-dasharray="6 5"/>`;
      svg += `<path d="M${X(0) - 14} ${Y(0) - 10}h18l8 10l-8 10h-18z" fill="#fff1a8" stroke="${INK}" stroke-width="2"/>`;
      svg += `<rect x="${X(v.D)}" y="10" width="10" height="${TV.oy + 20}" fill="#fbfaf6" stroke="#d6d0c4" stroke-width="2"/>`;
      svg += `<rect x="${X(v.D) - 4}" y="${Y(Math.min(s, 320))}" width="8" height="${round(Math.min(s, 320) * TV.k, 2)}" fill="#5d6680" opacity="0.6"/>`;
      svg += `<line x1="${X(v.d)}" y1="${Y(0)}" x2="${X(top[0])}" y2="${Y(top[1])}" stroke="${BLUE}" stroke-width="6" stroke-linecap="round"/>`;
      svg += gripSvg('puppet', X(v.d), Y(0) + 22, 'x');
      svg += textSvg(X(v.D) - 10, Math.max(Y(Math.min(s, 320)) - 8, 20), `${txtN(round(s, 1))} cm`, {
        size: 15,
        anchor: 'end',
      });
      svg += `<g data-press="tilt" transform="translate(500 300)"><rect width="200" height="44" rx="12" fill="${v.tilt ? ORANGE : BLUE}"/>${textSvg(100, 29, v.tilt ? 'Redresser' : 'Pencher', { size: 16, cls: 'ol-lab-white' })}</g>`;
      if (v.tilt)
        return {
          formula: `$\\dfrac{OA'}{OA} \\neq \\dfrac{A'B'}{AB}$`,
          tone: 'no',
          svg,
          lines: [
            'La marionnette n’est plus parallèle au drap : pas de Thalès.',
            'Son ombre n’est pas l’image par une homothétie.',
          ],
        };
      const k = round(v.D / v.d, 3);
      const kEq = (v.D * 1000) % v.d === 0 ? '=' : '\\approx';
      const sEq = (v.D * v.h * 100) % v.d === 0 ? '=' : '\\approx';
      return {
        formula: `$\\dfrac{OA'}{OA} = \\dfrac{${v.D}}{${v.d}} ${kEq} ${texN(k)} \\qquad \\dfrac{A'B'}{AB} ${sEq} \\dfrac{${texN(round(s, 2))}}{${v.h}} ${kEq} ${texN(k)}$`,
        tone: 'ok',
        svg,
        lines: [
          'Les deux quotients sont égaux : c’est le rapport de l’homothétie de centre la lampe.',
          `L’ombre mesure ${txtN(round(s, 1))} cm${(v.D * v.h * 10) % v.d === 0 ? '' : ' environ'}.`,
        ],
      };
    },
  };
}

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'lampe', first } = {}) => ({
  prefix: 'ol',
  kind,
  ...(kind === 'theatre' ? theatreBench(first) : figureBench(kind, first ?? (kind === 'lampe' ? 1.5 : -2))),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
