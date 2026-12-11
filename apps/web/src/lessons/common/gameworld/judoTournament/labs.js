/**
 * « Le tournoi de judo » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the club's tatamis of 1 m mats, moved by hand. 'somme-difference' — the strip of n on
 * the right of the square tatami carried under it, the corner of n by n that sticks out laid on the trolley: what is
 * left is ONE rectangle (x + n) by (x − n); 'factoriser' — the warm-up zone with the first-aid post in its corner (x² −
 * n²), its band carried beside it: (x + n)(x − n); 'carres' — the square's corner dragged out (two strips and a corner
 * laid: (x + n)²) or in (two red films that overlap on the corner, taken off twice, given back once: (x − n)²). An area
 * is never negative: what leaves is a piece carried away, or a film laid over the mats, never a negative rectangle.
 * A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { diffOf, matsSvg, polyTex, squareOf, sumTex } from './field';

/** « 3x », « x »: k times x as on paper (PURE). */
const kx = (k) => (k === 1 ? 'x' : `${k}x`);

/** What the lab writes for the number n (PURE). */
export function labLines(n, kind) {
  if (kind === 'factoriser') return [`$x^2 - ${n * n} = x^2 - ${n}^2$`, `$= (x + ${n})(x - ${n})$`];
  if (kind === 'carres')
    return [`$(x + ${n})^2 = ${polyTex(squareOf(n))}$`, `$(x - ${n})^2 = ${polyTex(squareOf(-n))}$`];
  return [`$(x + ${n})(x - ${n}) = x^2 - ${kx(n)} + ${kx(n)} - ${n * n}$`, `$= ${polyTex(diffOf(n))}$`];
}

/**
 * The pieces of the tatami (x + n)², side x + n, as { id, n, unit } (PURE): the square x², the two strips of n by x,
 * the corner n². For n < 0 the strips are the two films (− |n|x each) and the corner is given back (+ n²).
 */
export const piecesOf = (n) => [
  { id: 'square', n: 1, unit: 'x^2' },
  { id: 'right', n, unit: 'x' },
  { id: 'bottom', n, unit: 'x' },
  { id: 'corner', n: n * n, unit: '' },
];

/** Terms one after the other, the zeros left out: [[1, 'x^2'], [-3, 'x'], [9, '']] → « x^2 - 3x + 9 » (PURE). */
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

// ───────────────────────── the benches ─────────────────────────

const VIEW = [720, 370];
/** The tatami on the bench: its corner, x drawn, a metre drawn. */
const G = { x0: 80, y0: 40, X: 200, U: 20 };
const ruler = (x1, y1, x2, y2, t) => {
  const horiz = y1 === y2;
  const ends = horiz
    ? `M ${x1} ${y1 - 6} v 12 M ${x2} ${y2 - 6} v 12`
    : `M ${x1 - 6} ${y1} h 12 M ${x2 - 6} ${y2} h 12`;
  return `<path d="M ${x1} ${y1} L ${x2} ${y2} ${ends}" stroke="#5a6788" stroke-width="2" fill="none"/>${textSvg(
    horiz ? (x1 + x2) / 2 : x1 - 12,
    horiz ? y1 - 9 : (y1 + y2) / 2 + 6,
    t,
    { size: 17, anchor: horiz ? 'middle' : 'end' },
  )}`;
};
/** The trolley of the storeroom, its deck at (cx, y); `load`: what stands on it. */
const trolley = (cx, y, load = '') =>
  `<g><rect x="${cx - 95}" y="${y}" width="190" height="20" rx="8" fill="#dfe6f5" stroke="#5a6788" stroke-width="2"/>
    <path d="M ${cx + 95} ${y + 6} h 18 v -64" fill="none" stroke="#5a6788" stroke-width="5" stroke-linecap="round"/>
    <circle cx="${cx - 62}" cy="${y + 30}" r="9" fill="#5a6788"/><circle cx="${cx + 62}" cy="${y + 30}" r="9" fill="#5a6788"/>
    ${load}${textSvg(cx, y + 62, 'le chariot', { size: 15, cls: 'is-soft' })}</g>`;
/** n by n mats standing on the trolley, every mat seen. */
const pile = (cx, y, n) => {
  const u = Math.min(20, 110 / n);
  return matsSvg(cx - (n * u) / 2, y - 4 - n * u, n * u, n * u, { cls: 'is-over', cols: n, rows: n });
};

/** The strip of n carried under the square tatami; the corner that sticks out laid on the trolley. */
function sommeBench() {
  const MAX = 6;
  const { x0, y0, X, U } = G;
  const TROLLEY = [560, 268];
  const flat = (at) => at[1] > y0 + X - 30;
  const clean = { moved: false, gone: false, trap: false, at: null, hold: '' };
  return {
    tag: 'Porte la bande, enlève le coin',
    first: { n: 3, ...clean },
    vars: [{ id: 'n', before: 'une bande de', after: 'm de large', min: 1, max: MAX, size: 1, hook: 'data-jd-lab-x' }],
    cases: [
      { label: '$(x + 5)(x - 5)$', set: { n: 5, ...clean } },
      { label: 'le piège : $x^2 - 6$', set: { n: 3, ...clean, moved: true, gone: true, trap: true } },
      { label: '↺ remettre', set: { ...clean } },
    ],
    quests: [
      {
        ask: 'Porte la bande sous le tatami, puis pose sur le chariot le coin qui dépasse.',
        ok: (v) => v.gone && !v.trap,
      },
      { ask: 'Fais un tatami de $x^2 - 25$ tapis : quelle bande faut-il ?', ok: (v) => v.n === 5 && v.gone && !v.trap },
    ],
    settle: (v) => {
      if (!v.at) return {};
      if (v.hold === 'strip') return { moved: v.moved || flat(v.at), at: null, hold: '' };
      return { gone: v.gone || v.at[0] > 430, at: null, hold: '' };
    },
    view: VIEW,
    drag: {
      n: ([x]) => ({ n: clamp(Math.round((x0 + X - x) / U), 1, MAX) }),
      strip: ([x, y]) => ({ at: [clamp(x, 40, 680), clamp(y, 30, 350)], hold: 'strip' }),
      corner: ([x, y]) => ({ at: [clamp(x, 40, 680), clamp(y, 30, 350)], hold: 'corner' }),
    },
    draw: (v) => {
      const { n } = v;
      const nw = n * U;
      const sq = n * n;
      const main = matsSvg(x0, y0, X - nw, X);
      let svg = main;
      let formula;
      let lines;
      let tone = '';
      if (!v.moved) {
        const held = v.hold === 'strip' && v.at;
        const lying = held && flat(v.at);
        const [w, h] = lying ? [X, nw] : [nw, X];
        const [cx, cy] = held ? v.at : [x0 + X - nw / 2, y0 + X / 2];
        svg += `<rect x="${x0}" y="${y0 + X + 4}" width="${X}" height="${nw}" rx="5" class="jd-outline"/>
          ${textSvg(x0 + X / 2, y0 + X + 4 + nw / 2 + 6, 'sous le tatami', { size: 14, cls: 'is-soft' })}
          ${held ? `<rect x="${x0 + X - nw}" y="${y0}" width="${nw}" height="${X}" rx="5" class="jd-hole"/>` : ''}
          <g data-drag="strip" style="cursor:grab">${matsSvg(cx - w / 2, cy - h / 2, w, h, {
            cls: 'is-strip',
            cols: lying ? 0 : n,
            rows: lying ? n : 0,
          })}</g>
          ${ruler(x0, y0 - 18, x0 + X - nw, y0 - 18, `x − ${n}`)}${ruler(x0 + X - nw, y0 - 18, x0 + X, y0 - 18, String(n))}
          ${ruler(x0 - 20, y0, x0 - 20, y0 + X, 'x')}
          ${held ? '' : gripSvg('n', x0 + X - nw, y0 + 18, 'x')}
          ${trolley(...TROLLEY)}`;
        formula = `$x^2 = (x - ${n}) \\times x + ${n} \\times x$`;
        lines = [
          `Le tatami est un carré de côté $x$ ; la bande de droite a $${n}$ m de large.`,
          'Porte la bande sous le tatami : elle se couche en chemin.',
        ];
      } else {
        const under = matsSvg(x0, y0 + X, X - nw, nw, { cls: 'is-strip', rows: n });
        const held = v.hold === 'corner' && v.at;
        const [cx, cy] = held ? v.at : [x0 + X - nw / 2, y0 + X + nw / 2];
        const corner = v.gone
          ? `<rect x="${x0 + X - nw}" y="${y0 + X}" width="${nw}" height="${nw}" rx="5" class="jd-hole"/>`
          : `${held ? `<rect x="${x0 + X - nw}" y="${y0 + X}" width="${nw}" height="${nw}" rx="5" class="jd-hole"/>` : ''}<g data-drag="corner" style="cursor:grab">${matsSvg(
              cx - nw / 2,
              cy - nw / 2,
              nw,
              nw,
              { cls: 'is-over', cols: n, rows: n },
            )}</g>`;
        const [tx, ty] = TROLLEY;
        const load = v.gone ? pile(tx, ty, n) : '';
        const keep = v.gone
          ? `<rect x="${x0 - 5}" y="${y0 - 5}" width="${X - nw + 10}" height="${X + nw + 10}" rx="8" class="jd-keep"/>`
          : '';
        const tally = v.trap
          ? `${textSvg(tx, 70, `${n} × ${n} = ${sq} tapis`, { size: 22, cls: 'is-blue' })}${textSvg(tx, 104, 2 * n === sq ? `et ${n} + ${n} = ${2 * n} aussi` : `pas 2 × ${n} = ${2 * n}`, { size: 20, cls: 2 * n === sq ? 'is-soft' : 'is-no' })}`
          : v.gone
            ? `${textSvg(tx, 70, `${n} × ${n} = ${sq} tapis`, { size: 22, cls: 'is-blue' })}${textSvg(tx, 104, 'sont repartis', { size: 17, cls: 'is-soft' })}`
            : textSvg(tx, 150, 'pose ici le coin qui dépasse', { size: 16, cls: 'is-soft' });
        svg += `${under}${keep}${corner}
          ${ruler(x0, y0 - 18, x0 + X - nw, y0 - 18, `x − ${n}`)}${ruler(x0 - 20, y0, x0 - 20, y0 + X + nw, `x + ${n}`)}
          ${trolley(tx, ty, load)}${tally}`;
        const lhs = `(${sumTex(n)})(${sumTex(-n)})`;
        if (v.trap && 2 * n !== sq) {
          formula = `$${lhs} \\neq x^2 - ${2 * n}$`;
          tone = 'no';
          lines = [
            `Le coin qui dépasse a $${n} \\times ${n} = ${sq}$ tapis, pas $2 \\times ${n} = ${2 * n}$.`,
            `Le double n’est pas le carré : on retire $${sq}$ tapis.`,
          ];
        } else if (v.trap) {
          formula = `$${lhs} = x^2 - ${sq}$`;
          lines = [
            `Avec $${n}$, le double et le carré se confondent : $${n} + ${n} = ${n} \\times ${n} = ${sq}$.`,
            'C’est un hasard : change la largeur de la bande.',
          ];
        } else if (v.gone) {
          formula = `$${lhs} = x^2 - ${sq}$`;
          tone = 'ok';
          lines = [
            labLines(n, 'somme-difference')[0],
            `Il reste un seul rectangle, $x + ${n}$ sur $x - ${n}$ : le carré $x^2$ moins les $${sq}$ tapis du coin.`,
          ];
        } else {
          formula = `$x^2 = ${lhs} + ${sq}$`;
          lines = [
            `Couchée, la bande mesure $x$ : sous un tatami de $x - ${n}$, elle dépasse d’un carré de $${n}$ sur $${n}$.`,
            'Pose ce coin sur le chariot.',
          ];
        }
      }
      return { formula, tone, svg, lines };
    },
  };
}

/** The warm-up zone and its post: the band under the zone carried beside it, a rectangle (x + n) by (x − n). */
function factoriserBench() {
  const MAX = 6;
  const { x0, y0, X, U } = G;
  const right = (at) => at[0] > x0 + X - 10;
  const clean = { sum: false, moved: false, at: null };
  return {
    tag: 'Le poste dans le coin, la bande à côté',
    first: { n: 4, ...clean },
    vars: [
      {
        id: 'n',
        before: 'le poste : un carré de',
        after: 'm de côté',
        min: 1,
        max: MAX,
        size: 1,
        hook: 'data-jd-lab-x',
      },
    ],
    cases: [
      { label: '$x^2 - 36$', set: { n: 6, ...clean } },
      { label: 'le piège : $x^2 + 16$', set: { n: 4, ...clean, sum: true } },
      { label: '↺ remettre', set: { ...clean } },
    ],
    quests: [
      { ask: 'Fais de la zone qui reste un seul rectangle.', ok: (v) => v.moved && !v.sum },
      {
        ask: 'Factorise $x^2 - 9$ : règle le poste, puis forme le rectangle.',
        ok: (v) => v.n === 3 && v.moved && !v.sum,
      },
    ],
    settle: (v) => (v.at ? { moved: v.moved || right(v.at), at: null } : {}),
    view: VIEW,
    drag: {
      n: ([x, y]) => ({ n: clamp(Math.round((x0 + X - x + (y0 + X - y)) / 2 / U), 1, MAX) }),
      band: ([x, y]) => ({ at: [clamp(x, 40, 680), clamp(y, 30, 350)] }),
    },
    press: { sign: (v) => ({ sum: !v.sum, moved: false, at: null }) },
    draw: (v) => {
      const { n } = v;
      const nw = n * U;
      const sq = n * n;
      const post = (x, y) =>
        `${matsSvg(x, y, nw, nw, { cls: 'is-post', cols: n, rows: n })}${nw >= 60 ? textSvg(x + nw / 2, y + nw / 2 + 6, 'poste', { size: 16, cls: 'is-no' }) : ''}`;
      // the sheet: what is written, its sign pressed
      const S = { x: 450, y: 40, w: 240, h: 104 };
      const sheet = `<rect x="${S.x}" y="${S.y}" width="${S.w}" height="${S.h}" rx="12" fill="#fff" stroke="#c9d3ea" stroke-width="2"/>
        ${textSvg(S.x + 16, S.y + 26, 'la feuille de Mme Marchand', { size: 14, anchor: 'start', cls: 'is-soft' })}
        ${textSvg(S.x + 70, S.y + 72, 'x²', { size: 30 })}
        <g data-press="sign" style="cursor:pointer"><circle cx="${S.x + 120}" cy="${S.y + 62}" r="22" fill="#eaf0ff" stroke="#3b6cf6" stroke-width="2.5"/>${textSvg(S.x + 120, S.y + 72, v.sum ? '+' : '−', { size: 30, cls: 'is-blue' })}</g>
        ${textSvg(S.x + 180, S.y + 72, String(sq), { size: 30 })}
        ${textSvg(S.x + 120, S.y + 128 - 2, 'appuie sur le signe', { size: 14, cls: 'is-soft' })}`;
      let svg = sheet;
      let formula;
      let lines;
      let tone = '';
      const postLabel = (x, y) => textSvg(x, y, `le poste : ${n} × ${n} = ${sq} m²`, { size: 16, anchor: 'start' });
      if (v.sum) {
        svg += `${matsSvg(x0, y0, X, X, { cls: 'is-zone' })}${matsSvg(x0 + X, y0 + X, nw, nw, { cls: 'is-add', cols: n, rows: n })}
          ${ruler(x0, y0 - 18, x0 + X, y0 - 18, 'x')}${ruler(x0 - 20, y0, x0 - 20, y0 + X, 'x')}
          ${textSvg(x0 + X + nw + 12, y0 + X + nw / 2 + 6, `${sq} m² ajoutés`, { size: 16, anchor: 'start', cls: 'is-ok' })}
          ${textSvg(S.x + S.w / 2, 210, 'rien n’est retiré :', { size: 17 })}${textSvg(S.x + S.w / 2, 236, 'aucune bande à déplacer', { size: 17 })}`;
        formula = `$x^2 + ${sq} \\neq (x + ${n})(x - ${n})$`;
        tone = 'no';
        lines = [
          `Le poste est ajouté au carré : $x^2 + ${sq}$ est une somme, il n’y a rien à retirer ni à déplacer.`,
          `Seule une différence se factorise ainsi : $(x + ${n})(x - ${n}) = x^2 - ${sq}$.`,
        ];
      } else if (!v.moved) {
        const held = v.at;
        const standing = held && right(v.at);
        const [w, h] = standing ? [nw, X - nw] : [X - nw, nw];
        const [cx, cy] = held ? v.at : [x0 + (X - nw) / 2, y0 + X - nw / 2];
        svg += `${matsSvg(x0, y0, X, X - nw, { cls: 'is-zone' })}${post(x0 + X - nw, y0 + X - nw)}
          <rect x="${x0 + X + 4}" y="${y0}" width="${nw}" height="${X - nw}" rx="5" class="jd-outline"/>
          ${held ? `<rect x="${x0}" y="${y0 + X - nw}" width="${X - nw}" height="${nw}" rx="5" class="jd-hole"/>` : ''}
          <g data-drag="band" style="cursor:grab">${matsSvg(cx - w / 2, cy - h / 2, w, h, {
            cls: 'is-zone',
            rows: standing ? 0 : n,
            cols: standing ? n : 0,
          })}</g>
          ${ruler(x0, y0 - 18, x0 + X, y0 - 18, 'x')}${ruler(x0 - 20, y0, x0 - 20, y0 + X, 'x')}
          ${postLabel(x0 + X + 12, y0 + X + 26)}
          ${held ? '' : gripSvg('n', x0 + X - nw, y0 + X - nw, 'xy')}`;
        formula = `$x^2 - ${sq} = x^2 - ${n}^2$`;
        lines = [
          `La zone de $x$ sur $x$ perd le poste, un carré de $${n}$ sur $${n}$ : il reste $x^2 - ${sq}$.`,
          'Porte la bande du bas à droite de la zone : elle se dresse en chemin.',
        ];
      } else {
        svg += `${matsSvg(x0, y0, X, X - nw, { cls: 'is-zone' })}${matsSvg(x0 + X, y0, nw, X - nw, { cls: 'is-moved', cols: n })}
          <rect x="${x0 - 5}" y="${y0 - 5}" width="${X + nw + 10}" height="${X - nw + 10}" rx="8" class="jd-keep"/>
          <rect x="${x0}" y="${y0 + X - nw}" width="${X - nw}" height="${nw}" rx="5" class="jd-hole"/>${post(x0 + X - nw, y0 + X - nw)}
          ${ruler(x0, y0 - 18, x0 + X + nw, y0 - 18, `x + ${n}`)}${ruler(x0 - 20, y0, x0 - 20, y0 + X - nw, `x − ${n}`)}
          ${postLabel(x0 + X + 12, y0 + X + 26)}
          ${textSvg(S.x + S.w / 2, 210, 'un seul rectangle :', { size: 17 })}${textSvg(S.x + S.w / 2, 238, `(x + ${n}) sur (x − ${n})`, { size: 19, cls: 'is-blue' })}`;
        formula = `$x^2 - ${sq} = x^2 - ${n}^2 = (x + ${n})(x - ${n})$`;
        tone = 'ok';
        lines = [
          `La bande dressée allonge la zone de $${n}$ et la zone est moins haute de $${n}$.`,
          `$${sq} = ${n}^2$ : le poste est un carré, alors $x^2 - ${sq}$ est un produit.`,
        ];
      }
      return { formula, tone, svg, lines };
    },
  };
}

/** The final's square: its corner dragged out (two strips and a corner laid) or in (two films over the corner). */
function carresBench() {
  const MIN = -5;
  const MAX = 5;
  const C = { x0: 90, y0: 44, X: 190, U: 21 };
  const all = [true, true, true];
  return {
    tag: 'Tire le coin du carré',
    first: { n: 3, laid: all },
    vars: [{ id: 'n', before: 'le côté change de', after: 'm', min: MIN, max: MAX, size: 2, hook: 'data-jd-lab-x' }],
    cases: [
      { label: '$(x - 4)^2$', set: { n: -4, laid: all } },
      { label: 'le piège : $(x + 3)^2 = x^2 + 9$', set: { n: 3, laid: [false, false, true] } },
      { label: 'tout poser', set: { laid: all } },
    ],
    quests: [
      {
        ask: 'Construis $(x + 4)^2$ : agrandis le carré de 4 sur deux côtés, sans trou.',
        ok: (v) => v.n === 4 && v.laid.every(Boolean),
      },
      { ask: 'Rétrécis le carré pour obtenir $x^2 - 10x + 25$.', ok: (v) => v.n === -5 },
    ],
    view: VIEW,
    drag: {
      n: ([x, y]) => ({ n: clamp(Math.round((x - C.x0 - C.X + (y - C.y0 - C.X)) / 2 / C.U), MIN, MAX) }),
    },
    press: { lay: (v, i) => ({ laid: v.laid.map((on, j) => on || j === Number(i)) }) },
    draw: (v) => {
      const { x0, y0, X, U } = C;
      const { n } = v;
      const m = Math.abs(n);
      const mw = m * U;
      const sq = n * n;
      let svg = matsSvg(x0, y0, X, X);
      const big = (x, y, t, cls = '') => textSvg(x, y, t, { size: 22, cls });
      // the tally on the right: the pieces as written
      const T = { x: 470, y: 66 };
      const card = (i, t, cls, on = true) =>
        `<rect x="${T.x}" y="${T.y + i * 52 - 28}" width="200" height="42" rx="10" fill="${on ? '#fff' : '#f4f6fb'}" stroke="${on ? '#c9d3ea' : '#e0405e'}" stroke-width="2" ${on ? '' : 'stroke-dasharray="6 5"'}/>${textSvg(T.x + 100, T.y + i * 52, t, { size: 19, cls })}`;
      let formula;
      let lines;
      let tone = '';
      if (n > 0) {
        const hole = (i, x, y, w, h) =>
          `<g data-press="lay:${i}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" class="jd-hole"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/></g>`;
        const part = (i, x, y, w, h, cols, rows) =>
          v.laid[i] ? matsSvg(x, y, w, h, { cls: 'is-add', cols, rows }) : hole(i, x, y, w, h);
        svg += `${part(0, x0 + X, y0, mw, X, n, 0)}${part(1, x0, y0 + X, X, mw, 0, n)}${part(2, x0 + X, y0 + X, mw, mw, n, n)}
          ${big(x0 + X / 2, y0 + X / 2 + 8, 'x²')}
          ${v.laid[0] ? textSvg(x0 + X + mw + 10, y0 + X / 2 + 6, `${kx(n)}`, { size: 18, anchor: 'start', cls: 'is-ok' }) : ''}
          ${v.laid[1] ? textSvg(x0 + X / 2, y0 + X + mw + 24, `${kx(n)}`, { size: 18, cls: 'is-ok' }) : ''}
          ${v.laid[2] ? textSvg(x0 + X + mw + 10, y0 + X + mw / 2 + 6, String(sq), { size: 18, anchor: 'start', cls: 'is-ok' }) : ''}
          ${ruler(x0, y0 - 18, x0 + X, y0 - 18, 'x')}${ruler(x0 + X, y0 - 18, x0 + X + mw, y0 - 18, String(n))}
          ${ruler(x0 - 20, y0, x0 - 20, y0 + X, 'x')}${ruler(x0 - 20, y0 + X, x0 - 20, y0 + X + mw, String(n))}
          ${card(0, 'x²')}${card(1, `+ ${kx(n)}`, 'is-ok', v.laid[0])}${card(2, `+ ${kx(n)}`, 'is-ok', v.laid[1])}${card(3, `+ ${sq}`, 'is-ok', v.laid[2])}`;
        const laid = v.laid.every(Boolean);
        if (laid) {
          formula = `$(${sumTex(n)})^2 = x^2 + ${kx(n)} + ${kx(n)} + ${sq} = ${polyTex(squareOf(n))}$`;
          tone = 'ok';
          lines = [
            `Deux bandes de $${n}$ sur $x$ et un coin de $${n}$ sur $${n}$ : le carré a pour côté $x + ${n}$.`,
            `Les deux bandes font le double produit : $2 \\times ${n} \\times x = ${2 * n}x$.`,
          ];
        } else {
          const have = chainTex([
            [1, 'x^2'],
            [(v.laid[0] ? n : 0) + (v.laid[1] ? n : 0), 'x'],
            [v.laid[2] ? sq : 0, ''],
          ]);
          const gaps = [0, 1, 2].filter((i) => !v.laid[i]).map((i) => (i < 2 ? `${kx(n)}` : String(sq)));
          formula = `$(${sumTex(n)})^2 \\neq ${have}$`;
          tone = 'no';
          lines = [
            `Il manque $${gaps.join('$ et $')}$ : le carré de côté $x + ${n}$ a des trous.`,
            'Appuie sur un trou pour y poser ses tapis.',
          ];
        }
      } else if (n < 0) {
        const keep = X - mw;
        svg += `${matsSvg(x0 + keep, y0, mw, X, { cls: 'is-film', cols: m })}${matsSvg(x0, y0 + keep, X, mw, { cls: 'is-film', rows: m })}
          <rect x="${x0 + keep}" y="${y0 + keep}" width="${mw}" height="${mw}" class="jd-twice"/>
          <rect x="${x0}" y="${y0}" width="${keep}" height="${keep}" rx="4" class="jd-keep"/>
          ${textSvg(x0 + keep / 2, y0 + keep / 2 + 7, `(x − ${m})²`, { size: 18, cls: 'is-blue' })}
          ${textSvg(x0 + X + 12, y0 + keep / 2 + 6, `−${kx(m)}`, { size: 18, anchor: 'start', cls: 'is-no' })}
          ${textSvg(x0 + keep / 2, y0 + X + 24, `−${kx(m)}`, { size: 18, cls: 'is-no' })}
          ${textSvg(x0, y0 + X + 56, `coin enlevé deux fois : +${sq}`, { size: 16, anchor: 'start', cls: 'is-no' })}
          ${ruler(x0, y0 - 18, x0 + keep, y0 - 18, `x − ${m}`)}${ruler(x0 + keep, y0 - 18, x0 + X, y0 - 18, String(m))}
          ${ruler(x0 - 20, y0, x0 - 20, y0 + X, 'x')}
          ${card(0, 'x²')}${card(1, `− ${kx(m)}`, 'is-no')}${card(2, `− ${kx(m)}`, 'is-no')}${card(3, `+ ${sq} : rendu`, 'is-ok')}`;
        formula = `$(${sumTex(n)})^2 = x^2 - ${kx(m)} - ${kx(m)} + ${sq} = ${polyTex(squareOf(n))}$`;
        tone = 'ok';
        lines = [
          `Deux films de $${m}$ sur $x$ enlèvent $${kx(m)}$ chacun : ils se croisent sur le coin.`,
          `Le coin de $${m} \\times ${m}$ est enlevé deux fois : on le rend une fois, $+ ${sq}$.`,
        ];
      } else {
        svg += `${big(x0 + X / 2, y0 + X / 2 + 8, 'x²')}${ruler(x0, y0 - 18, x0 + X, y0 - 18, 'x')}${ruler(x0 - 20, y0, x0 - 20, y0 + X, 'x')}${card(0, 'x²')}`;
        formula = '$(x + 0)^2 = x^2$';
        lines = [
          'Avec $0$, le carré ne change pas : ni bande, ni coin.',
          'Tire le coin vers l’extérieur pour agrandir, vers l’intérieur pour rétrécir.',
        ];
      }
      if (n)
        svg += textSvg(T.x + 100, T.y + 4 * 52 - 4, `les bandes : 2 × ${kx(m)} = ${2 * m}x`, {
          size: 16,
          cls: 'is-soft',
        });
      svg += gripSvg('n', x0 + X + n * U, y0 + X + n * U, 'xy');
      return { formula, tone, svg, lines };
    },
  };
}

const BENCHES = { 'somme-difference': sommeBench, factoriser: factoriserBench, carres: carresBench };

/** The bench of a window (PURE): its spec for kit2d's `bench`. */
export function benchOf(lab) {
  const kind = BENCHES[lab?.kind] ? lab.kind : 'somme-difference';
  return { prefix: 'jd', kind, ...BENCHES[kind]() };
}

export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
