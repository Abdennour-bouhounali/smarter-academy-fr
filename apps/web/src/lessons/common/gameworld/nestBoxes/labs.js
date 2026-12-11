/**
 * « L’atelier des nichoirs » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): HIS two numbers through the window's method, the story's own things moved by hand. The
 * window's `lab` carries its kind (`{ kind, first: [a, b] }`, the story's): 'common' — the stop slides and cuts both
 * battens, every length that leaves nothing is kept; 'lots' — the bags are added and filled, what is left stays on the
 * tray; 'factors' — one column per prime, its exponent raised by hand; 'euclide' — the panel a × b cut into squares, one
 * division per press. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { commonDivisors, commonPowers, euclid, gcd, lineTex, powTex, powersOf, texN, txtN } from './field';

/** What each lab may be given: whole numbers from 1 to 9 999. */
export const LAB_RANGE = [1, 9999];

const P = (a, b) => `\\text{PGCD}(${texN(a)} ; ${texN(b)})`;
/**
 * Has he changed the two numbers since the bench opened? A challenge is never won on the opening state; past it, two
 * numbers whose only common divisor is 1 are won by 1 (PURE).
 */
const movedFrom = (a, b) => (v) => v.a !== a || v.b !== b;

/** What the lab writes for the two numbers typed (PURE). */
export function labLines(lab, a, b) {
  const g = gcd(a, b);
  if (lab.kind === 'lots')
    return [
      g > 1 ? `Au plus ${txtN(g)} lots identiques.` : 'On ne peut pas faire plusieurs lots identiques : un seul lot.',
      `$${texN(a)} = ${texN(g)} \\times ${texN(a / g)}$ et $${texN(b)} = ${texN(g)} \\times ${texN(b / g)}$`,
    ];
  if (lab.kind === 'factors') {
    const [xa, xb] = [powersOf(a), powersOf(b)];
    // a prime is said so, 1 has no factor, and a line that would say the same twice is said once
    const own = (n, xs) =>
      n === 1
        ? '1 n’a pas de facteur premier'
        : xs.length === 1 && xs[0].e === 1
          ? `${txtN(n)} est premier`
          : `$${texN(n)} = ${powTex(xs)}$`;
    const common = commonPowers(xa, xb);
    const same = !common.length || powTex(common) === texN(g);
    return [
      a === b ? `${own(a, xa)}.` : `${own(a, xa)} et ${own(b, xb)}.`,
      ...(same ? [] : [`$${P(a, b)} = ${powTex(common)}$`]),
      `$${P(a, b)} = ${texN(g)}$`,
    ];
  }
  if (lab.kind === 'euclide') {
    const rows = euclid(Math.max(a, b), Math.min(a, b));
    const shown = rows.length > 5 ? [...rows.slice(0, 2), null, ...rows.slice(-2)] : rows;
    // one number divides the other: no remainder but 0, so there is no « dernier reste non nul » to read
    const last =
      rows.length === 1
        ? `Reste 0 dès la première division : le PGCD est le diviseur, ${txtN(g)}.`
        : `Dernier reste non nul : ${txtN(g)}.`;
    return [...shown.map((row) => (row ? `$${lineTex(row)}$` : '…')), last];
  }
  const cd = commonDivisors(a, b);
  const list =
    cd.length > 12 ? `${cd.slice(0, 10).map(txtN).join(' ; ')} ; … ; ${txtN(cd.at(-1))}` : cd.map(txtN).join(' ; ');
  return [`Diviseurs communs : ${list}.`, `$${P(a, b)} = ${texN(g)}$`];
}

// ───────────────────────── the benches ─────────────────────────

const WOOD = ['#e7c48f', '#d9ae72'];
const VIEW = [720, 370];
const both = (a, b) => `${txtN(a)} et ${txtN(b)}`;
/** « 36 = 4 × 9 » or « 36 = 5 × 7 + 1 »: a number cut by d (PURE). */
export const cutTex = (n, d) => {
  const r = n % d;
  return `${texN(n)} = ${texN(d)} \\times ${texN((n - r) / d)}${r ? ` + ${texN(r)}` : ''}`;
};
const VARS = [
  { id: 'a', before: 'les nombres', min: LAB_RANGE[0], max: LAB_RANGE[1], size: 4, hook: 'data-nx-lab-a' },
  { id: 'b', before: 'et', min: LAB_RANGE[0], max: LAB_RANGE[1], size: 4, hook: 'data-nx-lab-b' },
];

/** The stop slides along the rule and cuts both battens: which lengths leave nothing? */
function commonBench(a, b) {
  const moved = movedFrom(a, b);
  const X0 = 30;
  const LONG = 640;
  const scale = (v) => LONG / Math.max(v.a, v.b);
  const batten = (n, d, y, k, stopX) => {
    const w = n * k;
    const r = n % d;
    const step = d * k;
    const pieces = step >= 5 ? (n - r) / d : 0;
    return `<rect x="${X0}" y="${y}" width="${w}" height="54" rx="5" fill="${WOOD[0]}"/>
      ${Array.from({ length: pieces }, (_, i) => `<rect x="${X0 + i * step + 1}" y="${y}" width="${Math.max(1, step - 2)}" height="54" rx="4" fill="${WOOD[i % 2]}" stroke="#a97b3f" stroke-width="1.5"/>${step >= 30 ? textSvg(X0 + (i + 0.5) * step, y + 34, txtN(d), { size: Math.min(18, step / 2) }) : ''}`).join('')}
      ${r ? `<rect x="${X0 + (n - r) * k}" y="${y - 3}" width="${Math.max(3, r * k)}" height="60" rx="4" fill="#ffd9b0" stroke="#d9730d" stroke-width="2.5" stroke-dasharray="6 4"/>` : ''}
      ${textSvg(stopX > X0 + LONG / 2 ? X0 : X0 + LONG, y - 10, `${txtN(n)} cm, ${r ? `il reste ${txtN(r)} cm` : 'il ne reste rien ✓'}`, { anchor: stopX > X0 + LONG / 2 ? 'start' : 'end', cls: r ? 'is-no' : 'is-ok' })}`;
  };
  return {
    tag: 'Fais glisser la butée : elle coupe les deux tasseaux',
    first: { a, b, d: 5, seen: [] },
    vars: [...VARS, { id: 'd', before: 'morceaux de', after: 'cm', min: 1, max: (v) => Math.min(v.a, v.b), size: 4 }],
    cases: [
      { label: '56 et 72', set: { a: 56, b: 72, d: 5 } },
      { label: '35 et 12', set: { a: 35, b: 12, d: 5 } },
      { label: 'les montrer tous', set: (v) => ({ seen: commonDivisors(v.a, v.b) }) },
    ],
    quests: [
      {
        ask: 'Trouve une longueur qui ne laisse aucun reste.',
        ok: (v) => (v.d > 1 || moved(v)) && v.a % v.d === 0 && v.b % v.d === 0,
      },
      { ask: 'Trouve la plus grande longueur sans reste.', ok: (v) => (v.d > 1 || moved(v)) && v.d === gcd(v.a, v.b) },
    ],
    settle: (v) => {
      const d = clamp(v.d, 1, Math.min(v.a, v.b));
      const kept = !v.of || v.of === `${v.a}-${v.b}` ? v.seen : [];
      const fits = v.a % d === 0 && v.b % d === 0;
      return { d, of: `${v.a}-${v.b}`, seen: fits && !kept.includes(d) ? [...kept, d].sort((x, y) => x - y) : kept };
    },
    view: VIEW,
    drag: { stop: ([x], v) => ({ d: clamp(Math.round((x - X0) / scale(v)), 1, Math.min(v.a, v.b)) }) },
    press: { d: (v, d) => ({ d: Number(d) }) },
    draw: (v) => {
      const k = scale(v);
      const x = X0 + v.d * k;
      const all = commonDivisors(v.a, v.b);
      const found = v.seen.length === all.length;
      const fits = v.a % v.d === 0 && v.b % v.d === 0;
      const most = v.seen.slice(-11);
      return {
        formula: `$${cutTex(v.a, v.d)} \\qquad ${cutTex(v.b, v.d)}$`,
        tone: fits ? 'ok' : 'no',
        svg: `${batten(v.a, v.d, 74, k, x)}${batten(v.b, v.d, 186, k, x)}
          <rect x="${X0}" y="146" width="${LONG}" height="10" rx="5" fill="#dfe6f5"/><rect x="${X0}" y="146" width="${v.d * k}" height="10" rx="5" fill="#3b6cf6"/>
          <line x1="${x}" y1="58" x2="${x}" y2="250" stroke="#3b6cf6" stroke-width="3" stroke-dasharray="7 5"/>${gripSvg('stop', x, 151)}
          ${textSvg(X0, 286, `Diviseurs communs trouvés : ${v.seen.length} sur ${all.length}`, { anchor: 'start', size: 17, cls: found ? 'is-ok' : '' })}
          ${most.map((d, i) => `<g data-press="d:${d}" transform="translate(${X0 + i * 60} 302)"><rect width="52" height="44" rx="10" fill="${d === v.d ? '#3b6cf6' : '#fff'}" stroke="${found && d === all.at(-1) ? '#14763f' : '#3b6cf6'}" stroke-width="${found && d === all.at(-1) ? 4 : 2}"/>${textSvg(26, 29, txtN(d), { cls: d === v.d ? 'is-white' : 'is-blue' })}</g>`).join('')}`,
        lines: found
          ? labLines({ kind: 'common' }, v.a, v.b)
          : [
              fits
                ? `${txtN(v.d)} divise ${both(v.a, v.b)} : c’est un diviseur commun.`
                : `${txtN(v.d)} ne divise pas les deux nombres : ce n’est pas un diviseur commun.`,
            ],
      };
    },
  };
}

/** The bags: he adds and takes them away; every bag holds the same, what is left stays on the tray. */
function lotsBench(a, b) {
  const moved = movedFrom(a, b);
  const most = (v) => Math.min(24, v.a, v.b);
  const R = { x0: 60, w: 600, y: 338 };
  const dots = (n, x, y, w, color, h = 200) => {
    if (n > 24) return textSvg(x + w / 2, y + 12, `${txtN(n)}`, { size: 16 });
    const per = Math.max(4, Math.ceil(Math.sqrt(n * 2)));
    const s = Math.min(19, w / (per + 1), h / Math.ceil(n / per));
    return Array.from(
      { length: n },
      (_, i) =>
        `<circle cx="${x + w / 2 + ((i % per) - (Math.min(per, n) - 1) / 2) * s}" cy="${y + 6 + Math.floor(i / per) * s}" r="${s * 0.38}" fill="${color}"/>`,
    ).join('');
  };
  // a small bag says « vis + crochets » on one line, or on two when one line would be under 12 px
  const label = (qa, qb, x, y, w) => {
    const line = `${txtN(qa)} + ${txtN(qb)}`;
    const size = Math.min(16, w / (0.56 * line.length));
    return size >= 12
      ? textSvg(x, y, line, { size })
      : `${textSvg(x, y - 8, txtN(qa), { size: 12 })}${textSvg(x, y + 8, `+ ${txtN(qb)}`, { size: 12 })}`;
  };
  return {
    tag: 'Change le nombre de sachets',
    first: { a, b, n: 4 },
    vars: [
      { ...VARS[0], before: '', after: 'vis,' },
      { ...VARS[1], before: '', after: (v) => `crochet${v.b > 1 ? 's' : ''}, en` },
      { id: 'n', after: (v) => `sachet${v.n > 1 ? 's' : ''}`, min: 1, max: most, size: 2 },
    ],
    cases: [
      { label: '24 et 16', set: { a: 24, b: 16, n: 3 } },
      { label: 'le piège : 48 ÷ 4', set: { a: 30, b: 18, n: 4 } },
    ],
    quests: [
      {
        ask: 'Fais des sachets identiques, sans rien laisser.',
        ok: (v) => (v.n > 1 || moved(v)) && v.a % v.n === 0 && v.b % v.n === 0,
      },
      // past 24 bags the bench draws no more: the most it can draw is the answer, and it says how far one could go
      {
        ask: 'Fais le plus de sachets identiques possible.',
        ok: (v) =>
          (v.n > 1 || moved(v)) && v.n === Math.min(gcd(v.a, v.b), most(v)) && v.a % v.n === 0 && v.b % v.n === 0,
      },
    ],
    settle: (v) => ({ n: clamp(v.n, 1, most(v)) }),
    view: VIEW,
    drag: {
      n: ([x], v) => ({ n: most(v) === 1 ? 1 : clamp(1 + Math.round(((x - R.x0) / R.w) * (most(v) - 1)), 1, most(v)) }),
    },
    press: { more: (v) => ({ n: v.n + 1 }), less: (v) => ({ n: v.n - 1 }) },
    draw: (v) => {
      const [ra, rb] = [v.a % v.n, v.b % v.n];
      const [qa, qb] = [(v.a - ra) / v.n, (v.b - rb) / v.n];
      const cols = v.n <= 6 ? v.n : v.n <= 12 ? Math.ceil(v.n / 2) : 8;
      const rows = Math.ceil(v.n / cols);
      const [cw, ch] = [Math.min(150, 530 / cols), Math.min(270, 290 / rows)];
      const bag = (i) => {
        const x = 10 + (i % cols) * cw;
        const y = 12 + Math.floor(i / cols) * ch;
        const tall = ch >= 130;
        return `<g><rect x="${x + 4}" y="${y + 10}" width="${cw - 8}" height="${ch - 18}" rx="10" fill="#eef4ff" stroke="#9db4ee" stroke-width="2"/><path d="M ${x + 4} ${y + 22} h ${cw - 8}" stroke="#9db4ee" stroke-width="2"/>
          ${tall ? `${dots(qa, x + 4, y + 30, cw - 8, '#5b6f95', ch / 2 - 32)}${dots(qb, x + 4, y + ch / 2 + 14, cw - 8, '#d0892f', ch / 2 - 32)}` : label(qa, qb, x + cw / 2, y + ch / 2 + 6, cw - 12)}</g>`;
      };
      const k = most(v) === 1 ? 0 : (v.n - 1) / (most(v) - 1);
      const clean = ra + rb === 0;
      return {
        formula: `$${cutTex(v.a, v.n)} \\qquad ${cutTex(v.b, v.n)}$`,
        tone: clean ? 'ok' : 'no',
        svg: `${Array.from({ length: v.n }, (_, i) => bag(i)).join('')}
          <rect x="556" y="20" width="154" height="266" rx="14" fill="${clean ? '#e9f8ef' : '#fff0e0'}" stroke="${clean ? '#58b27c' : '#d9730d'}" stroke-width="2" ${clean ? '' : 'stroke-dasharray="7 5"'}/>
          ${textSvg(633, 48, clean ? 'Il ne reste rien' : 'Il reste', { size: 17, cls: clean ? 'is-ok' : 'is-no' })}
          ${ra ? `${textSvg(633, 84, `${txtN(ra)} vis`)}${dots(ra, 566, 96, 134, '#5b6f95')}` : ''}${rb ? `${textSvg(633, 182, `${txtN(rb)} crochet${rb > 1 ? 's' : ''}`)}${dots(rb, 566, 194, 134, '#d0892f')}` : ''}
          <rect x="${R.x0}" y="${R.y - 5}" width="${R.w}" height="10" rx="5" fill="#dfe6f5"/>
          ${v.n > 1 ? `<g data-press="less" transform="translate(22 ${R.y})"><circle r="18" fill="#fff" stroke="#3b6cf6" stroke-width="2"/>${textSvg(0, 7, '−', { size: 22, cls: 'is-blue' })}</g>` : ''}
          ${v.n < most(v) ? `<g data-press="more" transform="translate(698 ${R.y})"><circle r="18" fill="#fff" stroke="#3b6cf6" stroke-width="2"/>${textSvg(0, 7, '+', { size: 22, cls: 'is-blue' })}</g>` : ''}
          ${gripSvg('n', R.x0 + k * R.w, R.y)}`,
        lines:
          clean && v.n === gcd(v.a, v.b)
            ? labLines({ kind: 'lots' }, v.a, v.b)
            : clean && v.n === most(v) && gcd(v.a, v.b) > v.n
              ? [
                  `${txtN(v.n)} sachets : le plus que ce banc peut dessiner.`,
                  `On pourrait aller jusqu’à ${txtN(gcd(v.a, v.b))} sachets identiques.`,
                ]
              : [
                  `Dans chaque sachet : ${txtN(qa)} vis et ${txtN(qb)} crochet${qb > 1 ? 's' : ''}.`,
                  clean
                    ? `${txtN(v.n)} divise ${both(v.a, v.b)} : tout est rangé.`
                    : `${txtN(v.n)} ne divise pas ${ra && rb ? both(v.a, v.b) : txtN(ra ? v.a : v.b)}.`,
                ],
      };
    },
  };
}

/** The exponents of both numbers, prime by prime: [{ p, ea, eb }], in order (PURE). */
export function columnsOf(a, b) {
  const [xa, xb] = [powersOf(a), powersOf(b)].map((xs) => new Map(xs.map(({ p, e }) => [p, e])));
  return [...new Set([...xa.keys(), ...xb.keys()])]
    .sort((x, y) => x - y)
    .map((p) => ({ p, ea: xa.get(p) ?? 0, eb: xb.get(p) ?? 0 }));
}

/** One column per prime: he raises each exponent; the product must divide both numbers, and be the greatest. */
function factorsBench(a, b) {
  const moved = movedFrom(a, b);
  const FLOOR = 300;
  const top = (cols) => Math.max(1, ...cols.map((c) => Math.max(c.ea, c.eb)));
  const unit = (cols) => Math.min(64, 250 / top(cols));
  const value = (cols, k) => cols.reduce((n, c, i) => n * c.p ** (k[i] ?? 0), 1);
  const high = (a0, b0) => columnsOf(a0, b0).map((c) => Math.max(c.ea, c.eb));
  return {
    tag: 'Monte chaque exposant avec la poignée bleue',
    first: { a, b, k: [] },
    vars: VARS,
    cases: [
      { label: '60 et 72', set: { a: 60, b: 72, k: [] } },
      { label: 'le piège : les plus grands exposants', set: (v) => ({ k: high(v.a, v.b), of: `${v.a}-${v.b}` }) },
    ],
    quests: [
      {
        ask: 'Trouve le plus grand nombre qui divise les deux.',
        ok: (v) =>
          (value(columnsOf(v.a, v.b), v.k) > 1 || moved(v)) && value(columnsOf(v.a, v.b), v.k) === gcd(v.a, v.b),
      },
    ],
    settle: (v) => ({
      of: `${v.a}-${v.b}`,
      k: columnsOf(v.a, v.b).map((_, i) => (v.of === `${v.a}-${v.b}` ? (v.k[i] ?? 0) : 0)),
    }),
    view: VIEW,
    drag: {
      up: ([, y], v, v0, i) => {
        const cols = columnsOf(v.a, v.b);
        const c = cols[Number(i)];
        const e = clamp(Math.round((FLOOR - y) / unit(cols)), 0, Math.max(c.ea, c.eb));
        return { k: v.k.map((old, j) => (j === Number(i) ? e : old)) };
      },
    },
    draw: (v) => {
      const cols = columnsOf(v.a, v.b);
      const u = unit(cols);
      const n = value(cols, v.k);
      const [ca, cb] = [v.a % n === 0, v.b % n === 0];
      const cw = Math.min(200, 700 / Math.max(1, cols.length));
      const x0 = 360 - (cw * cols.length) / 2;
      const card = (x, e, i, p, on) =>
        `<rect x="${x}" y="${FLOOR - (i + 1) * u + 2}" width="${cw * 0.3}" height="${u - 4}" rx="7" fill="${on ? '#3b6cf6' : '#fff'}" stroke="#3b6cf6" stroke-width="2"/>${u >= 18 ? textSvg(x + cw * 0.15, FLOOR - (i + 0.5) * u + 6, txtN(p), { size: Math.min(20, u * 0.5, cw * 0.13), cls: on ? 'is-white' : 'is-blue' }) : ''}`;
      const column = (c, i) => {
        const x = x0 + i * cw;
        const y = FLOOR - v.k[i] * u;
        const stack = (e, sx, name) =>
          `${Array.from({ length: e }, (_, j) => card(sx, e, j, c.p, j < v.k[i])).join('')}${e ? '' : textSvg(sx + cw * 0.15, FLOOR - 8, '–', { cls: 'is-soft' })}${textSvg(
            sx + cw * 0.15,
            FLOOR + 20,
            cw >= 126 ? txtN(name) : name === v.a ? 'a' : 'b',
            {
              size: Math.max(12, Math.min(14, cw / 9)),
              cls: 'is-soft',
            },
          )}`;
        const low = v.k[i] > Math.min(c.ea, c.eb);
        return `${stack(c.ea, x + cw * 0.06, v.a)}${stack(c.eb, x + cw * 0.4, v.b)}
          <line x1="${x + cw * 0.03}" y1="${y}" x2="${x + cw * 0.74}" y2="${y}" stroke="${low ? '#d9730d' : '#14763f'}" stroke-width="4"/>
          ${gripSvg(`up:${i}`, x + cw * 0.85, y, 'y')}
          ${textSvg(x + cw * 0.4, FLOOR + 54, `${txtN(c.p)}<tspan dy="-9" font-size="16">${v.k[i]}</tspan>`, { size: 24, cls: low ? 'is-no' : 'is-ok' })}`;
      };
      const kept = cols.map((c, i) => ({ p: c.p, e: v.k[i] })).filter(({ e }) => e);
      const isG = n === gcd(v.a, v.b);
      const miss = !ca && !cb ? both(v.a, v.b) : txtN(ca ? v.b : v.a);
      return {
        formula: kept.length ? `$${powTex(kept)} = ${texN(n)}$` : '$1$',
        tone: ca && cb ? 'ok' : 'no',
        svg: cols.length ? cols.map(column).join('') : textSvg(360, 190, '1 n’a pas de facteur premier.', { size: 22 }),
        lines:
          isG && (kept.length || !commonPowers(powersOf(v.a), powersOf(v.b)).length)
            ? labLines({ kind: 'factors' }, v.a, v.b)
            : [
                `$${texN(v.a)} = ${powTex(powersOf(v.a))}$ et $${texN(v.b)} = ${powTex(powersOf(v.b))}$`,
                ca && cb
                  ? `${txtN(n)} divise ${both(v.a, v.b)}, mais on peut monter encore.`
                  : `${txtN(n)} ne divise pas ${miss} : un exposant est trop haut.`,
              ],
      };
    },
  };
}

/** The panel a × b: each press cuts the largest squares that fit, one division of Euclid at a time. */
function euclideBench(a, b) {
  const FRAME = { x: 14, y: 40, w: 400, h: 300 };
  const COLORS = ['#cfe0ff', '#ffe3b8', '#d4f0dc', '#f6d5e6', '#e2dcfb', '#cdeff0'];
  const rowsOf = (v) => euclid(Math.max(v.a, v.b), Math.min(v.a, v.b));
  return {
    tag: 'Appuie sur le panneau : coupe les plus grands carrés',
    first: { a, b, s: 0 },
    vars: VARS,
    cases: [
      { label: '95 et 57', set: { a: 95, b: 57, s: 0 } },
      { label: '72 et 24', set: { a: 72, b: 24, s: 0 } },
      { label: '↺ recoller', set: { s: 0 } },
    ],
    quests: [{ ask: 'Coupe jusqu’au bout : quel carré pave tout le panneau ?', ok: (v) => v.s === rowsOf(v).length }],
    settle: (v) => ({ of: `${v.a}-${v.b}`, s: v.of && v.of !== `${v.a}-${v.b}` ? 0 : Math.min(v.s, rowsOf(v).length) }),
    view: VIEW,
    press: { cut: (v) => ({ s: Math.min(v.s + 1, rowsOf(v).length) }) },
    draw: (v) => {
      const rows = rowsOf(v);
      const [big, small] = [Math.max(v.a, v.b), Math.min(v.a, v.b)];
      const k = Math.min(FRAME.w / big, FRAME.h / small);
      let [x, y, w, h] = [FRAME.x, FRAME.y, big * k, small * k];
      let art = '';
      rows.slice(0, v.s).forEach(({ b: side, q }, i) => {
        const s = side * k;
        const wide = w >= h;
        const color = COLORS[i % COLORS.length];
        if (s < 4)
          art += `<rect x="${x}" y="${y}" width="${wide ? q * s : w}" height="${wide ? h : q * s}" fill="${color}" stroke="#5a6f9c" stroke-width="0.6"/>`;
        else
          for (let j = 0; j < q; j += 1)
            art += `<rect x="${wide ? x + j * s : x}" y="${wide ? y : y + j * s}" width="${s}" height="${s}" fill="${color}" stroke="#5a6f9c" stroke-width="1.5"/>${s >= 30 ? textSvg((wide ? x + j * s : x) + s / 2, (wide ? y : y + j * s) + s / 2 + 6, txtN(side), { size: Math.min(18, s / 2.4) }) : ''}`;
        if (wide) [x, w] = [x + q * s, w - q * s];
        else [y, h] = [y + q * s, h - q * s];
      });
      const over = v.s === rows.length;
      const g = gcd(v.a, v.b);
      const done = rows.slice(0, v.s);
      const list = done.length > 7 ? [done[0], null, ...done.slice(-5)] : done;
      const nextRow = rows[v.s];
      return {
        formula: v.s ? `$${lineTex(rows[v.s - 1])}$` : `$${texN(big)} \\div ${texN(small)}$`,
        tone: over ? 'ok' : '',
        svg: `${textSvg(FRAME.x, 26, `${txtN(big)} sur ${txtN(small)}`, { anchor: 'start', size: 17 })}
          <g data-press="cut"><rect x="${FRAME.x}" y="${FRAME.y}" width="${big * k}" height="${small * k}" fill="#f3e2c4"/>${art}
          ${over ? '' : `<rect x="${x}" y="${y}" width="${Math.max(2, w)}" height="${Math.max(2, h)}" fill="#f0c987" stroke="#3b6cf6" stroke-width="3" stroke-dasharray="8 5"/>`}
          <rect x="${FRAME.x}" y="${FRAME.y}" width="${big * k}" height="${small * k}" fill="none" stroke="#8a5f2b" stroke-width="3"/></g>
          ${list.map((r, i) => textSvg(440, 62 + i * 36, r ? `${txtN(r.a)} = ${txtN(r.q)} × ${txtN(r.b)} + <tspan class="kb-t ${r.r ? 'is-blue' : 'is-ok'}">${txtN(r.r)}</tspan>` : '…', { anchor: 'start', size: 19 })).join('')}
          ${over ? '' : `<g data-press="cut" transform="translate(440 ${84 + list.length * 36 - 20})"><rect width="262" height="44" rx="12" fill="#3b6cf6"/>${textSvg(131, 29, `Couper des carrés de ${txtN(nextRow.b)}`, { size: 17, cls: 'is-white' })}</g>`}`,
        lines: over
          ? [labLines({ kind: 'euclide' }, v.a, v.b).at(-1), `Le carré de côté ${txtN(g)} pave tout le panneau.`]
          : v.s
            ? [`Il reste une bande de ${txtN(nextRow.b)} sur ${txtN(nextRow.a)} : on recommence avec elle.`]
            : ['On commence par les plus grands carrés qui tiennent dans le panneau.'],
      };
    },
  };
}

const BENCHES = { common: commonBench, lots: lotsBench, factors: factorsBench, euclide: euclideBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'common', first = [36, 60] } = {}) => ({
  prefix: 'nx',
  kind,
  ...BENCHES[kind](...first),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
