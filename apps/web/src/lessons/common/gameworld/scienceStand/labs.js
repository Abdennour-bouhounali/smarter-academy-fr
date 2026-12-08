/**
 * « Le stand du club sciences » — the LIVE LABS of the fiche (kit2d's `spec.labOf(box, lab, key)`): beside each window
 * of the lesson, the window's own object to try on any number he TYPES (never reached press by press).
 *   square — the place's own picture (owner, 2026-12-08: « the graph must be updated too »): ONE orthonormal lattice
 *            0 … ⌈√a⌉ + 1 on both axes (GAME_WORLD.md §0 A19), recomputed on each area he types (0,5 to 100); the
 *            square of side √a hatched from the origin, « a m² » in it, the two whole squares n × n and
 *            (n + 1) × (n + 1) around it outlined, their « n × n = n² » in the legend; a perfect square says so. No
 *            curve: the council moved « aire = c² » here, the owner's screenshot removed it.
 *   tiles  — the two sides of the right angle he types: the squares on them, their tiles poured into the third.
 *   ruler  — the number he types and the precision he picks: the ruler zoomed on √n, the blade on the kept value.
 * Pure helpers (`squareRead`, `tilesRead`, `rulerRead`) are tested; the DOM part only paints them.
 */
import { graph } from '../kit2d/graph';
import { typed } from '../kit2d/num';
import { tex } from '../slabYard/engine/tex';
import { decTex, decText, flooredOf, isqrt, isSquare, roundedOf } from '../tunable/root/root';
import { BLUE, TEAL, AMBER, INK } from './places/common';

const PRECISIONS = [
  ['à l’unité', 0],
  ['au dixième', 1],
  ['au centième', 2],
];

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

/** The square lab's frame for the area `a` (kit2d `graph`, its `bounds` inside the 300 × 352 panel, above the legend). */
export const labGraphOf = (a) => {
  const L = latticeOf(a);
  // past 8 m a carreau is under 25 px: a number every 2 m, so « 10 » and « 11 » never touch (the lattice stays 1 m)
  const labelEvery = L.M > 8 ? 2 : 1;
  return graph({
    gx: 40,
    gy: 236,
    unit: L.unit,
    xMax: L.M,
    yMax: L.M,
    step: 1,
    labelEvery,
    xLabel: 'm',
    yLabel: 'm',
    id: '-lab',
  });
};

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

const node = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};

function fieldOf(label, value, id) {
  return node(
    `<label class="ss-lab__field">${tex(label)}<input data-ss-lab="${id}" inputmode="decimal" value="${value}" autocomplete="off" /></label>`,
  );
}
const whole = (input, max) => {
  const v = typed(input.value);
  return v !== null && Number.isInteger(v) && v >= 1 && v <= max ? v : null;
};

function squareLab(box) {
  const f = fieldOf('Aire $a$ (m²)', 28, 'area');
  const svg = node('<svg viewBox="0 0 300 352" class="ss-lab__svg ss-lab__svg--square"></svg>');
  const out = node('<p class="ss-lab__out"></p>');
  box.append(f, svg, out);
  const input = f.querySelector('input');
  const paint = () => {
    const v = typed(input.value);
    const a = v !== null && v >= 0.5 && v <= 100 ? Math.round(v * 100) / 100 : null;
    if (a === null) {
      out.innerHTML = 'Tape une aire de 0,5 à 100 m².';
      return;
    }
    const r = squareRead(a);
    const L = latticeOf(a);
    const n = L.n;
    // the frame: 200 px both ways; its labels stay inside the panel (the y label above the top, the x one below)
    const G = labGraphOf(a);
    const side = Math.sqrt(a) * L.unit;
    const sq = (k, color, data) =>
      `<rect x="${G.px(0)}" y="${G.py(k)}" width="${k * L.unit}" height="${k * L.unit}" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="8 5" data-ss-lab-sq="${data}"/>`;
    const outlines = r.exact ? sq(n, TEAL, 'exact') : `${n ? sq(n, AMBER, 'low') : ''}${sq(n + 1, BLUE, 'high')}`;
    const inside =
      side >= 64
        ? `<text x="${G.px(0) + side / 2}" y="${G.py(0) - side / 2 + 6}" text-anchor="middle" fill="${INK}" font-size="16" font-weight="800">${frTxt(a)} m²</text>`
        : '';
    const legend = (y, color, text, data) =>
      `<path d="M10 ${y - 5}h28" stroke="${color}" stroke-width="3" stroke-dasharray="8 5"/><text x="46" y="${y}" fill="${INK}" font-size="16" font-weight="700" data-ss-lab-legend="${data}">${text}</text>`;
    const fabric = `<rect x="10" y="288" width="28" height="16" fill="url(#ss-lab-fab)" stroke="${AMBER}"/><text x="46" y="302" fill="${INK}" font-size="16" font-weight="700">la toile : ${frTxt(a)} m²</text>`;
    const lines = r.exact
      ? [
          fabric,
          legend(324, TEAL, `${n} × ${n} = ${a} m²`, 'exact'),
          `<text x="10" y="346" fill="${INK}" font-size="16" font-weight="800" data-ss-lab-exact>√${a} = ${n} exactement</text>`,
        ]
      : [
          fabric,
          n ? legend(324, AMBER, `${n} × ${n} = ${n * n} m² : trop petit`, 'low') : '',
          legend(n ? 346 : 324, BLUE, `${n + 1} × ${n + 1} = ${(n + 1) ** 2} m² : trop grand`, 'high'),
        ];
    svg.innerHTML = `<defs><pattern id="ss-lab-fab" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#fde9b8"/><path d="M0 0v12" stroke="#f6cf73" stroke-width="4"/></pattern></defs>
      ${G.svg}<rect x="${G.px(0)}" y="${G.py(0) - side}" width="${side}" height="${side}" fill="url(#ss-lab-fab)" fill-opacity=".8" data-ss-lab-fabric/>
      ${outlines}${inside}${lines.join('')}`;
    out.innerHTML = tex(`$${r.tex}$${r.exact ? ' : exactement.' : ''}`);
  };
  input.addEventListener('input', paint);
  paint();
}

function tilesLab(box) {
  const row = node('<div class="ss-lab__row"></div>');
  const fa = fieldOf('$a$ (m)', 3, 'a');
  const fb = fieldOf('$b$ (m)', 6, 'b');
  row.append(fa, fb);
  const svg = node('<svg viewBox="0 0 340 230" class="ss-lab__svg"></svg>');
  const out = node('<p class="ss-lab__out"></p>');
  box.append(row, svg, out);
  const ia = fa.querySelector('input');
  const ib = fb.querySelector('input');
  const paint = () => {
    const a = whole(ia, 12);
    const b = whole(ib, 12);
    if (a === null || b === null) {
      out.innerHTML = 'Tape deux longueurs entières de 1 à 12.';
      return;
    }
    const r = tilesRead(a, b);
    const k = 10; // one metre, in the drawing; the viewBox then fits the figure, its labels kept >= 12 px
    const A = [0, 0]; // the right angle
    const P = [A[0], A[1] - a * k];
    const Q = [A[0] + b * k, A[1]];
    const dx = Q[0] - P[0];
    const dy = Q[1] - P[1];
    const polys = [
      [A, P, [P[0] - a * k, P[1]], [A[0] - a * k, A[1]]],
      [A, Q, [Q[0], Q[1] + b * k], [A[0], A[1] + b * k]],
      [P, Q, [Q[0] + dy, Q[1] - dx], [P[0] + dy, P[1] - dx]],
    ];
    const xs = polys.flat().map((q) => q[0]);
    const ys = polys.flat().map((q) => q[1]);
    const box = [
      Math.min(...xs) - 8,
      Math.min(...ys) - 8,
      Math.max(...xs) - Math.min(...xs) + 16,
      Math.max(...ys) - Math.min(...ys) + 16,
    ];
    const fs = Math.max(14, (16 * Math.max(box[3], box[2] / 1.6)) / 200); // shown at most 200 px high, 320 wide
    const pts = (q) => q.map((v) => v.join(',')).join(' ');
    const mid = (q) => [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2 + fs / 3];
    const label = (q, n) =>
      `<text x="${mid(q)[0]}" y="${mid(q)[1]}" text-anchor="middle" fill="${INK}" font-size="${fs}" font-weight="800">${n}</text>`;
    svg.setAttribute('viewBox', box.join(' '));
    svg.innerHTML = `<polygon points="${pts(polys[0])}" fill="${BLUE}22" stroke="${BLUE}" stroke-width="${fs / 8}"/>
      <polygon points="${pts(polys[1])}" fill="${BLUE}22" stroke="${BLUE}" stroke-width="${fs / 8}"/>
      <polygon points="${pts(polys[2])}" fill="${TEAL}22" stroke="${TEAL}" stroke-width="${fs / 8}"/>
      <polygon points="${pts([A, P, Q])}" fill="#fff" stroke="${BLUE}" stroke-width="${fs / 5}"/>
      ${label(polys[0], a * a)}${label(polys[1], b * b)}${label(polys[2], r.sq)}`;
    out.innerHTML = tex(`$${r.tex}$`);
  };
  ia.addEventListener('input', paint);
  ib.addEventListener('input', paint);
  paint();
}

function rulerLab(box) {
  const f = fieldOf('Nombre $n$', 45, 'n');
  const dial = node('<div class="ss-lab__dial" role="radiogroup" aria-label="Précision"></div>');
  let p = 1;
  PRECISIONS.forEach(([name, q]) => {
    const b = node(`<button class="ss-lab__pos" data-ss-lab-p="${q}" role="radio">${name}</button>`);
    b.onclick = () => {
      p = q;
      paint();
    };
    dial.appendChild(b);
  });
  const svg = node('<svg viewBox="0 0 340 120" class="ss-lab__svg ss-lab__svg--ruler"></svg>');
  const out = node('<p class="ss-lab__out"></p>');
  box.append(f, dial, svg, out);
  const input = f.querySelector('input');
  function paint() {
    dial
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-checked', String(Number(b.dataset.ssLabP) === p)));
    const n = whole(input, 999);
    if (n === null) {
      out.innerHTML = 'Tape un nombre entier de 1 à 999.';
      svg.innerHTML = '';
      return;
    }
    const r = rulerRead(n, p);
    out.innerHTML = tex(`$${r.tex}$`);
    if (r.exact) {
      svg.innerHTML = `<text x="170" y="64" text-anchor="middle" fill="${INK}" font-size="18" font-weight="800">exact : pas de lame à placer</text>`;
      return;
    }
    // the ruler shows the interval [lo ; lo + 1] (in 10^-p) and its ten sub-graduations around √n
    const lo = flooredOf(n, p);
    const x0 = 30;
    const w = 280;
    const spot = (Math.sqrt(n) * 10 ** p - lo) * w;
    const ticks = Array.from({ length: 11 }, (_, i) => {
      const x = x0 + (i * w) / 10;
      return `<line x1="${x}" y1="40" x2="${x}" y2="${i % 5 ? 52 : 60}" stroke="${INK}" stroke-width="${i % 5 ? 1 : 2}"/>`;
    }).join('');
    const blade = x0 + (r.r > lo ? w : 0);
    svg.innerHTML = `<path d="M${blade} 24 l-8 -14 h16 z" fill="${BLUE}"/>
      <rect x="${x0 - 10}" y="28" width="${w + 20}" height="40" rx="6" fill="#fff8e6" stroke="${AMBER}"/>${ticks}
      <text x="${x0}" y="90" text-anchor="middle" fill="${INK}" font-size="15" font-weight="800">${decText(lo, p)}</text>
      <text x="${x0 + w}" y="90" text-anchor="middle" fill="${INK}" font-size="15" font-weight="800">${decText(lo + 1, p)}</text>
      <line x1="${x0 + spot}" y1="26" x2="${x0 + spot}" y2="96" stroke="${TEAL}" stroke-width="3"/>
      <text x="${x0 + spot}" y="114" text-anchor="middle" fill="${TEAL}" font-size="15" font-weight="800">√${n}</text>`;
  }
  input.addEventListener('input', paint);
  paint();
}

const LABS = { square: squareLab, tiles: tilesLab, ruler: rulerLab };

/** kit2d's `spec.labOf`: the window's `lab: { kind }` mounted into the fiche's column. */
export function labOf(box, lab) {
  const make = LABS[lab?.kind];
  if (!make) return;
  box.innerHTML = '<div class="k2-fiche__labtag">🧪 À toi d’essayer</div>';
  make(box);
}
