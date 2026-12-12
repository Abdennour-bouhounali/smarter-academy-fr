/**
 * « La recyclerie du quartier » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the recyclerie's own objects, large, moved by hand (owner, 2026-12-11).
 *   allee    TRADUIRE — the two walls of the aisle at 30 px a metre (21 m = 630 px): he presses a piece of the pallet
 *            onto the wall he chose, presses a laid piece to take it back, types the rayonnage's length; each wall's
 *            writing follows, then the equation, and the two rows end together or not;
 *   etagere  RÉSOUDRE — the two supports, the shelf and its spirit level at 3 px a cm: every gesture is done to BOTH
 *            supports (take the parpaings of the smaller side, take or add some cm, open the bundles, share in equal
 *            parts) and written as a line; pressing ONE support's piece does it to that one alone — the shelf tilts;
 *   velos    VÉRIFIER — the two racks at 40 px a row and the handle between them (dragged or typed): both counters live;
 *            when they agree, what to answer Yanis.
 * A bench only shows, it never marks.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { PIECES, fillOf, linTex, rowAB, texN, txtN } from './field';

const BLUE = '#3b6cf6';
const RED = '#e0405e';
const INK = '#16203d';
const WOOD = '#f1dfbf';
const WOOD_EDGE = '#b8925a';
/** A button drawn in the scene: `press` is its data-press. */
const buttonSvg = (x, y, w, label, press, on = true) =>
  `<g data-press="${press}" style="cursor:pointer;opacity:${on ? 1 : 0.4}"><rect x="${x}" y="${y}" width="${w}" height="34" rx="17" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(x + w / 2, y + 23, label, { size: 18, cls: 'is-blue' })}</g>`;
/** A signed member « a·x + b » in KaTeX, the letter `v` (PURE). */
const mem = (a, b, v = 'x') => linTex(a, b, v);

// ───────────────────────── allee: the two walls (PURE readers) ─────────────────────────

/** 30 px a metre; the band from x = 40, 21 m long. */
const PX_M = 30;
const BAND_M = 21;
const X0 = 40;
/** The pieces of the bench's pallet. */
const PAL = ['ray', 'eta', 'cai', 'tab', 'cpt'];
/** A piece's length in metres, the rayonnage's being `x` (PURE). */
export const lenOf = (k, x) => (PIECES[k].x ? x : PIECES[k].m);
/** A row's length in metres (PURE). */
export const wallM = (row, x) => row.reduce((s, k) => s + lenOf(k, x), 0);
/** The largest whole x for which both rows still fit on the 21 m band (PURE). */
export const xMax = (v) => {
  let m = 8;
  for (const row of [v.n, v.s]) {
    const [a, b] = rowAB(row);
    if (a) m = Math.min(m, Math.floor((BAND_M - b) / a));
  }
  return Math.max(1, m);
};
/** The writing of a row as laid: `x + x + 2` (plain text for the SVG) (PURE). */
const rowText = (row) => row.map((k) => (PIECES[k].x ? 'x' : String(PIECES[k].m))).join(' + ');

function alleeBench() {
  const ray3 = ['ray', 'ray', 'ray'];
  return {
    tag: 'Pose des pièces le long des murs',
    first: { n: [...ray3, 'eta'], s: [], on: 's', x: 5 },
    vars: [{ id: 'x', before: 'un rayonnage mesure', after: 'm', min: 1, max: xMax, size: 3, hook: 'data-rw-lab-x' }],
    cases: [
      { label: 'trois rayonnages puis un établi', set: { n: [...ray3, 'eta'], s: [], on: 's' } },
      {
        label: 'trois fois (rayonnage + caisse)',
        set: { n: ['ray', 'cai', 'ray', 'cai', 'ray', 'cai'], s: [], on: 's' },
      },
      {
        label: 'le piège : trois rayonnages puis une caisse',
        set: { n: [...ray3, 'cai'], s: ['ray', 'cai', 'ray', 'cai', 'ray', 'cai'], on: 's', x: 5 },
      },
    ],
    quests: [
      {
        ask: 'Pose sur les deux murs une rangée égale à $2(x + 3)$, dans deux ordres différents.',
        ok: (v) => v.n.join() !== v.s.join() && [v.n, v.s].every((r) => rowAB(r)[0] === 2 && rowAB(r)[1] === 6),
      },
      {
        ask: 'Fais finir ensemble les deux rangées de $3x + 2 = x + 12$.',
        ok: (v) => rowAB(v.n).join() === '3,2' && rowAB(v.s).join() === '1,12' && wallM(v.n, v.x) === wallM(v.s, v.x),
      },
    ],
    // a length typed that no longer fits is brought back (the rows never leave the band)
    settle: (v) => (v.x > xMax(v) ? { x: xMax(v) } : {}),
    view: [720, 380],
    press: {
      wall: (v, b) => ({ on: b }),
      put: (v, k) => {
        if (!PIECES[k]) return null;
        const row = [...v[v.on], k];
        return wallM(row, v.x) <= BAND_M ? { [v.on]: row, full: null } : { full: v.on };
      },
      take: (v, arg) => {
        const b = arg[0];
        const i = Number(arg.slice(1));
        return { [b]: v[b].filter((_, j) => j !== i), on: b, full: null };
      },
      clear: () => ({ n: [], s: [], full: null }),
    },
    draw: (v) => {
      const Y = { n: 70, s: 200 };
      const band = (b) => {
        const y = Y[b];
        const row = v[b];
        let x = X0;
        const pieces = row
          .map((k, i) => {
            const w = lenOf(k, v.x) * PX_M;
            const ray = PIECES[k].x;
            const g = `<g data-press="take:${b}${i}" style="cursor:pointer"><rect x="${x + 1}" y="${y + 4}" width="${w - 2}" height="42" rx="5" fill="${ray ? '#f3f6ff' : WOOD}" stroke="${ray ? BLUE : WOOD_EDGE}" stroke-width="2.2"/>${
              w >= 34 ? textSvg(x + w / 2, y + 31, ray ? 'x' : `${PIECES[k].m}`, { size: 19, weight: 800 }) : ''
            }</g>`;
            x += w;
            return g;
          })
          .join('');
        const [a, c] = rowAB(row);
        const on = v.on === b;
        return `<g data-press="wall:${b}" style="cursor:pointer"><rect x="${X0}" y="${y}" width="${BAND_M * PX_M}" height="50" rx="6" fill="${on ? 'rgba(59,108,246,0.08)' : '#f7f8fb'}" stroke="${on ? BLUE : '#c9d4f2'}" stroke-width="${on ? 2.5 : 1.5}" stroke-dasharray="${on ? '' : '6 5'}"/></g>
          ${textSvg(X0, y - 8, b === 'n' ? 'mur nord' : 'mur sud', { size: 17, anchor: 'start', cls: 'is-soft' })}
          ${on ? textSvg(X0 + BAND_M * PX_M, y - 8, 'les pièces vont ici', { size: 17, anchor: 'end', cls: 'is-blue' }) : ''}
          ${pieces}
          ${row.length ? textSvg(X0, y + 74, `${rowText(row)}${row.length > 1 ? `  =  ${mem(a, c).replace(/\s/g, ' ')}` : ''}  (${txtN(wallM(row, v.x))} m)`, { size: 19, anchor: 'start' }) : ''}
          ${v.full === b ? textSvg(X0 + BAND_M * PX_M, y + 74, 'plus de place : 21 m', { size: 18, anchor: 'end', cls: 'is-no' }) : ''}`;
      };
      const ends = v.n.length && v.s.length && wallM(v.n, v.x) === wallM(v.s, v.x);
      const endX = X0 + wallM(v.n, v.x) * PX_M;
      const pal = PAL.map((k, i) => {
        const x = 40 + i * 118;
        return `<g data-press="put:${k}" style="cursor:pointer"><rect x="${x}" y="320" width="108" height="44" rx="10" fill="${PIECES[k].x ? '#f3f6ff' : WOOD}" stroke="${PIECES[k].x ? BLUE : WOOD_EDGE}" stroke-width="2.2"/>${textSvg(x + 54, 340, PIECES[k].name, { size: 17 })}${textSvg(x + 54, 357, PIECES[k].x ? 'x m' : `${PIECES[k].m} m`, { size: 17, weight: 700, cls: 'is-soft' })}</g>`;
      }).join('');
      const [a1, b1] = rowAB(v.n);
      const [a2, b2] = rowAB(v.s);
      const trap = rowAB(v.n).join() === '3,1' && rowAB(v.s).join() === '3,3';
      const lines = [];
      if (!v.n.length && !v.s.length) lines.push('Choisis un mur, puis presse les pièces de la réserve.');
      else if (!v.n.length || !v.s.length)
        lines.push(
          `Le mur ${v.n.length ? 'nord' : 'sud'} s’écrit $${mem(a1 || a2, v.n.length ? b1 : b2)}$ : pose l’autre rangée.`,
        );
      else {
        lines.push(
          `Avec $x = ${texN(v.x)}$ : le mur nord mesure ${txtN(wallM(v.n, v.x))} m, le mur sud ${txtN(wallM(v.s, v.x))} m.`,
        );
        lines.push(
          ends
            ? 'Les deux rangées finissent ensemble : l’égalité est vraie.'
            : 'Les deux rangées ne finissent pas ensemble.',
        );
      }
      if (trap)
        lines.push('Le piège : $3x + 1$, ce sont trois rayonnages puis UNE caisse ; $3(x + 1)$, trois fois les deux.');
      return {
        formula: v.n.length && v.s.length ? `$${mem(a1, b1)} = ${mem(a2, b2)}$` : `$x = ${v.x}$`,
        tone: v.n.length && v.s.length ? (ends ? 'ok' : '') : '',
        svg: `${band('n')}${band('s')}
          ${ends ? `<path d="M${endX} ${Y.n - 4}V${Y.s + 54}" stroke="${BLUE}" stroke-width="3" stroke-dasharray="5 4"/>` : ''}
          ${textSvg(40, 312, 'La réserve', { size: 17, anchor: 'start', cls: 'is-soft' })}${pal}
          ${buttonSvg(640, 325, 70, 'vider', 'clear')}`,
        lines,
      };
    },
  };
}

// ───────────────────────── etagere: the supports and the shelf (PURE readers) ─────────────────────────

/** 3 px a cm (while the tallest support fits the scene); the supports' feet. */
const CM_PX = 3;
const FOOT = 380;
const SUPX = { l: 150, r: 420 };
const SUPW = 110;
/** A support's height in cm: k bundles (x + 20), a parpaings x, b cm (PURE). */
export const heightOf = (s, x) => s.k * (x + 20) + s.a * x + s.b;
/** The support written as a member (PURE). */
export const sideTex = (s) => {
  const rest = mem(s.a, s.b);
  if (!s.k) return rest;
  const bund = `${s.k === 1 ? '' : s.k}(x + 20)`;
  if (!s.a && !s.b) return bund;
  return rest.startsWith('-') ? `${bund} - ${rest.slice(1)}` : `${bund} + ${rest}`;
};
/** The parpaing's true height for an equation: its solution when it is a height (PURE). */
export const trueX = ({ l, r }) => {
  const a = l.k + l.a - r.k - r.a;
  const b = 20 * (r.k - l.k) + r.b - l.b;
  if (a === 0) return null;
  const x = b / a;
  return x > 0 ? x : null;
};
/** One support from an equation's side (PURE). */
const side = (k, a, b) => ({ k, a, b });
const EQ = (l, r) => ({ l, r, start: { l, r }, moves: 0, fair: true, said: null });
/** An equation a·x + b = c·x + d on the supports, its fields filled (PURE). */
const typedEq = (a, b, c, d) => ({ ...EQ(side(0, a, b), side(0, c, d)), a, b, c, d, of: `${a},${b},${c},${d}` });

function etagereBench() {
  const sideOf = (v, s) => v[s];
  return {
    tag: 'Fais la même chose aux deux supports',
    first: { ...typedEq(3, 10, 1, 50), t: 10 },
    vars: [
      { id: 'a', before: 'à gauche', after: '$x$ +', min: 0, max: 5, size: 3, hook: 'data-rw-lab-x' },
      { id: 'b', min: -20, max: 100, size: 3, after: 'cm' },
      { id: 'c', before: 'à droite', after: '$x$ +', min: 0, max: 5, size: 3 },
      { id: 'd', min: -20, max: 100, size: 3, after: 'cm' },
      { id: 't', before: 'un geste de', after: 'cm', min: 1, max: 100, size: 3 },
    ],
    cases: [
      { label: '$3x + 10 = x + 50$', set: typedEq(3, 10, 1, 50) },
      { label: '$4x - 10 = 2x + 30$', set: typedEq(4, -10, 2, 30) },
      {
        label: '$3(x + 20) = x + 100$',
        set: { ...EQ(side(3, 0, 0), side(0, 1, 100)), a: 3, b: 60, c: 1, d: 100, of: '3,60,1,100' },
      },
      { label: 'le piège : $3x + 10 = 3x + 30$', set: typedEq(3, 10, 3, 30) },
    ],
    quests: [
      {
        ask: 'Tape $5x + 15 = 2x + 60$, puis résous-la en trois gestes.',
        ok: (v) => v.of === '5,15,2,60' && v.fair && v.moves <= 3 && solvedSide(v) === 'l',
      },
      {
        ask: 'Tape $x + 50 = 3x + 10$, et finis avec le parpaing seul À DROITE.',
        ok: (v) => v.of === '1,50,3,10' && v.fair && solvedSide(v) === 'r',
      },
    ],
    // a new equation typed: the supports are built again from it
    settle: (v) => {
      const of = `${v.a},${v.b},${v.c},${v.d}`;
      if (of === v.of) return {};
      return { ...EQ(side(0, v.a, v.b), side(0, v.c, v.d)), of };
    },
    view: [720, 410],
    press: {
      // the gestures done to BOTH supports
      xs: (v) => {
        if (v.l.k || v.r.k) return { said: 'bundles' };
        const m = Math.min(v.l.a, v.r.a);
        if (!m) return { said: 'nox' };
        return move(v, { l: { ...v.l, a: v.l.a - m }, r: { ...v.r, a: v.r.a - m } });
      },
      cm: (v) => move(v, { l: { ...v.l, b: v.l.b - v.t }, r: { ...v.r, b: v.r.b - v.t } }),
      add: (v) => move(v, { l: { ...v.l, b: v.l.b + v.t }, r: { ...v.r, b: v.r.b + v.t } }),
      open: (v) =>
        v.l.k || v.r.k
          ? move(v, {
              l: { k: 0, a: v.l.a + v.l.k, b: v.l.b + 20 * v.l.k },
              r: { k: 0, a: v.r.a + v.r.k, b: v.r.b + 20 * v.r.k },
            })
          : null,
      share: (v) => {
        const k = shareOf(v);
        if (!k) return { said: 'noshare' };
        const cut = (s) => ({ k: 0, a: s.a / k, b: s.b / k });
        return move(v, { l: cut(v.l), r: cut(v.r) });
      },
      // ONE support only: the trap
      one: (v, arg) => {
        const s = arg[0];
        const cur = sideOf(v, s);
        if (cur.k) return { said: 'bundles' };
        const next = arg[1] === 'x' && cur.a ? { ...cur, a: cur.a - 1 } : { ...cur, b: cur.b - v.t };
        return { [s]: next, moves: v.moves + 1, fair: false, said: `one${s}` };
      },
      again: (v) => ({ l: v.start.l, r: v.start.r, moves: 0, fair: true, said: null }),
    },
    draw: (v) => drawShelf(v),
  };
}
/** A gesture done to both supports: counted, nothing said over. */
const move = (v, patch) => ({ ...patch, moves: v.moves + 1, said: null });
/** Which side holds ONE parpaing alone while the other holds only cm: 'l', 'r' or null (PURE). */
export const solvedSide = (v) => {
  const alone = (s) => s.k === 0 && s.a === 1 && s.b === 0;
  const cmOnly = (s) => s.k === 0 && s.a === 0;
  if (alone(v.l) && cmOnly(v.r)) return 'l';
  if (alone(v.r) && cmOnly(v.l)) return 'r';
  return null;
};
/** The parts to share in: the parpaings of the side that has no cm, when the other has none (PURE). */
export const shareOf = (v) => {
  const { l, r } = v;
  if (l.k || r.k) return null;
  if (l.a > 1 && l.b === 0 && r.a === 0) return l.a;
  if (r.a > 1 && r.b === 0 && l.a === 0) return r.a;
  return null;
};

function drawShelf(v) {
  const x0 = trueX(v.start);
  const x = x0 ?? 20;
  const hl = heightOf(v.l, x);
  const hr = heightOf(v.r, x);
  const sinkL = Math.max(0, -v.l.b);
  const sinkR = Math.max(0, -v.r.b);
  const tall = Math.max(hl, hr, 10) + 10;
  const px = Math.min(CM_PX, 300 / tall);
  const support = (s, cx, sink) => {
    const sd = cx === SUPX.l ? 'l' : 'r';
    let y = FOOT + sink * px;
    let out = '';
    const l = cx - SUPW / 2;
    for (let i = 0; i < s.k; i += 1) {
      const h = (x + 20) * px;
      y -= h;
      out += `<g data-press="one:${sd}k" style="cursor:pointer"><rect x="${l}" y="${y}" width="${SUPW}" height="${h}" rx="3" fill="#e9edf6" stroke="${BLUE}" stroke-width="2"/><rect x="${cx - 9}" y="${y + 2}" width="18" height="${h - 4}" rx="4" fill="rgba(59,108,246,0.75)"/>${h > 30 ? textSvg(cx + 34, y + h / 2 + 6, 'x+20', { size: 17 }) : ''}</g>`;
    }
    for (let i = 0; i < s.a; i += 1) {
      const h = x * px;
      y -= h;
      out += `<g data-press="one:${sd}x" style="cursor:pointer"><rect x="${l}" y="${y}" width="${SUPW}" height="${h}" rx="3" fill="#e9edf6" stroke="${BLUE}" stroke-width="2.2"/>${h >= 20 ? textSvg(cx, y + h / 2 + 7, 'x', { size: 23, weight: 800 }) : ''}</g>`;
    }
    if (s.b > 0) {
      const h = s.b * px;
      y -= h;
      out += `<g data-press="one:${sd}c" style="cursor:pointer"><rect x="${l - 6}" y="${y}" width="${SUPW + 12}" height="${h}" rx="3" fill="${WOOD}" stroke="${WOOD_EDGE}" stroke-width="2"/>${textSvg(h >= 18 ? cx : cx + SUPW / 2 + 34, h >= 18 ? y + h / 2 + 6 : y + 8, `${txtN(s.b)} cm`, { size: 17 })}</g>`;
    }
    return out;
  };
  const yl = FOOT - hl * px;
  const yr = FOOT - hr * px;
  const level = Math.abs(hl - hr) < 1e-9;
  const k = (yr - yl) / (SUPX.r - SUPX.l);
  const yAt = (xx) => yl + (xx - SUPX.l) * k;
  const deg = (Math.atan2(yr - yl, SUPX.r - SUPX.l) * 180) / Math.PI;
  const run = level ? 0 : Math.max(-50, Math.min(50, (hr - hl) * 4));
  const mx = (SUPX.l + SUPX.r) / 2;
  const shelf = `<path d="M70 ${yAt(70) - 2}L500 ${yAt(500) - 2}L500 ${yAt(500) - 16}L70 ${yAt(70) - 16}z" fill="${WOOD}" stroke="${level ? BLUE : WOOD_EDGE}" stroke-width="3"/>
    <g transform="translate(${mx} ${yAt(mx) - 16}) rotate(${deg})"><rect x="-70" y="-24" width="140" height="24" rx="8" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="-62" y="-19" width="124" height="14" rx="7" fill="#e4f7d6" stroke="#8fbf6e" stroke-width="1.5"/><path d="M-11 -22v20M11 -22v20" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${run}" cy="-12" rx="10" ry="5" fill="#fff" stroke="#8fbf6e" stroke-width="2"/></g>`;
  const drain = (cx, sink) =>
    sink
      ? `<rect x="${cx - SUPW / 2 - 12}" y="${FOOT}" width="${SUPW + 24}" height="${sink * px}" fill="#c9c7d6"/>`
      : '';
  const btn = [
    buttonSvg(540, 40, 172, '− les parpaings', 'xs', !v.l.k && !v.r.k && Math.min(v.l.a, v.r.a) > 0),
    buttonSvg(540, 82, 172, `− ${txtN(v.t)} cm`, 'cm'),
    buttonSvg(540, 124, 172, `+ ${txtN(v.t)} cm`, 'add'),
    buttonSvg(540, 166, 172, 'ouvrir les paquets', 'open', Boolean(v.l.k || v.r.k)),
    buttonSvg(540, 208, 172, shareOf(v) ? `partager en ${shareOf(v)}` : 'partager', 'share', Boolean(shareOf(v))),
    buttonSvg(540, 250, 172, 'remettre', 'again'),
  ].join('');
  const formula = `$${sideTex(v.l)} ${level ? '=' : '\\neq'} ${sideTex(v.r)}$`;
  const lines = [];
  const S = { said: v.said };
  if (S.said === 'onel' || S.said === 'oner')
    lines.push('Le piège : tu n’as changé qu’UN support, l’étagère penche. Fais la même chose à l’autre.');
  else if (S.said === 'bundles') lines.push('Les paquets sont sanglés : ouvre-les d’abord (on développe).');
  else if (S.said === 'nox') lines.push('Un des supports n’a plus de parpaing à retirer.');
  else if (S.said === 'noshare') lines.push('On partage quand un support n’a que des parpaings et l’autre que des cm.');
  if (!x0)
    lines.push(
      v.start.l.a + v.start.l.k === v.start.r.a + v.start.r.k
        ? 'Les parpaings partis, il reste deux hauteurs différentes : aucun parpaing ne met l’étagère de niveau.'
        : 'Aucune hauteur de parpaing ne met cette étagère de niveau.',
    );
  const side1 = solvedSide(v);
  if (side1 && v.fair && x0)
    lines.push(
      `Le parpaing seul mesure ${txtN(x0)} cm : $x = ${texN(x0)}$, en ${v.moves} geste${v.moves > 1 ? 's' : ''}.`,
    );
  else if (!lines.length)
    lines.push(
      level
        ? 'L’étagère est de niveau : les deux membres sont égaux.'
        : 'L’étagère penche : les deux membres ne sont pas égaux.',
    );
  return {
    formula,
    tone: level ? 'ok' : 'no',
    svg: `<rect x="0" y="${FOOT}" width="540" height="20" fill="#e6e8ee"/>${drain(SUPX.l, sinkL)}${drain(SUPX.r, sinkR)}
      ${support(v.l, SUPX.l, sinkL)}${support(v.r, SUPX.r, sinkR)}${shelf}
      ${textSvg(SUPX.l, FOOT + 16, 'gauche', { size: 17, cls: 'is-soft' })}${textSvg(SUPX.r, FOOT + 16, 'droite', { size: 17, cls: 'is-soft' })}
      ${textSvg(626, 26, 'aux deux supports', { size: 17, cls: 'is-soft' })}${btn}
      ${textSvg(626, 312, `${v.moves} geste${v.moves > 1 ? 's' : ''}`, { size: 18 })}`,
    lines: lines.slice(0, 4),
  };
}

// ───────────────────────── velos: the two racks ─────────────────────────

const ROWS = 8;
const RY0 = 60;
const RDY = 36;
const RK = { l: [20, 320], r: [400, 700] };
const HX = 360;
/** The count of rows the handle's y gives (PURE). */
const rowsOfY = (y) => clamp(Math.round((y - RY0) / RDY) + 1, 1, ROWS);

function velosBench() {
  return {
    tag: 'Règle les rangées, compte les deux murs',
    first: { a: 6, b: 5, c: 8, d: -7, n: 5, said: null },
    vars: [
      { id: 'n', before: '$n =$', after: 'rangées', min: 1, max: ROWS, size: 3, hook: 'data-rw-lab-x' },
      { id: 'a', before: 'mur 1 :', after: 'par rangée,', min: 1, max: 9, size: 3 },
      { id: 'b', min: -20, max: 20, size: 3, after: 'en plus' },
      { id: 'c', before: 'mur 2 :', after: 'par rangée,', min: 1, max: 9, size: 3 },
      { id: 'd', min: -20, max: 20, size: 3, after: 'en plus' },
    ],
    cases: [
      { label: '5 rangées', set: { a: 6, b: 5, c: 8, d: -7, n: 5 } },
      { label: '6 rangées', set: { a: 6, b: 5, c: 8, d: -7, n: 6 } },
      { label: '7 rangées', set: { a: 6, b: 5, c: 8, d: -7, n: 7 } },
      { label: 'le piège : $3n + 5 = n + 12$', set: { a: 3, b: 5, c: 1, d: 12, n: 3 } },
    ],
    quests: [
      {
        ask: 'Tape $3n + 7 = 5n - 9$ et trouve le nombre de rangées qui marche.',
        ok: (v) => v.a === 3 && v.b === 7 && v.c === 5 && v.d === -9 && v.n === 8,
      },
      {
        ask: 'Pour $6n + 5 = 8n - 7$ : trouve la solution, puis dis ce qu’on répond à Yanis.',
        ok: (v) => v.a === 6 && v.b === 5 && v.c === 8 && v.d === -7 && v.said === 'total' && v.n === 6,
      },
    ],
    // anything changed but the answer: the answer is to give again
    settle: (v) => (v.said && v.saidAt !== `${v.a},${v.b},${v.c},${v.d},${v.n}` ? { said: null } : {}),
    view: [720, 440],
    drag: { rows: ([, y]) => ({ n: rowsOfY(y), said: null }) },
    press: {
      say: (v, what) => ({ said: what, saidAt: `${v.a},${v.b},${v.c},${v.d},${v.n}` }),
    },
    draw: (v) => {
      const m1 = v.a * v.n + v.b;
      const m2 = v.c * v.n + v.d;
      const same = m1 === m2;
      const rack = (s, per, rest, label) => {
        const [x0, x1] = RK[s];
        const fill = fillOf(v.n, per, per, rest);
        const step = (x1 - x0 - 16) / per;
        let out = `<rect x="${x0}" y="${RY0 - 26}" width="${x1 - x0}" height="8" rx="4" fill="#d9dde9"/>${textSvg((x0 + x1) / 2, RY0 - 34, label, { size: 24 })}`;
        for (let r = 0; r < v.n; r += 1) {
          const y = RY0 + r * RDY;
          out += `<rect x="${x0}" y="${y - 4}" width="${x1 - x0}" height="6" rx="3" fill="#e4e8f2" stroke="#b6bdd2"/>`;
          for (let i = 0; i < per; i += 1) {
            const cx = x0 + 8 + step * (i + 0.5);
            out +=
              i < fill.hung[r]
                ? `<circle cx="${cx}" cy="${y + 12}" r="${Math.min(9, step / 2 - 2)}" fill="none" stroke="${BLUE}" stroke-width="2.4"/>`
                : `<circle cx="${cx}" cy="${y + 12}" r="${Math.min(9, step / 2 - 2)}" fill="none" stroke="${RED}" stroke-width="1.6" stroke-dasharray="3 3"/>`;
          }
        }
        const fy = RY0 + ROWS * RDY - 2;
        const extra =
          rest > 0
            ? `${Array.from({ length: Math.min(rest, 12) }, (_, i) => `<circle cx="${x0 + 14 + i * 22}" cy="${fy}" r="8" fill="none" stroke="${BLUE}" stroke-width="2.2"/>`).join('')}${textSvg(x1, fy + 30, `${rest} par terre`, { size: 24, anchor: 'end' })}`
            : rest < 0
              ? textSvg(x1, fy + 30, `${-rest} crochet${-rest > 1 ? 's' : ''} vide${-rest > 1 ? 's' : ''}`, {
                  size: 24,
                  anchor: 'end',
                  cls: 'is-no',
                })
              : '';
        const total = per * v.n + rest;
        return `${out}${extra}${textSvg(x0, fy + 30, `${total} vélos`, { size: 24, anchor: 'start', cls: same ? 'is-ok' : 'is-blue' })}`;
      };
      const handle = `<rect x="${HX - 5}" y="${RY0 - 12}" width="10" height="${(ROWS - 1) * RDY + 24}" rx="5" fill="#eef1f7" stroke="#c9d4f2"/>
        ${Array.from({ length: ROWS }, (_, i) => `<path d="M${HX - 12} ${RY0 + i * RDY}h24" stroke="#b6bdd2" stroke-width="2"/>`).join('')}
        ${gripSvg('rows', HX, RY0 + (v.n - 1) * RDY, 'y')}${textSvg(HX, RY0 + (v.n - 1) * RDY + 44, `${v.n}`, { size: 24 })}`;
      const sol = v.a !== v.c ? (v.d - v.b) / (v.a - v.c) : null;
      const answers = same
        ? [
            ['total', `${m1} vélos`],
            ['n', `${v.n} vélos`],
            ['rows', `${v.n} rangées`],
          ]
        : [];
      const lines = [];
      lines.push(
        same
          ? `Les deux membres valent ${m1} : $n = ${v.n}$ est la solution.`
          : `Avec $n = ${v.n}$ : ${m1} vélos d’un côté, ${m2} de l’autre ; ${v.n} n’est pas la solution.`,
      );
      if (sol !== null && !Number.isInteger(sol) && sol > 0)
        lines.push(
          `Le piège : la solution serait $n = ${texN(sol)}$ ; ${txtN(sol)} rangées, ça n’existe pas : la réponse n’a pas de sens.`,
        );
      if (v.said === 'total') lines.push(`Oui : la recyclerie a ${m1} vélos. On répond à la question, avec l’unité.`);
      else if (v.said === 'n') lines.push(`${v.n}, c’est le nombre de rangées ; Yanis demande des vélos.`);
      else if (v.said === 'rows')
        lines.push(`${v.n} rangées : c’est la valeur de $n$, pas la réponse à « combien de vélos ? ».`);
      else if (same) lines.push('Que répond-on à Yanis ? Presse une réponse.');
      return {
        formula: `$${v.a} \\times ${v.n} ${v.b < 0 ? '-' : '+'} ${Math.abs(v.b)} = ${m1} ${same ? '=' : '\\neq'} ${m2} = ${v.c} \\times ${v.n} ${v.d < 0 ? '-' : '+'} ${Math.abs(v.d)}$`,
        tone: same ? 'ok' : '',
        svg: `${rack('l', v.a, v.b, `${v.a} par rangée`)}${rack('r', v.c, v.d, `${v.c} par rangée`)}${handle}
          ${answers.map(([id, label], i) => buttonSvg(165 + i * 135, 396, 120, label, `say:${id}`)).join('')}`,
        lines,
      };
    },
  };
}

/** French typography outside the formulas: a no-break space before « : ; ! ? » and inside « » (PURE). */
const nb = (s) =>
  typeof s === 'string'
    ? s
        .split(/(\$[^$]*\$)/)
        .map((p, i) => (i % 2 ? p : p.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')))
        .join('')
    : s;
/** A bench whose every sentence is written with French typography (PURE). */
const french = (spec) => ({
  ...spec,
  tag: nb(spec.tag),
  cases: spec.cases?.map((c) => ({ ...c, label: nb(c.label) })),
  quests: spec.quests?.map((q) => ({ ...q, ask: nb(q.ask) })),
  vars: spec.vars?.map((f) => ({
    ...f,
    before: nb(f.before),
    after: typeof f.after === 'function' ? (v) => nb(f.after(v)) : nb(f.after),
  })),
  draw: (v) => {
    const d = spec.draw(v);
    return { ...d, lines: d.lines?.map(nb) };
  },
});

const BENCHES = { allee: alleeBench, etagere: etagereBench, velos: velosBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = (lab = {}) =>
  french({ prefix: 'rw', kind: lab.kind ?? 'allee', ...(BENCHES[lab.kind] ?? alleeBench)(lab) });
/** kit2d's `spec.labOf`: the window's `lab: { kind }` mounted into the fiche's column. */
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
