/**
 * « En route pour la fête » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`; each window's `lab` in the lesson's `world/story.js` names its kind). Until 2026-12-11
 * the four windows showed the rule alone. `lab.kind`: 'tarif' — he drives the taxi along the road, the ticket lays
 * itself on the ruler of euros: the fee once, a piece per kilometre (and Jade's 7x, the fee at every kilometre, below
 * it); 'cote' — he pulls the corner stake of the dance floor along the line x + L = 5, the floor's width lies on the
 * graph's axis of abscissas, on its scale, and the area climbs, then falls; 'deux' — a guest walks the avenue, which is
 * the graph's axis, under two tariffs: the lower line is the cheaper taxi, the crossing the same price, a parallel
 * line never meets; 'outil' — he moves the hour on the candle's line: the note, the graph and the calculation each say
 * what they give, exact or not, and the formula past 15 h. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { graph } from '../kit2d/graph';
import { fr } from '../kit2d/num';
import { person, taxiSvg } from './art';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const INK = '#16203d';
const ORANGE = '#d9730d';
const GREEN = '#1f9d63';
const RED = '#e5484d';
const GOLD = '#f2b84b';
const GOLD_FILL = '#fff1cc';
const f2 = (n) => Number(n.toFixed(2));
const r2 = (n) => Math.round(n * 100) / 100;
/** A number in LaTeX: comma, a plain minus. */
const t = (n) => fr(r2(n)).replace(',', '{,}').replace('−', '-');
/** A number on the scene: comma, a true minus. */
const s = (n) => fr(r2(n));
/** « ax + b » in LaTeX (2x + 5, 0,5x + 4, x, 35). PURE. */
export function affineOf(a, b) {
  const ax = a === 0 ? '' : a === 1 ? 'x' : `${t(a)}x`;
  if (!ax) return t(b);
  return b === 0 ? ax : `${ax} ${b > 0 ? '+' : '-'} ${t(Math.abs(b))}`;
}
const halo = (svg) =>
  svg.replace('<text ', '<text paint-order="stroke" stroke="#fff" stroke-width="5" stroke-linejoin="round" ');
const card = (x, y, w, h) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#fff" stroke="#cfd8e8" stroke-width="2"/>`;

// ───────────────────────── 'tarif': the fee once, a piece per kilometre ─────────────────────────

/** The taxi's ticket for x km: the pieces laid end to end (PURE). */
export const ticketOf = ({ a, b }, x) => a * x + b;

function tarifBench(lab) {
  const own = { a: lab?.a ?? 2, b: lab?.b ?? 5 };
  const R = { x0: 140, km: 52, eu: 15, road: 172, row: 248 };
  const MAXEU = 35;
  const topX = (v) => (v.a === 0 ? 10 : clamp(Math.floor((MAXEU - v.b) / v.a), 0, 10));
  return {
    tag: 'Conduis le taxi : le ticket se pose',
    first: { a: own.a, b: own.b, x: 3, trap: false },
    vars: [
      { id: 'b', before: 'prise en charge :', after: '€', min: 0, max: MAXEU, size: 3 },
      { id: 'a', before: 'chaque km :', after: '€', min: 0, max: 5, digits: 1, size: 3 },
      { id: 'x', before: 'distance :', after: 'km', min: 0, max: topX, size: 3, hook: 'data-pr-lab-x' },
    ],
    cases: [
      { label: 'tarif de nuit : $3x + 7$', set: { a: 3, b: 7, x: 3, trap: false } },
      { label: 'forfait : $g(x) = 35$', set: { a: 0, b: 35, x: 4, trap: false } },
      {
        label: `le piège : $${t(own.a + own.b)}x$`,
        set: { a: own.a, b: own.b, x: 3, trap: true },
      },
    ],
    quests: [
      { ask: 'Fais une course qui coûte exactement 15 €.', ok: (v) => ticketOf(v, v.x) === 15 },
      { ask: 'Au tarif de nuit $3x + 7$, paie exactement 28 €.', ok: (v) => v.a === 3 && v.b === 7 && v.x === 7 },
    ],
    settle: (v) => ({ x: Math.min(v.x, topX(v)), trap: v.trap && v.a === own.a && v.b === own.b }),
    view: VIEW,
    drag: { x: ([X], v) => ({ x: clamp(Math.round((X - R.x0) / R.km), 0, topX(v)) }) },
    draw: (v) => {
      const { a, b, x } = v;
      const y = ticketOf(v, x);
      const nose = R.x0 + x * R.km;
      // the road: a km every 52 px; the taxi's nose at its kilometre
      let road = `<rect x="0" y="${R.road}" width="720" height="22" fill="#e9edf5"/><line x1="0" y1="${R.road + 11}" x2="720" y2="${R.road + 11}" stroke="#fff" stroke-width="3" stroke-dasharray="14 12"/>`;
      for (let k = 0; k <= 10; k += 1)
        road += `<line x1="${R.x0 + k * R.km}" y1="${R.road + 22}" x2="${R.x0 + k * R.km}" y2="${R.road + 30}" stroke="#8fa0bb" stroke-width="2"/>${textSvg(R.x0 + k * R.km, R.road + 46, `${k}`, { size: 14, cls: 'is-soft' })}`;
      road += textSvg(R.x0 + 10 * R.km + 34, R.road + 46, 'km', { size: 14, anchor: 'start', cls: 'is-soft' });
      const taxi = `<g data-drag="x" style="cursor:grab" transform="translate(${nose - 120} ${R.road + 2})">${taxiSvg(BLUE, '', 120)}</g>`;
      const meter = `${card(nose - 92, 46, 92, 40)}${textSvg(nose - 46, 74, `${s(y)} €`, { size: 22 })}`;
      // the ticket: the fee once (gold), then a piece of a € per km (blue), end to end from 0 on the ruler
      const E = (e) => R.x0 + e * R.eu;
      let row =
        b > 0
          ? `<rect x="${E(0)}" y="${R.row}" width="${b * R.eu}" height="34" rx="4" fill="${GOLD_FILL}" stroke="${GOLD}" stroke-width="2"/>${b * R.eu >= 36 ? textSvg(E(b / 2), R.row + 23, `${s(b)} €`, { size: 14 }) : ''}`
          : '';
      for (let k = 0; k < x && a > 0; k += 1)
        row += `<rect x="${f2(E(b + k * a))}" y="${R.row}" width="${f2(a * R.eu)}" height="34" rx="${a * R.eu >= 12 ? 4 : 1}" fill="#dfe8ff" stroke="${BLUE}" stroke-width="${a * R.eu >= 12 ? 2 : 1}"/>${a * R.eu >= 30 ? textSvg(f2(E(b + (k + 0.5) * a)), R.row + 23, `${s(a)} €`, { size: 14, cls: 'is-blue' }) : ''}`;
      // pieces too narrow to carry their price: one label over the run
      if (a > 0 && x > 0 && a * R.eu < 30)
        row += textSvg(f2(E(b + (a * x) / 2)), R.row - 10, `${x} × ${s(a)} €`, { size: 14, cls: 'is-blue' });
      let ruler = `<line x1="${E(0)}" y1="${R.row + 40}" x2="${E(MAXEU)}" y2="${R.row + 40}" stroke="${INK}" stroke-width="2"/>`;
      for (let e = 0; e <= MAXEU; e += 5)
        ruler += `<line x1="${E(e)}" y1="${R.row + 36}" x2="${E(e)}" y2="${R.row + 46}" stroke="${INK}" stroke-width="2"/>${textSvg(E(e), R.row + 62, `${e}`, { size: 14, cls: 'is-soft' })}`;
      ruler += textSvg(E(MAXEU) + 14, R.row + 62, '€', { size: 14, anchor: 'start', cls: 'is-soft' });
      ruler += textSvg(E(0) - 12, R.row + 23, 'le ticket', { size: 14, anchor: 'end', cls: 'is-soft' });
      // Jade's 7x: the fee counted at every kilometre
      const wrong = (a + b) * x;
      let trap = '';
      if (v.trap) {
        const Y = R.row + 76;
        for (let k = 0; k < x; k += 1) {
          const x0 = E(k * (a + b));
          if (x0 >= E(MAXEU)) break;
          trap += `<rect x="${f2(x0)}" y="${Y}" width="${f2(Math.min((a + b) * R.eu, E(MAXEU) - x0))}" height="30" rx="4" fill="#fff4e8" stroke="${ORANGE}" stroke-width="2" stroke-dasharray="6 4"/>${textSvg(f2(x0 + ((a + b) * R.eu) / 2), Y + 21, `${s(a + b)} €`, { size: 14, cls: 'is-no' })}`;
        }
        trap += textSvg(E(0) - 12, Y + 21, `${s(a + b)}x`, { size: 14, anchor: 'end', cls: 'is-no' });
      }
      return {
        formula: `$f(x) = ${affineOf(a, b)} \\qquad f(${x}) = ${t(a)} \\times ${x} + ${t(b)} = ${t(y)}$`,
        tone: v.trap ? 'no' : '',
        svg: `${road}${taxi}${meter}${gripSvg('x', nose, R.road + 11)}${row}${ruler}${trap}`,
        lines: [
          a === 0
            ? `Un forfait : $g(x) = ${t(b)}$ ne dépend pas de $x$, le ticket est le même à chaque distance.`
            : `Le ticket : ${x} pièce${x > 1 ? 's' : ''} de ${s(a)} € — une par km, $${t(a)}$ multiplie $x$ —, et ${s(b)} € une seule fois.`,
          ...(v.trap
            ? [
                `$${t(a + b)}x$ compte la prise en charge à chaque km : $${t(a + b)} \\times ${x} = ${t(wrong)}$, pas $${t(y)}$.`,
              ]
            : []),
        ],
      };
    },
  };
}

// ───────────────────────── 'cote': a floor of fixed perimeter ─────────────────────────

/** The floor of width x inside a garland of 10 m: its length and its area (PURE). */
export const floorOf = (x) => ({ L: r2(5 - x), A: r2(x * (5 - x)) });

function coteBench() {
  const U = 26;
  const G = graph({
    gx: 100,
    gy: 344,
    unit: U,
    xMax: 5,
    yMax: 7,
    step: 1,
    xLabel: '',
    yLabel: '',
    id: '-lab',
    prefix: 'k2',
  });
  const BASE = 136; // the hedge, the plan's side of width: right above the graph's axis of abscissas, on its scale
  const PX = (x) => G.px(x);
  const PY = (l) => BASE - l * U;
  /** The 10 bulbs of the garland, one a metre, round the floor from its corner on the hedge. */
  const bulbs = (x, L) => {
    const out = [];
    for (let d = 0; d < 10; d += 1) {
      let k = d;
      let p;
      if (k <= x) p = [x - k, 0];
      else if ((k -= x) <= L) p = [0, k];
      else if ((k -= L) <= x) p = [k, L];
      else p = [x, L - (k - x)];
      out.push(
        `<circle cx="${f2(PX(p[0]))}" cy="${f2(PY(p[1]))}" r="5" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>`,
      );
    }
    return out.join('');
  };
  /** The garland unrolled: 10 m on a straight line, cut in x, L, x, L — it is always 10 m long. */
  const garland = (gx, gy, x, L) => {
    const M = 32;
    let out = textSvg(gx, gy - 14, 'la guirlande déroulée :', { size: 14, anchor: 'start', cls: 'is-soft' });
    let at = 0;
    [x, L, x, L].forEach((w, i) => {
      if (w > 0)
        out += `<rect x="${f2(gx + at * M)}" y="${gy}" width="${f2(w * M)}" height="26" fill="${i % 2 ? '#f4f7ff' : '#d6e2ff'}" stroke="${BLUE}" stroke-width="2"/>${w * M >= 44 ? textSvg(f2(gx + (at + w / 2) * M), gy + 18, `${i % 2 ? 'L' : 'x'} = ${s(w)}`, { size: 14, cls: 'is-blue' }) : ''}`;
      at += w;
    });
    for (let d = 0; d < 10; d += 1)
      out += `<circle cx="${gx + d * M + M / 2}" cy="${gy + 40}" r="5" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>`;
    out += `${textSvg(gx, gy + 66, '0', { size: 14, cls: 'is-soft' })}${textSvg(gx + 10 * M, gy + 66, '10 m', { size: 14, cls: 'is-soft' })}`;
    return out;
  };
  return {
    tag: 'Tire le piquet : la guirlande de 10 m reste tendue',
    first: { x: 2, wrong: false },
    vars: [{ id: 'x', before: 'largeur $x =$', after: 'm', min: 0, max: 5, digits: 1, size: 3, hook: 'data-pr-lab-x' }],
    cases: [
      { label: '$x = 4{,}5$', set: { x: 4.5, wrong: false } },
      { label: 'le piège : $L = 10 - x$', set: { x: 2, wrong: true } },
    ],
    quests: [
      { ask: 'Trouve une piste de 4 m².', ok: (v) => floorOf(v.x).A === 4 },
      { ask: 'Trouve la piste la plus grande.', ok: (v) => v.x === 2.5 },
    ],
    view: VIEW,
    drag: { x: ([X]) => ({ x: clamp(Math.round(((X - G.gx) / U) * 2) / 2, 0, 5), wrong: false }) },
    draw: (v) => {
      const { x } = v;
      const { L, A } = floorOf(x);
      // the area's curve, then the floor on the plan above it
      const curve = Array.from({ length: 51 }, (_, i) => {
        const u = i / 10;
        return `${f2(G.px(u))},${f2(G.py(floorOf(u).A))}`;
      }).join(' ');
      const plan = `<line x1="${PX(0) - 20}" y1="${BASE}" x2="${PX(5) + 30}" y2="${BASE}" stroke="#7fb37f" stroke-width="6" stroke-linecap="round"/>
        ${textSvg(PX(0) - 28, BASE + 5, 'la haie', { size: 14, anchor: 'end', cls: 'is-soft' })}
        <line x1="${PX(0)}" y1="${PY(5)}" x2="${PX(5)}" y2="${PY(0)}" stroke="#9fb4ef" stroke-width="2" stroke-dasharray="6 5"/>
        <rect x="${PX(0)}" y="${PY(L)}" width="${f2(x * U)}" height="${f2(L * U)}" fill="#e6ecff" stroke="${BLUE}" stroke-width="3"/>
        ${bulbs(x, L)}
        ${x > 0 ? halo(textSvg(f2(PX(x / 2)), BASE + 20, `${s(x)} m`, { size: 14, cls: 'is-blue' })) : ''}
        ${L > 0 ? halo(textSvg(PX(x) + (L * U < 70 ? 32 : 10), f2(PY(L / 2) + 5), `${s(L)} m`, { size: 14, anchor: 'start', cls: 'is-blue' })) : ''}`;
      const wrong = v.wrong
        ? `<g><line x1="${PX(0)}" y1="${BASE}" x2="${PX(0)}" y2="6" stroke="${ORANGE}" stroke-width="3" stroke-dasharray="7 5"/><line x1="${PX(x)}" y1="${BASE}" x2="${PX(x)}" y2="6" stroke="${ORANGE}" stroke-width="3" stroke-dasharray="7 5"/>
           ${halo(textSvg(PX(x) + 34, 24, `10 − x = ${s(10 - x)} m : sort du jardin`, { size: 14, anchor: 'start', cls: 'is-no' }))}</g>`
        : '';
      const right = 340;
      return {
        formula: `$L(x) = 5 - x = ${t(L)} \\qquad A(x) = x(5 - x) = ${t(x)} \\times ${t(L)} = ${t(A)}$`,
        tone: v.wrong ? 'no' : '',
        svg: `${G.svg}${textSvg(G.px(5) + 24, G.gy + 5, 'largeur (m)', { size: 14, anchor: 'start', cls: 'is-blue' })}${halo(textSvg(G.gx + 8, G.py(7) + 16, 'aire (m²)', { size: 14, anchor: 'start', cls: 'is-blue' }))}
          <polyline points="${curve}" fill="none" stroke="${BLUE}" stroke-width="3"/>
          <line x1="${PX(x)}" y1="${BASE}" x2="${PX(x)}" y2="${G.gy}" stroke="${BLUE}" stroke-width="1.8" stroke-dasharray="5 5"/>
          <circle cx="${PX(x)}" cy="${G.py(A)}" r="11" fill="none" stroke="${BLUE}" stroke-width="3"/><circle cx="${PX(x)}" cy="${G.py(A)}" r="5" fill="${BLUE}"/>
          ${plan}${wrong}${gripSvg('x', PX(x), f2(Math.max(PY(L), 18)), 'xy')}
          ${card(right, 40, 370, 160)}
          ${textSvg(right + 18, 74, `largeur : x = ${s(x)} m`, { size: 18, anchor: 'start' })}
          ${textSvg(right + 18, 106, `longueur : 5 − x = ${s(L)} m`, { size: 18, anchor: 'start' })}
          ${textSvg(right + 18, 138, `aire : ${s(x)} × ${s(L)} = ${s(A)} m²`, { size: 18, anchor: 'start', cls: 'is-blue' })}
          ${textSvg(right + 18, 176, `guirlande : 2 × ${s(x)} + 2 × ${s(L)} = 10 m`, { size: 15, anchor: 'start', cls: 'is-soft' })}
          ${garland(right + 24, 262, x, L)}`,
        lines: [
          'Deux largeurs et deux longueurs font 10 m : $2x + 2L = 10$, donc $L = 5 - x$.',
          x < 2.5
            ? 'En élargissant la piste, l’aire augmente… jusqu’à $x = 2{,}5$.'
            : x === 2.5
              ? 'La piste carrée, $2{,}5$ m sur $2{,}5$ m, est la plus grande : $6{,}25$ m².'
              : 'Plus large n’est pas toujours plus grand : après $x = 2{,}5$, l’aire redescend.',
          ...(v.wrong
            ? ['Avec $L = 10 - x$, la guirlande ferait $2x + 2(10 - x) = 20$ m : elle fait le tour, pas un seul côté.']
            : []),
        ],
      };
    },
  };
}

// ───────────────────────── 'deux': two tariffs on the avenue ─────────────────────────

/** Where two tariffs cost the same: x, or null when the lines are parallel (PURE). */
export const samePrice = (f, g) => (f.a === g.a ? null : (g.b - f.b) / (f.a - g.a));

function deuxBench(lab) {
  const F = { a: lab?.a ?? 0.5, b: lab?.b ?? 4 };
  const G = graph({
    gx: 70,
    gy: 310,
    unit: 22,
    xMax: 13,
    yMax: 13,
    step: 1,
    labelEvery: 2,
    xLabel: '',
    yLabel: 'prix (€)',
    id: '-lab',
    prefix: 'k2',
  });
  const inF = (y) => clamp(y, 0, 13);
  return {
    tag: 'Deux taxis, deux droites',
    first: { x: 3, a: 1, b: 0 },
    vars: [
      { id: 'x', before: 'distance :', after: 'km', min: 0, max: 13, digits: 1, size: 4, hook: 'data-pr-lab-x' },
      { id: 'a', before: 'vert : chaque km', after: '€', min: 0, max: 2, digits: 1, size: 3 },
      { id: 'b', before: 'prise en charge', after: '€', min: 0, max: 10, digits: 1, size: 3 },
    ],
    cases: [
      { label: 'taxi jaune : $0{,}5x + 2$', set: { a: 0.5, b: 2 } },
      { label: 'le piège : « sans prise en charge »', set: { a: 1, b: 0, x: 12 } },
    ],
    quests: [
      {
        ask: 'Amène l’invitée à la distance où les deux taxis coûtent le même prix.',
        ok: (v) => Math.abs(F.a * v.x + F.b - (v.a * v.x + v.b)) < 1e-9,
      },
      {
        ask: 'Règle le taxi vert : le même prix que le rouge à 4 km.',
        ok: (v) => Math.abs(v.a * 4 + v.b - (F.a * 4 + F.b)) < 1e-9 && !(v.a === F.a && v.b === F.b),
      },
    ],
    view: VIEW,
    drag: {
      x: ([X]) => ({ x: clamp(Math.round(((X - G.gx) / G.unit) * 2) / 2, 0, 13) }),
      b: ([, Y]) => ({ b: clamp(Math.round(((G.gy - Y) / G.unit) * 2) / 2, 0, 10) }),
      a: ([, Y], v) => ({ a: clamp(Math.round((((G.gy - Y) / G.unit - v.b) / 10) * 10) / 10, 0, 2) }),
    },
    draw: (v) => {
      const g = { a: v.a, b: v.b };
      const fx = F.a * v.x + F.b;
      const gx = g.a * v.x + g.b;
      const meet = samePrice(F, g);
      const meetShown = meet !== null && meet >= 0 && meet <= 13 && F.a * meet + F.b <= 13;
      const seg = (T, col) => {
        const x1 = T.a === 0 ? 13 : Math.min(13, (13 - T.b) / T.a);
        return T.b > 13
          ? ''
          : `<line x1="${G.px(0)}" y1="${f2(G.py(T.b))}" x2="${f2(G.px(x1))}" y2="${f2(G.py(T.a * x1 + T.b))}" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`;
      };
      const same = Math.abs(fx - gx) < 1e-9;
      const cheaper = same ? null : fx < gx ? 'rouge' : 'vert';
      const pt = (y, col, low) =>
        y > 13
          ? ''
          : `<circle cx="${G.px(v.x)}" cy="${f2(G.py(y))}" r="${low ? 9 : 6}" fill="${col}" stroke="#fff" stroke-width="2"/>`;
      const xa = 10;
      const right = 484;
      // the two tickets as columns beside the graph, on the price axis's scale: each point links to its column level
      const column = (X, y, col, fill, name) => {
        const top = f2(G.py(inF(y)));
        return `${y <= 13 ? `<line x1="${G.px(v.x)}" y1="${top}" x2="${X}" y2="${top}" stroke="${col}" stroke-width="1.5" stroke-dasharray="3 4"/>` : ''}
          <rect x="${X}" y="${top}" width="24" height="${f2(G.gy - top)}" rx="3" fill="${fill}" stroke="${col}" stroke-width="2"/>
          ${y > 13 ? `<path d="M ${X + 2} ${top - 2} L ${X + 12} ${top - 14} L ${X + 22} ${top - 2} z" fill="${col}"/>` : ''}
          ${textSvg(X + 12, G.gy + 22, name, { size: 14, cls: 'is-soft' })}`;
      };
      const columns = `${column(412, fx, RED, '#fde8e8', 'f')}${column(442, gx, GREEN, '#e3f5ec', 'g')}`;
      return {
        formula: `$f(${t(v.x)}) = ${t(fx)} \\qquad g(x) = ${affineOf(g.a, g.b)} \\qquad g(${t(v.x)}) = ${t(gx)}$`,
        tone: same ? 'ok' : '',
        svg: `${G.svg}${textSvg(G.px(13) + 24, G.gy + 5, 'km', { size: 14, anchor: 'start', cls: 'is-blue' })}
          <line x1="${G.px(v.x)}" y1="${G.gy}" x2="${G.px(v.x)}" y2="${f2(G.py(inF(Math.max(fx, gx))))}" stroke="${BLUE}" stroke-width="1.8" stroke-dasharray="5 5"/>
          ${columns}${seg(F, RED)}${seg(g, GREEN)}
          ${meetShown ? `<circle cx="${f2(G.px(meet))}" cy="${f2(G.py(F.a * meet + F.b))}" r="14" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="4 3"/>${halo(textSvg(f2(G.px(meet)), f2(G.py(F.a * meet + F.b) - 20), 'même prix', { size: 14 }))}` : ''}
          ${pt(fx, RED, cheaper === 'rouge' || same)}${pt(gx, GREEN, cheaper === 'vert' || same)}
          ${person(G.px(v.x), G.gy - 2, { shirt: '#c084fc', hat: true, s: 0.42 })}
          ${gripSvg('x', G.px(v.x), G.gy + 38)}${g.b <= 13 ? gripSvg('b', G.gx, f2(G.py(g.b)), 'y') : ''}${gripSvg('a', G.px(xa), f2(G.py(inF(g.a * xa + g.b))), 'y')}
          ${card(right, 24, 228, 74)}${textSvg(right + 16, 54, 'taxi rouge', { size: 15, anchor: 'start', cls: 'is-soft' })}${textSvg(right + 16, 84, `f(${s(v.x)}) = ${s(fx)} €`, { size: 20, anchor: 'start' })}
          <rect x="${right}" y="24" width="8" height="74" rx="4" fill="${RED}"/>
          ${card(right, 110, 228, 74)}${textSvg(right + 16, 140, 'taxi vert', { size: 15, anchor: 'start', cls: 'is-soft' })}${textSvg(right + 16, 170, `g(${s(v.x)}) = ${s(gx)} €`, { size: 20, anchor: 'start' })}
          <rect x="${right}" y="110" width="8" height="74" rx="4" fill="${GREEN}"/>
          ${textSvg(right + 114, 222, same ? 'même prix' : `le ${cheaper} est moins cher`, { size: 18, cls: same ? 'is-ok' : '' })}`,
        lines: [
          same
            ? `À ${s(v.x)} km, les deux taxis coûtent ${s(fx)} € : c’est là que les droites se croisent.`
            : `À ${s(v.x)} km, la droite la plus basse est celle du ${cheaper} : il est moins cher de ${s(Math.abs(fx - gx))} €.`,
          meet === null
            ? `Les deux droites sont parallèles : elles ne se croisent jamais, le ${g.b < F.b ? 'vert' : 'rouge'} reste moins cher de ${s(Math.abs(g.b - F.b))} €.`
            : meet >= 0
              ? `Même prix : $${affineOf(F.a, F.b)} = ${affineOf(g.a, g.b)}$ donne $x = ${t(meet)}$.`
              : 'Ces deux droites ne se croisent pas sur l’avenue : un taxi est moins cher partout.',
          ...(g.b === 0 && meet !== null && meet > 0 && v.x > meet
            ? [`Sans prise en charge, le vert n’est pas toujours moins cher : après ${s(meet)} km, il coûte plus.`]
            : []),
        ],
      };
    },
  };
}

// ───────────────────────── 'outil': the note, the graph, the calculation ─────────────────────────

/** The candle: 12 cm, 0,8 cm lost an hour (PURE). */
export const candleAt = (x) => r2(12 - 0.8 * x);
const NOTE = [0, 5, 10, 15];

function outilBench() {
  const U = 15;
  const O = { x: 92, y: 235 }; // (0 h ; 0 cm)
  const px = (x) => O.x + x * U;
  const py = (y) => O.y - y * U;
  let grid = `<rect x="${px(0)}" y="${py(13)}" width="${20 * U}" height="${17 * U}" fill="#fff" rx="4"/><rect x="${px(0)}" y="${py(0)}" width="${20 * U}" height="${4 * U}" fill="#f1f3f8"/>`;
  for (let x = 1; x <= 20; x += 1)
    grid += `<line x1="${px(x)}" y1="${py(13)}" x2="${px(x)}" y2="${py(-4)}" stroke="#dfe6f5"/>${x % 5 === 0 ? textSvg(px(x), py(-4) + 18, `${x}`, { size: 14, cls: 'is-soft' }) : ''}`;
  for (let y = -4; y <= 13; y += 1)
    grid += `<line x1="${px(0)}" y1="${py(y)}" x2="${px(20)}" y2="${py(y)}" stroke="#dfe6f5"/>${y % 2 === 0 ? textSvg(px(0) - 8, py(y) + 5, s(y), { size: 14, anchor: 'end', cls: 'is-soft' }) : ''}`;
  grid += `<line x1="${px(0)}" y1="${py(0)}" x2="${px(20) + 14}" y2="${py(0)}" stroke="${INK}" stroke-width="2.5"/><line x1="${px(0)}" y1="${py(-4)}" x2="${px(0)}" y2="${py(13) - 14}" stroke="${INK}" stroke-width="2.5"/>
    ${textSvg(px(20) + 18, py(0) + 5, 'h', { size: 14, anchor: 'start', cls: 'is-blue' })}${textSvg(px(0) + 8, py(13) - 4, 'cm', { size: 14, anchor: 'start', cls: 'is-blue' })}`;
  return {
    tag: 'Déplace l’heure sur la droite de la bougie',
    first: { x: 4 },
    vars: [{ id: 'x', before: 'au bout de', after: 'h', min: 0, max: 20, digits: 1, size: 4, hook: 'data-pr-lab-x' }],
    cases: [
      { label: '10 h', set: { x: 10 } },
      { label: '3 h', set: { x: 3 } },
      { label: 'le piège : 20 h', set: { x: 20 } },
    ],
    quests: [
      { ask: 'Trouve exactement quand la bougie mesure 6,4 cm.', ok: (v) => v.x === 7 },
      { ask: 'Trouve quand la bougie s’éteint.', ok: (v) => v.x === 15 },
    ],
    view: VIEW,
    drag: { x: ([X]) => ({ x: clamp(Math.round(((X - O.x) / U) * 2) / 2, 0, 20) }) },
    draw: (v) => {
      const { x } = v;
      const h = candleAt(x);
      const inNote = NOTE.includes(x);
      const onCorner = Number.isInteger(x) && Number.isInteger(h);
      const out = h < 0;
      const read = Math.round(h * 2) / 2;
      const wax = Math.max(0, h);
      const CX = 40;
      const candle = `<rect x="${CX - 11}" y="${py(wax)}" width="22" height="${f2(wax * U)}" rx="3" fill="#fff6e0" stroke="${GOLD}" stroke-width="2"/>
        ${out || h === 0 ? '' : `<path d="M ${CX} ${f2(py(wax) - 22)} q 8 10 0 18 q -8 -8 0 -18 z" fill="#ffb020" stroke="${ORANGE}" stroke-width="1.5"/>`}
        <rect x="${CX - 18}" y="${py(0)}" width="36" height="6" rx="2" fill="#c9d2e4"/>`;
      const P = [px(x), py(h)];
      const tools = [
        [
          'la note de Léa',
          inNote ? `${s(x)} h → ${s(h)} cm, exact` : `${s(x)} h n’y est pas`,
          inNote ? 'is-ok' : 'is-soft',
        ],
        [
          'le graphique',
          out
            ? 'sous l’axe : bougie éteinte'
            : onCorner
              ? `sur un coin : ${s(h)} cm, exact`
              : `environ ${s(read)} cm, approché`,
          onCorner && !out ? 'is-ok' : 'is-no',
        ],
        ['le calcul', `12 − 0,8 × ${s(x)} = ${s(h)} cm`, out ? 'is-no' : 'is-ok'],
      ];
      const right = 446;
      return {
        formula: `$h(x) = 12 - 0{,}8x \\qquad h(${t(x)}) = 12 - 0{,}8 \\times ${t(x)} = ${t(h)}$`,
        tone: out ? 'no' : '',
        svg: `${grid}
          <line x1="${px(0)}" y1="${py(12)}" x2="${px(15)}" y2="${py(0)}" stroke="${BLUE}" stroke-width="3.5"/>
          <line x1="${px(15)}" y1="${py(0)}" x2="${px(20)}" y2="${py(-4)}" stroke="${BLUE}" stroke-width="3" stroke-dasharray="6 5"/>
          ${NOTE.map((n) => `<circle cx="${px(n)}" cy="${py(candleAt(n))}" r="4" fill="${BLUE}"/>`).join('')}
          ${candle}
          <line x1="${CX + 12}" y1="${f2(P[1])}" x2="${f2(P[0])}" y2="${f2(P[1])}" stroke="${out ? ORANGE : GOLD}" stroke-width="2.5" stroke-dasharray="6 4"/>
          <line x1="${f2(P[0])}" y1="${f2(P[1])}" x2="${f2(P[0])}" y2="${py(-4)}" stroke="${BLUE}" stroke-width="1.8" stroke-dasharray="5 5"/>
          <circle cx="${f2(P[0])}" cy="${f2(P[1])}" r="11" fill="none" stroke="${out ? ORANGE : BLUE}" stroke-width="3"/><circle cx="${f2(P[0])}" cy="${f2(P[1])}" r="5" fill="${out ? ORANGE : BLUE}"/>
          ${gripSvg('x', f2(P[0]), py(-4) + 44)}
          ${tools
            .map(
              ([name, said, cls], i) =>
                `${card(right, 14 + i * 92, 266, 80)}${textSvg(right + 16, 42 + i * 92, name, { size: 15, anchor: 'start', cls: 'is-soft' })}${textSvg(right + 16, 72 + i * 92, said, { size: 16, anchor: 'start', cls })}`,
            )
            .join('')}`,
        lines: out
          ? [
              `La formule dit $h(${t(x)}) = ${t(h)}$ cm : impossible, la bougie s’est éteinte à 15 h.`,
              'Une formule ne vaut que là où la situation existe : ici, de 0 à 15 h.',
            ]
          : [
              inNote
                ? `La note de Léa donne déjà la valeur : $h(${t(x)}) = ${t(h)}$.`
                : onCorner
                  ? `Le point est sur un coin du quadrillage : le graphique donne $${t(h)}$ cm exactement.`
                  : `Entre deux lignes, le graphique ne donne qu’une valeur approchée ; le calcul donne $h(${t(x)}) = ${t(h)}$ exactement.`,
            ],
      };
    },
  };
}

const BENCHES = { tarif: tarifBench, cote: coteBench, deux: deuxBench, outil: outilBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = (lab = {}) => {
  const kind = BENCHES[lab.kind] ? lab.kind : 'tarif';
  return { prefix: 'pr', kind, ...BENCHES[kind](lab) };
};
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
