/**
 * « Les carreaux de ciment » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind (the story's):
 * 'calque' — a strip of tiles, the flag of motif 1 and its images by the move pressed (glisser, retourner, demi-tour,
 * quart de tour, agrandir), the strip pulled longer by its last tile; 'rosace' — a rosace of n petals (typed), its petal
 * symmetric or a pinwheel's arm (pressed), its tracing turned by hand: on the petals again or not, its axes drawn;
 * 'tampon' — Léon's stamp, the angle typed, the pin dragged off the cross: the flower closes or overlaps. A bench only
 * shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import {
  ARM,
  FLAG,
  STAMP,
  angleOf,
  move,
  norm360,
  petal,
  reflectAll,
  rosaceOf,
  rot,
  rotAll,
  round,
  scaleAll,
  stampsOf,
} from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';
const INK = '#16203d';
const texN = (v, d = 2) => String(round(v, d)).replace('.', '{,}');

const btn = (id, label, x, y, w = 120, on = false) =>
  `<g data-press="${id}" transform="translate(${x} ${y})"><rect width="${w}" height="38" rx="10" fill="${on ? BLUE : '#fff'}" stroke="${BLUE}" stroke-width="2"/>${textSvg(w / 2, 26, label, { size: 16, cls: on ? 'is-white' : '' })}</g>`;
const poly = (P, px, fill, stroke, w = 2.5) =>
  `<polygon points="${P.map((p) => px(p).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;

// ───────────────────────── 'calque': a strip, motif 1 and its images ─────────────────────────

/** The moves of the strip: each next motif is the move of the one before, about the joint between their tiles. */
const MOVES = {
  slide: { label: 'glisser', name: 'translation de $20$ cm' },
  flip: { label: 'retourner', name: 'symétrie d’axe le joint' },
  half: { label: 'demi-tour', name: 'symétrie de centre le milieu du joint' },
  quarter: { label: 'quart de tour', name: 'rotation de $90^\\circ$ ↺' },
  grow: { label: 'agrandir', name: 'homothétie de rapport $2$' },
};
/** The next motif of the strip from motif i (cm; the joint between tile i and tile i + 1 is x = 20(i + 1)). PURE. */
function nextMotif(op, P, i) {
  const x = 20 * (i + 1);
  if (op === 'slide') return move(P, [20, 0]);
  if (op === 'flip') return reflectAll(P, [x, 0], [x, 20]);
  if (op === 'half') return rotAll(P, 180, [x, 10]);
  if (op === 'quarter') return rotAll(P, 90, [x, 10]);
  return scaleAll(P, 2, [x, 10]);
}
/** The strip of n motifs (PURE). */
export function stripOf(op, n) {
  const out = [FLAG];
  for (let i = 1; i < n; i += 1) out.push(nextMotif(op, out[i - 1], i - 1));
  return out;
}
/** Two motifs lie on each other (PURE). */
const sameSet = (A, B) =>
  A.length === B.length && A.every((p) => B.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6));
const C = { x0: 60, y0: 230, k: 6 };
const cPx = ([x, y]) => [round(C.x0 + C.k * x, 2), round(C.y0 - C.k * y, 2)];

function calqueBench() {
  return {
    tag: 'Choisis le mouvement du calque, allonge la frise',
    first: { op: 'flip', n: 2 },
    vars: [{ id: 'n', before: 'motifs', after: '', min: 2, max: 5, size: 1, hook: 'data-tw-lab-n' }],
    cases: [
      { label: 'Une frise : glisser', set: { op: 'slide', n: 4 } },
      { label: 'Le miroir', set: { op: 'flip', n: 2 } },
      { label: 'Le demi-tour', set: { op: 'half', n: 3 } },
      { label: 'Le piège : glissé ou retourné ?', set: { op: 'flip', n: 3 } },
    ],
    quests: [
      {
        ask: 'Fais une frise de trois motifs avec une symétrie.',
        ok: (v) => (v.op === 'flip' || v.op === 'half') && v.n >= 3,
      },
      { ask: 'Une frise de cinq motifs qui pointent tous du même côté.', ok: (v) => v.op === 'slide' && v.n === 5 },
    ],
    settle: (v) => ({ n: v.op === 'grow' ? 2 : clamp(Math.round(v.n), 2, 5) }),
    view: VIEW,
    drag: { n: ([x]) => ({ n: clamp(Math.round((x - C.x0) / (20 * C.k)), 2, 5) }) },
    press: { op: (v, arg) => ({ op: arg }) },
    draw: (v) => {
      const strip = stripOf(v.op, v.n);
      let svg = '';
      for (let i = 0; i < v.n; i += 1) {
        const [x, y] = cPx([20 * i, 20]);
        svg += `<rect x="${x}" y="${y}" width="${20 * C.k}" height="${20 * C.k}" fill="#f4efe6" stroke="#d8cfbd" stroke-width="2"/>`;
      }
      strip.forEach((P, i) => {
        svg += poly(P, cPx, i ? '#fde7cf' : '#dfe8fb', i ? ORANGE : BLUE);
        const c = cPx([P.reduce((s, p) => s + p[0], 0) / P.length, Math.max(...P.map((p) => p[1]))]);
        svg += textSvg(c[0], Math.max(18, c[1] - 10), String(i + 1), { size: 16 });
      });
      for (let i = 1; i < v.n; i += 1) {
        const [x, y] = cPx([20 * i, 20]);
        svg += `<line x1="${x}" y1="${y - 14}" x2="${x}" y2="${y + 20 * C.k + 14}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      }
      const [gx, gy] = cPx([20 * v.n, 10]);
      svg += gripSvg('n', gx, gy, 'x');
      Object.entries(MOVES).forEach(([id, m], i) => {
        svg += btn(`op:${id}`, m.label, 8 + i * 142, 318, 132, v.op === id);
      });
      const three = v.n >= 3 && sameSet(move(strip[0], [40, 0]), strip[2]);
      return {
        formula: `$1 \\to 2$ : ${MOVES[v.op].name}`,
        tone: 'ok',
        svg,
        lines: [
          v.op === 'slide'
            ? 'Le calque glisse : chaque motif garde son sens.'
            : v.op === 'grow'
              ? 'Le calque s’agrandit depuis le milieu du joint : les longueurs doublent.'
              : 'Le calque bouge sans glisser : le motif $2$ ne pointe pas comme le motif $1$.',
          v.n >= 3
            ? three
              ? 'Le motif $3$ est le motif $1$ glissé de $40$ cm : deux fois ce mouvement font une translation.'
              : 'Le motif $3$ n’est pas le motif $1$ glissé : regarde de quel côté il pointe.'
            : 'Allonge la frise : tire la poignée du dernier carreau.',
        ],
      };
    },
  };
}

// ───────────────────────── 'rosace': n petals, the tracing turned, the axes ─────────────────────────

const RK = 150 / 292;
const R0 = [190, 185];
const rPx = ([x, y]) => [round(R0[0] + RK * x, 2), round(R0[1] - RK * y, 2)];
/** A turn of θ lays the rosace of n on itself when n turns of it make whole turns (PURE, exact). */
export const lands = (n, theta) => Math.abs((theta * n) / 360 - Math.round((theta * n) / 360)) < 1e-9;
/** Its axes: n if the petal is symmetric, none for a pinwheel's arm (PURE). */
export const axesOf = (n, sym) => (sym ? n : 0);

function rosaceBench() {
  return {
    tag: 'Change le nombre de pétales, tourne le calque',
    first: { n: 8, sym: true, theta: 30 },
    vars: [
      { id: 'n', before: 'pétales', after: '', min: 3, max: 24, size: 2, hook: 'data-tw-lab-n' },
      { id: 'theta', before: 'calque', after: '°', min: 0, max: 360, size: 3, hook: 'data-tw-lab-theta' },
    ],
    cases: [
      { label: 'Le carreau fleur', set: { n: 8, sym: true, theta: 45 } },
      { label: '$6$ pétales', set: { n: 6, sym: true, theta: 60 } },
      { label: 'Le piège : le moulin', set: { n: 4, sym: false, theta: 90 } },
    ],
    quests: [
      { ask: 'Une rosace sans axe de symétrie.', ok: (v) => !v.sym },
      {
        ask: 'Fais retomber le calque sur une rosace de $9$ pétales.',
        ok: (v) => v.n === 9 && lands(9, v.theta) && norm360(v.theta) !== 0,
      },
    ],
    settle: (v) => ({ n: clamp(Math.round(v.n), 3, 24), theta: clamp(Math.round(v.theta), 0, 360) }),
    view: VIEW,
    drag: { t: ([x, y]) => ({ theta: Math.round(norm360(angleOf([x - R0[0], R0[1] - y]) - 90)) }) },
    press: { sym: (v, arg) => ({ sym: arg === 'on' }) },
    draw: (v) => {
      const motif = v.sym ? petal(v.n) : ARM;
      const polys = rosaceOf(v.n, motif);
      const on = lands(v.n, v.theta);
      let svg = `<circle cx="${R0[0]}" cy="${R0[1]}" r="160" fill="#f6f2ea" stroke="#d8cfbd" stroke-width="2"/>`;
      if (v.sym)
        for (let i = 0; i < v.n; i += 1) {
          const a = 90 + (180 * i) / v.n;
          const [p, q] = [rPx(rot([300, 0], a)), rPx(rot([-300, 0], a))];
          svg += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${INK}" stroke-width="1" stroke-dasharray="4 5" opacity="0.45"/>`;
        }
      polys.forEach((P) => {
        svg += poly(P, rPx, '#dfe8fb', BLUE, 2);
      });
      polys.forEach((P) => {
        svg += poly(rotAll(P, v.theta), rPx, on ? 'rgba(59,108,246,0.12)' : 'rgba(240,138,36,0.18)', ORANGE, 2);
      });
      const g = rPx(rot([300, 0], 90 + v.theta));
      svg += `<line x1="${R0[0]}" y1="${R0[1]}" x2="${g[0]}" y2="${g[1]}" stroke="${ORANGE}" stroke-width="2"/>`;
      svg += gripSvg('t', g[0], g[1], 'xy');
      svg += `<circle cx="${R0[0]}" cy="${R0[1]}" r="6" fill="${INK}"/>`;
      svg += btn('sym:on', 'pétale symétrique', 400, 220, 200, v.sym);
      svg += btn('sym:off', 'bras de moulin', 400, 268, 200, !v.sym);
      svg += textSvg(400, 70, `calque tourné de ${v.theta}°`, { anchor: 'start', size: 18 });
      svg += textSvg(400, 102, on ? 'il retombe sur la rosace' : 'il ne retombe pas', { anchor: 'start', size: 18 });
      svg += textSvg(400, 134, `axes : ${axesOf(v.n, v.sym)}`, { anchor: 'start', size: 18 });
      const step = 360 / v.n;
      return {
        formula: `$\\alpha = 360^\\circ \\div ${v.n} = ${texN(step)}^\\circ$`,
        tone: 'ok',
        svg,
        lines: [
          on
            ? `Tourné de $${v.theta}^\\circ$, soit $${Math.round(v.theta / step)}$ fois $${texN(step)}^\\circ$ : le calque retombe sur les pétales.`
            : `Tourné de $${v.theta}^\\circ$ : ce n’est pas un multiple de $${texN(step)}^\\circ$, le calque tombe entre les pétales.`,
          v.sym
            ? `Pétales symétriques : $${v.n}$ axes, un par pétale et un entre deux pétales.`
            : 'Bras de moulin : la rosace retombe en tournant, mais aucun pliage ne marche.',
        ],
      };
    },
  };
}

// ───────────────────────── 'tampon': Léon's stamp ─────────────────────────

const T = { x: 200, y: 190, k: 0.5 };
/** The stamp's petal in the bench (px from its pin, y down). */
const stampAt = (pin, deg) =>
  rotAll(STAMP, deg).map(([x, y]) => [round(pin[0] + T.k * x, 2), round(pin[1] - T.k * y, 2)]);

function tamponBench() {
  return {
    tag: 'Tape l’angle du tampon, déplace sa punaise',
    first: { alpha: 50, dx: 0 },
    vars: [
      { id: 'alpha', before: 'angle', after: '°', min: 1, max: 180, size: 4, digits: 1, hook: 'data-tw-lab-alpha' },
    ],
    cases: [
      { label: 'Le sol : $22{,}5^\\circ$', set: { alpha: 22.5, dx: 0 } },
      { label: '$40^\\circ$', set: { alpha: 40, dx: 0 } },
      { label: 'Le piège : $65^\\circ$', set: { alpha: 65, dx: 0 } },
      { label: 'Punaise décalée', set: { alpha: 40, dx: 2 } },
    ],
    quests: [
      {
        ask: 'Un angle entier qui ferme la fleur avec plus de $30$ pétales.',
        ok: (v) => Number.isInteger(v.alpha) && stampsOf(v.alpha).closes && stampsOf(v.alpha).n > 30,
      },
      {
        ask: 'Une fleur dont le quatrième pétale chevauche le premier.',
        ok: (v) => !stampsOf(v.alpha).closes && stampsOf(v.alpha).n === 3,
      },
    ],
    settle: (v) => ({ alpha: clamp(round(v.alpha, 1), 1, 180), dx: clamp(Math.round(v.dx), -2, 2) }),
    view: VIEW,
    drag: { pin: ([x]) => ({ dx: clamp(Math.round((x - T.x) / 45), -2, 2) }) },
    press: {},
    draw: (v) => {
      const s = stampsOf(v.alpha);
      const pin = [T.x + 45 * v.dx, T.y];
      let svg = '';
      for (let i = -4; i <= 4; i += 1)
        svg += `<line x1="${T.x + 45 * i}" y1="20" x2="${T.x + 45 * i}" y2="360" stroke="#e3dccd" stroke-width="1.5"/>`;
      svg += `<path d="M${T.x - 14} ${T.y}h28M${T.x} ${T.y - 14}v28" stroke="${INK}" stroke-width="3"/>`;
      const laid = s.closes ? s.n : s.n + 1;
      const shown = Math.min(laid, 48);
      for (let i = 0; i < shown; i += 1) {
        const over = !s.closes && i === laid - 1;
        svg += `<polygon points="${stampAt(pin, 90 + i * v.alpha)
          .map((p) => p.join(','))
          .join(
            ' ',
          )}" fill="${over ? 'rgba(230,70,70,0.25)' : 'rgba(59,108,246,0.16)'}" stroke="${over ? '#d64545' : BLUE}" stroke-width="2"/>`;
      }
      svg += gripSvg('pin', pin[0], pin[1], 'x');
      svg += textSvg(
        400,
        70,
        s.closes ? `la fleur se ferme : ${s.n} pétales` : `le pétale ${s.n + 1} chevauche le premier`,
        { anchor: 'start', size: 18 },
      );
      svg += textSvg(400, 102, v.dx ? `punaise à ${Math.abs(v.dx) * 10} cm de la croix` : 'punaise sur la croix', {
        anchor: 'start',
        size: 18,
      });
      return {
        formula: s.closes
          ? `$${s.n} \\times ${texN(v.alpha, 1)}^\\circ = 360^\\circ$`
          : `$${s.n} \\times ${texN(v.alpha, 1)}^\\circ = ${texN(s.over, 1)}^\\circ > 360^\\circ$`,
        tone: 'ok',
        svg,
        lines: [
          s.closes
            ? `$${texN(v.alpha, 1)}^\\circ$ tient $${s.n}$ fois dans un tour : la fleur se ferme.`
            : `$${texN(v.alpha, 1)}^\\circ$ ne tient pas un nombre entier de fois dans $360^\\circ$ : le pétale ${s.n + 1} déborde.`,
          v.dx
            ? 'La fleur tourne autour de la punaise, pas autour de la croix.'
            : 'La fleur tourne autour de la croix, son centre.',
        ],
      };
    },
  };
}

const BENCHES = { calque: calqueBench, rosace: rosaceBench, tampon: tamponBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'calque' } = {}) => ({
  prefix: 'tw',
  kind,
  ...BENCHES[kind](),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
