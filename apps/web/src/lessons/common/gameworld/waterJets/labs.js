/**
 * « La place aux jets d’eau » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the square's own objects, moved by hand. 'produit-nul' — the carpet of 6 rows × 8
 * columns: valves, switches and the general tap pressed, the counter r × c × g; 'resoudre' — an arch
 * h = (ax + b)(cx + d) over the ruler of discs, its two lamps dragged (the program follows) or its numbers typed (the
 * lamps follow); 'factoriser' — the program card, a piece pressed is pulled out of every term (or a square number is
 * split), the mould a² − b², the lamps of HIS product on a small ruler. A bench only shows: it never marks him.
 *
 * The benches' lattice (view 720 × 370): the SAME unit both ways (A19) — 40 px per metre for the arch (floor at y 330,
 * the ruler −8 … 8 over x 40 … 680), 22 px per metre for the card's small ruler (x 344 … 696).
 */
import { bench, clamp, textSvg } from '../kit2d/bench';
import { cardOf, rootsOf } from './places/grandjet';
import {
  archSvg,
  bracketPoly,
  cardTex,
  commonTex,
  feetOf,
  fx,
  hAt,
  lampSvg,
  monoTex,
  mouldPoly,
  mouldTex,
  pieceSvg,
  pieceW,
  polyAt,
  polyEq,
  polyOfCard,
  polyTex,
  productOfCard,
  productTex,
  pullOut,
  RX,
  RY,
  rulerSvg,
  same,
  samePiece,
  splitPiece,
  tn,
  topOf,
  txt,
} from './field';

const VIEW = [720, 370];

// ───────────────────────── 'produit-nul': the carpet ─────────────────────────

const ROWS = 6;
const COLS = 8;
/** The bench's carpet, seen from above: nozzle (r, c) at (GX + 44c, GY + 40r). */
const GX = 170;
const GY = 64;
const line = (n, k) => Array.from({ length: n }, (_, i) => i < k);
/** The state from two counts: the first r rows open, the first c columns on. */
const carpetOf = (r, c, g = 1) => ({ r, c, g, rows: line(ROWS, r), cols: line(COLS, c) });
const countN = (a) => a.filter(Boolean).length;

function carpetBench() {
  const clean = { lid: false, trap: false };
  return {
    tag: 'Le tapis de jets',
    first: { ...carpetOf(6, 8), ...clean },
    vars: [
      { id: 'r', before: 'rangées ouvertes', min: 0, max: ROWS, hook: 'data-wj-lab-r' },
      { id: 'c', before: 'colonnes allumées', min: 0, max: COLS, hook: 'data-wj-lab-c' },
    ],
    cases: [
      { label: '$0 \\times 8$', set: { ...carpetOf(0, 8), ...clean } },
      { label: 'le couvercle', set: { ...carpetOf(5, 0), lid: true, trap: false } },
      { label: 'le piège : « 6 jets »', set: { ...carpetOf(2, 3), lid: false, trap: true } },
      { label: '↺ $6 \\times 8$', set: { ...carpetOf(6, 8), ...clean } },
    ],
    quests: [
      {
        ask: 'Depuis $6 \\times 8$, éteins tout en une seule pression.',
        ok: (v) => v.g === 0 && v.r === 6 && v.c === 8,
      },
      {
        ask: 'Fais $0$ jet en gardant $5$ rangées ouvertes.',
        ok: (v) => v.r === 5 && v.g === 1 && v.r * v.c * v.g === 0,
      },
    ],
    // a count typed: the rows or the columns follow
    settle: (v) => {
      const p = {};
      if (countN(v.rows) !== v.r) p.rows = line(ROWS, v.r);
      if (countN(v.cols) !== v.c) p.cols = line(COLS, v.c);
      if (v.trap && !(v.r === 2 && v.c === 3 && v.g === 1)) p.trap = false;
      return p;
    },
    view: VIEW,
    press: {
      valve: (v, i) => {
        const rows = v.rows.map((on, k) => (k === Number(i) ? !on : on));
        return { rows, r: countN(rows), trap: false };
      },
      sw: (v, i) => {
        const cols = v.cols.map((on, k) => (k === Number(i) ? !on : on));
        return { cols, c: countN(cols), trap: false };
      },
      tap: (v) => ({ g: v.g ? 0 : 1, trap: false }),
      lid: () => ({ lid: false }),
    },
    draw: (v) => {
      const N = v.r * v.c * v.g;
      let svg = `<rect x="${GX - 30}" y="${GY - 26}" width="${7 * 44 + 60}" height="${5 * 40 + 52}" rx="12" fill="#efe6d4" stroke="#d6c8ad" stroke-width="2"/>`;
      // the pipe and the general tap
      svg += `<path d="M60 40V${GY + 200}" stroke="${v.g ? '#7fc7ea' : '#c9cfdc'}" stroke-width="8" stroke-linecap="round"/>
        <g data-press="tap" style="cursor:pointer" data-wj-lab-tap><circle cx="60" cy="40" r="26" fill="#fff" stroke="${v.g ? '#3b6cf6' : '#e0405e'}" stroke-width="4"/>
        <path d="M44 40h32M60 24v32" stroke="${v.g ? '#3b6cf6' : '#e0405e'}" stroke-width="4" stroke-linecap="round"/></g>
        ${textSvg(60, 86, 'robinet', { size: 14, cls: 'is-soft' })}`;
      for (let r = 0; r < ROWS; r++) {
        const y = GY + r * 40;
        const wet = v.rows[r] && v.g;
        svg += `<path d="M60 ${y}H${GX + 7 * 44}" stroke="${wet ? '#7fc7ea' : '#d9dde6'}" stroke-width="5"/>
          <g data-press="valve:${r}" style="cursor:pointer" data-wj-lab-valve="${r}"><circle cx="108" cy="${y}" r="17" fill="#fff" stroke="${v.rows[r] ? '#3b6cf6' : '#e0405e'}" stroke-width="4"/>
          <path d="M96 ${y}h24M108 ${y - 12}v24" stroke="${v.rows[r] ? '#3b6cf6' : '#e0405e'}" stroke-width="3"/></g>`;
        for (let c = 0; c < COLS; c++) {
          const on = wet && v.cols[c];
          const x = GX + c * 44;
          svg += `<ellipse cx="${x}" cy="${y}" rx="12" ry="7" fill="${on ? '#9edcf6' : '#dfe3ec'}" stroke="${on ? '#3aa6d6' : '#8a93a8'}" stroke-width="1.5"/>`;
          if (on) svg += `<path d="M${x} ${y - 6}v-18" stroke="#9edcf6" stroke-width="6" stroke-linecap="round"/>`;
        }
      }
      if (v.lid)
        svg += `<g data-press="lid" style="cursor:pointer" data-wj-lab-lid><rect x="${GX - 24}" y="${GY + 222}" width="${7 * 44 + 48}" height="40" rx="10" fill="#eee7d8" stroke="#b3a684" stroke-width="3"/>
          ${textSvg(GX + 154, GY + 248, 'couvercle : appuie pour le soulever', { size: 15, cls: 'is-soft' })}</g>`;
      else
        for (let c = 0; c < COLS; c++) {
          const x = GX + c * 44;
          svg += `<g data-press="sw:${c}" style="cursor:pointer" data-wj-lab-switch="${c}"><circle cx="${x}" cy="${GY + 242}" r="16" fill="#fff" stroke="${v.cols[c] ? '#3b6cf6' : '#8a93a8'}" stroke-width="3"/>
            <circle cx="${x}" cy="${GY + 242}" r="9" fill="${v.cols[c] ? '#3b6cf6' : '#dfe3ec'}"/></g>`;
        }
      // the counter
      svg += `<rect x="560" y="60" width="130" height="86" rx="14" fill="#fff" stroke="#3b6cf6" stroke-width="3"/>
        ${textSvg(625, 120, String(N), { size: 40, cls: 'is-blue' })}${textSvg(625, 170, 'jets', { size: 16, cls: 'is-soft' })}`;
      let formula = `$${v.r} \\times ${v.c} \\times ${v.g} = ${N}$`;
      let tone = N === 0 ? 'ok' : '';
      let lines;
      const zeros = [v.r === 0 && 'les rangées', v.c === 0 && 'les colonnes', v.g === 0 && 'le robinet'].filter(
        Boolean,
      );
      if (v.trap) {
        svg += `${textSvg(625, 220, 'Hugo : « 6 jets,', { size: 16 })}${textSvg(625, 244, 'donc 6 rangées ? »', { size: 16 })}
          <path d="M565 232l120 -24" stroke="#e0405e" stroke-width="4" stroke-linecap="round"/>
          ${textSvg(625, 280, '2 rangées ouvertes', { size: 16, cls: 'is-no' })}`;
        formula = '$2 \\times 3 = 6$';
        tone = 'no';
        lines = [
          '$6$ jets : le produit vaut $6$, et aucun facteur ne vaut $6$ : $2 \\times 3 = 6$.',
          'La règle ne parle que d’un produit égal à $0$.',
        ];
      } else if (v.lid) {
        formula = `$${v.r} \\times c \\times ${v.g} = 0$`;
        lines = [
          `$${v.r}$ rangées ouvertes, le robinet ouvert, et le compteur affiche $0$.`,
          'Tape $c$, le nombre de colonnes allumées sous le couvercle, puis soulève-le.',
        ];
      } else if (N === 0)
        lines = [
          `Le compteur est à $0$ : ${zeros.join(' et ')} ${zeros.length > 1 ? 'valent' : 'vaut'} $0$.`,
          'Un seul facteur nul suffit : le produit est nul.',
        ];
      else
        lines = [
          `Aucun facteur n’est nul : $${v.r}$ rangées, $${v.c}$ colonnes, le robinet ouvert.`,
          'Pour un compteur à $0$, il faut mettre un facteur à $0$.',
        ];
      return { formula, tone, svg, lines };
    },
  };
}

// ───────────────────────── 'resoudre': the arch ─────────────────────────

/** The arch bench's lattice: 40 px per metre both ways, the floor at y 330, the ruler −8 … 8 over x 40 … 680. */
export const LB = { x0: 360, floor: 330, u: 40, cut: 362, min: -8, max: 8 };
const ARCH1 = { a: 1, b: 1, c: -1, d: 3 };
const snapB = (px) => clamp(Math.round(((px - LB.x0) / LB.u) * 2) / 2, LB.min, LB.max);
/** The two factors of the bench's state. */
export const factorsOf = (v) => [fx(v.a, v.b), fx(v.c, v.d, v.c < 0 ? 'n' : 'x')];
/** The small equation « ax + b = 0 » and its solution, written. */
const smallTex = (F) => `${productTex([F]).slice(1, -1)} = 0`;

function archBench() {
  return {
    tag: 'L’arche et ses deux lampes',
    first: { ...ARCH1, trap: false },
    vars: [
      { id: 'a', before: '$h = ($', after: '$x +$', min: -4, max: 4, hook: 'data-wj-lab-a' },
      { id: 'b', after: '$)($', min: -20, max: 20, digits: 1, hook: 'data-wj-lab-b' },
      { id: 'c', after: '$x +$', min: -4, max: 4, hook: 'data-wj-lab-c' },
      { id: 'd', after: '$)$', min: -20, max: 20, digits: 1, hook: 'data-wj-lab-d' },
    ],
    cases: [
      { label: '$(2x - 2)(4 - x)$', set: { a: 2, b: -2, c: -1, d: 4, trap: false } },
      { label: '$(5 - 2x)(x + 1)$', set: { a: -2, b: 5, c: 1, d: 1, trap: false } },
      { label: 'le piège : $h = 5$', set: { ...ARCH1, trap: true } },
      { label: '↺ $(x + 1)(3 - x)$', set: { ...ARCH1, trap: false } },
    ],
    quests: [
      {
        ask: 'Fais une arche qui sort en $-2{,}5$ et retombe en $1$.',
        ok: (v) => v.a * v.c < 0 && same(feetOf(factorsOf(v))[0], -2.5) && same(feetOf(factorsOf(v))[1], 1),
      },
      {
        ask: 'Fais une arche dont une lampe est au centre.',
        ok: (v) => v.a && v.c && feetOf(factorsOf(v)).some((x) => same(x, 0)),
      },
    ],
    // a factor without x has no lamp: its coefficient of x is never left at 0
    settle: (v) => ({ ...(v.a === 0 ? { a: 1 } : {}), ...(v.c === 0 ? { c: -1 } : {}) }),
    view: VIEW,
    drag: {
      l1: ([x], v) => ({ b: -v.a * snapB(x) + 0, trap: false }),
      l2: ([x], v) => ({ d: -v.c * snapB(x) + 0, trap: false }),
    },
    draw: (v) => {
      const F = factorsOf(v);
      const h = (x) => hAt(F, x);
      const [x1, x2] = F.map((g) => -g[1] / g[0]);
      const feet = [Math.min(x1, x2), Math.max(x1, x2)];
      const up = v.a * v.c < 0;
      const trap = v.trap && v.a === 1 && v.b === 1 && v.c === -1 && v.d === 3;
      let svg = `<rect width="720" height="${LB.floor}" fill="#f6f2fb"/><rect y="${LB.floor}" width="720" height="40" fill="#efe9f3"/>
        <path d="M0 ${LB.floor}h720" stroke="#c9bba0" stroke-width="3"/>`;
      const inRuler = (x) => x >= LB.min && x <= LB.max;
      svg += archSvg(h, up ? feet : null, { L: LB, run: up, under: true });
      svg += rulerSvg(LB);
      const top = up ? topOf(F) : null;
      if (top && top.h > 7.8)
        svg += textSvg(RX(top.x, LB), 24, `sommet : ${txt(top.h)} m`, { size: 16, cls: 'is-blue' });
      // the two lamps, one per factor (its colour)
      [x1, x2].forEach((x, i) => {
        if (!inRuler(x)) return;
        svg += `<g data-drag="l${i + 1}" style="cursor:grab" data-wj-lab-lamp="${i + 1}">${lampSvg(RX(x, LB), LB.floor - 4, { lit: true })}</g>`;
      });
      const out = [x1, x2].filter((x) => !inRuler(x));
      let formula = `$${smallTex(F[0])} \\text{ ou } ${smallTex(F[1])}$`;
      let tone = '';
      let lines = [
        `$x = ${tn(x1)}$ ou $x = ${tn(x2)}$ : en ces deux disques, un facteur vaut $0$ et l’eau touche le sol.`,
        'Fais glisser une lampe : le programme se réécrit.',
      ];
      if (trap) {
        svg += `<path d="M40 ${RY(5, LB)}H680" stroke="#e0405e" stroke-width="2.5" stroke-dasharray="10 7"/>
          ${textSvg(676, RY(5, LB) - 8, '5 m', { size: 16, anchor: 'end', cls: 'is-no' })}
          ${lampSvg(RX(4, LB), LB.floor + 20, { cls: 'is-hugo' })}${lampSvg(RX(-2, LB), LB.floor + 20, { cls: 'is-hugo' })}
          ${textSvg(RX(4, LB), LB.floor - 40, 'Hugo', { size: 15, cls: 'is-no' })}`;
        formula = '$(x + 1)(3 - x) = 5$';
        tone = 'no';
        lines = [
          'Hugo a écrit $x + 1 = 5$ ou $3 - x = 5$ : en $4$ et en $-2$, l’eau est sous le sol, $h = -5$.',
          'Le sommet monte à $4$ m : l’eau n’atteint jamais $5$ m. La règle ne parle que de $0$.',
        ];
      } else if (!up) {
        tone = 'no';
        lines = [
          `$x = ${tn(x1)}$ ou $x = ${tn(x2)}$ : le produit est nul en ces deux disques.`,
          'Avec ces signes, entre les lampes le produit est négatif : l’eau reste sous le sol.',
        ];
      } else if (out.length) {
        lines = [
          `$x = ${tn(x1)}$ ou $x = ${tn(x2)}$ : ${out.length > 1 ? 'les deux lampes tombent' : 'une lampe tombe'} hors de la règle.`,
          'Les solutions ne changent pas : seule la place manque.',
        ];
      } else if (same(x1, x2)) {
        lines = [
          `Les deux facteurs s’annulent au même disque : $x = ${tn(x1)}$.`,
          'Une seule lampe, une seule solution.',
        ];
      } else tone = 'ok';
      return { formula, tone, svg, lines };
    },
  };
}

// ───────────────────────── 'factoriser': the program card ─────────────────────────

/** The bench's cards (own numbers: the place's examples, never the copies'). */
export const BENCH_CARDS = {
  ten: {
    terms: [
      [1, [2, 5, 'x']],
      [-1, [2, 2, 'x', 'x']],
    ],
  }, // 10x − 4x² = x(10 − 4x) = 2x(5 − 2x)
  six: {
    terms: [
      [1, [2, 3, 'x']],
      [-1, [2, 2, 'x', 'x']],
    ],
  }, // 6x − 4x² = 2x(3 − 2x)
  umb3: {
    terms: [
      [1, [4]],
      [
        -1,
        [
          [1, 3],
          [1, 3],
        ],
      ],
    ],
    mould: true,
  }, // 4 − (x + 3)² = (−1 − x)(5 + x)
  nine: {
    terms: [
      [1, [9]],
      [-1, [4, 'x', 'x']],
    ],
    mould: true,
  }, // 9 − 4x² = (3 − 2x)(3 + 2x)
};
/** Half of a product of pieces when every piece comes in pairs ([3, 3] → [3]), else null (PURE). */
export function halfOf(ps) {
  const left = [...ps];
  const half = [];
  while (left.length) {
    const p = left.shift();
    const k = left.findIndex((q) => samePiece(q, p));
    if (k < 0) return null;
    left.splice(k, 1);
    half.push(p);
  }
  return half.length ? half : null;
}
/** The mould a² − b² fits a card of two terms of opposite signs, each the square of its half. → { a, b } or null. */
export function mouldOf(card) {
  if (card.terms.length !== 2 || card.front?.length) return null;
  const pos = card.terms.find((t) => t.sign > 0);
  const neg = card.terms.find((t) => t.sign < 0);
  if (!pos || !neg) return null;
  const a = halfOf(pos.pieces);
  const b = halfOf(neg.pieces);
  return a && b ? { a, b } : null;
}
/** The two feet of the product the bench shows (null when it is not a product of two factors with x). */
export function benchFeet(v) {
  const card = v.card;
  if (v.moulded) {
    const p = mouldPoly(v.moulded.a, v.moulded.b);
    return p[2] ? rootsOf(p) : null;
  }
  if (!card.front?.length) return null;
  const xs = card.front.filter((p) => p.k === 'v').length;
  const br = bracketPoly(card);
  if (xs !== 1 || br.length < 2 || !br[1] || br.slice(2).some((c) => Math.abs(c) > 1e-9)) return null;
  return [0, -br[0] / br[1]].sort((p, q) => p - q);
}
/** The small ruler under the card: 28 px per metre both ways, −6 … 6. */
export const LC = { x0: 540, floor: 330, u: 28, cut: 362, min: -6, max: 6 };
const fresh = (id) => ({ id, card: cardOf(BENCH_CARDS[id]), moulded: null, forms: [], trap: false, why: '' });

function cardBench() {
  return {
    tag: 'La carte du programme',
    first: fresh('ten'),
    cases: [
      { label: '$6x - 4x^2$', set: fresh('six') },
      { label: '$4 - (x + 3)^2$', set: fresh('umb3') },
      { label: '$9 - 4x^2$', set: fresh('nine') },
      { label: 'le piège : $x^2 = 2x$, divisé par $x$', set: { ...fresh('ten'), trap: true } },
    ],
    quests: [
      {
        ask: 'Factorise $10x - 4x^2$ de deux façons.',
        ok: (v) => v.id === 'ten' && v.forms.includes('x(10 - 4x)') && v.forms.includes('2x(5 - 2x)'),
      },
      {
        ask: 'Trouve un programme dont le jet ne part pas du centre.',
        ok: (v) => Boolean(benchFeet(v)) && benchFeet(v).every((x) => !same(x, 0)),
      },
    ],
    view: VIEW,
    press: {
      // a piece of the first term: pulled out of every term, or split when it is a square number
      piece: (v, arg) => {
        if (v.moulded || v.trap) return {};
        const [ti, pi] = arg.split('-').map(Number);
        const p = v.card.terms[ti]?.pieces[pi];
        if (!p) return {};
        const pulled = ti === 0 ? pullOut(v.card, p) : null;
        if (pulled && bracketPoly(pulled).some((c) => Math.abs(c) > 1e-9)) {
          const form = commonTex(pulled);
          return { card: pulled, forms: v.forms.includes(form) ? v.forms : [...v.forms, form], why: '' };
        }
        const split = splitPiece(v.card, ti, pi);
        if (split) return { card: split, why: '' };
        return { why: `$${monoTex([p], v.card.letter)}$ n’est pas dans tous les termes : il reprend sa place.` };
      },
      mould: (v) => {
        const m = mouldOf(v.card);
        return m ? { moulded: m, why: '' } : { why: 'Chaque terme doit être un carré : coupe d’abord les nombres.' };
      },
    },
    draw: (v) => {
      const { card } = v;
      const L = card.letter;
      // the card, top left
      let svg = `<rect x="10" y="10" width="330" height="230" rx="14" fill="#fbfcff" stroke="#c9d3e8" stroke-width="2"/>
        ${textSvg(24, 34, 'la carte du programme', { size: 14, anchor: 'start', cls: 'is-soft' })}`;
      let formula;
      let tone = '';
      let lines;
      if (v.trap) {
        svg += `${textSvg(175, 92, 'x² = 2x', { size: 30 })}${textSvg(175, 140, '÷ x', { size: 26, cls: 'is-no' })}
          <path d="M150 132l50 -14" stroke="#e0405e" stroke-width="4"/>${textSvg(175, 190, 'x = 2', { size: 30 })}`;
        svg += rulerSvg(LC);
        svg += `${lampSvg(RX(2, LC), LC.floor - 4, { lit: true })}${lampSvg(RX(0, LC), LC.floor - 4)}
          ${textSvg(RX(0, LC), LC.floor - 46, 'perdue', { size: 15, cls: 'is-no' })}`;
        formula = '$x^2 = 2x \\;\\Rightarrow\\; x = 2$ ?';
        tone = 'no';
        lines = [
          'Diviser par $x$, c’est supposer $x \\neq 0$ : la solution $0$ est perdue ($0^2 = 2 \\times 0$).',
          'On écrit $x^2 - 2x = 0$, puis $x(x - 2) = 0$ : $x = 0$ ou $x = 2$.',
        ];
        return { formula, tone, svg, lines };
      }
      // the rows of pieces, a press on a piece of the first row pulls it out
      card.terms.forEach((t, i) => {
        const y = 52 + i * 58;
        svg += textSvg(40, y + 28, t.sign < 0 ? '−' : i ? '+' : '', { size: 24 });
        let x = 60;
        t.pieces.forEach((p, j) => {
          svg += `<g data-press="piece:${i}-${j}" style="cursor:pointer" data-wj-lab-piece="${i}-${j}">${pieceSvg(x, y, p, L)}</g>`;
          x += pieceW(p) + 6;
        });
      });
      // the third row: what is in front of the bracket, or the mould
      const y3 = 176;
      if (v.moulded) {
        svg += textSvg(175, y3 + 28, '(a − b)(a + b)', { size: 22, cls: 'is-blue' });
      } else if (card.front?.length) {
        let x = 30;
        card.front.forEach((p) => {
          svg += pieceSvg(x, y3, p, L, { cls: 'is-out' });
          x += pieceW(p) + 6;
        });
        svg += textSvg(
          x + 6,
          y3 + 28,
          `(${polyTex(bracketPoly(card), { letter: L }).replace(/-/g, '−').replace(/\^2/g, '²')})`,
          {
            size: 20,
            anchor: 'start',
          },
        );
      } else if (card.mould) {
        const fits = Boolean(mouldOf(card));
        svg += `<g data-press="mould" style="cursor:pointer" data-wj-lab-mould><rect x="60" y="${y3}" width="230" height="44" rx="10" fill="${fits ? '#eaf0ff' : '#f4f6fb'}" stroke="#3b6cf6" stroke-width="2" stroke-dasharray="8 6"/>
          ${textSvg(175, y3 + 29, 'le moule a² − b²', { size: 18, cls: fits ? 'is-blue' : 'is-soft' })}</g>`;
      } else svg += textSvg(175, y3 + 28, 'appuie sur une pièce de la 1re ligne', { size: 14, cls: 'is-soft' });
      // the small ruler and the lamps of HIS product
      svg += rulerSvg(LC);
      const feet = benchFeet(v);
      const whole = cardOf(BENCH_CARDS[v.id]);
      const program = polyOfCard(whole);
      if (feet) {
        const h = (x) => polyAt(program, x);
        svg += archSvg(h, feet, { L: LC, run: true, under: false });
        feet.forEach((x) => (svg += lampSvg(RX(x, LC), LC.floor - 4, { lit: true })));
      }
      const start = cardTex(whole);
      if (v.moulded) {
        const back = mouldPoly(v.moulded.a, v.moulded.b);
        formula = `$${start} = ${mouldTex(v.moulded.a, v.moulded.b, L)}$`;
        tone = polyEq(back, program) ? 'ok' : 'no';
        lines = [
          `Le moule : $a = ${monoTex(v.moulded.a, L)}$ et $b = ${monoTex(v.moulded.b, L)}$.`,
          `Chaque facteur vaut $0$ : $${L} = ${tn(feet[0])}$ ou $${L} = ${tn(feet[1])}$.`,
        ];
      } else if (card.front?.length) {
        const back = productOfCard(card);
        formula = `$${start} = ${commonTex(card)}$`;
        tone = polyEq(back, program) ? 'ok' : 'no';
        lines = [
          `Je développe : $${polyTex(back, { letter: L })}$, le programme revient.`,
          feet
            ? `Un produit nul : $${L} = ${tn(feet[0])}$ ou $${L} = ${tn(feet[1])}$.`
            : `Chaque terme de la parenthèse contient encore $${L}$ : sors-le aussi.`,
        ];
        if (v.forms.length > 1) lines.push(`Deux façons : $${v.forms.join('$ et $')}$.`);
      } else {
        formula = `$${cardTex(card)}$`;
        lines = [
          'Une pièce présente dans chaque terme sort devant la parenthèse.',
          card.mould ? 'Un nombre carré se coupe en deux pièces égales.' : 'Appuie sur une pièce de la première ligne.',
        ];
      }
      if (v.why) lines = [v.why, ...lines].slice(0, 4);
      return { formula, tone, svg, lines };
    },
  };
}

// ───────────────────────── the benches ─────────────────────────

const BENCHES = { 'produit-nul': carpetBench, resoudre: archBench, factoriser: cardBench };

/** The bench of a window (PURE): its spec for kit2d's `bench`. */
export function benchOf(lab) {
  const kind = BENCHES[lab?.kind] ? lab.kind : 'produit-nul';
  return { prefix: 'wj', kind, ...BENCHES[kind]() };
}

export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
