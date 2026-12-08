/**
 * « L’ATELIER DES DEUX CARRÉS » — the pure mathematics and the words of `tools/SquaresAtelier.jsx` (lesson
 * in `tools.js`, world `slab-yard`). Five ways to see (a + b)(a − b) = a² − b²:
 *   cut     a square of side a, a corner of side b cut away, the band cut, slid and turned into a rectangle a + b by a − b
 *   slabs   the four products of (kx ± c)(kx ± c) on a board; the two cross slabs cancel (or add, for a square)
 *   spot    two terms composed from chips: is each a square, and what does the − between them allow
 *   mental  two numbers around a middle: m² − d², or two squares as a product
 *   odds    n² − (n − g)²: the band of the big square unfolds into a bar g by 2n − g
 * Every number a sentence says is computed here; the expansion of a product is the slab yard's own (`expand`).
 * Words describe what is on screen; they never judge.
 */
import { expand } from '../../gameworld/slabYard/engine/poly';

const NB = ' '; // before « : », inside « … », between a number and its unit
const NNB = ' '; // before « ; ! ? »

// ───────────────────────── numbers ─────────────────────────

/** A number inside a formula: « 2\,491 », « 99{,}99 », « -4 ». */
export function numTex(n) {
  const neg = n < 0;
  const [i, d] = String(Math.abs(Math.round(n * 1e6) / 1e6)).split('.');
  const g = i.length >= 4 ? i.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') : i;
  return `${neg ? '-' : ''}${g}${d ? `{,}${d}` : ''}`;
}
const T = numTex;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
/** Smooth start and stop of a move (0 → 1). */
const ease = (t) => t * t * (3 - 2 * t);
const lerp = (u, v, t) => u + (v - u) * t;

// ───────────────────────── the situations ─────────────────────────

const LEN = { m: 'm', cm: 'cm' };
const AREA = { m: 'm²', cm: 'cm²' };
/** A length and an area of a situation, as a sentence writes them. */
const lenOf = (unit, n) => `$${T(n)}$${NB}${LEN[unit] ?? unit}`;
const areaOf = (unit, n) => `$${T(n)}$${NB}${AREA[unit] ?? unit}`;

/**
 * The wall of situations. `view` is the view a card opens; each carries the values of that view.
 * cut: a, b, unit, ranges [min, max, step], intro(a, b), what (what is left). slabs: k, c, form, dir.
 * mental: mm, m, d, say(lo, hi, res). odds: n, g, say(n, g).
 */
export const SITUATIONS = [
  {
    id: 'free',
    view: 'cut',
    name: 'À moi',
    line: 'Tes deux carrés',
    a: 7,
    b: 3,
    unit: 'carreaux',
    range: [2, 12, 1],
    intro: (a, b) => `Un carré de ${lenOf('carreaux', a)} de côté, un coin carré de ${lenOf('carreaux', b)} retiré.`,
    what: '',
  },
  {
    id: 'lawn',
    view: 'cut',
    name: 'La pelouse',
    line: 'Une piscine dans un coin',
    a: 12,
    b: 4,
    unit: 'm',
    range: [5, 20, 1],
    intro: (a, b) =>
      `Le jardin carré de Yanis mesure ${lenOf('m', a)} de côté${NNB}; sa piscine carrée, ${lenOf('m', b)}.`,
    what: 'de gazon à tondre',
  },
  {
    id: 'photo',
    view: 'cut',
    name: 'Le cadre photo',
    line: 'Une photo dans son cadre',
    a: 30,
    b: 20,
    unit: 'cm',
    range: [10, 40, 1],
    intro: (a, b) =>
      `Un cadre carré de ${lenOf('cm', a)}, une photo carrée de ${lenOf('cm', b)}${NB}: poussée dans un coin, l’aire de bois ne change pas.`,
    what: 'de bois',
  },
  {
    id: 'bracket',
    view: 'cut',
    name: 'L’équerre',
    line: 'Une plaque d’acier entaillée',
    a: 8,
    b: 5,
    unit: 'cm',
    range: [3, 12, 1],
    intro: (a, b) =>
      `Une plaque d’acier carrée de ${lenOf('cm', a)}, un coin de ${lenOf('cm', b)} découpé${NB}: une équerre de fixation.`,
    what: 'd’acier',
  },
  {
    id: 'tile',
    view: 'cut',
    name: 'Le carreau entaillé',
    line: 'Pour passer un tuyau',
    a: 20,
    b: 6,
    unit: 'cm',
    range: [10, 30, 1],
    intro: (a, b) =>
      `Un carreau de ${lenOf('cm', a)} de côté, entaillé d’un coin de ${lenOf('cm', b)} pour passer un tuyau.`,
    what: 'de carrelage',
  },
  {
    id: 'field',
    view: 'cut',
    name: 'Le champ',
    line: 'Une parcelle vendue',
    a: 90,
    b: 30,
    unit: 'm',
    range: [30, 120, 10],
    intro: (a, b) =>
      `Un champ carré de ${lenOf('m', a)} de côté${NNB}; une parcelle carrée de ${lenOf('m', b)} est vendue.`,
    what: 'à cultiver',
  },
  {
    id: 'chess',
    view: 'cut',
    name: 'L’échiquier',
    line: 'Un coin caché',
    a: 8,
    b: 3,
    unit: 'cases',
    range: [4, 12, 1],
    intro: (a, b) => `Un plateau de $${a} \\times ${a}$ cases, un coin de $${b} \\times ${b}$ cases caché.`,
    what: 'visibles',
  },
  {
    id: 'window',
    view: 'cut',
    name: 'Le mur à peindre',
    line: 'Une fenêtre carrée',
    a: 6,
    b: 2,
    unit: 'm',
    range: [3, 10, 1],
    intro: (a, b) =>
      `Un mur carré de ${lenOf('m', a)}, une fenêtre carrée de ${lenOf('m', b)}${NB}: placée dans un coin, l’aire à peindre ne change pas.`,
    what: 'à peindre',
  },
  {
    id: 'park',
    view: 'cut',
    name: 'Les allées du square',
    line: 'Autour d’une pelouse',
    a: 20,
    b: 16,
    unit: 'm',
    range: [10, 30, 1],
    intro: (a, b) =>
      `Un square de ${lenOf('m', a)} de côté, une pelouse carrée de ${lenOf('m', b)} au milieu${NB}: les allées l’entourent.`,
    what: 'd’allées',
  },
  {
    id: 'pixel',
    view: 'cut',
    name: 'Le pixel art',
    line: 'L’icône d’Inès',
    a: 16,
    b: 6,
    unit: 'pixels',
    range: [8, 32, 1],
    intro: (a, b) => `Inès dessine une icône de $${a} \\times ${a}$ pixels et efface un coin de $${b} \\times ${b}$.`,
    what: 'colorés',
  },
  {
    id: 'terrace',
    view: 'slabs',
    name: 'La terrasse',
    line: 'Un bassin dans un coin',
    k: 1,
    c: 3,
    form: 'diff',
    dir: 'fac',
    say: `Une terrasse carrée de côté $x$, un bassin carré de $3$${NB}m dans un coin${NB}: les palettes de dalles sont rectangulaires.`,
  },
  {
    id: 'bigger',
    view: 'slabs',
    name: 'La terrasse agrandie',
    line: 'Deux mètres de plus',
    k: 1,
    c: 2,
    form: 'plus',
    dir: 'dev',
    say: `Une terrasse carrée de côté $x$, agrandie de $2$${NB}m dans les deux sens${NB}: son aire est $(x + 2)^2$.`,
  },
  {
    id: 'shirts',
    view: 'mental',
    name: 'Les maillots',
    line: '21 maillots à 19 €',
    mm: 'prod',
    m: 20,
    d: 1,
    say: (lo, hi, res) => `Hugo commande $${hi}$ maillots à $${lo}$${NB}€ pour son club${NB}: $${T(res)}$${NB}€.`,
  },
  {
    id: 'concert',
    view: 'mental',
    name: 'Le concert',
    line: '98 rangées de 102 chaises',
    mm: 'prod',
    m: 100,
    d: 2,
    say: (lo, hi, res) =>
      `Adam installe $${lo}$ rangées de $${hi}$ chaises pour un concert en plein air${NB}: $${T(res)}$ places.`,
  },
  {
    id: 'steps',
    view: 'mental',
    name: 'Les pas de Léa',
    line: '101 pas de 99 cm',
    mm: 'prod',
    m: 100,
    d: 1,
    say: (lo, hi, res) =>
      `Léa fait $${hi}$ pas de $${lo}$${NB}cm${NB}: $${T(res)}$${NB}cm, soit $${T(res / 100)}$${NB}m.`,
  },
  {
    id: 'mosaic',
    view: 'mental',
    name: 'La mosaïque',
    line: '47 rangées de 53 carreaux',
    mm: 'prod',
    m: 50,
    d: 3,
    say: (lo, hi, res) => `Chloé pose $${lo}$ rangées de $${hi}$ carreaux${NB}: $${T(res)}$ carreaux.`,
  },
  {
    id: 'grow',
    view: 'odds',
    name: 'La mosaïque grandit',
    line: 'De 24 sur 24 à 25 sur 25',
    n: 25,
    g: 1,
    say: (n, g) =>
      `On agrandit une mosaïque de $${n - g} \\times ${n - g}$ à $${n} \\times ${n}$ carreaux${NB}: $${T(n * n - (n - g) ** 2)}$ carreaux de plus.`,
  },
];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];

// ───────────────────────── view « Couper, recoller » ─────────────────────────

/** The ranges of a and b in a situation: b stays below a, on the same step. */
export function rangesOf(sit, a) {
  const [lo, hi, st] = sit.range;
  return { a: [lo, hi, st], b: [st, Math.max(st, a - st), st] };
}
/** a and b brought back into their ranges (b < a). */
export function settleAB(sit, a, b) {
  const [lo, hi, st] = sit.range;
  const A = clamp(Math.round(a / st) * st, lo, hi);
  return { a: A, b: clamp(Math.round(b / st) * st, st, A - st) };
}

/**
 * Where the band (the piece a − b by b under the big rectangle) is when the hand is at p (0 → 100):
 * 0 → 50 it slides to the right of the square, 50 → 100 it turns a quarter of a turn and climbs into place.
 * → { cx, cy, w, h, angle } in lengths (w, h its sides before turning; angle in degrees).
 */
export function poseOf(a, b, p) {
  const w = a - b;
  const h = b;
  const S0 = [w / 2, a - b / 2];
  const S1 = [a + w / 2, a - b / 2];
  const F = [a + b / 2, w / 2];
  const q = clamp(p, 0, 100);
  if (q <= 50) {
    const t = ease(q / 50);
    return { cx: lerp(S0[0], S1[0], t), cy: lerp(S0[1], S1[1], t), w, h, angle: 0 };
  }
  const t = ease((q - 50) / 50);
  return { cx: lerp(S1[0], F[0], t), cy: lerp(S1[1], F[1], t), w, h, angle: 90 * t };
}
/** The four corners of the band at a pose. */
export function cornersOf({ cx, cy, w, h, angle }) {
  const r = (angle * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
  ].map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
}
/** The box every moment of the move fits in (the drawing is scaled once on it: nothing leaves the stage). */
export function extentOf(a, b) {
  let x0 = 0;
  let y0 = 0;
  let x1 = a;
  let y1 = a;
  for (let p = 0; p <= 100; p += 2)
    for (const [x, y] of cornersOf(poseOf(a, b, p))) {
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
}
/** A grid of unit squares that stays readable: 1, 2, 5, 10… units between two lines, at most 16 lines. */
export const gridStep = (a) => [1, 2, 5, 10, 20, 50].find((g) => a / g <= 16) ?? 100;

/** The phase the figure is in: 'whole' (cut 0), 'hole' (1), 'split' (2, p 0), 'slide', 'turn', 'done'. */
export function phaseOf(cut, p) {
  if (cut <= 0) return 'whole';
  if (cut === 1) return 'hole';
  if (p <= 0) return 'split';
  if (p < 50) return 'slide';
  if (p < 100) return 'turn';
  return 'done';
}

/** A side, as letters or numbers. */
const side = (letters, tex, n) => (letters ? tex : T(n));

/**
 * The labels of the figure, in lengths: { id, x, y, at ('up' | 'down' | 'left' | 'right' | 'in'), tex }.
 * They follow the phase: a side is named where it is on screen, the band carries its own.
 */
export function cutLabels(a, b, cut, p, letters) {
  const ph = phaseOf(cut, p);
  const L = (tex, n) => side(letters, tex, n);
  const out = [];
  const pose = poseOf(a, b, p);
  if (ph === 'done') {
    out.push({ id: 'top', x: (a + b) / 2, y: 0, at: 'up', tex: L('a + b', a + b) });
    out.push({ id: 'left', x: 0, y: (a - b) / 2, at: 'left', tex: L('a - b', a - b) });
    out.push({ id: 'bot-a', x: a / 2, y: a - b, at: 'down', tex: L('a', a) });
    out.push({ id: 'bot-b', x: a + b / 2, y: a - b, at: 'down', tex: L('b', b) });
  } else {
    out.push({ id: 'top', x: a / 2, y: 0, at: 'up', tex: L('a', a) });
    if (ph === 'whole' || ph === 'hole') out.push({ id: 'left', x: 0, y: a / 2, at: 'left', tex: L('a', a) });
    else out.push({ id: 'left', x: 0, y: (a - b) / 2, at: 'left', tex: L('a - b', a - b) });
    out.push({ id: 'hole', x: a - b / 2, y: a, at: 'down', tex: L('b', b) });
    // before the band moves, the corner's second side is named too: a square of side b
    if (ph === 'whole' || ph === 'hole' || ph === 'split')
      out.push({ id: 'hole-side', x: a, y: a - b / 2, at: 'right', tex: L('b', b) });
    if (ph === 'split') {
      out.push({ id: 'band-w', x: (a - b) / 2, y: a, at: 'down', tex: L('a - b', a - b) });
      out.push({ id: 'band-h', x: 0, y: a - b / 2, at: 'left', tex: L('b', b) });
    }
  }
  if (cut >= 2) {
    out.push({
      id: 'in-top',
      x: a / 2,
      y: (a - b) / 2,
      at: 'in',
      tex: letters ? 'a(a - b)' : `${T(a)} \\times ${T(a - b)}`,
    });
    out.push({
      id: 'in-band',
      x: pose.cx,
      y: pose.cy,
      at: 'in',
      tex: letters ? 'b(a - b)' : `${T(b)} \\times ${T(a - b)}`,
    });
  }
  return out;
}

/** The formula line of the cut: the identity, then its numbers. */
export function cutFormula(a, b, letters) {
  const id = '(a + b)(a - b) = a^2 - b^2';
  if (letters) return [id];
  return [
    id,
    `(${T(a)} + ${T(b)})(${T(a)} - ${T(b)}) = ${T(a)}^2 - ${T(b)}^2 = ${T(a + b)} \\times ${T(a - b)} = ${T(a * a - b * b)}`,
  ];
}

/** What the figure shows, in one or two sentences. */
export function cutWords(a, b, cut, p, letters) {
  const L = (tex, n) => `$${side(letters, tex, n)}$`;
  const sq = letters ? '$a^2$' : `$${T(a)}^2 = ${T(a * a)}$`;
  const ph = phaseOf(cut, p);
  if (ph === 'whole') return `Un carré de côté ${L('a', a)}${NB}: son aire est ${sq}.`;
  if (ph === 'hole')
    return letters
      ? `Le coin carré de côté $b$ est retiré${NB}: il reste $a^2 - b^2$.`
      : `Le coin carré de côté $${T(b)}$ est retiré${NB}: il reste $${T(a * a)} - ${T(b * b)} = ${T(a * a - b * b)}$.`;
  if (ph === 'split')
    return `Un trait découpe ce qui reste${NB}: une bande ${L('a', a)} sur ${L('a - b', a - b)} en haut, une bande ${L('a - b', a - b)} sur ${L('b', b)} en bas.`;
  if (ph === 'slide') return 'La bande du bas glisse vers la droite. Son aire ne change pas.';
  if (ph === 'turn') return 'Elle tourne d’un quart de tour et remonte le long du bord droit.';
  return letters
    ? `Elle se recolle${NB}: un rectangle de $a + b$ sur $a - b$. Même aire${NB}: $(a + b)(a - b) = a^2 - b^2$.`
    : `Elle se recolle${NB}: un rectangle de $${T(a + b)}$ sur $${T(a - b)}$, d’aire $${T(a + b)} \\times ${T(a - b)} = ${T(a * a - b * b)}$.`;
}

/** What the situation says with its numbers. */
export function cutSay(sit, a, b) {
  const r = a * a - b * b;
  const what = sit.what ? ` ${sit.what}` : '';
  return `${sit.intro(a, b)} Il reste ${areaOf(sit.unit, r)}${what}, autant qu’un rectangle de ${lenOf(sit.unit, a + b)} sur ${lenOf(sit.unit, a - b)}.`;
}

// ───────────────────────── view « Les dalles » ─────────────────────────

/** The three products he can lay: (kx + c)(kx − c), (kx + c)², (kx − c)² — the signs of c in each bracket. */
export const FORMS = { diff: [1, -1], plus: [1, 1], minus: [-1, -1] };
export const LAST_STEP = 4;

/** « 2x », « x ». */
const kxTex = (k) => (k === 1 ? 'x' : `${k}x`);
/** « 2x + 5 », « 2x - 5 ». */
const bracket = (k, c) => `${kxTex(k)} ${c < 0 ? '-' : '+'} ${T(Math.abs(c))}`;
/** The product written: « (2x + 5)(2x - 5) », « (x + 2)^2 ». */
function productTex(k, c, form) {
  const [s1, s2] = FORMS[form];
  return s1 === s2 ? `(${bracket(k, s1 * c)})^2` : `(${bracket(k, s1 * c)})(${bracket(k, s2 * c)})`;
}
/** A reduced polynomial [c2, c1, c0] in TeX: « 4x^2 - 25 », « x^2 + 4x + 4 ». */
function polyTex([c2, c1, c0]) {
  let out = '';
  const put = (c, lit) => {
    if (!c) return;
    const n = Math.abs(c);
    const body = lit && n === 1 ? lit : `${T(n)}${lit}`;
    out += out ? ` ${c < 0 ? '-' : '+'} ${body}` : `${c < 0 ? '-' : ''}${body}`;
  };
  put(c2, 'x^2');
  put(c1, 'x');
  put(c0, '');
  return out || '0';
}
/** A signed term after another: « + 10x », « - 10x ». */
const signed = (c, lit) => `${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 && lit ? '' : T(Math.abs(c))}${lit}`;

/**
 * The board of a product: the two sides of each bracket, the four cells (kind 'sq' | 'strip' | 'unit', signed count,
 * TeX), the four products written in a row, and the reduced result (the slab yard's `expand`).
 */
export function boardOf(k, c, form) {
  const [s1, s2] = FORMS[form];
  const rows = [kxTex(k), `${s1 < 0 ? '-' : '+'} ${T(c)}`];
  const cols = [kxTex(k), `${s2 < 0 ? '-' : '+'} ${T(c)}`];
  const cells = [
    { id: 'sq', kind: 'sq', n: k * k, tex: `${k === 1 ? '' : T(k * k)}x^2` },
    { id: 'r', kind: 'strip', n: s2 * k * c, tex: `${s2 < 0 ? '-' : '+'}${T(k * c)}x` },
    { id: 'l', kind: 'strip', n: s1 * k * c, tex: `${s1 < 0 ? '-' : '+'}${T(k * c)}x` },
    { id: 'u', kind: 'unit', n: s1 * s2 * c * c, tex: `${s1 * s2 < 0 ? '-' : '+'}${T(c * c)}` },
  ];
  const result = expand([
    {
      k: 1,
      f: [
        [k, s1 * c],
        [k, s2 * c],
      ],
    },
  ]);
  const four = `${cells[0].tex} ${signed(s2 * k * c, 'x')} ${signed(s1 * k * c, 'x')} ${signed(s1 * s2 * c * c, '')}`;
  return {
    rows,
    cols,
    cells,
    four,
    result,
    resultTex: polyTex(result),
    product: productTex(k, c, form),
    cancel: s1 !== s2,
  };
}
/** Which cells are laid at a step, in each direction. */
export function cellsShown(dir, st) {
  if (dir === 'dev') return ['sq', 'r', 'l', 'u'].slice(0, st >= 3 ? 4 : st >= 2 ? 3 : st >= 1 ? 1 : 0);
  return st >= 3 ? ['sq', 'r', 'l', 'u'] : st >= 1 ? ['sq', 'u'] : [];
}
/** Are the two sides of the brackets written at this step (in « factoriser » they are found at step 2). */
export const sidesShown = (dir, st) => dir === 'dev' || st >= 2;

/** The written line under the board at a step: what the hand has laid so far, the cross slabs struck when they cancel. */
export function lineOf(k, c, form, dir, st) {
  const bd = boardOf(k, c, form);
  const [sq, r, l, u] = bd.cells;
  const sr = signed(r.n, 'x');
  const sl = signed(l.n, 'x');
  const su = signed(u.n, '');
  const marked = bd.cancel ? `${sq.tex} \\cancel{${sr}} \\cancel{${sl}} ${su}` : bd.four;
  const K = kxTex(k);
  const [, c1] = bd.result;
  const squares = `${k === 1 ? 'x^2' : `(${K})^2`}${c1 ? ` ${signed(c1, 'x')}` : ''} ${u.n < 0 ? '-' : '+'} ${T(c)}^2`;
  if (dir === 'dev')
    return [
      bd.product,
      `${bd.product} = ${sq.tex} \\dots`,
      `${bd.product} = ${sq.tex} ${sr} ${sl} \\dots`,
      `${bd.product} = ${bd.four}`,
      `${bd.product} = ${marked} = ${bd.resultTex}`,
    ][st];
  return [
    bd.resultTex,
    `${bd.resultTex} = ${squares}`,
    `${bd.resultTex} = ${squares}`,
    `${bd.resultTex} = ${marked}`,
    `${bd.resultTex} = ${bd.product}`,
  ][st];
}
/** The formula line of the board: the equality in the direction he reads it. */
export function slabFormula(k, c, form, dir) {
  const bd = boardOf(k, c, form);
  return dir === 'dev' ? `${bd.product} = ${bd.resultTex}` : `${bd.resultTex} = ${bd.product}`;
}

/** What the board shows at a step. */
export function slabWords(k, c, form, dir, st) {
  const bd = boardOf(k, c, form);
  const K = kxTex(k);
  const cross = `$${bd.cells[1].tex}$ et $${bd.cells[2].tex}$`;
  const meet = bd.cancel
    ? `Les deux bandes ${cross} sont de signes contraires${NB}: elles s’annulent.`
    : `Les deux bandes ${cross} sont du même signe${NB}: elles s’ajoutent, $${T(2 * k * c)}x$ en tout.`;
  if (dir === 'dev') {
    return [
      `Le produit $${bd.product}$${NB}: chaque terme d’une parenthèse multiplie chaque terme de l’autre.`,
      `Le carré $${K} \\times ${K} = ${bd.cells[0].tex}$ est posé.`,
      `Les deux bandes ${cross} sont posées.`,
      `Le petit carré $${bd.cells[3].tex}$ est posé${NB}: quatre produits, $${bd.four}$.`,
      `${meet} Il reste $${bd.resultTex}$.`,
    ][st];
  }
  const sq = `$${bd.cells[0].tex} = (${K})^2$ et $${T(c * c)} = ${T(c)}^2$`;
  return [
    `L’expression $${bd.resultTex}$${NB}: de quoi chaque carré est-il le carré${NNB}?`,
    `Les deux carrés sont posés${NB}: ${sq}.`,
    `Les côtés sont trouvés${NB}: $${K}$ et $${T(c)}$.`,
    `Les deux bandes ${cross} complètent le tableau. ${meet}`,
    `Le tableau est un produit${NB}: $${bd.resultTex} = ${bd.product}$.`,
  ][st];
}

/** The product and the reduced form at one number x: they give the same result. */
export function slabCheck(k, c, form, x) {
  const [s1, s2] = FORMS[form];
  const f1 = k * x + s1 * c;
  const f2 = k * x + s2 * c;
  const bd = boardOf(k, c, form);
  const [c2, c1, c0] = bd.result;
  const kx = k === 1 ? T(x) : `${T(k)} \\times ${x < 0 ? `(${T(x)})` : T(x)}`;
  const sq = x < 0 ? `(${T(x)})^2` : `${T(x)}^2`;
  const left =
    s1 === s2
      ? `(${kx} ${s1 < 0 ? '-' : '+'} ${T(c)})^2 = ${f1 < 0 ? `(${T(f1)})` : T(f1)}^2 = ${T(f1 * f2)}`
      : `(${kx} + ${T(c)})(${kx} - ${T(c)}) = ${T(f1)} \\times ${f2 < 0 ? `(${T(f2)})` : T(f2)} = ${T(f1 * f2)}`;
  const mid = c1 ? ` ${c1 < 0 ? '-' : '+'} ${T(Math.abs(c1))} \\times ${x < 0 ? `(${T(x)})` : T(x)}` : '';
  const right = `${c2 === 1 ? '' : `${T(c2)} \\times `}${sq}${mid} ${c0 < 0 ? '-' : '+'} ${T(Math.abs(c0))} = ${T(c2 * x * x + c1 * x + c0)}`;
  return { left, right, value: f1 * f2, same: f1 * f2 === c2 * x * x + c1 * x + c0 };
}

// ───────────────────────── view « Reconnaître » ─────────────────────────

/** The chips: terms with x (coefficient k, power p) and numbers. */
export const TERMS_X = [
  { id: 'x2', k: 1, p: 2 },
  { id: '4x2', k: 4, p: 2 },
  { id: '9x2', k: 9, p: 2 },
  { id: '16x2', k: 16, p: 2 },
  { id: '25x2', k: 25, p: 2 },
  { id: '2x2', k: 2, p: 2 },
  { id: 'x', k: 1, p: 1 },
];
export const TERMS_N = [1, 9, 16, 25, 49, 100, 7, 12].map((k) => ({ id: String(k), k, p: 0 }));
export const termOf = (id) => [...TERMS_X, ...TERMS_N].find((t) => t.id === id) ?? TERMS_X[0];
const letterOf = (p) => (p === 0 ? '' : p === 1 ? 'x' : `x^${p}`);
/** « 4x^2 », « x », « 49 ». */
export const termTex = ({ k, p }) => (p === 0 ? T(k) : `${k === 1 ? '' : T(k)}${letterOf(p)}`);
/** The term a term is the square of — { k, p, tex } — or null. */
export function rootOf({ k, p }) {
  const r = Math.round(Math.sqrt(k));
  if (r * r !== k || p % 2) return null;
  const t = { k: r, p: p / 2 };
  return { ...t, tex: termTex(t) };
}
/** The most square rectangle of k unit tiles: [rows, columns] (12 → [3, 4], 7 → [1, 7], 9 → [3, 3]). */
export function rectOf(k) {
  let r = Math.floor(Math.sqrt(k));
  while (k % r) r -= 1;
  return [r, k / r];
}
/** « (2x)^2 », « x^2 », « 3^2 ». */
const squareTex = (r) => (r.p > 0 && r.k !== 1 ? `(${r.tex})^2` : `${r.tex}^2`);

/** One term, in words: whose square it is, or why it is not written as a square. */
function termWords(t) {
  const r = rootOf(t);
  const tt = `$${termTex(t)}$`;
  if (r) return `${tt} est le carré de $${r.tex}$.`;
  if (t.p % 2) return `${tt} n’est pas écrit comme un carré${NB}: sa lettre n’a pas d’exposant pair.`;
  if (t.p === 0) return `${tt} n’est le carré d’aucun nombre entier.`;
  return `${tt}${NB}: $${T(t.k)}$ n’est le carré d’aucun nombre entier.`;
}

/**
 * The expression he composed: first and second term (swapped when `swap`), the sign. → { tex, kind ('diff' | 'sum' |
 * 'notsq'), chain (the TeX of the factorisation when there is one), words[] }.
 */
export function spotOf(t1, sg, t2, swap) {
  const A = termOf(swap ? t2 : t1);
  const B = termOf(swap ? t1 : t2);
  const tex = `${termTex(A)} ${sg} ${termTex(B)}`;
  const ra = rootOf(A);
  const rb = rootOf(B);
  const words = [termWords(A), termWords(B)];
  if (ra && rb && sg === '-') {
    const prod = `(${ra.tex} + ${rb.tex})(${ra.tex} - ${rb.tex})`;
    // the whole equality is under the board and on the formula line: here only the product (a formula never breaks, and
    // the side panel is narrow)
    words.push(`Deux carrés, un $-$ entre eux${NB}: c’est le produit $${prod}$.`);
    const cross = T(ra.k * rb.k) === '1' ? '' : T(ra.k * rb.k);
    words.push(
      `En développant $${prod}$, les produits croisés $-${cross}${letterOf(ra.p + rb.p)}$ et $+${cross}${letterOf(ra.p + rb.p)}$ s’annulent.`,
    );
    return { tex, kind: 'diff', chain: `${tex} = ${squareTex(ra)} - ${squareTex(rb)} = ${prod}`, prod, words, ra, rb };
  }
  if (ra && rb) {
    const prod = `(${ra.tex} + ${rb.tex})(${ra.tex} - ${rb.tex})`;
    words.push(
      `Deux carrés, un $+$ entre eux. Le produit $${prod}$ donne $${termTex(A)} - ${termTex(B)}$, avec un $-$${NB}: ce n’est pas la même expression.`,
    );
    return { tex, kind: 'sum', chain: `${tex} = ${squareTex(ra)} + ${squareTex(rb)}`, prod: null, words, ra, rb };
  }
  return { tex, kind: 'notsq', chain: tex, prod: null, words, ra, rb };
}
/** The key the walk reads: « 4x2-9 », « 9+x2 » when swapped. */
export const spotKey = (t1, sg, t2, swap) => (swap ? `${t2}${sg}${t1}` : `${t1}${sg}${t2}`);

// ───────────────────────── view « Calcul mental » ─────────────────────────

/** The quick pairs of the mental bench. */
export const PAIRS = [
  { id: '19x21', m: 20, d: 1 },
  { id: '29x31', m: 30, d: 1 },
  { id: '47x53', m: 50, d: 3 },
  { id: '48x52', m: 50, d: 2 },
  { id: '98x102', m: 100, d: 2 },
  { id: '99x101', m: 100, d: 1 },
];
export const SQUARE_PAIRS = [
  { id: '25-24', sa: 25, sb: 24 },
  { id: '13-12', sa: 13, sb: 12 },
  { id: '51-49', sa: 51, sb: 49 },
  { id: '60-40', sa: 60, sb: 40 },
];
export const M_RANGE = [10, 100];
export const D_RANGE = [1, 9];
export const SA_RANGE = [2, 60];

/** Two numbers around a middle m, d away: their product as m² − d², step by step. */
export function mentalOf(m, d) {
  const lo = m - d;
  const hi = m + d;
  const res = lo * hi;
  return {
    lo,
    hi,
    res,
    lines: [
      `${T(lo)} \\times ${T(hi)}`,
      `= (${T(m)} - ${T(d)})(${T(m)} + ${T(d)})`,
      `= ${T(m)}^2 - ${T(d)}^2`,
      `= ${T(m * m)} - ${T(d * d)}`,
      `= ${T(res)}`,
    ],
    // the other road, by distributivity: lo × m + lo × d
    other: `${T(lo)} \\times ${T(hi)} = ${T(lo)} \\times ${T(m)} + ${T(lo)} \\times ${T(d)} = ${T(lo * m)} + ${T(lo * d)} = ${T(res)}`,
  };
}
/** Two squares a² − b² as the product (a + b)(a − b), step by step. */
export function squaresOf(a, b) {
  const res = a * a - b * b;
  return {
    res,
    lines: [
      `${T(a)}^2 - ${T(b)}^2`,
      `= (${T(a)} + ${T(b)})(${T(a)} - ${T(b)})`,
      `= ${T(a + b)} \\times ${T(a - b)}`,
      `= ${T(res)}`,
    ],
    other: `${T(a)}^2 - ${T(b)}^2 = ${T(a * a)} - ${T(b * b)} = ${T(res)}`,
  };
}
/** The formula line of the mental bench. */
export function mentalFormula(mm, m, d, sa, sb) {
  if (mm === 'sq') return squaresOf(sa, sb).lines.join(' ');
  return mentalOf(m, d).lines.join(' ');
}
/** The graduations of the number line around the middle: m − 10 … m + 10, by 1, labelled every 5 (and the three). */
export function lineTicks(m, d) {
  const out = [];
  for (let v = m - 10; v <= m + 10; v += 1)
    out.push({ v, major: v % 5 === 0 || v === m || v === m - d || v === m + d });
  return out;
}

// ───────────────────────── view « Les impairs » ─────────────────────────

export const N_RANGE = [2, 25];
/**
 * The cells of the n × n square, in cells (row i, column j): the band of width g along the bottom and the right is
 * `band`; its upright arm, when the square is `open`, has turned down to the right: the band is then a bar g by 2n − g.
 */
export function oddCells(n, g, open) {
  const cut = n - g;
  const out = [];
  for (let i = 0; i < n; i += 1)
    for (let j = 0; j < n; j += 1) {
      const layer = Math.max(i, j);
      const band = layer >= cut;
      const arm = band && i < cut; // the upright arm
      const to = open && arm ? { i: cut + (j - cut), j: n + (cut - 1 - i) } : { i, j };
      out.push({ id: `${i}-${j}`, i: to.i, j: to.j, layer, band, arm });
    }
  return out;
}
/** The size of a cell so that the open bar (2n − g cells) and the square (n cells) fit the box. */
export const cellSize = (n, g, w, h) => Math.max(6, Math.min(44, Math.floor(w / (2 * n - g)), Math.floor(h / n)));
/** n² − (n − g)², read as a product. */
export function oddOf(n, g) {
  const b = n - g;
  const res = n * n - b * b;
  return {
    res,
    tex: `${T(n)}^2 - ${T(b)}^2 = (${T(n)} + ${T(b)})(${T(n)} - ${T(b)}) = ${T(n + b)} \\times ${T(g)} = ${T(res)}`,
    rule: g === 1 ? 'n^2 - (n - 1)^2 = 2n - 1' : 'n^2 - (n - 2)^2 = 4(n - 1)',
  };
}
/** The rows of the table beside the square: the last five values of k. */
export function oddRows(n, g) {
  const rows = [];
  for (let k = Math.max(g, n - 4); k <= n; k += 1)
    rows.push({ k, tex: `${T(k)}^2 - ${T(k - g)}^2 = ${T(k * k - (k - g) ** 2)}` });
  return rows;
}
/** The sum of the odd numbers up to 2n − 1: it is n². */
export function oddSum(n) {
  const odd = Array.from({ length: n }, (_, i) => 2 * i + 1);
  const shown = n <= 6 ? odd.map(T).join(' + ') : `${odd.slice(0, 3).map(T).join(' + ')} + \\dots + ${T(2 * n - 1)}`;
  return `${shown} = ${T(n * n)} = ${T(n)}^2`;
}
/** What the square shows. */
export function oddWords(n, g, open) {
  const b = n - g;
  const band = n * n - b * b;
  if (!open)
    return `Le carré de $${T(n)}$ sur $${T(n)}$ cache un carré de $${T(b)}$ sur $${T(b)}$. Autour, une équerre de $${T(band)}$ carreaux.`;
  return `L’équerre est dépliée${NB}: une barre de $${T(n + b)}$ sur $${T(g)}$, toujours $${T(band)}$ carreaux.`;
}
