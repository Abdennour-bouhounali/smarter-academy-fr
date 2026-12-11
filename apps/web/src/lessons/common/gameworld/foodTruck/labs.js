/**
 * « Le food-truck de Léa » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): Léa's till under his hand. The window's `lab` carries its kind: 'till' — the number of
 * wraps is pulled, the two steps of the programme are exchanged, the price is drawn euro by euro (why the order
 * matters); 'note' — the number that enters and the one that comes out are carried into g(☐) = ☐, or g : ☐ ⟼ ☐, and the
 * writing is read back by the till; 'words' — a number goes to its image along an arrow, every arrow kept: one leaves
 * each number, several may arrive on the same image. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { fr } from '../kit2d/num';
import { BLUE, INK } from './truck';

/** A whole number inside a formula, its thousands grouped; a negative one between brackets in a product (PURE). */
const texN = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\\,');
const inBrackets = (n) => (n < 0 ? `(${texN(n)})` : texN(n));

/** What the lab writes for x (PURE): the trail and the sentences of each kind, for Léa's till or « × m, then + p ». */
export function labLines(x, kind, m = 4, p = 3) {
  const a = m * x;
  const y = a + p;
  const trail = `$${x} \\xrightarrow{\\times ${m}} ${a} \\xrightarrow{+${p}} ${y}$`;
  if (kind === 'note') return [trail, `$g(${x}) = ${y}$`, `$g : ${x} \\longmapsto ${y}$`];
  if (kind === 'words') return [trail, `${y} est l’image de ${x} par $g$.`, `${x} est un antécédent de ${y} par $g$.`];
  return [trail, `L’image de ${x} est ${y}.`];
}

// ───────────────────────── the benches ─────────────────────────

const VIEW = [720, 370];
const PALE = '#eef3ff';
const ORANGE = '#d9730d';
const GREEN = '#14763f';

/** An arrow along a straight line, its head at the end (`color`, `w`: the stroke). */
const arrow = (x1, y1, x2, y2, { color = BLUE, w = 3, dash = '' } = {}) => {
  const turn = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''}/><path d="M 2 0 L -11 -6 L -11 6 Z" fill="${color}" transform="translate(${x2} ${y2}) rotate(${turn})"/>`;
};
/** A card with a number, centred on (x, y). */
const card = (x, y, label, { w = 92, h = 56, on = false, soft = false, color = BLUE, size = 24 } = {}) =>
  `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="12" fill="${on ? color : '#fff'}" stroke="${color}" stroke-width="3" ${soft ? 'opacity="0.35"' : ''}/>${textSvg(x, y + size * 0.35, label, { size, cls: on ? 'is-white' : soft ? 'is-soft' : '' })}`;

/** The price, both ways: the programme's order, and the two steps exchanged (PURE). */
export const priceOf = ({ x, m, p, swap }) => (swap ? (x + p) * m : x * m + p);
/** The row of wraps is drawn for up to this many of them (PURE): the scale holds still while he pulls. */
export const rowTop = (x) => [12, 25, 50, 99].find((n) => x <= n);

/** The wraps are pulled along the row; the two steps stand on the posts, and can be exchanged. */
function tillBench() {
  const X0 = 40;
  const ROW = { y: 222, h: 56 };
  const px = (v) => 640 / (v.top * v.m + Math.max(1, v.p) * v.m);
  const post = (x, label, name) =>
    `<g data-press="swap"><rect x="${x - 62}" y="24" width="124" height="66" rx="14" fill="${PALE}" stroke="${BLUE}" stroke-width="3"/>${textSvg(x, 66, label, { size: 28 })}${textSvg(x, 110, name, { size: 14, cls: 'is-soft' })}</g>`;
  return {
    tag: 'Tire sur les wraps, échange les étapes',
    first: { x: 6, m: 4, p: 3, swap: false },
    vars: [
      { id: 'x', before: 'nombre', min: 0, max: 99, size: 2, hook: 'data-ft-lab-x' },
      { id: 'm', before: 'multiplier par', min: 1, max: 9, size: 1 },
      { id: 'p', before: 'ajouter', min: 0, max: 20, size: 2 },
    ],
    cases: [
      { label: '× 3, puis + 7', set: { x: 5, m: 3, p: 7, swap: false } },
      { label: 'le piège : ajouter d’abord', set: { x: 6, m: 4, p: 3, swap: true } },
    ],
    quests: [
      { ask: 'Trouve le nombre dont l’image est 43.', ok: (v) => !v.swap && priceOf(v) === 43 },
      {
        ask: 'Règle une autre machine : l’image de 5 doit être 17.',
        ok: (v) => !v.swap && v.x === 5 && priceOf(v) === 17,
      },
    ],
    settle: (v) => ({ top: rowTop(v.x) }),
    view: VIEW,
    drag: { x: ([X], v) => ({ x: clamp(Math.round((X - X0) / (px(v) * v.m)), 0, v.top) }) },
    press: { swap: (v) => ({ swap: !v.swap }) },
    draw: (v) => {
      const { x, m, p, swap } = v;
      const k = px(v);
      const y = priceOf(v);
      const fair = m * x + p;
      const mid = swap ? x + p : x * m;
      const end = X0 + x * m * k;
      const wraps = Array.from(
        { length: x },
        (_, i) =>
          `<rect x="${X0 + i * m * k + 0.8}" y="${ROW.y}" width="${Math.max(1, m * k - 1.6)}" height="${ROW.h}" rx="${Math.min(8, (m * k) / 4)}" fill="#f3dcb0" stroke="#b98a45" stroke-width="${m * k > 12 ? 2 : 0.7}"/>${m * k >= 26 ? `<path d="M ${X0 + (i + 0.28) * m * k} ${ROW.y + 12} h ${m * k * 0.44}" stroke="#58a05f" stroke-width="5" stroke-linecap="round"/>${textSvg(X0 + (i + 0.5) * m * k, ROW.y + 42, m, { size: Math.min(18, m * k * 0.5) })}` : ''}`,
      ).join('');
      const times = p ? (swap ? m : 1) : 0;
      const fees = Array.from({ length: times }, (_, i) => {
        const at = end + i * p * k;
        const extra = i > 0;
        return `<rect x="${at + 1}" y="${ROW.y}" width="${Math.max(2, p * k - 2)}" height="${ROW.h}" rx="${Math.min(8, (p * k) / 4)}" fill="${extra ? '#ffe3c4' : '#cfe0ff'}" stroke="${extra ? ORANGE : BLUE}" stroke-width="2" ${extra ? 'stroke-dasharray="5 4"' : ''}/>${p * k >= 13 ? textSvg(at + (p * k) / 2, ROW.y + 34, p, { size: Math.min(18, p * k * 0.5), cls: extra ? 'is-no' : 'is-blue' }) : ''}`;
      }).join('');
      const same = y === fair;
      return {
        formula: swap ? `$(${x} + ${p}) \\times ${m} = ${texN(y)}$` : `$${m} \\times ${x} + ${p} = ${y}$`,
        tone: swap && !same ? 'no' : 'ok',
        svg: `${card(62, 57, x, { w: 84, h: 66, size: 28 })}${textSvg(62, 110, 'il entre', { size: 14, cls: 'is-soft' })}
          ${arrow(108, 57, 142, 57)}${post(208, swap ? `+ ${p}` : `× ${m}`, 'étape 1')}
          ${arrow(274, 57, 300, 57)}${textSvg(334, 65, mid, { size: 24, cls: 'is-blue' })}${arrow(368, 57, 394, 57)}
          ${post(460, swap ? `× ${m}` : `+ ${p}`, 'étape 2')}${arrow(526, 57, 560, 57)}
          ${card(628, 57, `${fr(y)} €`, { w: 128, h: 66, size: 28, on: true, color: swap && !same ? ORANGE : BLUE })}${textSvg(628, 110, 'il sort', { size: 14, cls: 'is-soft' })}
          <g data-press="swap" transform="translate(264 122)"><rect width="140" height="34" rx="17" fill="#fff" stroke="${BLUE}" stroke-width="2"/>${textSvg(70, 23, '⇄ échanger', { size: 16, cls: 'is-blue' })}</g>
          ${textSvg(X0, ROW.y - 14, `${x} wrap${x > 1 ? 's' : ''} à ${m} €`, { anchor: 'start', size: 16 })}
          ${textSvg(680, ROW.y - 14, p ? (swap && m > 1 ? `la livraison, ${p} €, comptée ${m} fois` : `une seule livraison, ${p} €`) : 'pas de livraison', { anchor: 'end', size: 16, cls: swap && !same ? 'is-no' : 'is-blue' })}
          <path d="M ${X0} ${ROW.y + ROW.h + 6} h 640" stroke="#c9d3e8" stroke-width="3"/>${wraps}${fees}
          <line x1="${end}" y1="${ROW.y - 8}" x2="${end}" y2="${ROW.y + ROW.h + 34}" stroke="${BLUE}" stroke-width="3" stroke-dasharray="6 4"/>${gripSvg('x', end, ROW.y + ROW.h + 42)}`,
        lines: swap
          ? same
            ? ['Ici, les deux ordres donnent le même prix.']
            : [
                `Ajouter d’abord fait payer la livraison ${m} fois : ${fr(y)} €, au lieu de ${fr(fair)} €.`,
                'L’ordre des étapes compte : ce n’est plus la même fonction.',
              ]
          : [
              labLines(x, 'till', m, p)[1],
              `Avec $x$ : $${m === 1 ? '' : m}x${p ? ` + ${p}` : ''}$. Pour un nombre, un seul prix sort.`,
            ],
      };
    },
  };
}

/** The functions written on the screen: Léa's, and the one of the window's exam. */
const WRITTEN = {
  g: { expr: ['4', 'x', ' + 3'], of: (x) => 4 * x + 3, least: 0 },
  s: { expr: ['5 − ', 'x', ''], of: (x) => 5 - x, least: -20 },
};
const exprSvg = ([a, x, b]) => `${a}<tspan font-style="italic">${x}</tspan>${b}`;
/** The two holes of the writing, on the screen. */
const HOLES = [
  [300, 92],
  [520, 92],
];

/** The two cards are carried into the writing; the till reads it back. */
function noteBench() {
  const HOME = { in: [110, 286], out: [610, 286] };
  const value = (v, role) => (role === 'in' ? v.x : WRITTEN[v.f].of(v.x));
  const lay = (v, role, i) => {
    const holes = v.holes.map((r) => (r === role ? null : r));
    holes[i] = role;
    return holes;
  };
  const right = (v) => v.holes[0] === 'in' && v.holes[1] === 'out';
  return {
    tag: 'Porte les deux cartes dans l’écriture',
    first: { f: 'g', x: 6, arrow: false, holes: [null, null], hold: null },
    vars: [
      {
        id: 'x',
        before: 'le nombre qui entre',
        min: (v) => WRITTEN[v.f].least,
        max: 99,
        size: 3,
        hook: 'data-ft-lab-x',
      },
    ],
    cases: [
      { label: 'avec = ou avec ⟼', set: (v) => ({ arrow: !v.arrow, holes: [null, null] }) },
      { label: '$s(x) = 5 - x$', set: { f: 's', x: 8, holes: [null, null] } },
      { label: 'le piège : $g(27) = 6$', set: { f: 'g', x: 6, arrow: false, holes: ['out', 'in'] } },
    ],
    quests: [
      { ask: 'Écris avec $=$ ce que la caisse a fait.', ok: (v) => !v.arrow && right(v) },
      { ask: 'Écris-le maintenant avec la flèche ⟼.', ok: (v) => v.arrow && right(v) },
    ],
    settle: (v) => {
      const x = Math.max(v.x, WRITTEN[v.f].least);
      if (!v.hold) return { x };
      const i = HOLES.findIndex(([hx, hy]) => Math.abs(v.hold.x - hx) < 95 && Math.abs(v.hold.y - hy) < 80);
      return {
        x,
        hold: null,
        holes: i < 0 ? v.holes.map((r) => (r === v.hold.role ? null : r)) : lay(v, v.hold.role, i),
      };
    },
    view: VIEW,
    drag: { card: ([x, y], v, v0, role) => ({ hold: { role, x, y } }) },
    press: {
      hole: (v, i) => {
        const next = ['in', 'out'].find((r) => !v.holes.includes(r));
        return v.holes[i] || !next ? null : { holes: lay(v, next, Number(i)) };
      },
    },
    draw: (v) => {
      const F = WRITTEN[v.f];
      const [a, b] = v.holes.map((r) => (r ? value(v, r) : null));
      const box = (n) => (n === null ? '\\square' : `${n}`);
      const full = a !== null && b !== null;
      const ok = full && right(v);
      const held = v.hold?.role;
      const inHole = HOLES.map(([x, y], i) => {
        const role = v.holes[i];
        const color = full ? (ok ? GREEN : ORANGE) : BLUE;
        return `<g data-press="hole:${i}"><rect x="${x - 62}" y="${y - 40}" width="124" height="80" rx="14" fill="${PALE}" stroke="${BLUE}" stroke-width="2.5" stroke-dasharray="7 5"/></g>${
          role && role !== held
            ? `<g data-drag="card:${role}">${card(x, y, fr(value(v, role)), { w: 112, h: 68, size: 30, color })}</g>`
            : ''
        }`;
      }).join('');
      const home = (role, name) => {
        const [x, y] = HOME[role];
        const away = v.holes.includes(role) || held === role;
        return `${away ? card(x, y, fr(value(v, role)), { w: 112, h: 68, size: 30, soft: true }) : `<g data-drag="card:${role}">${card(x, y, fr(value(v, role)), { w: 112, h: 68, size: 30 })}</g>`}${textSvg(x, y + 58, name, { size: 16, cls: 'is-soft' })}`;
      };
      const big = (x, s) => textSvg(x, 108, s, { size: 46, weight: 700 });
      return {
        formula: v.arrow ? `$${v.f} : ${box(a)} \\longmapsto ${box(b)}$` : `$${v.f}(${box(a)}) = ${box(b)}$`,
        tone: full ? (ok ? 'ok' : 'no') : '',
        svg: `<rect x="90" y="16" width="540" height="152" rx="18" fill="#fff" stroke="${INK}" stroke-width="3"/>
          ${
            v.arrow
              ? `${big(164, `<tspan font-style="italic">${v.f}</tspan>`)}${big(206, ':')}<path d="M 384 80 v 24 M 384 92 h 48" stroke="${INK}" stroke-width="4" fill="none"/><path d="M 444 92 l -16 -9 v 18 z" fill="${INK}"/>`
              : `${big(190, `<tspan font-style="italic">${v.f}</tspan>`)}${big(222, '(')}${big(378, ')')}${big(418, '=')}`
          }${inHole}
          ${full && !ok ? textSvg(360, 158, `mais ${fr(a)} donne ${fr(F.of(a))}, pas ${fr(b)}`, { size: 17, cls: 'is-no' }) : ''}
          ${home('in', 'il entre')}${home('out', 'il sort')}${arrow(176, 286, 232, 286)}${arrow(488, 286, 544, 286)}
          <rect x="240" y="236" width="240" height="100" rx="18" fill="#fff8e6" stroke="#f2b84b" stroke-width="3"/>${textSvg(360, 268, `la caisse ${v.f}`, { size: 17 })}${textSvg(360, 312, exprSvg(F.expr), { size: 30 })}
          ${held ? `<g data-drag="card:${held}">${card(v.hold.x, v.hold.y, fr(value(v, held)), { w: 112, h: 68, size: 30, on: true })}</g>` : ''}`,
        lines: ok
          ? [
              `« ${v.f} de ${fr(a)} égale ${fr(b)} » : ${fr(a)} entre, ${fr(b)} sort.`,
              v.arrow
                ? `C’est la même chose que $${v.f}(${a}) = ${b}$.`
                : `C’est la même chose que $${v.f} : ${a} \\longmapsto ${b}$.`,
            ]
          : full
            ? [
                `Cette écriture dit : ${fr(a)} entre, ${fr(b)} sort.`,
                `Or la caisse donne $${v.f}(${a}) = ${F.of(a)}$ : les deux nombres sont échangés.`,
              ]
            : [
                v.arrow
                  ? 'Avant la flèche, le nombre qui entre ; après, son image.'
                  : 'Dans la parenthèse, le nombre qui entre ; après le signe $=$, son image.',
              ],
      };
    },
  };
}

/** The two machines of the arrows: Léa's till, and the squares. */
const ARROWS = {
  g: { of: (x) => 4 * x + 3, tex: (x) => `4 \\times ${inBrackets(x)} + 3`, expr: exprSvg(['4', 'x', ' + 3']) },
  k: {
    of: (x) => x * x,
    tex: (x) => `${inBrackets(x)}^2`,
    expr: `<tspan font-style="italic">x</tspan><tspan dy="-9" font-size="16">2</tspan>`,
  },
};
export const CARDS = 12;
/** Every whole number of the cards lo … lo + 11 whose image is y (PURE). */
export const antecedentsIn = (f, y, lo) =>
  Array.from({ length: CARDS }, (_, i) => lo + i).filter((x) => ARROWS[f].of(x) === y);
const listed = (ns) =>
  ns.length > 1
    ? `${ns
        .slice(0, -1)
        .map((n) => fr(n))
        .join(', ')} et ${fr(ns.at(-1))}`
    : fr(ns[0]);

/** One arrow leaves each number; several may arrive on the same image. */
function wordsBench() {
  const X0 = 172;
  const STEP = 48;
  const [UP, DOWN] = [78, 316];
  const at = (i) => X0 + i * STEP;
  return {
    tag: 'Fais glisser le nombre, suis sa flèche',
    first: { f: 'g', x: 2, y: 23, lo: -3, seen: [] },
    vars: [
      { id: 'x', before: 'le nombre', min: -99, max: 99, size: 3, hook: 'data-ft-lab-x' },
      { id: 'y', before: 'les antécédents de', min: -9999, max: 9999, size: 5 },
    ],
    cases: [
      { label: '$g(x) = 4x + 3$', set: { f: 'g', x: 2, y: 23, lo: -3 } },
      { label: '$k(x) = x^2$', set: { f: 'k', x: 1, y: 9, lo: -5 } },
      { label: 'le piège : « l’ » antécédent', set: { f: 'k', x: -3, y: 9, lo: -5, of: 'k', seen: [-3, 3] } },
    ],
    quests: [
      { ask: 'Avec $g$ : trouve un antécédent de 23.', ok: (v) => v.f === 'g' && v.seen.includes(5) },
      {
        ask: 'Avec $k$ : trouve les deux antécédents de 16.',
        ok: (v) => v.f === 'k' && v.seen.includes(4) && v.seen.includes(-4),
      },
    ],
    settle: (v) => {
      const lo = v.x < v.lo ? v.x : v.x > v.lo + CARDS - 1 ? v.x - CARDS + 1 : v.lo;
      const kept = (v.of ?? v.f) === v.f ? v.seen : [];
      return {
        lo,
        of: v.f,
        seen: (kept.includes(v.x) ? kept : [...kept, v.x]).filter((x) => x >= lo && x < lo + CARDS),
      };
    },
    view: VIEW,
    drag: { x: ([X], v) => ({ x: v.lo + clamp(Math.round((X - X0) / STEP), 0, CARDS - 1) }) },
    press: { x: (v, x) => ({ x: Number(x) }), y: (v, y) => ({ y: Number(y) }) },
    draw: (v) => {
      const F = ARROWS[v.f];
      const xs = Array.from({ length: CARDS }, (_, i) => v.lo + i);
      const images = [...new Set(xs.map(F.of))].sort((a, b) => a - b);
      const gap = (CARDS - images.length) / 2;
      const sentTo = (x) => at(gap + images.indexOf(F.of(x)));
      const shown = [...new Set([...v.seen, v.x])];
      const reached = new Set(shown.map(F.of));
      const found = v.seen.filter((x) => F.of(x) === v.y).sort((a, b) => a - b);
      const all = antecedentsIn(v.f, v.y, v.lo);
      const y = F.of(v.x);
      const line = (x) => {
        const now = x === v.x;
        const hit = F.of(x) === v.y;
        return arrow(at(x - v.lo), UP + 22, sentTo(x), DOWN - 25, {
          color: hit ? GREEN : now ? BLUE : '#a9bbe6',
          w: now ? 4.5 : hit ? 4 : 2.5,
        });
      };
      const small = (n) => (String(n).length > 3 ? 14 : 18);
      const chip = (x, cy, n, { on, color, press }) =>
        `<g data-press="${press}"><rect x="${x - 22}" y="${cy - 20}" width="44" height="40" rx="10" fill="${on ? color : '#fff'}" stroke="${color}" stroke-width="2.5"/>${textSvg(x, cy + 6, fr(n), { size: small(n), cls: on ? 'is-white' : '' })}</g>`;
      return {
        formula: `$${v.f}(${v.x}) = ${F.tex(v.x)} = ${texN(y)}$`,
        svg: `${textSvg(8, UP + 6, 'ils entrent', { anchor: 'start', size: 17 })}${textSvg(8, DOWN + 6, 'ils sortent', { anchor: 'start', size: 17 })}
          <rect x="6" y="${(UP + DOWN) / 2 - 36}" width="122" height="72" rx="14" fill="#fff8e6" stroke="#f2b84b" stroke-width="3"/>${textSvg(67, (UP + DOWN) / 2 - 10, `la machine ${v.f}`, { size: 15 })}${textSvg(67, (UP + DOWN) / 2 + 21, F.expr, { size: 23 })}
          <rect x="${at(0) - 10}" y="24" width="${(CARDS - 1) * STEP + 20}" height="8" rx="4" fill="#dfe6f5"/>
          ${shown
            .filter((x) => x !== v.x)
            .map(line)
            .join('')}${line(v.x)}
          ${xs.map((x) => chip(at(x - v.lo), UP, x, { on: x === v.x, color: F.of(x) === v.y && shown.includes(x) ? GREEN : BLUE, press: `x:${x}` })).join('')}
          ${images.map((n, i) => (reached.has(n) ? chip(at(gap + i), DOWN, n, { on: n === v.y || n === y, color: n === v.y ? GREEN : BLUE, press: `y:${n}` }) : `<rect x="${at(gap + i) - 22}" y="${DOWN - 20}" width="44" height="40" rx="10" fill="#f4f6fb" stroke="#ccd5e8" stroke-width="2" stroke-dasharray="5 4"/>`)).join('')}
          ${gripSvg('x', at(v.x - v.lo), 28)}`,
        lines: [
          `${fr(y)} est l’image de ${fr(v.x)} par $${v.f}$, et ${fr(v.x)} est un antécédent de ${fr(y)}.`,
          found.length
            ? found.length > 1
              ? `${fr(v.y)} a ${found.length} antécédents, ${listed(found)} : on dit donc « un » antécédent.`
              : `Antécédent de ${fr(v.y)} trouvé : ${listed(found)}.`
            : all.length
              ? `On cherche un nombre dont l’image est ${fr(v.y)} : pas encore trouvé.`
              : `Aucun des nombres de ${fr(v.lo)} à ${fr(v.lo + CARDS - 1)} n’a pour image ${fr(v.y)}.`,
        ],
      };
    },
  };
}

const BENCHES = { till: tillBench, note: noteBench, words: wordsBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'till' } = {}) => ({ prefix: 'ft', kind, ...BENCHES[kind]() });
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
