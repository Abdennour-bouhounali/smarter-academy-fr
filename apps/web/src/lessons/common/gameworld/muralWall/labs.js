/**
 * « La fresque du préau » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): a wall of tiles, some painted, tried with the window's method by hand. The window's `lab`
 * carries its kind (`{ kind, first: [top, bottom] }`, the story's):
 *   'strike' — the two decompositions as prime cards: a card above, the same card below, the pair is struck; the wall
 *              above keeps its paint while its tiles grow (the trap: Tim's wall, the same number taken from both);
 *   'stays'  — the stencils pressed onto the wall: each says whether it regroups the painted tiles AND the whole wall;
 *   'pgcd'   — the adjustable stencil: its size slides along a rule, one press divides; the fraction shrinks, the part
 *              stays (the trap: a common divisor that is not the greatest needs a second press);
 *   'result' — two teams on one wall: the same denominator, the two parts added, the result regrouped (the trap: the
 *              tops and the bottoms added, a wall whose paint stops before).
 * A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { BLUE, fracTex, gcd, primeFactors, productTex, reduce, texN, txtN } from './field';

/** What the boxes of a wall may be given: whole numbers from 1 to 9 999. */
export const LAB_RANGE = [1, 9999];
const NB = '\u00a0';

/** The indexes struck in the two decompositions: each common prime, as many times as it is in both (PURE). */
export function struckPairs(top, bottom) {
  const t = [];
  const b = [];
  top.forEach((p, i) => {
    const j = bottom.findIndex((q, jj) => q === p && !b.includes(jj));
    if (j < 0) return;
    t.push(i);
    b.push(j);
  });
  return [t, b];
}

/** A number's decomposition as KaTeX (1 and a prime are themselves); `struck`: the indexes crossed out. */
const dec = (n, struck = []) => (n === 1 ? '1' : productTex(primeFactors(n), struck));

/** What the bench writes for a fraction, the window's method in full (PURE). */
export function labLines(lab, [a, b]) {
  const g = gcd(a, b);
  const [p, q] = reduce(a, b);
  const F = fracTex(a, b);
  if (lab.kind === 'stays') {
    const head = `$${texN(a)} = ${dec(a)}$ et $${texN(b)} = ${dec(b)}$`;
    return g === 1
      ? [head, `Aucun facteur commun${NB}: ${txtN(a)} sur ${txtN(b)} est irréductible.`]
      : [head, `PGCD ${txtN(g)}${NB}: ${txtN(a)} sur ${txtN(b)} n’est pas irréductible.`];
  }
  if (lab.kind === 'strike') {
    const [t, u] = struckPairs(primeFactors(a), primeFactors(b));
    return [`$${F} = \\dfrac{${dec(a, t)}}{${dec(b, u)}}$`, `$${F} = ${fracTex(p, q)}$`];
  }
  const head =
    lab.kind === 'pgcd'
      ? `$\\text{PGCD}(${texN(b)} ; ${texN(a)}) = ${texN(g)}$`
      : g === 1
        ? 'Ce résultat est déjà irréductible.'
        : `Le résultat se simplifie par ${txtN(g)}.`;
  return [head, `$${F} = \\dfrac{${texN(a)} \\div ${texN(g)}}{${texN(b)} \\div ${texN(g)}} = ${fracTex(p, q)}$`];
}

// ───────────────────────── the wall, drawn as one band ─────────────────────────

const VIEW = [720, 370];
const C = { paint: '#8fb0fb', clara: '#f6c08f', bg: '#fdfcf9', joint: '#5b7fe0', group: '#1d3a9e', no: '#d9730d' };
const plural = (n, one, many) => `${txtN(n)} ${n > 1 ? many : one}`;
const tiles = (n) => plural(n, 'carreau', 'carreaux');
const painted = (k) => plural(k, 'peint', 'peints');

/**
 * A wall of n tiles in one band; `segs`: the painted runs from the left, [{ k, color }]; `group`: a stencil's size, its
 * groups drawn thick; `odd`: [from, to] tiles outlined (a group half painted, a group not full). PURE.
 */
function bandSvg({ x, y, w, h, n, segs = [], group = 0, odd = [], press = '' }) {
  const u = w / n;
  let out = `<g${press ? ` data-press="${press}"` : ''}><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.bg}"/>`;
  let from = 0;
  for (const s of segs) {
    const k = Math.min(s.k, n - from);
    if (k > 0)
      out += `<rect x="${(x + from * u).toFixed(1)}" y="${y}" width="${(k * u).toFixed(1)}" height="${h}" fill="${s.color}"/>`;
    from += Math.max(0, k);
  }
  if (n <= 160)
    for (let i = 1; i < n; i += 1)
      out += `<path d="M${(x + i * u).toFixed(1)} ${y}V${y + h}" stroke="${C.joint}" stroke-width="${n > 60 ? 0.8 : 1.4}" opacity="0.7"/>`;
  if (group > 1 && n / group <= 160)
    for (let i = group; i < n; i += group)
      out += `<path d="M${(x + i * u).toFixed(1)} ${y - 4}V${y + h + 4}" stroke="${C.group}" stroke-width="3.5"/>`;
  for (const [a, b] of odd)
    out += `<rect x="${(x + a * u + 2).toFixed(1)}" y="${y + 3}" width="${Math.max(3, (b - a) * u - 4).toFixed(1)}" height="${h - 6}" fill="rgba(217,115,13,0.16)" stroke="${C.no}" stroke-width="3" stroke-dasharray="7 4" rx="4"/>`;
  return `${out}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${BLUE}" stroke-width="3"/></g>`;
}
/** Where the paint of k tiles out of n ends, on a band. */
const endOf = (x, w, n, k) => x + (w * Math.min(k, n)) / n;
/** A dashed line: where the true paint stops. */
const endLine = (x, y1, y2) =>
  `<path d="M${x.toFixed(1)} ${y1}V${y2}" stroke="#e0405e" stroke-width="3" stroke-dasharray="8 6"/>`;
/** A fraction drawn in the scene: its top, a bar, its bottom. */
const fracSvg = (x, y, p, q, cls = '') =>
  `${textSvg(x, y, txtN(p), { size: 20, cls })}<path d="M${x - 26} ${y + 8}H${x + 26}" stroke="#16203d" stroke-width="2"/>${textSvg(x, y + 30, txtN(q), { size: 20, cls })}`;

/** His wall: « un mur : [a] carreaux peints sur [b] » — the painted ones first, never more than the wall. */
const WALL_VARS = [
  { id: 'a', before: 'un mur :', after: 'carreaux peints', min: 1, max: (v) => v.b, size: 4, hook: 'data-mw-lab-x' },
  { id: 'b', before: 'sur', min: 1, max: LAB_RANGE[1], size: 4, hook: 'data-mw-lab-y' },
];

// ───────────────────────── 'strike': the prime cards ─────────────────────────

/** The fraction once the struck pairs are gone: [top, bottom] (PURE). */
export const leftAfter = (a, b, pt, pb) => {
  const keep = (xs, s) => xs.filter((_, i) => !s.includes(i)).reduce((m, p) => m * p, 1);
  return [keep(primeFactors(a), pt), keep(primeFactors(b), pb)];
};
/** The pairs still to strike (PURE). */
export const pairsLeft = (a, b, pt, pb) => {
  const below = primeFactors(b).filter((_, i) => !pb.includes(i));
  return primeFactors(a).filter((p, i) => {
    if (pt.includes(i)) return false;
    const j = below.indexOf(p);
    if (j >= 0) below.splice(j, 1);
    return j >= 0;
  }).length;
};

function strikeBench(a, b) {
  const CARD = { x0: 100, h: 56 };
  const rowsAt = (v) => (v.k > 0 && v.k < v.a ? { top: 196, bottom: 282 } : { top: 168, bottom: 262 });
  const fresh = { pt: [], pb: [], sel: null, no: null, k: 0 };
  const cw = (v) => Math.min(58, 600 / Math.max(1, primeFactors(v.a).length, primeFactors(v.b).length) - 6);
  const card = (v, row, i, p) => {
    const w = cw(v);
    const x = CARD.x0 + i * (w + 6);
    const y = rowsAt(v)[row === 't' ? 'top' : 'bottom'];
    const struck = (row === 't' ? v.pt : v.pb).includes(i);
    const sel = v.sel === `${row}${i}`;
    const no = v.no && v.no[row === 't' ? 0 : 1] === i;
    const fill = sel ? '#dbe5fd' : no ? '#fff0e0' : '#fff';
    const stroke = no ? C.no : BLUE;
    return `<g data-press="card:${row}${i}" opacity="${struck ? 0.5 : 1}"><rect x="${x}" y="${y}" width="${w}" height="${CARD.h}" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="${sel || no ? 4 : 2}"/>${textSvg(x + w / 2, y + 36, txtN(p), { size: Math.min(22, w * 0.42), cls: 'is-blue' })}${struck ? `<path d="M${x + 6} ${y + CARD.h - 6}L${x + w - 6} ${y + 6}" stroke="#e0405e" stroke-width="4" stroke-linecap="round"/>` : ''}</g>`;
  };
  const row = (v, r) => {
    const n = r === 't' ? v.a : v.b;
    const y = rowsAt(v)[r === 't' ? 'top' : 'bottom'];
    const fs = primeFactors(n);
    return `${textSvg(CARD.x0 - 12, y + 34, `${txtN(n)} =`, { size: 19, anchor: 'end' })}${fs.length ? fs.map((p, i) => card(v, r, i, p)).join('') : textSvg(CARD.x0, y + 34, '1, sans facteur premier', { size: 17, anchor: 'start', cls: 'is-soft' })}`;
  };
  return {
    tag: 'Barre un facteur en haut et en bas',
    first: { a, b, ...fresh },
    vars: WALL_VARS,
    cases: [
      { label: '84 sur 126', set: { a: 84, b: 126, ...fresh } },
      { label: 'le piège : retirer 4', set: { a: 24, b: 42, ...fresh, k: 4, of: '24-42' } },
      { label: '↺ tout rendre', set: { ...fresh } },
    ],
    quests: [
      { ask: 'Barre une paire de facteurs : la part peinte ne bouge pas.', ok: (v) => v.pt.length > 0 },
      {
        ask: 'Barre tout ce qui peut l’être : la fraction devient irréductible.',
        ok: (v) => v.pt.length > 0 && pairsLeft(v.a, v.b, v.pt, v.pb) === 0,
      },
    ],
    settle: (v) => (v.of === `${v.a}-${v.b}` ? {} : { ...fresh, of: `${v.a}-${v.b}` }),
    view: VIEW,
    press: {
      card: (v, arg) => {
        const r = arg[0];
        const i = Number(arg.slice(1));
        const mine = r === 't' ? v.pt : v.pb;
        if (mine.includes(i)) {
          // a struck card pressed again: its pair comes back
          const at = mine.indexOf(i);
          return { pt: v.pt.filter((_, j) => j !== at), pb: v.pb.filter((_, j) => j !== at), sel: null, no: null };
        }
        if (!v.sel || v.sel[0] === r) return { sel: `${r}${i}`, no: null };
        const [ti, bi] = r === 't' ? [i, Number(v.sel.slice(1))] : [Number(v.sel.slice(1)), i];
        if (primeFactors(v.a)[ti] === primeFactors(v.b)[bi])
          return { pt: [...v.pt, ti], pb: [...v.pb, bi], sel: null, no: null };
        return { sel: null, no: [ti, bi] };
      },
    },
    draw: (v) => {
      const [p, q] = leftAfter(v.a, v.b, v.pt, v.pb);
      const done = v.pt.length > 0 && pairsLeft(v.a, v.b, v.pt, v.pb) === 0;
      const F = fracTex(v.a, v.b);
      const trap = v.k > 0 && v.k < v.a;
      const band = { x: 20, y: 34, w: 680, h: trap ? 64 : 104 };
      const tim = { x: 20, y: 116, w: 680, h: 40 };
      const xEnd = endOf(band.x, band.w, v.b, v.a);
      const fa = primeFactors(v.a);
      const fb = primeFactors(v.b);
      let lines;
      if (v.no) lines = [`Un ${fa[v.no[0]]} en haut et un ${fb[v.no[1]]} en bas${NB}: ce n’est pas le même facteur.`];
      else if (v.sel)
        lines = [`Choisis un ${txtN((v.sel[0] === 't' ? fa : fb)[Number(v.sel.slice(1))])} dans l’autre ligne.`];
      else if (done)
        lines = [
          `Il reste ${txtN(p)} sur ${txtN(q)}${NB}: la même part du mur, en plus grands carreaux.`,
          'Plus aucun facteur commun : la fraction est irréductible.',
        ];
      else if (v.pt.length) lines = [`Il reste ${txtN(p)} sur ${txtN(q)}${NB}: la peinture s’arrête au même endroit.`];
      else if (!fa.length || !fb.length || pairsLeft(v.a, v.b, [], []) === 0)
        lines = [`${txtN(v.a)} et ${txtN(v.b)} n’ont aucun facteur premier commun${NB}: rien à barrer.`];
      else lines = ['Choisis un facteur en haut, puis le même en bas.'];
      if (trap)
        lines = [
          `En retirant ${txtN(v.k)} en haut et en bas${NB}: ${txtN(v.a - v.k)} sur ${txtN(v.b - v.k)}.`,
          'La peinture de ce mur s’arrête avant la ligne : la part a changé.',
          ...lines,
        ];
      return {
        formula: v.pt.length
          ? `$${F} = \\dfrac{${dec(v.a, v.pt)}}{${dec(v.b, v.pb)}} = ${fracTex(p, q)}$`
          : `$${F} = \\dfrac{${dec(v.a)}}{${dec(v.b)}}$`,
        tone: v.no || trap ? 'no' : done ? 'ok' : '',
        svg: `${textSvg(20, 24, `le mur${NB}: ${tiles(q)}, dont ${painted(p)}`, { size: 17, anchor: 'start' })}
          ${bandSvg({ ...band, n: q, segs: [{ k: p, color: C.paint }] })}
          ${trap ? `${bandSvg({ ...tim, n: v.b - v.k, segs: [{ k: v.a - v.k, color: C.paint }] })}${textSvg(20, 176, `le mur de Tim${NB}: ${txtN(v.a - v.k)} sur ${txtN(v.b - v.k)}`, { size: 16, anchor: 'start', cls: 'is-no' })}${endLine(xEnd, 28, tim.y + tim.h + 6)}` : ''}
          ${row(v, 't')}<path d="M${CARD.x0 - 4} ${rowsAt(v).top + CARD.h + 15}H700" stroke="#16203d" stroke-width="2.5"/>${row(v, 'b')}`,
        lines,
      };
    },
  };
}

// ───────────────────────── 'stays': the stencils ─────────────────────────

/** The stencils on the bench: the primes of both numbers, then 2, 3, 5, 7 — eight at most, in order (PURE). */
export function rackOf(a, b) {
  const own = [...new Set([...primeFactors(a), ...primeFactors(b)])];
  const fill = [2, 3, 5, 7].filter((p) => !own.includes(p));
  return [...own, ...fill].slice(0, 8).sort((x, y) => x - y);
}
/** What a stencil of p tiles does on a wall of b tiles, a painted: the groups half painted or not full (PURE). */
export function misfitOf(a, b, p) {
  const odd = [];
  if (a % p && a < b) odd.push([a - (a % p), Math.min(b, a - (a % p) + p)]);
  if (b % p) odd.push([b - (b % p), b]);
  return { paint: a % p === 0, whole: b % p === 0, odd };
}

function staysBench(a, b) {
  const band = { x: 20, y: 128, w: 680, h: 118 };
  const proven = (v) => v.a > 1 && gcd(v.a, v.b) === 1 && primeFactors(v.a).every((p) => v.tried.includes(p));
  return {
    tag: 'Appuie sur un pochoir',
    first: { a, b, tried: [], last: 0 },
    vars: WALL_VARS,
    cases: [
      { label: 'le piège : 20 sur 33', set: { a: 20, b: 33, tried: [], last: 0, of: '20-33' } },
      { label: '7 sur 21', set: { a: 7, b: 21 } },
      { label: '21 sur 35', set: { a: 21, b: 35 } },
    ],
    quests: [
      { ask: 'Essaie les pochoirs des facteurs du haut : aucun ne regroupe le mur ?', ok: proven },
      {
        ask: 'Trouve un mur qui se regroupe encore, et le pochoir qui le montre.',
        ok: (v) => v.last > 1 && v.a % v.last === 0 && v.b % v.last === 0,
      },
    ],
    settle: (v) => (v.of === `${v.a}-${v.b}` ? {} : { tried: [], last: 0, of: `${v.a}-${v.b}` }),
    view: VIEW,
    press: {
      st: (v, p) => {
        const s = Number(p);
        return { last: s, tried: v.tried.includes(s) ? v.tried : [...v.tried, s] };
      },
    },
    draw: (v) => {
      const rack = rackOf(v.a, v.b);
      const s = v.last;
      const fit = s ? misfitOf(v.a, v.b, s) : null;
      const stencil = (p, i) => {
        const x = 20 + i * 86;
        const t = v.tried.includes(p);
        const ok = v.a % p === 0 && v.b % p === 0;
        const now = p === s;
        // its holes, as on the world's rack: p small windows in two rows (a large stencil shows no holes)
        const cols = Math.ceil(p / 2);
        const hw = p <= 13 ? Math.min(9, 34 / cols - 2) : 0;
        const holes = hw
          ? Array.from(
              { length: p },
              (_, j) =>
                `<rect x="${(x + 38 + (j % cols) * (hw + 2)).toFixed(1)}" y="${18 + Math.floor(j / cols) * 14}" width="${hw.toFixed(1)}" height="11" rx="2" fill="#e8eefc" stroke="${BLUE}" stroke-width="1"/>`,
            ).join('')
          : '';
        return `<g data-press="st:${p}"><rect x="${x}" y="10" width="78" height="72" rx="10" fill="${now ? '#dbe5fd' : '#fff'}" stroke="${BLUE}" stroke-width="${now ? 4 : 2}"/>${textSvg(hw ? x + 20 : x + 39, 40, txtN(p), { size: p > 999 ? 17 : 22, cls: 'is-blue' })}${holes}${t ? textSvg(x + 39, 72, ok ? '✓' : '✗', { size: 18, cls: ok ? 'is-ok' : 'is-no' }) : ''}</g>`;
      };
      const odd = fit && !(fit.paint && fit.whole) ? fit.odd : [];
      const tag = fit
        ? fit.paint && fit.whole
          ? `pochoir de ${txtN(s)}${NB}: ${txtN(v.a / s)} sur ${txtN(v.b / s)} en grands carreaux`
          : `pochoir de ${txtN(s)}${NB}: ${[!fit.paint && 'un groupe à moitié peint', !fit.whole && 'un groupe pas plein'].filter(Boolean).join(', ')}`
        : '';
      const done = proven(v);
      let lines;
      if (v.a === 1)
        lines = [`Un seul carreau peint${NB}: aucun pochoir ne le regroupe, la fraction est irréductible.`];
      else if (!s)
        lines = [
          'Un pochoir regroupe les carreaux par paquets : il marche s’il regroupe les carreaux peints ET tout le mur.',
        ];
      else if (fit.paint && fit.whole)
        lines = [
          `Le pochoir de ${txtN(s)} regroupe les ${txtN(v.a)} carreaux peints et tout le mur.`,
          `Ce mur n’est pas irréductible${NB}: ${txtN(v.a / s)} sur ${txtN(v.b / s)}.`,
        ];
      else
        lines = [
          fit.whole
            ? `Le pochoir de ${txtN(s)} regroupe tout le mur, mais pas les carreaux peints.`
            : fit.paint
              ? `Le pochoir de ${txtN(s)} regroupe les carreaux peints, mais pas tout le mur.`
              : `Le pochoir de ${txtN(s)} ne regroupe ni les carreaux peints, ni tout le mur.`,
        ];
      if (done) {
        lines = labLines({ kind: 'stays' }, [v.a, v.b]);
        if (primeFactors(v.a).length > 1 && primeFactors(v.b).length > 1)
          lines.push(`${txtN(v.a)} et ${txtN(v.b)} ne sont pas premiers, et pourtant la fraction est irréductible.`);
      }
      return {
        formula: `$${fracTex(v.a, v.b)}$${s ? ` $\\quad ${texN(v.a)} = ${texN(s)} \\times ${texN(Math.floor(v.a / s))}${v.a % s ? ` + ${texN(v.a % s)}` : ''} \\qquad ${texN(v.b)} = ${texN(s)} \\times ${texN(Math.floor(v.b / s))}${v.b % s ? ` + ${texN(v.b % s)}` : ''}$` : ''}`,
        tone: done || (fit && fit.paint && fit.whole) ? 'ok' : fit ? 'no' : '',
        svg: `${rack.map(stencil).join('')}
          ${tag ? textSvg(20, 116, tag, { size: 16, anchor: 'start', cls: fit.paint && fit.whole ? 'is-ok' : 'is-no' }) : ''}
          ${bandSvg({ ...band, n: v.b, segs: [{ k: v.a, color: C.paint }], group: s, odd })}
          ${textSvg(360, 276, `${tiles(v.b)}, dont ${painted(v.a)}`, { size: 18 })}
          ${done ? textSvg(360, 322, 'Aucun pochoir ne regroupe ce mur : il est irréductible.', { size: 19, cls: 'is-ok' }) : ''}
          ${!done && v.tried.length ? textSvg(360, 322, `Pochoirs essayés${NB}: ${v.tried.length}`, { size: 16, cls: 'is-soft' }) : ''}`,
        lines,
      };
    },
  };
}

// ───────────────────────── 'pgcd': the adjustable stencil ─────────────────────────

/** The fraction after the divisions done: [top, bottom] (PURE). */
export const afterSteps = (a, b, steps) => steps.reduce(([p, q], d) => [p / d, q / d], [a, b]);

function pgcdBench(a, b) {
  const R = { x0: 60, w: 600, y: 196 };
  const fresh = { steps: [], d: 2 };
  const most = (v) => {
    const [p, q] = afterSteps(v.a, v.b, v.steps);
    return Math.min(p, q);
  };
  return {
    tag: 'Règle le pochoir, puis divise',
    first: { a, b, ...fresh },
    vars: [...WALL_VARS, { id: 'd', before: 'pochoir de', min: 1, max: most, size: 4 }],
    cases: [
      { label: '108 sur 156', set: { a: 108, b: 156, ...fresh } },
      { label: 'le piège : diviser par 4', set: { a: 40, b: 72, steps: [], d: 4, of: '40-72' } },
      { label: '↺ départ', set: { steps: [] } },
    ],
    quests: [
      {
        ask: 'Rends la fraction irréductible en une seule division.',
        ok: (v) => v.steps.length === 1 && gcd(...afterSteps(v.a, v.b, v.steps)) === 1,
      },
      {
        ask: 'Divise d’abord par un diviseur commun plus petit, puis finis.',
        ok: (v) => v.steps.length >= 2 && gcd(...afterSteps(v.a, v.b, v.steps)) === 1,
      },
    ],
    settle: (v) => {
      const same = v.of === `${v.a}-${v.b}`;
      const steps = same ? v.steps : [];
      const [p, q] = afterSteps(v.a, v.b, steps);
      return { steps, of: `${v.a}-${v.b}`, d: clamp(v.d, 1, Math.min(p, q)) };
    },
    view: VIEW,
    drag: {
      d: ([x], v) => {
        const m = most(v);
        return { d: m === 1 ? 1 : clamp(1 + Math.round(((x - R.x0) / R.w) * (m - 1)), 1, m) };
      },
    },
    press: {
      cut: (v) => {
        const [p, q] = afterSteps(v.a, v.b, v.steps);
        return v.d > 1 && p % v.d === 0 && q % v.d === 0 ? { steps: [...v.steps, v.d] } : null;
      },
      d: (v, d) => ({ d: Number(d) }),
    },
    draw: (v) => {
      const [p, q] = afterSteps(v.a, v.b, v.steps);
      const m = Math.min(p, q);
      const g = gcd(p, q);
      const fits = v.d > 1 && p % v.d === 0 && q % v.d === 0;
      const band = { x: 20, y: 36, w: 680, h: 84 };
      const k = m === 1 ? 0 : (v.d - 1) / (m - 1);
      const odd = v.d > 1 && !fits ? misfitOf(p, q, v.d).odd : [];
      // the chain of fractions: the first, « … » when long, the last ones
      const chain = [[v.a, v.b]];
      v.steps.forEach((d) => chain.push([chain.at(-1)[0] / d, chain.at(-1)[1] / d]));
      const shown = chain.length > 5 ? [chain[0], null, ...chain.slice(-3)] : chain;
      const commons =
        m <= 120 ? Array.from({ length: m - 1 }, (_, i) => i + 2).filter((d) => p % d === 0 && q % d === 0) : [];
      const tick = (d) => R.x0 + ((d - 1) / (m - 1)) * R.w;
      const art = `${textSvg(20, 26, `${tiles(q)}, dont ${painted(p)}`, { size: 17, anchor: 'start' })}
        ${bandSvg({ ...band, n: q, segs: [{ k: p, color: C.paint }], group: v.d, odd })}
        ${
          m > 1
            ? `<rect x="${R.x0}" y="${R.y - 5}" width="${R.w}" height="10" rx="5" fill="#dfe6f5"/><rect x="${R.x0}" y="${R.y - 5}" width="${(k * R.w).toFixed(1)}" height="10" rx="5" fill="${BLUE}"/>
          ${commons.map((d) => `<g data-press="d:${d}"><circle cx="${tick(d).toFixed(1)}" cy="${R.y + 26}" r="7" fill="#2e9d5b"/></g>`).join('')}
          ${commons.length ? textSvg(R.x0 + R.w, R.y + 31, '● les diviseurs communs', { size: 14, anchor: 'end', cls: 'is-ok' }) : ''}
          ${textSvg(R.x0, R.y - 16, '1', { size: 14, cls: 'is-soft' })}${textSvg(R.x0 + R.w, R.y - 16, txtN(m), { size: 14, cls: 'is-soft' })}
          ${gripSvg('d', R.x0 + k * R.w, R.y)}`
            : textSvg(360, R.y, 'Un seul carreau peint : plus rien à diviser.', { size: 17, cls: 'is-soft' })
        }
        ${fits ? `<g data-press="cut" transform="translate(220 238)"><rect width="280" height="44" rx="12" fill="${BLUE}"/>${textSvg(140, 29, `Diviser par ${txtN(v.d)}`, { size: 18, cls: 'is-white' })}</g>` : ''}
        ${shown.map((f, i) => (f ? fracSvg(70 + i * 140, 318, f[0], f[1], i === shown.length - 1 && g === 1 && v.steps.length ? 'is-ok' : '') : textSvg(70 + i * 140, 334, '…', { size: 22 }))).join('')}
        ${shown
          .slice(1)
          .map((f, i) =>
            textSvg(140 + i * 140, 334, f && shown[i] ? `÷ ${txtN(shown[i][0] / f[0])}` : '→', {
              size: 16,
              cls: 'is-blue',
            }),
          )
          .join('')}`;
      let lines;
      if (m === 1 || (g === 1 && v.steps.length))
        lines = v.steps.length
          ? [
              `${txtN(v.a)} sur ${txtN(v.b)}, c’est ${txtN(p)} sur ${txtN(q)}${NB}: la même part, irréductible.`,
              ...labLines({ kind: 'pgcd' }, [v.a, v.b]),
            ]
          : [`${txtN(p)} sur ${txtN(q)}${NB}: un seul carreau, il n’y a rien à diviser.`];
      else if (g === 1)
        lines = [`${txtN(p)} et ${txtN(q)} n’ont que 1 en commun${NB}: la fraction est déjà irréductible.`];
      else if (v.d === 1) lines = ['Fais glisser la poignée : le pochoir regroupe les carreaux par paquets.'];
      else if (fits)
        lines = [
          `${txtN(v.d)} divise ${txtN(p)} et ${txtN(q)}.`,
          v.d === g
            ? 'C’est leur PGCD : une seule division suffit.'
            : `Ce n’est pas leur PGCD, ${txtN(g)}${NB}: il faudra recommencer.`,
        ];
      else
        lines = [
          `${txtN(v.d)} ne divise pas ${p % v.d && q % v.d ? `${txtN(p)} ni ${txtN(q)}` : txtN(p % v.d ? p : q)}${NB}: un groupe reste à moitié peint ou pas plein.`,
        ];
      const tail = chain.slice(-3).map(([x, y]) => fracTex(x, y));
      return {
        formula: `$${chain.length > 3 ? `${fracTex(v.a, v.b)} = \\dots = ` : ''}${tail.join(' = ')}${fits ? ` = \\dfrac{${texN(p)} \\div ${texN(v.d)}}{${texN(q)} \\div ${texN(v.d)}}` : ''}$`,
        tone: v.steps.length && g === 1 ? 'ok' : v.d > 1 && !fits ? 'no' : '',
        svg: art,
        lines,
      };
    },
  };
}

// ───────────────────────── 'result': two teams on one wall ─────────────────────────

/** Rayan a/b and Clara c/d on one wall: the common denominator L, each part in L, the sum T, its PGCD with L (PURE). */
export function sumOf(a, b, c, d) {
  const L = (b * d) / gcd(b, d);
  const A = (a * L) / b;
  const Cc = (c * L) / d;
  const T = A + Cc;
  return { L, A, C: Cc, T, g: gcd(T, L) };
}

/** The window's result 8/12 is Rayan's quarter and Clara's five twelfths: the bench opens on that sum. */
function resultBench() {
  const [a, b, c, d] = [1, 4, 5, 12];
  const go = ['Mettre au même dénominateur', 'Ajouter les deux parts', 'Simplifier'];
  return {
    tag: 'Appuie sur le mur',
    first: { a, b, c, d, s: 0, trap: false },
    vars: [
      { id: 'a', before: 'Rayan', min: 1, max: (v) => v.b - 1, size: 2, hook: 'data-mw-lab-x' },
      { id: 'b', before: 'sur', min: 2, max: 60, size: 2, hook: 'data-mw-lab-y' },
      { id: 'c', before: ', Clara', min: 1, max: (v) => v.d - 1, size: 2 },
      { id: 'd', before: 'sur', min: 2, max: 60, size: 2 },
    ],
    cases: [
      { label: '1 sur 3 et 1 sur 6', set: { a: 1, b: 3, c: 1, d: 6, s: 0, trap: false } },
      { label: 'le piège : hauts et bas ajoutés', set: { trap: true } },
      { label: '↺ recommencer', set: { s: 0, trap: false } },
    ],
    quests: [
      { ask: 'Va jusqu’au résultat irréductible.', ok: (v) => v.s === 3 },
      {
        ask: 'Trouve deux parts qui couvrent tout le mur, sans dépasser.',
        ok: (v) => v.s >= 2 && sumOf(v.a, v.b, v.c, v.d).T === sumOf(v.a, v.b, v.c, v.d).L,
      },
    ],
    settle: (v) => {
      const of = `${v.a}-${v.b}-${v.c}-${v.d}`;
      return v.of === of ? {} : { s: 0, of };
    },
    view: VIEW,
    press: { go: (v) => ({ s: Math.min(3, v.s + 1) }) },
    draw: (v) => {
      const S = sumOf(v.a, v.b, v.c, v.d);
      const x = 110;
      const w = 590;
      const over = S.T > S.L;
      const F1 = `${fracTex(v.a, v.b)} + ${fracTex(v.c, v.d)}`;
      const F2 = `${fracTex(S.A, S.L)} + ${fracTex(S.C, S.L)}`;
      const F3 = fracTex(S.T, S.L);
      const F4 = fracTex(S.T / S.g, S.L / S.g);
      const formula = [F1, F2, F3, S.g > 1 ? F4 : null]
        .slice(0, v.s + 1)
        .filter(Boolean)
        .join(' = ');
      let art;
      if (v.s < 2) {
        const [nb, nd, ka, kc] = v.s ? [S.L, S.L, S.A, S.C] : [v.b, v.d, v.a, v.c];
        art = `${textSvg(20, 70, 'Rayan', { size: 18, anchor: 'start' })}${bandSvg({ x, y: 36, w, h: 58, n: nb, segs: [{ k: ka, color: C.paint }], press: 'go' })}
          ${textSvg(20, 152, 'Clara', { size: 18, anchor: 'start' })}${bandSvg({ x, y: 118, w, h: 58, n: nd, segs: [{ k: kc, color: C.clara }], press: 'go' })}`;
      } else {
        const n = v.s === 3 ? S.L / S.g : S.L;
        const segs =
          v.s === 3
            ? [{ k: S.T / S.g, color: C.paint }]
            : [
                { k: S.A, color: C.paint },
                { k: S.C, color: C.clara },
              ];
        art = `${textSvg(20, 26, over ? `${tiles(n)}, tous peints` : `${tiles(n)}, dont ${painted(v.s === 3 ? S.T / S.g : S.T)}`, { size: 17, anchor: 'start' })}${bandSvg({ x: 20, y: 40, w: 680, h: 110, n, segs, press: 'go' })}
          ${over ? textSvg(700, 26, `et ${tiles(S.T - S.L)} de plus que le mur`, { size: 16, anchor: 'end', cls: 'is-no' }) : ''}`;
      }
      const xTrue = v.s < 2 ? x + w * Math.min(1, S.T / S.L) : 20 + 680 * Math.min(1, S.T / S.L);
      const trap = v.trap
        ? `${textSvg(20, 206, `en ajoutant les hauts et les bas${NB}: ${txtN(v.a + v.c)} sur ${txtN(v.b + v.d)}`, { size: 16, anchor: 'start', cls: 'is-no' })}${bandSvg({ x: v.s < 2 ? x : 20, y: 216, w: v.s < 2 ? w : 680, h: 36, n: v.b + v.d, segs: [{ k: v.a + v.c, color: '#c9b8f0' }] })}${endLine(xTrue, v.s < 2 ? 30 : 34, 258)}`
        : '';
      const btn =
        v.s < 3
          ? `<g data-press="go" transform="translate(220 ${v.trap ? 270 : 214})"><rect width="280" height="44" rx="12" fill="${BLUE}"/>${textSvg(140, 29, v.s === 2 && S.g === 1 ? 'Vérifier le résultat' : go[v.s], { size: 17, cls: 'is-white' })}</g>`
          : '';
      let lines;
      if (v.s === 0)
        lines = [
          `Rayan peint ${txtN(v.a)} sur ${txtN(v.b)}, Clara ${txtN(v.c)} sur ${txtN(v.d)}${NB}: leurs carreaux n’ont pas la même taille.`,
        ];
      else if (v.s === 1)
        lines = [`Le même dénominateur, ${txtN(S.L)}${NB}: Rayan ${tiles(S.A)}, Clara ${tiles(S.C)}.`];
      else if (v.s === 2)
        lines = [
          `Ensemble${NB}: ${txtN(S.T)} carreaux peints sur ${txtN(S.L)}.`,
          S.g > 1 ? `${txtN(S.T)} et ${txtN(S.L)} se divisent encore par ${txtN(S.g)}.` : 'Plus aucun facteur commun.',
        ];
      else lines = labLines({ kind: 'result' }, [S.T, S.L]);
      if (over) lines.push('Les deux parts dépassent un mur entier : la somme est plus grande que 1.');
      if (v.trap)
        lines.unshift(
          `${txtN(v.a + v.c)} sur ${txtN(v.b + v.d)}${NB}: cette peinture s’arrête avant la ligne, ce n’est pas la somme.`,
        );
      return {
        formula: `$${formula}$`,
        tone: v.trap ? 'no' : v.s === 3 ? 'ok' : '',
        svg: `${art}${trap}${btn}`,
        lines: lines.slice(0, 4),
      };
    },
  };
}

const BENCHES = { strike: strikeBench, stays: staysBench, pgcd: pgcdBench, result: resultBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'strike', first = [72, 120] } = {}) => ({
  prefix: 'mw',
  kind,
  ...BENCHES[kind](...first),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
