/**
 * « Le stand du club sciences » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the stand's own things, large, moved by hand (owner, 2026-12-11: « the manipulation
 * must have more space and be more powerful »). One bench per `lab.kind`:
 *   square  the square panel's fabric on ONE orthonormal lattice in metres (GAME_WORLD.md §0 A19): he pulls its corner,
 *           the side c he tries; its area c² against the fabric's a, his tries listed — framed by two whole squares;
 *   tiles   the weather mast's right triangle: he pulls the mast (a) and the anchor (b); the squares on the three sides,
 *           tiled metre by metre: the tiles of the two small ones fill the big one;
 *   ruler   three rulers, each one the zoom of the last, around √n: he lays the blade on one end of the precision asked.
 * Pure helpers (`squareRead`, `latticeOf`, `tilesRead`, `rulerRead`, `triangleOf`, `nextDigit`) are tested; a bench
 * only shows, it never marks.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { decTex, decText, flooredOf, isqrt, isSquare, roundedOf } from '../tunable/root/root';
import { AMBER, BLUE, TEAL } from './places/common';

const frTex = (v) => String(v).replace('.', '{,}');
const frTxt = (v) => String(v).replace('.', ',');

/** A square of area `a` (0,5 to 100, decimals allowed): its side, exact (a whole square) or framed. PURE. */
export function squareRead(a) {
  const n = Math.floor(Math.sqrt(a) + 1e-9);
  const A = frTex(a);
  if (Number.isInteger(a) && isSquare(a))
    return { exact: true, side: n, tex: `${n} \\times ${n} = ${a} \\Rightarrow \\sqrt{${a}} = ${n}` };
  return {
    exact: false,
    low: n,
    high: n + 1,
    tex: `${n}^2 = ${n * n} < ${A} < ${(n + 1) ** 2} = ${n + 1}^2 \\Rightarrow ${n} < \\sqrt{${A}} < ${n + 1}`,
  };
}

/** The lattice of the square lab for the area `a`: 0 … ⌈√a⌉ + 1 on both axes, `unit` px per metre so that it is
 * `size` px wide and tall — orthonormal and square by construction. PURE. */
export function latticeOf(a, size = 200) {
  const M = Math.ceil(Math.sqrt(a) - 1e-9) + 1;
  return { M, unit: size / M, n: Math.floor(Math.sqrt(a) + 1e-9) };
}

/** Right-angle sides a and b (whole numbers): the third square and the hypotenuse. PURE. */
export function tilesRead(a, b) {
  const s = a * a + b * b;
  const root = isSquare(s) ? `${isqrt(s)}` : `\\sqrt{${s}} \\approx ${decTex(roundedOf(s, 2), 2)}`;
  return { sq: s, tex: `c^2 = ${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${s} \\Rightarrow c = ${root}` };
}

/** √n kept at the precision p: the value, the two graduations around it. PURE. */
export function rulerRead(n, p) {
  if (isSquare(n)) return { exact: true, tex: `\\sqrt{${n}} = ${isqrt(n)}` };
  const lo = flooredOf(n, p);
  const r = roundedOf(n, p);
  return {
    exact: false,
    lo,
    r,
    tex: `${decTex(lo, p)} < \\sqrt{${n}} < ${decTex(lo + 1, p)} \\Rightarrow \\sqrt{${n}} \\approx ${decTex(r, p)}`,
  };
}

// ───────────────────────── the benches ─────────────────────────

const VIEW = [720, 370];
const ORANGE = '#d9730d';
const FABRIC = `<defs><pattern id="ss-fab" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#fde9b8"/><path d="M0 0v12" stroke="#f6cf73" stroke-width="4"/></pattern></defs>`;
/** A side in hundredths of a metre (527 → « 5,27 »), as text and as TeX. */
const cm = (c) => decText(c, 2, true);
const cmTex = (c) => decTex(c, 2, true);
/** c² (c in hundredths) against a (m²), compared in whole ten-thousandths of m² — no float decides. PURE. */
export const sideVs = (c, a) => {
  const area = c * c;
  const target = Math.round(a * 10000);
  return area < target ? '<' : area > target ? '>' : '=';
};

function squareBench() {
  const [OX, OY, SIZE] = [46, 344, 324];
  // ONE orthonormal lattice for the fabric and his square: it grows when he lets go past its edge, never under his hand
  const lattice = (v) => latticeOf(Math.max(v.a, (v.c / 100) ** 2), SIZE);
  return {
    tag: 'Tire le coin du carré : son aire suit',
    first: { a: 28, c: 400, tried: [] },
    vars: [
      { id: 'a', before: 'la toile :', after: 'm²', min: 0.5, max: 100, digits: 2, size: 5, hook: 'data-ss-lab-area' },
      {
        id: 'side',
        before: 'un carré de côté',
        after: 'm',
        min: 0,
        max: 15,
        digits: 2,
        size: 5,
        hook: 'data-ss-lab-side',
      },
    ],
    cases: [
      { label: 'la toile de 49 m²', set: { a: 49, c: 600 } },
      { label: 'le piège : la moitié', set: (v) => ({ c: Math.min(1500, Math.round(v.a * 50)) }) },
    ],
    quests: [
      {
        ask: 'Encadre : le plus grand côté entier dont le carré reste sous 28 m².',
        ok: (v) => v.a === 28 && v.c === 500,
      },
      { ask: 'Resserre au dixième : le plus grand côté qui reste sous 28 m².', ok: (v) => v.a === 28 && v.c === 520 },
    ],
    // the side lives in hundredths; his tries on this fabric stay listed
    settle: (v) => {
      const c = v.side === undefined || v.side === v.s0 ? v.c : Math.round(v.side * 100);
      const tried = v.of === v.a ? v.tried : [];
      const s = { ...v, c };
      return {
        c,
        side: c / 100,
        s0: c / 100,
        of: v.a,
        m: lattice(s).M,
        tried: [...tried.filter((t) => t !== c), c].slice(-6),
      };
    },
    view: VIEW,
    drag: {
      c: ([x, y], v, v0) => {
        const unit = SIZE / v0.m;
        const c = clamp(Math.round((Math.max(x - OX, OY - y) / unit) * 10) * 10, 0, Math.min(1500, v0.m * 100));
        return { c, side: c / 100 };
      },
    },
    draw: (v) => {
      const m = v.m ?? lattice(v).M;
      const u = SIZE / m;
      const side = Math.sqrt(v.a) * u;
      const c = (v.c / 100) * u;
      const area = v.c * v.c; // in ten-thousandths of m²
      const cmp = sideVs(v.c, v.a);
      const r = squareRead(v.a);
      const n = latticeOf(v.a).n;
      let grid = '';
      for (let i = 0; i <= m; i += 1)
        grid += `<line x1="${OX + i * u}" y1="${OY}" x2="${OX + i * u}" y2="${OY - SIZE}" stroke="#e3e9f6" stroke-width="1.5"/><line x1="${OX}" y1="${OY - i * u}" x2="${OX + SIZE}" y2="${OY - i * u}" stroke="#e3e9f6" stroke-width="1.5"/>${i && (m < 9 || i % 2 === 0) ? `${textSvg(OX + i * u, OY + 20, i, { size: 14, cls: 'is-soft' })}${textSvg(OX - 8, OY - i * u + 5, i, { size: 14, anchor: 'end', cls: 'is-soft' })}` : ''}`;
      const box = (k, color) =>
        `<rect x="${OX}" y="${OY - k * u}" width="${k * u}" height="${k * u}" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="8 5"/>`;
      const rows = [...v.tried].sort((p, q) => p - q);
      return {
        formula: `$${cmTex(v.c)}^2 = ${decTex(area, 4, true)} \\; ${cmp} \\; ${frTex(v.a)}$`,
        tone: cmp === '=' ? 'ok' : cmp === '>' ? 'no' : '',
        svg: `${FABRIC}${grid}
          <path d="M ${OX} ${OY - SIZE - 6} V ${OY} H ${OX + SIZE + 6}" fill="none" stroke="#16203d" stroke-width="2.5"/>${textSvg(OX - 8, OY + 20, 0, { size: 14, anchor: 'end', cls: 'is-soft' })}
          <rect x="${OX}" y="${OY - side}" width="${side}" height="${side}" fill="url(#ss-fab)" opacity=".9"/>
          ${r.exact ? '' : `${n ? box(n, AMBER) : ''}${box(n + 1, BLUE)}`}
          <rect x="${OX}" y="${OY - c}" width="${c}" height="${c}" fill="${BLUE}" fill-opacity=".12" stroke="${cmp === '>' ? ORANGE : BLUE}" stroke-width="4"/>
          ${gripSvg('c', OX + c, OY - c, 'xy')}
          ${textSvg(392, 30, `la toile : ${frTxt(v.a)} m²`, { size: 18, anchor: 'start' })}
          ${textSvg(392, 60, r.exact ? `un carré de ${r.side} m la couvre juste` : `entre ${n} × ${n} = ${n * n} et ${n + 1} × ${n + 1} = ${(n + 1) ** 2}`, { size: 16, anchor: 'start', cls: 'is-soft' })}
          ${textSvg(440, 104, 'côté', { size: 15, cls: 'is-soft' })}${textSvg(560, 104, 'son aire', { size: 15, cls: 'is-soft' })}${textSvg(668, 104, 'la toile', { size: 15, cls: 'is-soft' })}
          ${rows
            .map((t, i) => {
              const y = 136 + i * 36;
              const k = sideVs(t, v.a);
              return `<rect x="392" y="${y - 24}" width="318" height="32" rx="8" fill="${t === v.c ? '#e7eeff' : 'none'}"/>${textSvg(440, y, `${cm(t)} m`, { size: 17 })}${textSvg(560, y, decText(t * t, 4, true), { size: 17, cls: k === '=' ? 'is-ok' : k === '<' ? 'is-blue' : 'is-no' })}${textSvg(620, y, k, { size: 17 })}${textSvg(668, y, frTxt(v.a), { size: 17, cls: 'is-soft' })}`;
            })
            .join('')}`,
        lines: [
          cmp === '='
            ? `$${cmTex(v.c)}^2 = ${frTex(v.a)}$ : le côté est exactement $\\sqrt{${frTex(v.a)}} = ${cmTex(v.c)}$ m.`
            : `Un carré de ${cm(v.c)} m couvre ${decText(area, 4, true)} m² : ${cmp === '<' ? 'pas toute la toile, son côté est plus petit' : 'plus que la toile, son côté est plus grand'} que $\\sqrt{${frTex(v.a)}}$.`,
          // the trap: half the area is not its root
          v.c * 2 === Math.round(v.a * 100) && cmp !== '='
            ? `Le piège : la moitié de ${frTxt(v.a)} n’est pas sa racine, $${cmTex(v.c)}^2 = ${decTex(area, 4, true)}$.`
            : `$${r.tex}$`,
        ],
      };
    },
  };
}

/** The right triangle A (the right angle), P (the mast's top, a m up), Q (the anchor, b m along), and the outward squares on
 * its three sides, in metres from A (y up). PURE. */
export function triangleOf(a, b) {
  const [A, P, Q] = [
    [0, 0],
    [0, a],
    [b, 0],
  ];
  return {
    A,
    P,
    Q,
    onA: [A, P, [-a, a], [-a, 0]],
    onB: [A, Q, [b, -b], [0, -b]],
    onC: [P, Q, [b + a, b], [a, a + b]],
  };
}

/** Where the tiles bench draws the triangle of sides a, b: `k` px per metre, A at (ox, oy), the whole figure (x from −a
 * to a + b, y from −b to a + b) centred in the room `[W, H]`. PURE. */
export function placeOf(a, b, [W, H] = [436, 352]) {
  const k = Math.min(W / (2 * a + b), H / (a + 2 * b), 34);
  return { k, ox: 4 + (W - (2 * a + b) * k) / 2 + a * k, oy: 8 + (H - (a + 2 * b) * k) / 2 + (a + b) * k };
}

function tilesBench() {
  return {
    tag: 'Tire le mât et l’ancrage : les carreaux suivent',
    first: { a: 6, b: 3, sum: false },
    vars: [
      { id: 'a', before: 'le mât :', after: 'm', min: 1, max: 12, size: 2, hook: 'data-ss-lab-a' },
      { id: 'b', before: 'l’ancrage :', after: 'm', min: 1, max: 12, size: 2, hook: 'data-ss-lab-b' },
    ],
    cases: [
      { label: '3 et 4', set: { a: 3, b: 4, sum: false } },
      { label: 'le piège : $a + b$', set: { sum: true } },
    ],
    quests: [
      { ask: 'Règle le triangle pour que le hauban mesure exactement 5 m.', ok: (v) => v.a * v.a + v.b * v.b === 25 },
      {
        ask: 'Trouve un autre triangle dont le hauban tombe juste.',
        ok: (v) => isSquare(v.a * v.a + v.b * v.b) && v.a * v.a + v.b * v.b !== 25,
      },
    ],
    view: VIEW,
    // his hand read on the scale he took it at; the figure refits its room as it grows
    drag: {
      a: ([, y], v, v0) => {
        const { k, oy } = placeOf(v0.a, v0.b);
        return { a: clamp(Math.round((oy - y) / k), 1, 12), sum: false };
      },
      b: ([x], v, v0) => {
        const { k, ox } = placeOf(v0.a, v0.b);
        return { b: clamp(Math.round((x - ox) / k), 1, 12), sum: false };
      },
    },
    draw: (v) => {
      const { k, ox, oy } = placeOf(v.a, v.b);
      const T3 = triangleOf(v.a, v.b);
      const at = ([x, y]) => [ox + x * k, oy - y * k];
      const pts = (q) => q.map((p) => at(p).join(',')).join(' ');
      const s = v.a * v.a + v.b * v.b;
      const c = Math.sqrt(s);
      const r = tilesRead(v.a, v.b);
      const grid = (q, n, id) => {
        // the metre tiles of a square, along its own sides
        const [p0, p1, , p3] = q.map(at);
        const [ux, uy] = [(p1[0] - p0[0]) / n, (p1[1] - p0[1]) / n];
        const [wx, wy] = [(p3[0] - p0[0]) / n, (p3[1] - p0[1]) / n];
        let g = '';
        for (let i = 1; i < Math.ceil(n); i += 1)
          g += `<line x1="${p0[0] + ux * i}" y1="${p0[1] + uy * i}" x2="${p0[0] + ux * i + wx * n}" y2="${p0[1] + uy * i + wy * n}"/><line x1="${p0[0] + wx * i}" y1="${p0[1] + wy * i}" x2="${p0[0] + wx * i + ux * n}" y2="${p0[1] + wy * i + uy * n}"/>`;
        return `<clipPath id="ss-cl-${id}"><polygon points="${pts(q)}"/></clipPath><g clip-path="url(#ss-cl-${id})" stroke="#fff" stroke-width="1.5">${g}</g>`;
      };
      const label = (q, t, cls) => {
        const [p0, , p2] = q.map(at);
        return textSvg((p0[0] + p2[0]) / 2, (p0[1] + p2[1]) / 2 + 7, t, { size: 20, cls });
      };
      const [A, P, Q] = [T3.A, T3.P, T3.Q].map(at);
      const whole = isSquare(s);
      return {
        formula: `$${r.tex}$`,
        tone: whole ? 'ok' : '',
        svg: `<polygon points="${pts(T3.onA)}" fill="#cfdcff" stroke="${BLUE}" stroke-width="2.5"/>${grid(T3.onA, v.a, 'a')}
          <polygon points="${pts(T3.onB)}" fill="#cfdcff" stroke="${BLUE}" stroke-width="2.5"/>${grid(T3.onB, v.b, 'b')}
          <polygon points="${pts(T3.onC)}" fill="#c4ecec" stroke="${TEAL}" stroke-width="2.5"/>${grid(T3.onC, c, 'c')}
          <polygon points="${pts([T3.A, T3.P, T3.Q])}" fill="#fff" stroke="#16203d" stroke-width="3"/>
          <path d="M ${A[0]} ${A[1] - 14} h 14 v 14" fill="none" stroke="#16203d" stroke-width="2"/>
          ${label(T3.onA, v.a * v.a, 'is-blue')}${label(T3.onB, v.b * v.b, 'is-blue')}${label(T3.onC, s, '')}
          ${v.sum ? `<line x1="${P[0]}" y1="${P[1]}" x2="${P[0] + ((Q[0] - P[0]) / c) * (v.a + v.b)}" y2="${P[1] + ((Q[1] - P[1]) / c) * (v.a + v.b)}" stroke="${ORANGE}" stroke-width="5" stroke-dasharray="9 6" stroke-linecap="round"/>` : ''}
          ${gripSvg('a', P[0], P[1], 'y')}${gripSvg('b', Q[0], Q[1], 'x')}
          ${textSvg(470, 60, `le mât : ${v.a} m`, { size: 17, anchor: 'start' })}${textSvg(470, 88, `l’ancrage : ${v.b} m`, { size: 17, anchor: 'start' })}
          ${textSvg(470, 140, `${v.a * v.a} + ${v.b * v.b} = ${s} carreaux`, { size: 18, anchor: 'start', cls: 'is-blue' })}
          ${textSvg(470, 180, `le hauban : ${whole ? `${isqrt(s)} m` : `√${s} ≈ ${decText(roundedOf(s, 2), 2)} m`}`, { size: 18, anchor: 'start', cls: whole ? 'is-ok' : '' })}
          ${v.sum ? `${textSvg(470, 230, `${v.a} + ${v.b} = ${v.a + v.b} m : trop long`, { size: 17, anchor: 'start', cls: 'is-no' })}${textSvg(470, 256, `(${v.a + v.b} × ${v.a + v.b} = ${(v.a + v.b) ** 2} carreaux)`, { size: 16, anchor: 'start', cls: 'is-no' })}` : ''}`,
        lines: [
          `Les carreaux des deux petits carrés remplissent le grand : $${v.a}^2 + ${v.b}^2 = ${s}$.`,
          v.sum
            ? `Le piège : $${v.a} + ${v.b} = ${v.a + v.b}$, ce sont les longueurs ajoutées, pas les carrés.`
            : `Puis la racine carrée : le hauban mesure $\\sqrt{${s}}${whole ? ` = ${isqrt(s)}` : ` \\approx ${decTex(roundedOf(s, 2), 2)}`}$ m.`,
        ],
      };
    },
  };
}

/** The digit that follows the precision p in √n — the one that decides the rounding (PURE). */
export const nextDigit = (n, p) => flooredOf(n, p + 1) % 10;
const PLACES = ['à l’unité', 'au dixième', 'au centième'];

function rulerBench() {
  const [X0, W, ROW] = [112, 496, 104];
  return {
    tag: 'Pose la lame sur un bout de la règle',
    first: { n: 45, p: 1, up: false },
    vars: [{ id: 'n', before: 'la calculatrice : la racine de', min: 1, max: 999, size: 3, hook: 'data-ss-lab-n' }],
    cases: [
      { label: '$\\sqrt{30}$ à l’unité', set: { n: 30, p: 0, up: false } },
      { label: 'le piège : couper', set: { n: 46, p: 1, up: false } },
    ],
    quests: [
      { ask: 'Arrondis $\\sqrt{45}$ au centième.', ok: (v) => v.n === 45 && v.p === 2 && v.up },
      { ask: 'Arrondis $\\sqrt{60}$ au dixième.', ok: (v) => v.n === 60 && v.p === 1 && !v.up },
    ],
    view: VIEW,
    drag: { blade: ([x]) => ({ up: x > X0 + W / 2 }) },
    press: { p: (v, p) => ({ p: Number(p) }), end: (v, e) => ({ up: e === '1' }) },
    draw: (v) => {
      const exact = isSquare(v.n);
      const rows = [0, 1, 2].map((p) => {
        const lo = flooredOf(v.n, p);
        return {
          p,
          lo,
          spot: (Math.sqrt(v.n) * 10 ** p - lo) * W,
          next: flooredOf(v.n, p + 1) - 10 * lo,
          y: 34 + p * ROW,
        };
      });
      const mine = rows[v.p];
      const kept = mine.lo + (v.up ? 1 : 0);
      const right = roundedOf(v.n, v.p);
      const near = kept === right;
      const d = nextDigit(v.n, v.p);
      const art = rows
        .map(({ p, lo, spot, next, y }) => {
          const on = p === v.p;
          const ticks = Array.from(
            { length: 11 },
            (_, i) =>
              `<line x1="${X0 + (i * W) / 10}" y1="${y + 8}" x2="${X0 + (i * W) / 10}" y2="${y + (i % 10 ? (i === 5 ? 34 : 22) : 40)}" stroke="#16203d" stroke-width="${i % 10 ? (i === 5 ? 2.5 : 1.5) : 3}"/>`,
          ).join('');
          // the tenth of this ruler where √n lies, opened into the next ruler
          const zoom =
            p < 2 && !exact
              ? `<path d="M ${X0 + (next * W) / 10} ${y + 40} L ${X0} ${y + ROW + 8} M ${X0 + ((next + 1) * W) / 10} ${y + 40} L ${X0 + W} ${y + ROW + 8}" stroke="#b9c3d6" stroke-width="1.5" stroke-dasharray="5 5" fill="none"/>`
              : '';
          const end = (x, val, side, anchor) =>
            `<g ${on ? `data-press="end:${side}"` : ''}>${textSvg(x, y + 32, decText(val, p), { size: 17, anchor, cls: on ? '' : 'is-soft' })}</g>`;
          return `<g data-press="p:${p}"><rect x="${X0 - 104}" y="${y - 4}" width="${W + 208}" height="56" rx="12" fill="${on ? '#fff8e6' : 'none'}" stroke="${on ? AMBER : 'none'}" stroke-width="2"/>
            <rect x="${X0}" y="${y + 8}" width="${W}" height="32" fill="${on ? '#fff' : '#f4f6fb'}" stroke="#c9d3ea"/>${ticks}
            ${end(X0 - 46, lo, 0, 'end')}${end(X0 + W + 46, lo + 1, 1, 'start')}
            ${exact ? '' : `<line x1="${X0 + spot}" y1="${y + 2}" x2="${X0 + spot}" y2="${y + 46}" stroke="${TEAL}" stroke-width="3.5"/>`}</g>${zoom}`;
        })
        .join('');
      const bx = X0 + (v.up ? W : 0);
      return {
        formula: exact
          ? `$${rulerRead(v.n, v.p).tex}$`
          : `$\\sqrt{${v.n}} = ${decTex(flooredOf(v.n, 4), 4)}\\ldots \\approx ${decTex(kept, v.p)}$`,
        tone: exact || near ? 'ok' : 'no',
        svg: `${art}
          ${
            exact
              ? textSvg(360, 350, `${v.n} est un carré : √${v.n} = ${isqrt(v.n)} exactement, rien à arrondir`, {
                  size: 17,
                  cls: 'is-ok',
                })
              : `${gripSvg('blade', bx, mine.y + 24)}${textSvg(bx, mine.y + 76, `ta lame : ${decText(kept, v.p)}`, { size: 16, cls: near ? 'is-ok' : 'is-no' })}
          ${textSvg(clamp(X0 + mine.spot, X0 + 20, X0 + W - 20), mine.y - 8, `√${v.n}`, { size: 15, cls: 'is-blue' })}`
          }`,
        lines: exact
          ? [`$${v.n}$ est le carré de $${isqrt(v.n)}$ : la valeur est exacte.`]
          : [
              `${PLACES[v.p][0].toUpperCase()}${PLACES[v.p].slice(1)}, le chiffre qui suit est ${d} : ${d >= 5 ? 'on monte au bout du dessus' : 'on garde le bout du dessous'}, $\\sqrt{${v.n}} \\approx ${decTex(right, v.p)}$.`,
              near
                ? 'Ta lame est sur le bout le plus proche.'
                : `Ta lame est sur ${decText(kept, v.p)} : c’est ${v.up ? 'monter' : 'couper'}, le bout le plus loin de $\\sqrt{${v.n}}$.`,
            ],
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
/** A bench whose every sentence (tag, cases, challenges, fields, lines) is written with French typography (PURE). */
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

const BENCHES = { square: squareBench, tiles: tilesBench, ruler: rulerBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = (lab = {}) => french({ prefix: 'ss', kind: lab.kind, ...BENCHES[lab.kind](lab) });
/** kit2d's `spec.labOf`: the window's `lab: { kind }` mounted into the fiche's column. */
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
