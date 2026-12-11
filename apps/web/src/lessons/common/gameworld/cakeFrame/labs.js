/**
 * « Le cadre extensible » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): Mme Petit's extensible frame and its sheet cake, moved by hand. 'quatre-produits' — the
 * frame (x + p) by (x + q) stretched by its two grips, each of its four pieces named in the table of products;
 * 'preuve' — the knife on one joint (two strips: one distributivity), then on the other (four pieces); 'signes' — a side
 * shortened under x: its strip is CUT OFF, red, and a corner cut off twice is given back; 'controle' — the frame set to a
 * value of x, its cells counted against Léo's line. An area is never negative: what is taken away is drawn as a piece
 * removed, never as a negative rectangle. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { polyAt, polyTex, productOf, sumTex } from './field';

const times = (n) => (n < 0 ? `(${n})` : String(n));
/** « x + 3 », « x − 2 », « x » in plain text with a true minus (PURE). */
const sumText = (p) => (p ? `x ${p < 0 ? '−' : '+'} ${Math.abs(p)}` : 'x');
/** « 3x », « −x », « 6 »: a product of the cake as written on its card (PURE). */
const cardText = (n, unit) =>
  n === 0 ? '0' : `${n < 0 ? '−' : ''}${Math.abs(n) === 1 && unit ? '' : Math.abs(n)}${unit}`;

/** What the lab writes for the number n (PURE). `o.q`: the other side's number, the story's when left out. */
export function labLines(n, kind, o = {}) {
  if (kind === 'preuve') {
    const { q } = { q: 2, ...o };
    return [
      `$(${sumTex(n)})(${sumTex(q)}) = x(${sumTex(q)}) + ${times(n)}(${sumTex(q)})$`,
      `$= x^2 ${q < 0 ? '-' : '+'} ${Math.abs(q)}x ${n < 0 ? '-' : '+'} ${Math.abs(n)}x ${n * q < 0 ? '-' : '+'} ${Math.abs(n * q)}$`,
    ];
  }
  if (kind === 'signes') {
    const { q } = { q: -3, ...o };
    return [
      `$(${sumTex(n)})(${sumTex(q)}) = x^2 ${q < 0 ? '-' : '+'} ${Math.abs(q)}x ${n < 0 ? '-' : '+'} ${Math.abs(n)}x ${n * q < 0 ? '-' : '+'} ${Math.abs(n * q)}$`,
      `$= ${polyTex(productOf(n, q))}$`,
    ];
  }
  if (kind === 'controle') {
    const left = (n + 3) * (n - 2);
    const right = polyAt({ a2: 1, a1: 1, a0: -6 }, n);
    return [
      `$x = ${n}$ : $(${n} + 3)(${n} - 2) = ${left}$`,
      `$${times(n)}^2 + ${times(n)} - 6 = ${right}$ : les deux concordent`,
    ];
  }
  const { q } = { q: 2, ...o };
  return [
    `$x \\times x = x^2$, $x \\times ${q} = ${q}x$, $${times(n)} \\times x = ${n}x$, $${times(n)} \\times ${q} = ${n * q}$`,
    `$(${sumTex(n)})(${sumTex(q)}) = ${polyTex(productOf(n, q))}$`,
  ];
}

// ───────────────────────── the benches ─────────────────────────

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const SPONGE = '#fbe3c4';
const NAMED = '#fff1dc';
const RED = '#e0405e';
const STEEL = '#9aa6c4';
/** The cake's geometry: its corner, x drawn, a unit drawn. */
const C = { x0: 70, y0: 44, X: 160, U: 19 };
/** A ruler above or beside a side, its number written. */
const ruler = (x1, y1, x2, y2, t) => {
  const horiz = y1 === y2;
  return `<path d="M ${x1} ${y1} L ${x2} ${y2}" stroke="#5a6788" stroke-width="2"/>${textSvg(horiz ? (x1 + x2) / 2 : x1 - 14, horiz ? y1 - 8 : (y1 + y2) / 2 + 6, t, { size: 17, anchor: horiz ? 'middle' : 'end' })}`;
};
/** A piece of cake: its sponge, its card if it fits, pressed by `press`. */
const piece = (x, y, w, h, { fill = SPONGE, stroke = BLUE, label = '', press = '', dash = false, cls = '' } = {}) =>
  w > 0 && h > 0
    ? `<g ${press ? `data-press="${press}"` : ''}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="2.5" ${dash ? 'stroke-dasharray="7 5"' : ''}/>${
        label && w >= 34 && h >= 26
          ? textSvg(x + w / 2, y + h / 2 + 8, label, { size: Math.min(24, h * 0.6), cls })
          : ''
      }</g>`
    : '';
const IDS = ['TL', 'TR', 'BL', 'BR'];
/** A side as on paper: « x + 3 », « x - 2 », « x » (PURE). */
const side = (p) => (p ? sumTex(p) : 'x');
/** Terms one after the other, the zeros left out: [[1, 'x^2'], [-1, 'x'], [4, '']] → « x^2 - x + 4 » (PURE). */
export function chainTex(terms) {
  const kept = terms.filter(([n]) => n);
  if (!kept.length) return '0';
  return kept
    .map(([n, unit], i) => {
      const size = Math.abs(n) === 1 && unit ? '' : Math.abs(n);
      return `${i ? (n < 0 ? ' - ' : ' + ') : n < 0 ? '-' : ''}${size}${unit}`;
    })
    .join('');
}
/** A card's text in LaTeX: « 3x », « -x », « x^2 », « 6 » (PURE). */
const cardTex = (n, unit) => cardText(n, unit).replace('−', '-').replace('²', '^2');
/** The four products of (x + p)(x + q), each as { id, n, unit }: x², px, qx, pq (PURE). */
export const fourOf = (p, q) => [
  { id: 'TL', n: 1, unit: 'x²' },
  { id: 'TR', n: p, unit: 'x' },
  { id: 'BL', n: q, unit: 'x' },
  { id: 'BR', n: p * q, unit: '' },
];
const grips = (p, q, x0, y0) => {
  const [w, h] = [C.X + p * C.U, C.X + q * C.U];
  return `${gripSvg('p', x0 + w + 16, y0 + h / 2, 'x')}${gripSvg('q', x0 + w / 2, y0 + h + 16, 'y')}`;
};
const steel = (x0, y0, w, h) =>
  `<rect x="${x0 - 8}" y="${y0 - 8}" width="${w + 16}" height="${h + 16}" rx="8" fill="none" stroke="${STEEL}" stroke-width="6"/>`;
const sideDrag =
  (axis, min, max) =>
  ([x, y]) => {
    const at = axis === 'p' ? (x - C.x0 - C.X - 16) / C.U : (y - C.y0 - C.X - 16) / C.U;
    return { [axis]: clamp(Math.round(at), min, max) };
  };

/** The frame stretched by its two grips; each of the four pieces named in the table of products. */
function quatreBench() {
  const MAX = 6;
  return {
    tag: 'Étire le cadre, nomme les morceaux',
    first: { p: 3, q: 2, named: [false, false, false, false] },
    vars: [
      { id: 'p', before: 'le cadre $(x +$', after: '$)$', min: 1, max: MAX, size: 1, hook: 'data-ck-lab-x' },
      { id: 'q', before: 'par $(x +$', after: '$)$', min: 1, max: MAX, size: 1 },
    ],
    cases: [
      { label: '$(x + 7)(x + 1)$', set: { p: 6, q: 1, named: [false, false, false, false] } },
      { label: 'le piège : $x^2 + 6$', set: { p: 3, q: 2, named: [true, false, false, true] } },
      { label: 'tout nommer', set: { named: [true, true, true, true] } },
    ],
    quests: [
      { ask: 'Nomme les quatre morceaux du gâteau.', ok: (v) => v.named.every(Boolean) },
      { ask: 'Règle le cadre pour obtenir $x^2 + 7x + 12$.', ok: (v) => v.p + v.q === 7 && v.p * v.q === 12 },
    ],
    view: VIEW,
    drag: { p: sideDrag('p', 1, MAX), q: sideDrag('q', 1, MAX) },
    press: { name: (v, i) => ({ named: v.named.map((on, j) => on || j === Number(i)) }) },
    draw: (v) => {
      const { x0, y0, X, U } = C;
      const [pw, qh] = [v.p * U, v.q * U];
      const four = fourOf(v.p, v.q);
      const real = (i) => four[i].n !== 0 || i === 0;
      const text = (i) => cardText(four[i].n, four[i].unit);
      const pieceOf = (i, x, y, w, h) =>
        piece(x, y, w, h, { fill: v.named[i] ? NAMED : SPONGE, label: v.named[i] ? text(i) : '', press: `name:${i}` });
      // the table of products: each term of the first by each term of the second
      const T = { x: 430, y: 70, w: 92, h: 62 };
      const head = (x, y, t) => textSvg(x, y, t, { size: 20, cls: 'is-blue' });
      const cell = (i, r, c) => {
        const x = T.x + T.w * (c + 1);
        const y = T.y + T.h * (r + 1);
        if (!real(i)) return '';
        return `<g data-press="name:${i}"><rect x="${x}" y="${y}" width="${T.w - 6}" height="${T.h - 6}" rx="10" fill="${v.named[i] ? NAMED : '#fff'}" stroke="${BLUE}" stroke-width="2" ${v.named[i] ? '' : 'stroke-dasharray="6 5"'}/>${textSvg(x + (T.w - 6) / 2, y + 36, v.named[i] ? text(i) : '?', { size: 22, cls: v.named[i] ? '' : 'is-soft' })}</g>`;
      };
      const all = IDS.map((_, i) => i).filter(real);
      const named = all.filter((i) => v.named[i]);
      const missing = all.filter((i) => !v.named[i]);
      const sum = {
        a2: v.named[0] ? 1 : 0,
        a1: (v.named[1] ? v.p : 0) + (v.named[2] ? v.q : 0),
        a0: v.named[3] ? v.p * v.q : 0,
      };
      const whole = productOf(v.p, v.q);
      const lhs = `(${sumTex(v.p)})(${sumTex(v.q)})`;
      const done = !missing.length;
      return {
        formula: done
          ? `$${lhs} = ${all.map((i) => cardTex(four[i].n, four[i].unit)).join(' + ')} = ${polyTex(whole)}$`
          : named.length
            ? `$${lhs} \\neq ${polyTex(sum)}$`
            : `$${lhs} = \\ ?$`,
        tone: done ? 'ok' : named.length ? 'no' : '',
        svg: `${steel(x0, y0, X + pw, X + qh)}${pieceOf(0, x0, y0, X, X)}${pieceOf(1, x0 + X, y0, pw, X)}${pieceOf(2, x0, y0 + X, X, qh)}${pieceOf(3, x0 + X, y0 + X, pw, qh)}
          ${ruler(x0, y0 - 18, x0 + X, y0 - 18, 'x')}${v.p ? ruler(x0 + X, y0 - 18, x0 + X + pw, y0 - 18, String(v.p)) : ''}
          ${ruler(x0 - 20, y0, x0 - 20, y0 + X, 'x')}${v.q ? ruler(x0 - 20, y0 + X, x0 - 20, y0 + X + qh, String(v.q)) : ''}
          ${grips(v.p, v.q, x0, y0)}
          ${textSvg(T.x + T.w / 2 - 3, T.y + 40, '×', { size: 24, cls: 'is-soft' })}${head(T.x + T.w * 1.5 - 3, T.y + 40, 'x')}${head(T.x + T.w * 2.5 - 3, T.y + 40, String(v.p))}
          ${head(T.x + T.w / 2 - 3, T.y + T.h + 36, 'x')}${head(T.x + T.w / 2 - 3, T.y + 2 * T.h + 36, String(v.q))}
          ${cell(0, 0, 0)}${cell(1, 0, 1)}${cell(2, 1, 0)}${cell(3, 1, 1)}
          ${textSvg(T.x + 1.5 * T.w, T.y + 3 * T.h + 34, 'chaque terme par chaque terme', { size: 15, cls: 'is-soft' })}`,
        lines: done
          ? [labLines(v.p, 'quatre-produits', { q: v.q })[0], 'Les quatre morceaux couvrent tout le gâteau.']
          : named.length
            ? [
                `Il manque ${missing.length} morceau${missing.length > 1 ? 'x' : ''} : $${missing.map((i) => cardTex(four[i].n, four[i].unit)).join('$ et $')}$.`,
                'Sans eux, le gâteau a des trous : appuie sur un morceau pour le nommer.',
              ]
            : ['Appuie sur un morceau du gâteau, ou sur une case du tableau, pour le nommer.'],
      };
    },
  };
}

/** The knife on one joint: two strips, a distributivity; on the other: the four pieces. */
function preuveBench() {
  const MAX = 6;
  const GAP = 16;
  return {
    tag: 'Appuie sur un joint : le couteau coupe',
    first: { p: 3, q: 2, v: false, h: false, first: '', trap: false },
    vars: [
      { id: 'p', before: 'le cadre $(x +$', after: '$)$', min: 1, max: MAX, size: 1, hook: 'data-ck-lab-x' },
      { id: 'q', before: 'par $(x +$', after: '$)$', min: 1, max: MAX, size: 1 },
    ],
    cases: [
      { label: '$(x + 4)(x + 2)$', set: { p: 4, q: 2, v: false, h: false, first: '', trap: false } },
      { label: 'le piège : $x(x + 2) + 3$', set: { p: 3, q: 2, v: true, h: false, first: 'v', trap: true } },
      { label: '↺ recoller', set: { v: false, h: false, first: '', trap: false } },
    ],
    quests: [
      { ask: 'Coupe une seule fois : le gâteau devient deux bandes.', ok: (v) => !v.trap && v.v !== v.h },
      { ask: 'Coupe l’autre joint : les deux bandes donnent quatre morceaux.', ok: (v) => !v.trap && v.v && v.h },
    ],
    view: VIEW,
    press: {
      cut: (v, j) => (v[j] ? {} : { [j]: true, first: v.first || j, trap: false }),
    },
    draw: (v) => {
      const { x0, y0, X, U } = C;
      const [pw, qh] = [v.p * U, v.q * U];
      const gx = v.v ? GAP : 0;
      const gy = v.h ? GAP : 0;
      const [P, Q] = [sumText(v.p), sumText(v.q)];
      const parts = [
        [x0, y0, X, X],
        [x0 + X + gx, y0, pw, X],
        [x0, y0 + X + gy, X, qh],
        [x0 + X + gx, y0 + X + gy, pw, qh],
      ];
      const four = fourOf(v.p, v.q);
      const strips = v.v !== v.h;
      // a strip is drawn as ONE piece until the second cut
      const body = v.trap
        ? `${piece(x0, y0, X, X + qh, { label: '' })}${piece(x0 + X + GAP, y0, pw, X + qh, { fill: '#fff', stroke: '#f2b84b', dash: true })}${piece(x0 + X + GAP, y0, pw, U, { fill: '#ffe1b8', stroke: '#d9730d', label: '' })}`
        : v.v && v.h
          ? parts
              .map(([x, y, w, h], i) => piece(x, y, w, h, { label: cardText(four[i].n, four[i].unit), fill: NAMED }))
              .join('')
          : v.v
            ? `${piece(x0, y0, X, X + qh)}${piece(x0 + X + GAP, y0, pw, X + qh)}`
            : v.h
              ? `${piece(x0, y0, X + pw, X)}${piece(x0, y0 + X + GAP, X + pw, qh)}`
              : piece(x0, y0, X + pw, X + qh);
      const joint = (j) => {
        if (v[j] || v.trap) return '';
        const [x1, y1, x2, y2] =
          j === 'v' ? [x0 + X, y0 - 14, x0 + X, y0 + X + qh + 14] : [x0 - 14, y0 + X, x0 + X + pw + 14, y0 + X];
        return `<g data-press="cut:${j}"><path d="M ${x1} ${y1} L ${x2} ${y2}" stroke="transparent" stroke-width="30"/><path d="M ${x1} ${y1} L ${x2} ${y2}" stroke="${BLUE}" stroke-width="4" stroke-dasharray="11 7"/>${textSvg(j === 'v' ? x1 : x2 + 8, j === 'v' ? y2 + 22 : y2 + 6, '✂', { size: 20, cls: 'is-blue', anchor: j === 'v' ? 'middle' : 'start' })}</g>`;
      };
      // the cards on the right: the strips, then what each becomes
      const R = 440;
      const card = (y, t, sub = '', tone = '') =>
        `<rect x="${R}" y="${y}" width="270" height="${sub ? 74 : 46}" rx="12" fill="#fff" stroke="${tone === 'no' ? '#d9730d' : BLUE}" stroke-width="2"/>${textSvg(R + 135, y + 31, t, { size: 21, cls: tone === 'no' ? 'is-no' : '' })}${sub ? textSvg(R + 135, y + 62, sub, { size: 18, cls: 'is-blue' }) : ''}`;
      const byV = v.first === 'v';
      const stripsOf = byV
        ? [
            [`x(${Q})`, `x² ${v.q < 0 ? '−' : '+'} ${v.q}x`],
            [`${v.p}(${Q})`, `${v.p}x + ${v.p * v.q}`],
          ]
        : [
            [`(${P})x`, `x² + ${v.p}x`],
            [`(${P}) × ${v.q}`, `${v.q}x + ${v.p * v.q}`],
          ];
      const right = v.trap
        ? `${card(40, `x(${Q})`)}${card(100, `+ ${v.p} ?`, '', 'no')}`
        : !v.v && !v.h
          ? `${textSvg(R + 135, 80, `(${P})(${Q})`, { size: 24 })}${textSvg(R + 135, 112, 'un seul morceau', { size: 16, cls: 'is-soft' })}`
          : stripsOf
              .map(([t, sub], i) => card(28 + i * 92, `${i ? '+ ' : ''}${t}`, v.v && v.h ? `= ${sub}` : ''))
              .join('');
      const lhs = `(${sumTex(v.p)})(${sumTex(v.q)})`;
      const first = byV
        ? `x(${sumTex(v.q)}) + ${v.p}(${sumTex(v.q)})`
        : `(${sumTex(v.p)})x + (${sumTex(v.p)}) \\times ${v.q}`;
      const dev = polyTex(productOf(v.p, v.q));
      return {
        formula: v.trap
          ? `$${lhs} \\neq x(${sumTex(v.q)}) + ${v.p}$`
          : strips
            ? `$${lhs} = ${first}$`
            : v.v && v.h
              ? `$${lhs} = x^2 + ${v.q}x + ${v.p}x + ${v.p * v.q} = ${dev}$`
              : `$${lhs}$`,
        tone: v.trap ? 'no' : v.v && v.h ? 'ok' : '',
        svg: `${steel(x0, y0, X + pw + gx, X + qh + gy)}${body}${joint('v')}${joint('h')}
          ${ruler(x0, y0 - 20, x0 + X, y0 - 20, 'x')}${ruler(x0 + X + gx, y0 - 20, x0 + X + gx + pw, y0 - 20, String(v.p))}
          ${ruler(x0 - 22, y0, x0 - 22, y0 + X, 'x')}${ruler(x0 - 22, y0 + X + gy, x0 - 22, y0 + X + gy + qh, String(v.q))}${right}`,
        lines: v.trap
          ? [
              `Dans $x(${sumTex(v.q)}) + ${v.p}$, le ${v.p} ne multiplie plus la parenthèse :`,
              `il ne couvre qu’un coin de la bande ${v.p} sur ${Q}, le reste du gâteau manque.`,
            ]
          : strips
            ? [
                byV
                  ? `Une coupe : $${sumTex(v.q)}$ reste entier, $x$ et $${v.p}$ le multiplient chacun.`
                  : `Une coupe : $${sumTex(v.p)}$ reste entier, multiplié par $x$ puis par $${v.q}$.`,
                'Coupe l’autre joint : chaque bande se développe à son tour.',
              ]
            : v.v && v.h
              ? [labLines(v.p, 'preuve', { q: v.q })[1], 'Deux distributivités simples donnent les quatre produits.']
              : ['Appuie sur un des deux joints pointillés : le couteau y passe.'],
      };
    },
  };
}

/** A side shortened under x: its strip is cut off (red, it leaves the cake); a corner cut off twice is given back. */
function signesBench() {
  const [MIN, MAX] = [-4, 5];
  const { x0, y0, X, U } = { ...C, x0: 120, y0: 58, X: 170, U: 20 };
  return {
    tag: 'Sous x, une bande est coupée',
    first: { p: 4, q: 2, sel: '', trap: false },
    vars: [
      { id: 'p', before: 'le cadre $(x +$', after: '$)$', min: MIN, max: MAX, size: 2, hook: 'data-ck-lab-x' },
      { id: 'q', before: 'par $(x +$', after: '$)$', min: MIN, max: MAX, size: 2 },
    ],
    cases: [
      { label: '$(x - 3)(x + 5)$', set: { p: -3, q: 5, sel: '', trap: false } },
      { label: 'le piège : $4 \\times (-1) = 4$', set: { p: 4, q: -1, sel: 'BR', trap: true } },
      { label: '$(x - 2)(x - 3)$', set: { p: -2, q: -3, sel: 'BR', trap: false } },
    ],
    quests: [
      { ask: 'Règle le cadre pour obtenir $x^2 + 3x - 4$.', ok: (v) => v.p + v.q === 3 && v.p * v.q === -4 },
      {
        ask: 'Trouve un cadre sans terme en $x$ : il ne reste que $x^2$ et un nombre.',
        ok: (v) => v.p !== 0 && v.p + v.q === 0,
      },
    ],
    view: VIEW,
    drag: {
      p: ([x]) => ({ p: clamp(Math.round((x - x0 - X) / U), MIN, MAX), trap: false }),
      q: ([, y]) => ({ q: clamp(Math.round((y - y0 - X) / U), MIN, MAX), trap: false }),
    },
    press: { sel: (v, id) => ({ sel: id, trap: false }) },
    draw: (v) => {
      const [pw, qh] = [v.p * U, v.q * U];
      const four = fourOf(v.p, v.q);
      // each product's rectangle (always a positive area) and whether it is added or cut off
      const rect = {
        TL: [x0, y0, X, X],
        TR: v.p >= 0 ? [x0 + X, y0, pw, X] : [x0 + X + pw, y0, -pw, X],
        BL: v.q >= 0 ? [x0, y0 + X, X, qh] : [x0, y0 + X + qh, X, -qh],
        BR: [v.p >= 0 ? x0 + X : x0 + X + pw, v.q >= 0 ? y0 + X : y0 + X + qh, Math.abs(pw), Math.abs(qh)],
      };
      const sign = { TL: 1, TR: Math.sign(v.p), BL: Math.sign(v.q), BR: Math.sign(v.p * v.q) };
      const look = (id) => {
        if (id === 'BR' && v.trap) return { fill: '#ffe1b8', stroke: '#d9730d' };
        if (sign[id] < 0) return { fill: '#fde3e8', stroke: RED, dash: true, cls: 'is-no' };
        if (id === 'BR' && v.p < 0 && v.q < 0) return { fill: '#dff6e8', stroke: '#14763f', cls: 'is-ok' };
        return { fill: SPONGE, stroke: BLUE };
      };
      const label = (id) => {
        const i = IDS.indexOf(id);
        if (id === 'TL') return '';
        if (id === 'BR' && v.trap) return '+4 ?';
        return cardText(four[i].n, four[i].unit);
      };
      const order = ['TL', 'TR', 'BL', 'BR'];
      const pieces = order
        .map((id) => {
          const [x, y, w, h] = rect[id];
          const l = look(id);
          const on = v.sel === id;
          const fits = w >= 34 && h >= 26;
          // too thin for its card: the card beside it, outside the cake
          const [lx, ly] =
            id === 'TR' ? [x + w + 8, y + h / 2 + 7] : id === 'BL' ? [x + w / 2, y + h + 20] : [x + w + 8, y + h + 18];
          const out =
            !fits && w && h
              ? textSvg(lx, ly, label(id), { size: 16, anchor: id === 'BL' ? 'middle' : 'start', cls: l.cls ?? '' })
              : '';
          // a strip cut off on both sides shows its card in the part the corner does not cover
          const [vw, vh] = [id === 'BL' && v.p < 0 ? w + pw : w, id === 'TR' && v.q < 0 ? h + qh : h];
          const inside = fits
            ? textSvg(x + vw / 2, y + vh / 2 + 8, label(id), {
                size: Math.min(24, vh * 0.6, vw / 2.2),
                cls: l.cls ?? '',
              })
            : '';
          return `${piece(x, y, w, h, { ...l, press: `sel:${id}` })}${inside}${out}${on && w && h ? `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" rx="7" fill="none" stroke="#16203d" stroke-width="2.5"/>` : ''}`;
        })
        .join('');
      // the cake that stays: (x + p) by (x + q)
      const [cw, ch] = [X + pw, X + qh];
      const stays = `<rect x="${x0}" y="${y0}" width="${cw}" height="${ch}" fill="none" stroke="${BLUE}" stroke-width="5"/>`;
      const sel = IDS.indexOf(v.sel);
      const f = sel >= 0 ? four[sel] : null;
      const factors = {
        TL: ['x', 'x'],
        TR: [String(v.p), 'x'],
        BL: ['x', String(v.q)],
        BR: [String(v.p), String(v.q)],
      }[v.sel];
      const said = !f
        ? 'Appuie sur un morceau : il dit son produit.'
        : v.trap
          ? `Ce coin est dans la bande de 1 coupée : $4 \\times (-1) = -4$, il part, ce n’est pas $+4$.`
          : `Ce morceau : $${factors.map(times).join(' \\times ')} = ${cardTex(f.n, f.unit)}$${
              sign[v.sel] < 0
                ? ' : il est coupé, il part.'
                : v.sel === 'BR' && v.p < 0 && v.q < 0
                  ? ' : coupé deux fois, il est rendu une fois.'
                  : '.'
            }`;
      const lhs = `(${side(v.p)})(${side(v.q)})`;
      const dev = polyTex(productOf(v.p, v.q));
      const full = chainTex([
        [1, 'x^2'],
        [v.q, 'x'],
        [v.p, 'x'],
        [v.p * v.q, ''],
      ]);
      const signed = (n) => (n < 0 ? `−${-n}` : `+${n}`);
      // the two rulers, each with its grip: x, then the side's number (red when it shortens the side)
      const [kw, kh] = [X + Math.min(pw, 0), X + Math.min(qh, 0)];
      const square = textSvg(x0 + kw / 2, y0 + kh / 2 + 9, 'x²', { size: Math.min(26, kw / 2.4) });
      const rulers = `<path d="M ${x0} ${y0 - 18} H ${x0 + X}" stroke="#5a6788" stroke-width="2"/>${textSvg(x0 + 4, y0 - 26, 'x', { size: 17, anchor: 'start' })}
          <path d="M ${x0 - 20} ${y0} V ${y0 + X}" stroke="#5a6788" stroke-width="2"/>${textSvg(x0 - 30, y0 + 22, 'x', { size: 17, anchor: 'end' })}
          ${v.p ? `<path d="M ${x0 + X} ${y0 - 18} H ${x0 + X + pw}" stroke="${v.p < 0 ? RED : BLUE}" stroke-width="5"/>${textSvg(x0 + X + pw / 2, y0 - 40, signed(v.p), { size: 16, cls: v.p < 0 ? 'is-no' : 'is-blue' })}` : ''}
          ${v.q ? `<path d="M ${x0 - 20} ${y0 + X} V ${y0 + X + qh}" stroke="${v.q < 0 ? RED : BLUE}" stroke-width="5"/>${textSvg(x0 - 42, y0 + X + qh / 2 + 6, signed(v.q), { size: 16, anchor: 'end', cls: v.q < 0 ? 'is-no' : 'is-blue' })}` : ''}
          ${gripSvg('p', x0 + X + pw, y0 - 18, 'x')}${gripSvg('q', x0 - 20, y0 + X + qh, 'y')}`;
      const cutOff = v.p < 0 || v.q < 0;
      return {
        formula: v.trap ? `$${lhs} \\neq x^2 + 3x + 4$` : `$${lhs} = ${full} = ${dev}$`,
        tone: v.trap ? 'no' : '',
        svg: `${pieces}${square}${stays}
          ${rulers}
          <rect x="480" y="${y0}" width="232" height="128" rx="12" fill="#fff" stroke="#dfe6f5" stroke-width="2"/>
          ${textSvg(496, y0 + 30, 'le gâteau qui reste', { anchor: 'start', size: 15, cls: 'is-soft' })}<rect x="496" y="${y0 + 42}" width="26" height="14" fill="none" stroke="${BLUE}" stroke-width="4"/>
          ${textSvg(532, y0 + 56, `${sumText(v.p)} sur ${sumText(v.q)}`, { anchor: 'start', size: 16 })}
          ${cutOff ? `<rect x="496" y="${y0 + 72}" width="26" height="16" fill="#fde3e8" stroke="${RED}" stroke-dasharray="5 4"/>${textSvg(532, y0 + 86, 'coupé, il part', { anchor: 'start', size: 16, cls: 'is-no' })}` : ''}
          ${v.p < 0 && v.q < 0 ? `<rect x="496" y="${y0 + 98}" width="26" height="16" fill="#dff6e8" stroke="#14763f"/>${textSvg(532, y0 + 112, 'coupé deux fois : rendu', { anchor: 'start', size: 16, cls: 'is-ok' })}` : ''}`,
        lines: [`$${lhs} = ${dev}$`, said],
      };
    },
  };
}

/** The frame set to a value of x, its cells counted, against Léo's line at the same value. */
function controleBench() {
  const CELL = 15;
  const G = { x0: 40, y0: 40 };
  const sides = (v) => [v.x + v.p, v.x + v.q];
  const leo = (v) => polyAt({ a2: 1, a1: v.b, a0: v.c }, v.x);
  const same = (v) => v.b === v.p + v.q && v.c === v.p * v.q;
  return {
    tag: 'Fais glisser le coin du cadre : x change',
    first: { p: 3, q: -2, b: 1, c: -6, x: 10 },
    vars: [
      { id: 'p', before: '$(x +$', after: '$)$', min: -4, max: 5, size: 2 },
      { id: 'q', before: '$(x +$', after: '$)$ ; Léo : $x^2 +$', min: -4, max: 5, size: 2 },
      { id: 'b', after: '$x +$', min: -9, max: 9, size: 2 },
      { id: 'c', min: -30, max: 30, size: 3 },
      { id: 'x', before: '; $x =$', min: 0, max: 12, size: 2, hook: 'data-ck-lab-x' },
    ],
    cases: [
      { label: 'Léo : $x^2 + 4x + 5$', set: { p: 5, q: -1, b: 4, c: 5, x: 2 } },
      { label: 'le piège : une valeur qui concorde', set: { p: 2, q: 3, b: 0, c: 6, x: 0 } },
    ],
    quests: [
      {
        ask: 'Avec « le piège », trouve une valeur de $x$ qui montre l’erreur de $x^2 + 6$.',
        ok: (v) => v.p * v.q === 6 && v.p + v.q === 5 && v.b === 0 && v.c === 6 && v.x !== 0,
      },
      {
        ask: 'Corrige la ligne de Léo : elle doit concorder pour toutes les valeurs.',
        ok: (v) => same(v) && (v.b !== 1 || v.c !== -6),
      },
    ],
    view: VIEW,
    drag: { x: ([x], v) => ({ x: clamp(Math.round((x - G.x0) / CELL) - v.p, 0, 12) }) },
    draw: (v) => {
      const [w, h] = sides(v);
      const area = w * h;
      const his = leo(v);
      const agree = area === his;
      const drawn = w > 0 && h > 0;
      let grid = '';
      if (drawn) {
        for (let i = 1; i < w; i += 1)
          grid += `<path d="M ${G.x0 + i * CELL} ${G.y0} v ${h * CELL}" stroke="#e7c99f" stroke-width="1.2"/>`;
        for (let j = 1; j < h; j += 1)
          grid += `<path d="M ${G.x0} ${G.y0 + j * CELL} h ${w * CELL}" stroke="#e7c99f" stroke-width="1.2"/>`;
      }
      const cx = G.x0 + Math.max(w, 0) * CELL;
      const cy = G.y0 + Math.max(h, 0) * CELL;
      const R = 330;
      const xs = times(v.x);
      const m = (n) => String(n).replace('-', '−');
      const leoLine = `${xs}² ${v.b < 0 ? '−' : '+'} ${Math.abs(v.b)} × ${xs} ${v.c < 0 ? '−' : '+'} ${Math.abs(v.c)}`;
      const box = (y, title, a, b, cls) =>
        `<rect x="${R}" y="${y}" width="380" height="100" rx="14" fill="#fff" stroke="${cls === 'is-ok' ? '#58b27c' : cls === 'is-no' ? '#d9730d' : '#dfe6f5'}" stroke-width="2"/>${textSvg(R + 16, y + 28, title, { anchor: 'start', size: 15, cls: 'is-soft' })}${textSvg(R + 16, y + 60, a, { anchor: 'start', size: 19 })}${textSvg(R + 364, y + 88, b, { anchor: 'end', size: 26, cls })}`;
      const tone = agree ? 'is-ok' : 'is-no';
      return {
        formula: `$x = ${v.x}$ : $(${v.x} ${v.p < 0 ? '-' : '+'} ${Math.abs(v.p)})(${v.x} ${v.q < 0 ? '-' : '+'} ${Math.abs(v.q)}) = ${area}$ ${agree ? 'et' : 'mais'} $${polyTex({ a2: 1, a1: v.b, a0: v.c })} = ${his}$`,
        tone: agree ? 'ok' : 'no',
        svg: `${
          drawn
            ? `<rect x="${G.x0}" y="${G.y0}" width="${w * CELL}" height="${h * CELL}" fill="${SPONGE}" stroke="${BLUE}" stroke-width="2.5"/>${grid}<rect x="${G.x0 - 7}" y="${G.y0 - 7}" width="${w * CELL + 14}" height="${h * CELL + 14}" rx="7" fill="none" stroke="${STEEL}" stroke-width="5"/>
              ${textSvg(G.x0 + (w * CELL) / 2, G.y0 - 14, `${w} cm`, { size: 15 })}${textSvg(G.x0 - 12, G.y0 + (h * CELL) / 2 + 5, `${h} cm`, { size: 15, anchor: 'end' })}`
            : textSvg(160, 150, w * h === 0 ? 'un côté vaut 0 : pas de gâteau' : 'un côté est négatif :', {
                size: 16,
                cls: 'is-soft',
              }) +
              (w * h === 0
                ? ''
                : textSvg(160, 174, 'pas de gâteau à mesurer, le calcul reste', { size: 16, cls: 'is-soft' }))
        }
          ${gripSvg('x', drawn ? cx : 160, drawn ? cy : 220, 'x')}
          ${box(30, drawn ? `le gâteau, compté : ${w} × ${h} cases` : 'le gâteau, calculé', m(`${times(w)} × ${times(h)}`), m(area), '')}
          ${box(146, 'la ligne de Léo', leoLine, m(his), tone)}
          ${textSvg(R + 190, 290, agree ? 'les deux concordent' : 'les deux diffèrent', { size: 22, cls: tone })}`,
        lines: agree
          ? same(v)
            ? [
                v.p === 3 && v.q === -2 && v.b === 1 && v.c === -6
                  ? labLines(v.x, 'controle')[1]
                  : `Les deux valent $${area}$ : ces deux expressions sont égales pour tout $x$.`,
                'Une valeur qui concorde n’est qu’un indice : seul le calcul prouve.',
              ]
            : [
                `Les deux valent $${area}$ pour $x = ${v.x}$, et pourtant la ligne de Léo n’est pas le développement.`,
                'Une valeur qui concorde ne prouve rien : essaie une autre valeur.',
              ]
          : [`Pour $x = ${v.x}$ : $${area}$ et $${his}$. Les deux nombres diffèrent : il y a une erreur.`],
      };
    },
  };
}

const BENCHES = { 'quatre-produits': quatreBench, preuve: preuveBench, signes: signesBench, controle: controleBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'quatre-produits' } = {}) => ({ prefix: 'ck', kind, ...BENCHES[kind]() });
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab ?? {}), kit);
