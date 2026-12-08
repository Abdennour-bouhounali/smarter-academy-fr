/**
 * « L’atelier des parenthèses » (`tools/ExpandAtelier.jsx`, tool `expand-atelier`, its lesson in `tools.js`) —
 * THE PURE PART, tested by `expandAtelier.test.js`. Five ways to touch « Développer et factoriser »:
 *   the slab table   an expression as slabs (x², x, 1 — to lay or to remove), flipped, cancelled by pairs;
 *   the minus        k(…) after a sum: the factor walks into the bracket, term by term, then the sum is reduced;
 *   the rectangle    (ax + b)(cx + d) as a rectangle cut in four (or in two: simple distributivity), signed sides;
 *   the number test  the two forms side by side for one x: the same number (or not);
 *   mental calc      23 × 12 = (20 + 3)(10 + 2): the same rectangle, with numbers.
 * The slabs and the polynomials are the slab yard's (`gameworld/slabYard/engine/poly.js`), the French numbers the
 * gallery's (`gameworld/numberGallery/rules.js › frTex`), never rewritten. Every sentence marks its formulas `$…$`.
 */
import { expand, reduce, sumT, valueAt } from '../../gameworld/slabYard/engine/poly';
import { frTex } from '../../gameworld/numberGallery/rules';

const NB = ' ';
const close = (a, b) => Math.abs(a - b) < 1e-9;
const pl = (n, one, many) => (Math.abs(n) === 1 ? one : many);

// ───────────────────────── writing ─────────────────────────

/** c = [c2, c1, c0] in TeX, as the yard writes it (« x^{2} + 5x + 6 »; « 0 » when nothing is left). */
export const polyTex = (c) =>
  sumT([
    [c[0], 'x²'],
    [c[1], 'x'],
    [c[2], ''],
  ]);
export const linTex = (a, b) => polyTex([0, a, b]);
/** A number with its sign always written: « +3 », « -2 ». */
export const signTex = (v) => (v < 0 ? frTex(v) : `+${frTex(v)}`);
/** A number put where x stood: in parentheses when it is negative. */
const pv = (v) => (v < 0 ? `(${frTex(v)})` : frTex(v));

/** c2·x² + c1·x + c0 with x replaced by v: « 4^2 + 5 \times 4 + 6 », « (-2)^2 - (-2) ». */
export function polySub(c, v) {
  const parts = [];
  const body = (k, power) => {
    const base = power === 2 ? `${pv(v)}^2` : pv(v);
    if (power === 0) return frTex(Math.abs(k));
    return Math.abs(k) === 1 ? base : `${frTex(Math.abs(k))} \\times ${base}`;
  };
  [
    [c[0], 2],
    [c[1], 1],
    [c[2], 0],
  ].forEach(([k, power]) => {
    if (k === 0) return;
    if (!parts.length) {
      // a lone x first needs no parentheses: « -10 + 2 »; « -(-10) » does
      const b = k === 1 && power === 1 ? frTex(v) : body(k, power);
      parts.push(k < 0 ? `-${b}` : b);
    } else parts.push(`${k < 0 ? '-' : '+'} ${body(k, power)}`);
  });
  return parts.join(' ') || '0';
}

// ───────────────────────── a value set with arrows ─────────────────────────

/** One click of an editor: up (d = 1) or down (d = −1), inside [min, max], jumping over 0 when `skip0`. */
export function nudge(value, d, { min, max, skip0 = false }) {
  let v = value + d;
  if (skip0 && v === 0) v += d;
  return v < min || v > max ? value : v;
}
/** The ranges of every editor of the atelier. */
export const RANGES = {
  p1: { min: -5, max: 5 },
  p0: { min: -9, max: 9 },
  k: { min: -3, max: 3, skip0: true },
  b1: { min: -3, max: 3, skip0: true },
  b0: { min: -5, max: 5, skip0: true },
  a: { min: 0, max: 3 },
  b: { min: -9, max: 9, skip0: true },
  c: { min: 1, max: 3 },
  d: { min: -9, max: 9, skip0: true },
  q1: { min: -3, max: 3 },
  q0: { min: -5, max: 5 },
  m: { min: 11, max: 99 },
  n: { min: 11, max: 99 },
};

// ───────────────────────── the slab table ─────────────────────────

export const MAX_SLABS = 40;
const LETTER = { sq: 'x²', strip: 'x', unit: '' };
/** The slab's own face: « x^{2} », « -x », « 1 ». */
export const slabTex = (o) => `${o.neg ? '-' : ''}${{ sq: 'x^{2}', strip: 'x', unit: '1' }[o.k]}`;

/** What the table writes, in the order the slabs lie: each run of alike slabs is one term (« 2x + 3 - x - 1 »). */
export function writtenTex(slabs) {
  const parts = [];
  slabs.forEach((o) => {
    const last = parts.at(-1);
    const c = o.neg ? -1 : 1;
    if (last && last.k === o.k && Math.sign(last.c) === c) last.c += c;
    else parts.push({ k: o.k, c });
  });
  return parts.length ? sumT(parts.map((p) => [p.c, LETTER[p.k]])) : '0';
}
export const reducedTex = (slabs) => polyTex(reduce(slabs));
/** Two slabs that cancel: the same kind, opposite signs. */
export const cancels = (a, b) => !!a && !!b && a.k === b.k && a.neg !== b.neg;
/** Every pair that can cancel, as [id, id]: each slab to remove meets a slab to lay of its kind, in table order. */
export function pairIds(slabs) {
  const out = [];
  ['sq', 'strip', 'unit'].forEach((k) => {
    const pos = slabs.filter((o) => o.k === k && !o.neg);
    const neg = slabs.filter((o) => o.k === k && o.neg);
    for (let i = 0; i < Math.min(pos.length, neg.length); i += 1) out.push([pos[i].id, neg[i].id]);
  });
  return out;
}
/** The slabs of a·x + b (sign 1), or of its opposite −(a·x + b) (sign −1): every slab turned over. */
export function bracketSlabs(q1, q0, sign = 1) {
  const run = (n, k) => Array.from({ length: Math.abs(n) }, () => ({ k, neg: n * sign < 0 }));
  return [...run(q1, 'strip'), ...run(q0, 'unit')];
}
/** The slabs of c = [c2, c1, c0]. */
export const slabsOfPoly = (c) => [
  ...Array.from({ length: Math.abs(c[0]) }, () => ({ k: 'sq', neg: c[0] < 0 })),
  ...bracketSlabs(c[1], c[2]),
];
/** The slabs sorted: x², x, 1; to lay before to remove. */
const ORDER = { sq: 0, strip: 1, unit: 2 };
export const sortSlabs = (slabs) => [...slabs].sort((a, b) => ORDER[a.k] - ORDER[b.k] || a.neg - b.neg);
/** One slab moved to stand before another (`before` null: at the end). */
export function moveSlab(slabs, id, before) {
  const o = slabs.find((s) => s.id === id);
  if (!o || id === before) return slabs;
  const rest = slabs.filter((s) => s.id !== id);
  const at = before == null ? rest.length : rest.findIndex((s) => s.id === before);
  return [...rest.slice(0, at < 0 ? rest.length : at), o, ...rest.slice(at < 0 ? rest.length : at)];
}
/** The slab one place earlier (d = −1) or later (d = 1): the keyboard's arrows. */
export function shiftSlab(slabs, id, d) {
  const i = slabs.findIndex((s) => s.id === id);
  const j = i + d;
  if (i < 0 || j < 0 || j >= slabs.length) return slabs;
  const out = [...slabs];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

const KIND_WORD = { sq: '$x^2$', strip: '$x$', unit: '$1$' };
/** What is on the table, in words: kind by kind, to lay and to remove; then the pairs. */
export function tableWords(slabs) {
  if (!slabs.length) return [`Ta table est vide${NB}: elle écrit $0$.`];
  const lines = ['sq', 'strip', 'unit'].flatMap((k) => {
    const pos = slabs.filter((o) => o.k === k && !o.neg).length;
    const neg = slabs.filter((o) => o.k === k && o.neg).length;
    if (!pos && !neg) return [];
    const bits = [];
    if (pos) bits.push(`$${pos}$ à poser`);
    if (neg) bits.push(`$${neg}$ à retirer`);
    return [`${pl(pos + neg, 'Dalle', 'Dalles')} ${KIND_WORD[k]}${NB}: ${bits.join(', ')}.`];
  });
  const n = pairIds(slabs).length;
  lines.push(
    n
      ? `${n === 1 ? 'Une paire peut' : `$${n}$ paires peuvent`} s’annuler${NB}: une dalle et son opposée font $0$.`
      : `Aucune paire${NB}: ta table est réduite.`,
  );
  return lines;
}

// ───────────────────────── the minus in front of a bracket ─────────────────────────

/** mp = { p1, p0, k, b1, b0 }: p1·x + p0 + k(b1·x + b0). */
const front = (mp) => (mp.p1 || mp.p0 ? linTex(mp.p1, mp.p0) : '');
export const factorTex = (k, lead) => {
  const n = Math.abs(k) === 1 ? '' : frTex(Math.abs(k));
  if (lead) return `${k < 0 ? '-' : ''}${n}`;
  return `${k < 0 ? '-' : '+'} ${n}`;
};
/** As written: « 5x + 4 - 3(x - 2) », « -(3x - 2) ». */
export function minusTex(mp) {
  const P = front(mp);
  const B = `(${linTex(mp.b1, mp.b0)})`;
  return P ? `${P} ${factorTex(mp.k, false)}${B}` : `${factorTex(mp.k, true)}${B}`;
}
/** The two products the factor makes, one per term of the bracket. */
export function minusProducts(mp) {
  const { k, b1, b0 } = mp;
  const xTerm = Math.abs(b1) === 1 ? (b1 < 0 ? '(-x)' : 'x') : b1 < 0 ? `(${frTex(b1)}x)` : `${frTex(b1)}x`;
  return [
    { tex: `${frTex(k)} \\times ${xTerm}`, res: linTex(k * b1, 0) },
    { tex: `${frTex(k)} \\times ${pv(b0)}`, res: frTex(k * b0) },
  ];
}
/** The terms of the bracket as the written line shows them: « 3x », « -2 » (its sign written). */
export const bracketTerms = (mp) => [linTex(mp.b1, 0), signTex(mp.b0)];
/** The bracket gone, nothing reduced: « 5x + 4 - 3x + 6 ». */
export const minusOpen = (mp) =>
  sumT([
    [mp.p1, 'x'],
    [mp.p0, ''],
    [mp.k * mp.b1, 'x'],
    [mp.k * mp.b0, ''],
  ]);
export const minusCoef = (mp) =>
  expand([
    { k: 1, f: [[mp.p1, mp.p0]] },
    { k: mp.k, f: [[mp.b1, mp.b0]] },
  ]);
export const minusReduced = (mp) => polyTex(minusCoef(mp));
export const MINUS_LAST = 4;
/** The formula line at each stage: 0–2 as written, 3 the bracket gone, 4 reduced. */
export function minusFormula(mp, ms) {
  const out = [minusTex(mp)];
  if (ms >= 3) out.push(minusOpen(mp));
  if (ms >= 4 && minusReduced(mp) !== minusOpen(mp)) out.push(minusReduced(mp));
  return out.join(' = ');
}
/** What the minus machine shows, stage by stage, in words. */
export function minusWords(mp, ms) {
  const [p, q] = minusProducts(mp);
  const k = `$${frTex(mp.k)}$`;
  const lines = [`Le facteur ${k} attend devant la parenthèse $(${linTex(mp.b1, mp.b0)})$.`];
  if (ms >= 1) lines.push(`Il entre sur le premier terme${NB}: $${p.tex} = ${p.res}$.`);
  if (ms >= 2) lines.push(`Puis sur le second${NB}: $${q.tex} = ${q.res}$.`);
  if (ms >= 3)
    lines.push(
      mp.k < 0
        ? `La parenthèse a disparu${NB}: chaque terme a changé de signe.`
        : `La parenthèse a disparu${NB}: les signes n’ont pas changé.`,
    );
  if (ms >= 4)
    lines.push(
      minusReduced(mp) === minusOpen(mp)
        ? `Rien à regrouper${NB}: c’est déjà réduit.`
        : `On regroupe les $x$ entre eux, les nombres entre eux${NB}: $${minusReduced(mp)}$.`,
    );
  return lines;
}
/** The slabs of the minus machine: before the bracket, the |k| lots of the bracket (turned over once the factor is in
 * and negative), and what is left once reduced. */
export function minusRows(mp, ms) {
  const lot = bracketSlabs(mp.b1, mp.b0, ms >= 3 && mp.k < 0 ? -1 : 1);
  return {
    before: bracketSlabs(mp.p1, mp.p0),
    lots: Array.from({ length: Math.abs(mp.k) }, () => lot),
    after: ms >= 4 ? slabsOfPoly(minusCoef(mp)) : null,
  };
}

// ───────────────────────── the rectangle ─────────────────────────

/** rs = { a, b, c, d }: (a·x + b)(c·x + d); a = 0 is simple distributivity b(c·x + d). */
export function rectTex(rs) {
  const right = `(${linTex(rs.c, rs.d)})`;
  return rs.a === 0 ? `${frTex(rs.b)}${right}` : `(${linTex(rs.a, rs.b)})${right}`;
}
/** The parts of each side: the columns (the first factor), the rows (the second). */
export function rectSides(rs) {
  const part = (coef, kind, first) => ({
    coef,
    kind,
    count: Math.abs(coef),
    neg: coef < 0,
    tex: kind === 'x' ? linTex(coef, 0) : first ? frTex(coef) : signTex(coef),
  });
  const cols = rs.a ? [part(rs.a, 'x', true), part(rs.b, '1', false)] : [part(rs.b, '1', true)];
  const rows = [part(rs.c, 'x', true), part(rs.d, '1', false)];
  return { cols, rows };
}
const KIND_OF = { xx: 'sq', x1: 'strip', '1x': 'strip', 11: 'unit' };
/** The cells in the order they are filled: the first part of the first factor times each part of the second, … */
export function rectCells(rs) {
  const { cols, rows } = rectSides(rs);
  return cols.flatMap((col, c) =>
    rows.map((row, r) => {
      const coef = col.coef * row.coef;
      const kind = KIND_OF[`${col.kind}${row.kind}`];
      return {
        c,
        r,
        coef,
        kind,
        neg: coef < 0,
        tex: kind === 'sq' ? polyTex([coef, 0, 0]) : kind === 'strip' ? linTex(coef, 0) : frTex(coef),
        prod: `${pv2(col)} \\times ${pv2(row)}`,
      };
    }),
  );
}
// a part inside a product: « x », « 2x », « 3 », « (-2) »
const pv2 = (p) => (p.kind === 'x' ? linTex(p.coef, 0) : pv(p.coef));
const letterOf = { sq: 'x²', strip: 'x', unit: '' };
/** The sum of the first n cells, nothing reduced: « x^{2} + 2x + 3x + 6 ». */
export const rectExpanded = (rs, n = Infinity) =>
  sumT(
    rectCells(rs)
      .slice(0, n)
      .map((o) => [o.coef, letterOf[o.kind]]),
  );
export const rectCoef = (rs) =>
  expand([
    {
      k: 1,
      f: [
        [rs.a, rs.b],
        [rs.c, rs.d],
      ],
    },
  ]);
export const rectReduced = (rs) => polyTex(rectCoef(rs));
/** The last stage of the rectangle: every cell filled, then reduced. */
export const rectLast = (rs) => rectCells(rs).length + 1;
/** The formula line at each stage f: the product, then the cells one by one, then the reduced form. */
export function rectFormula(rs, f) {
  const n = rectCells(rs).length;
  const k = Math.min(f, n + 1);
  const out = [rectTex(rs)];
  if (k >= 1) out.push(`${rectExpanded(rs, k)}${k < n ? ' + \\ldots' : ''}`);
  if (k > n && rectReduced(rs) !== rectExpanded(rs)) out.push(rectReduced(rs));
  return out.join(' = ');
}
/** The cells that are like terms of x (they merge once reduced). */
export const likeCells = (rs) =>
  rectCells(rs)
    .map((o, i) => (o.kind === 'strip' ? i : -1))
    .filter((i) => i >= 0);
/** The two sides at x, and the area. */
export const sidesAt = (rs, x) => [rs.a * x + rs.b, rs.c * x + rs.d];

/** The x drawn on the board: x itself up to 10, then 10 (the drawing says it is not to scale). */
export const drawnX = (x) => Math.min(10, Math.max(1, x));

/**
 * The layout of a rectangle cut along `cols` and `rows` (lengths), inside W × H px: a part is never thinner than `min`
 * px (a band of 1 beside a long x stays readable), the others share the rest in proportion. → { xs, ws, ys, hs, exact }.
 */
export function gridLayout(colLens, rowLens, W, H, min = 30) {
  const fit = (lens, room, s0) => {
    let s = s0;
    for (let i = 0; i < 4; i += 1) {
      const thin = lens.filter((l) => l * s < min);
      const big = lens.filter((l) => l * s >= min).reduce((t, l) => t + l, 0);
      if (!big) break;
      s = Math.min(s0, (room - thin.length * min) / big);
    }
    return lens.map((l) => Math.max(min, l * s));
  };
  const s0 = Math.min(W / colLens.reduce((t, l) => t + l, 0), H / rowLens.reduce((t, l) => t + l, 0));
  const ws = fit(colLens, W, s0);
  const hs = fit(rowLens, H, s0);
  const offs = (a) => a.map((_, i) => a.slice(0, i).reduce((t, v) => t + v, 0));
  const exact = colLens.every((l) => l * s0 >= min) && rowLens.every((l) => l * s0 >= min);
  return { xs: offs(ws), ws, ys: offs(hs), hs, exact };
}

// ───────────────────────── the number test ─────────────────────────

/**
 * The two forms of what he built (from the rectangle or from the minus machine), and a third writing that looks like
 * them: [{ id, name, tex, at(x), sub(x) }].
 */
export function formsOf(src, rs, mp) {
  if (src === 'minus') {
    const c = minusCoef(mp);
    const trap = [0, mp.p1 + mp.k * mp.b1, mp.p0 + mp.b0];
    const subWritten = (v) => {
      const P = mp.p1 || mp.p0 ? polySub([0, mp.p1, mp.p0], v) : '';
      const inner = polySub([0, mp.b1, mp.b0], v);
      const k = Math.abs(mp.k) === 1 ? '' : `${frTex(Math.abs(mp.k))} \\times `;
      return P ? `${P} ${mp.k < 0 ? '-' : '+'} ${k}(${inner})` : `${mp.k < 0 ? '-' : ''}${k}(${inner})`;
    };
    return [
      { id: 'fact', name: 'Avec la parenthèse', tex: minusTex(mp), at: (v) => valueAt(c, v), sub: subWritten },
      {
        id: 'dev',
        name: 'Sans parenthèse',
        tex: minusReduced(mp),
        at: (v) => valueAt(c, v),
        sub: (v) => polySub(c, v),
      },
      {
        id: 'trap',
        name: 'Une autre écriture',
        tex: polyTex(trap),
        at: (v) => valueAt(trap, v),
        sub: (v) => polySub(trap, v),
      },
    ];
  }
  const c = rectCoef(rs);
  const trap = rs.a ? [rs.a * rs.c, 0, rs.b * rs.d] : [0, rs.b * rs.c, rs.d];
  const subProduct = (v) =>
    rs.a
      ? `(${polySub([0, rs.a, rs.b], v)}) \\times (${polySub([0, rs.c, rs.d], v)})`
      : `${frTex(rs.b)} \\times (${polySub([0, rs.c, rs.d], v)})`;
  return [
    {
      id: 'fact',
      name: 'Forme factorisée',
      tex: rectTex(rs),
      at: (v) => sidesAt(rs, v)[0] * sidesAt(rs, v)[1],
      sub: subProduct,
    },
    { id: 'dev', name: 'Forme développée', tex: rectReduced(rs), at: (v) => valueAt(c, v), sub: (v) => polySub(c, v) },
    {
      id: 'trap',
      name: 'Une autre écriture',
      tex: polyTex(trap),
      at: (v) => valueAt(trap, v),
      sub: (v) => polySub(trap, v),
    },
  ];
}
/** What the third writing forgot, in words. */
export const trapWords = (src, rs) =>
  src === 'minus'
    ? `L’autre écriture fait entrer le facteur sur le premier terme seulement.`
    : rs.a
      ? `L’autre écriture ne garde que deux des quatre aires.`
      : `L’autre écriture ne multiplie que le premier terme.`;
/** The tallest value the bars must hold, for x from −10 to 10. */
export function barMax(forms) {
  let m = 1;
  for (let x = -10; x <= 10; x += 0.5) forms.forEach((f) => (m = Math.max(m, Math.abs(f.at(x)))));
  return m;
}
/** One more x tried: each x once, the latest last, twelve at most (the oldest leaves). */
export function addTry(tries, x) {
  const rest = tries.filter((t) => t !== x);
  return [...(rest.length >= 12 ? rest.slice(1) : rest), x];
}
/** For one x: do the two forms give the same number, and the third writing too? */
export function verdict(forms, x) {
  const v = forms.map((f) => f.at(x));
  return { same: close(v[0], v[1]), trap: close(v[0], v[2]) };
}
export const SWEEP = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
/** What the test shows, in words. */
export function testWords(forms, x, trap) {
  const v = forms.map((f) => f.at(x));
  const X = `$x = ${frTex(x)}$`;
  const lines = [
    close(v[0], v[1])
      ? `Pour ${X}, les deux colonnes donnent $${frTex(v[0])}$${NB}: le même nombre.`
      : `Pour ${X}, les deux colonnes donnent $${frTex(v[0])}$ et $${frTex(v[1])}$.`,
  ];
  if (trap)
    lines.push(
      close(v[0], v[2])
        ? `L’autre écriture donne aussi $${frTex(v[2])}$ pour cette valeur.`
        : `L’autre écriture donne $${frTex(v[2])}$${NB}: un autre nombre.`,
    );
  return lines;
}

// ───────────────────────── mental calculation ─────────────────────────

/** A number cut for the rectangle: tens + units (23 = 20 + 3), or « near » the next ten (19 = 20 − 1). */
export function splitOf(n, mode) {
  const u = n % 10;
  if (!u) return [n];
  return mode === 'near' && u >= 5 ? [n - u + 10, u - 10] : [n - u, u];
}
const sumNum = (parts) => parts.map((p, i) => (i ? `${p < 0 ? '-' : '+'} ${frTex(Math.abs(p))}` : frTex(p))).join(' ');
/** The cells of m × n, in order: [{ c, r, value, a, b }]. */
export function mentalCells(mn) {
  const cols = splitOf(mn.m, mn.mode);
  const rows = splitOf(mn.n, mn.mode);
  return cols.flatMap((a, c) => rows.map((b, r) => ({ c, r, a, b, value: a * b, neg: a * b < 0 })));
}
export const mentalLast = (mn) => mentalCells(mn).length + 1;
/** 23 × 12 = (20 + 3)(10 + 2) = 200 + 40 + 30 + 6 = 276, built cell by cell. */
export function mentalFormula(mn, f) {
  const cols = splitOf(mn.m, mn.mode);
  const rows = splitOf(mn.n, mn.mode);
  const cells = mentalCells(mn);
  const n = cells.length;
  const k = Math.min(f, n + 1);
  const side = (p) => (p.length > 1 ? `(${sumNum(p)})` : frTex(p[0]));
  const both = cols.length > 1 && rows.length > 1;
  const out = [`${frTex(mn.m)} \\times ${frTex(mn.n)}`];
  if (n > 1) out.push(both ? `${side(cols)}${side(rows)}` : `${side(cols)} \\times ${side(rows)}`);
  if (k >= 1 && n > 1) out.push(`${sumNum(cells.slice(0, k).map((o) => o.value))}${k < n ? ' + \\ldots' : ''}`);
  if (k > n || n === 1) out.push(frTex(mn.m * mn.n));
  return out.join(' = ');
}

// ───────────────────────── the situations ─────────────────────────

const unitTail = (u) => `${NB}${u}`;
/** The sentence of a rectangle at x: its two sides and its area, in its unit. */
const rectSay = (what, u) => (rs, x) => {
  const [w, h] = sidesAt(rs, x);
  if (w <= 0 || h <= 0)
    return `Pour $x = ${frTex(x)}$, un côté vaut $${frTex(Math.min(w, h))}$${NB}: pas de vrai rectangle, mais le calcul se fait.`;
  return `Pour $x = ${frTex(x)}$, ${what} mesure $${frTex(w)}$${unitTail(u)} sur $${frTex(h)}$${unitTail(u)}${NB}: $${frTex(w * h)}$${unitTail(`${u}²`)}.`;
};

/**
 * The wall of situations: « À moi » first, then real ones of a 14-year-old's week. Each opens ONE view with its numbers:
 *   table  `slabs` (laid in this order);  minus  `mp`, `x0`, `say(mp, x)`;  rect  `rs`, `x` [lo, hi, step], `x0`, `say`;
 *   mental `mn`, `say(mn)`. `story` says the situation (with `$…$`).
 */
export const SITUATIONS = [
  {
    id: 'free',
    view: null,
    icon: '✏️',
    name: 'À moi',
    line: 'Tout se règle à la main',
    story: `Règle toi-même chaque nombre${NB}: rien n’est demandé, regarde ce qui change.`,
  },
  {
    id: 'retour',
    view: 'table',
    icon: '🧱',
    name: 'Le bon de retour',
    line: 'Une commande, puis un retour',
    story: `Un client a commandé $5x + 4$ dalles. Il en renvoie $2x + 1$${NB}: son bon de retour pose l’opposé, $-(2x + 1)$.`,
    slabs: [...bracketSlabs(5, 4), ...bracketSlabs(2, 1, -1)],
  },
  {
    id: 'annule',
    view: 'table',
    icon: '🔁',
    name: 'Tout s’annule',
    line: 'Une expression et son opposé',
    story: `Sur la table, $x^2 + 2x - 3$ et son opposé $-x^2 - 2x + 3$. Annule les paires${NB}: que reste-t-il${' '}?`,
    slabs: [...slabsOfPoly([1, 2, -3]), ...slabsOfPoly([-1, -2, 3])],
  },
  {
    id: 'snack',
    view: 'minus',
    icon: '🍔',
    name: 'La note du snack',
    line: 'Un remboursement',
    story: `Tu prends $4$ menus à $x$${NB}€ et $9$${NB}€ de boissons. Le snack te rembourse un menu et une boisson à $3$${NB}€.`,
    mp: { p1: 4, p0: 9, k: -1, b1: 1, b0: 3 },
    x0: 8,
    say: (mp, x) =>
      `Avec un menu à $${frTex(x)}$${NB}€${NB}: tu paies $${frTex(4 * x + 9)}$${NB}€, on te rend $${frTex(x + 3)}$${NB}€, il reste $${frTex(valueAt(minusCoef(mp), x))}$${NB}€.`,
  },
  {
    id: 'meteo',
    view: 'minus',
    icon: '🌡️',
    name: 'La chute du thermomètre',
    line: 'Perdre des degrés',
    story: `À midi, le thermomètre affiche $x + 9$${NB}°C. La nuit, il perd $2x - 3$ degrés.`,
    mp: { p1: 1, p0: 9, k: -1, b1: 2, b0: -3 },
    x0: 5,
    say: (mp, x) =>
      `Avec $x = ${frTex(x)}$${NB}: $${frTex(x + 9)}$${NB}°C à midi, il perd $${frTex(2 * x - 3)}$ degrés, il fait $${frTex(valueAt(minusCoef(mp), x))}$${NB}°C la nuit.`,
  },
  {
    id: 'colis',
    view: 'minus',
    icon: '📦',
    name: 'Deux colis renvoyés',
    line: 'Un retour, deux fois',
    story: `Tu achètes $3$ T-shirts à $x$${NB}€, livraison $7$${NB}€. Tu en renvoies $2$${NB}: chacun te rend $x - 1$${NB}€ (frais de retour).`,
    mp: { p1: 3, p0: 7, k: -2, b1: 1, b0: -1 },
    x0: 12,
    say: (mp, x) =>
      `Avec un T-shirt à $${frTex(x)}$${NB}€${NB}: $${frTex(3 * x + 7)}$${NB}€ payés, $${frTex(2 * (x - 1))}$${NB}€ rendus, il te coûte $${frTex(valueAt(minusCoef(mp), x))}$${NB}€.`,
  },
  {
    id: 'remise',
    view: 'minus',
    icon: '🎫',
    name: 'Trois places de concert',
    line: 'Une remise par place',
    story: `Trois places à $x$${NB}€ chacune, avec une remise de $4$${NB}€ sur chaque place.`,
    mp: { p1: 0, p0: 0, k: 3, b1: 1, b0: -4 },
    x0: 25,
    say: (mp, x) =>
      `Avec une place à $${frTex(x)}$${NB}€${NB}: $3 \\times ${frTex(x - 4)} = ${frTex(valueAt(minusCoef(mp), x))}$${NB}€.`,
  },
  {
    id: 'jardin',
    view: 'rect',
    icon: '🌱',
    name: 'Le jardin agrandi',
    line: `3${NB}m d’un côté, 2${NB}m de l’autre`,
    story: `Un jardin carré de $x$${NB}m de côté gagne $3$${NB}m d’un côté et $2$${NB}m de l’autre.`,
    rs: { a: 1, b: 3, c: 1, d: 2 },
    x: [2, 12, 1],
    x0: 5,
    say: rectSay('le jardin', 'm'),
  },
  {
    id: 'cadre',
    view: 'rect',
    icon: '🖼️',
    name: 'La photo encadrée',
    line: `Un cadre de 2${NB}cm tout autour`,
    story: `Une photo carrée de $x$${NB}cm de côté, dans un cadre de $2$${NB}cm de large tout autour.`,
    rs: { a: 1, b: 4, c: 1, d: 4 },
    x: [6, 30, 1],
    x0: 10,
    say: rectSay('le cadre', 'cm'),
  },
  {
    id: 'piscine',
    view: 'rect',
    icon: '🏊',
    name: 'La piscine et sa margelle',
    line: `Une bordure de 1${NB}m`,
    story: `Un bassin de $2x$${NB}m sur $x$${NB}m, entouré d’une margelle de $1$${NB}m de large.`,
    rs: { a: 2, b: 2, c: 1, d: 2 },
    x: [2, 10, 1],
    x0: 4,
    say: rectSay('le tout', 'm'),
  },
  {
    id: 'ecran',
    view: 'rect',
    icon: '📱',
    name: 'L’écran du téléphone',
    line: 'Le bord noir en moins',
    story: `Un téléphone de $x$${NB}cm sur $2x$${NB}cm. Le bord noir fait $0{,}5$${NB}cm tout autour de l’écran.`,
    rs: { a: 1, b: -1, c: 2, d: -1 },
    x: [5, 9, 1],
    x0: 7,
    say: rectSay('l’écran', 'cm'),
  },
  {
    id: 'terrain',
    view: 'rect',
    icon: '⚽',
    name: 'Le terrain agrandi',
    line: 'Un foot à cinq plus grand',
    story: `Un terrain de foot à cinq de $2x$${NB}m sur $x$${NB}m, allongé de $4$${NB}m et élargi de $2$${NB}m.`,
    rs: { a: 2, b: 4, c: 1, d: 2 },
    x: [10, 25, 1],
    x0: 15,
    say: rectSay('le terrain', 'm'),
  },
  {
    id: 'affiche',
    view: 'rect',
    icon: '📜',
    name: 'L’affiche rognée',
    line: 'Deux bandes coupées',
    story: `Une affiche carrée de $x$${NB}cm de côté, rognée de $1$${NB}cm d’un côté et de $2$${NB}cm de l’autre.`,
    rs: { a: 1, b: -1, c: 1, d: -2 },
    x: [20, 60, 1],
    x0: 40,
    say: rectSay('l’affiche', 'cm'),
  },
  {
    id: 'terrasse',
    view: 'rect',
    icon: '🪴',
    name: 'La terrasse carrelée',
    line: 'Plus longue, moins large',
    story: `Une terrasse carrée de $x$${NB}m de côté, allongée de $4$${NB}m. On retire $1$${NB}m de large pour une jardinière.`,
    rs: { a: 1, b: 4, c: 1, d: -1 },
    x: [2, 10, 1],
    x0: 5,
    say: rectSay('la terrasse', 'm'),
  },
  {
    id: 'champ',
    view: 'rect',
    icon: '🌾',
    name: 'Le champ en quatre',
    line: 'Blé, maïs, colza, prairie',
    story: `Un champ de $x + 8$${NB}m sur $x + 5$${NB}m, partagé en quatre parcelles${NB}: blé, maïs, colza et prairie.`,
    rs: { a: 1, b: 8, c: 1, d: 5 },
    x: [20, 60, 5],
    x0: 30,
    plots: ['blé', 'maïs', 'colza', 'prairie'],
    say: rectSay('le champ', 'm'),
  },
  {
    id: 'bons',
    view: 'rect',
    icon: '🍟',
    name: 'Trois menus, trois bons',
    line: `Un bon de 2${NB}€ par menu`,
    story: `Trois amis prennent chacun un menu à $x$${NB}€, avec un bon de réduction de $2$${NB}€ chacun.`,
    rs: { a: 0, b: 3, c: 1, d: -2 },
    x: [5, 12, 1],
    x0: 9,
    say: (rs, x) =>
      `Avec un menu à $${frTex(x)}$${NB}€${NB}: $3 \\times ${frTex(x - 2)} = ${frTex(3 * (x - 2))}$${NB}€, et $3 \\times ${frTex(x)} - 6 = ${frTex(3 * x - 6)}$${NB}€.`,
  },
  {
    id: 'cinema',
    view: 'mental',
    icon: '🎬',
    name: 'La salle de cinéma',
    line: '23 rangées de 12 fauteuils',
    story: `Une salle de cinéma a $23$ rangées de $12$ fauteuils.`,
    mn: { m: 23, n: 12, mode: 'plus' },
    say: (mn) => `La salle compte $${frTex(mn.m * mn.n)}$ fauteuils.`,
  },
  {
    id: 'gradins',
    view: 'mental',
    icon: '🎻',
    name: 'Les gradins du concert',
    line: '19 rangées de 21 sièges',
    story: `Les gradins d’une salle de concert ont $19$ rangées de $21$ sièges.`,
    mn: { m: 19, n: 21, mode: 'near' },
    say: (mn) => `Les gradins comptent $${frTex(mn.m * mn.n)}$ sièges.`,
  },
  {
    id: 'cour',
    view: 'mental',
    icon: '🧩',
    name: 'La cour pavée',
    line: '32 rangées de 28 pavés',
    story: `La cour du collège est pavée de $32$ rangées de $28$ pavés.`,
    mn: { m: 32, n: 28, mode: 'near' },
    say: (mn) => `La cour compte $${frTex(mn.m * mn.n)}$ pavés.`,
  },
];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];

/** « À moi » in each view: its own numbers. */
export const FREE = {
  table: { slabs: slabsOfPoly([1, 2, -1]) },
  minus: { mp: { p1: 0, p0: 0, k: -1, b1: 3, b0: -2 }, x0: 2 },
  rect: { rs: { a: 1, b: -2, c: 1, d: 3 }, x: [1, 12, 1], x0: 4 },
  mental: { mn: { m: 34, n: 26, mode: 'plus' } },
};
/** « À moi » on the rectangle: the two sides and the area, no unit. */
export const freeRectSay = (rs, x) => {
  const [w, h] = sidesAt(rs, x);
  if (w <= 0 || h <= 0) return rectSay('', '')(rs, x);
  return `Pour $x = ${frTex(x)}$, les côtés valent $${frTex(w)}$ et $${frTex(h)}$${NB}: l’aire vaut $${frTex(w * h)}$.`;
};
/** The x range of the rectangle for a situation of the rectangle (or « À moi »). */
export const rectRange = (id) => (situationOf(id).view === 'rect' ? situationOf(id).x : FREE.rect.x);
/** x put on its grid, inside its range. */
export const onGrid = (v, [lo, hi, step]) => Math.min(hi, Math.max(lo, lo + Math.round((v - lo) / step) * step));
