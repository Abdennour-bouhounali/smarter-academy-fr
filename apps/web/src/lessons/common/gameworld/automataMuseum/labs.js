/**
 * « Le musée des automates » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): HIS two numbers through the window's rule, the story's own things moved by hand. The
 * window's `lab` carries its kind (`{ kind, first: [a, b] }`, the story's): 'tape' — the music box's tape, two rows of
 * holes, the scissors dragged along it: where does the loop start again right?; 'canvas' — one column of prime cards per
 * prime, its exponent raised by hand, the canvas of that length and its two friezes, whole or cut; 'gears' — two meshed
 * wheels to scale, the crank turned by hand, the teeth passed and the turns; 'calendar' — the wall calendar of two
 * automata that play one day then rest, a day touched. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { lcm, lcmPowers, meshAt, playsOn, powTex, powersOf, texN, txtN } from './field';

/** What the benches take: rhythms and teeth from 1 to 99, rests from 0 to 30. */
export const LAB_RANGE = [1, 99];
export const REST_RANGE = [0, 30];

const BLUE = '#3b6cf6';
const AMBER = '#d9822b';
const VIEW = [720, 370];
const both = (a, b) => `${txtN(a)} et ${txtN(b)}`;
/** « 48 = 12 × 4 » or « 50 = 12 × 4 + 2 »: n cut by d (PURE). */
export const cutTex = (n, d) => {
  const r = n % d;
  return `${texN(n)} = ${texN(d)} \\times ${texN((n - r) / d)}${r ? ` + ${texN(r)}` : ''}`;
};

/** What the lab writes for the two numbers (PURE): the smallest common multiple, read as the window's rule. */
export function labLines(lab, a, b) {
  if (lab.kind === 'canvas') {
    const [fa, fb] = [powersOf(a), powersOf(b)];
    const own = (n, fs) => (n === 1 ? '1 n’a pas de facteur premier' : `$${texN(n)} = ${powTex(fs)}$`);
    return [
      `${own(a, fa)} et ${own(b, fb)}.`,
      `Chaque facteur, avec son plus grand exposant : $${powTex(lcmPowers(fa, fb))} = ${texN(lcm(a, b))}$`,
    ];
  }
  if (lab.kind === 'gears') {
    const m = lcm(a, b);
    return [
      `Les repères se retrouvent après ${txtN(m)} dents.`,
      `$${texN(m)} = ${texN(a)} \\times ${texN(m / a)}$ et $${texN(m)} = ${texN(b)} \\times ${texN(m / b)}$ : ${txtN(m / a)} tours et ${txtN(m / b)} tours.`,
    ];
  }
  if (lab.kind === 'calendar') {
    const [ca, cb] = [a + 1, b + 1];
    const m = lcm(ca, cb);
    return [
      `Cycles de ${both(ca, cb)} jours : leur plus petit multiple commun est ${txtN(m)}.`,
      `Partis ensemble le jour 1, ils rejouent ensemble le jour ${txtN(1 + m)}.`,
    ];
  }
  const m = lcm(a, b);
  return [
    `Multiples communs de ${both(a, b)} : ${txtN(m)}, ${txtN(2 * m)}, ${txtN(3 * m)}…`,
    `Le plus petit qui n’est pas 0 : ${txtN(m)}.`,
  ];
}

const VARS = [
  { id: 'a', before: 'les nombres', min: LAB_RANGE[0], max: LAB_RANGE[1], size: 2, hook: 'data-am-lab-a' },
  { id: 'b', before: 'et', min: LAB_RANGE[0], max: LAB_RANGE[1], size: 2, hook: 'data-am-lab-b' },
];
/** Has he changed the two numbers since the bench opened? A challenge is never won on the opening state. */
const movedFrom = (a, b) => (v) => v.a !== a || v.b !== b;

// ───────────────────────── the tape ─────────────────────────

/** The tape: two rows of holes, the scissors at L; the loop played again after L. */
function tapeBench(a, b) {
  const moved = movedFrom(a, b);
  const X0 = 40;
  const LONG = 640;
  const ROW = { a: 120, b: 180 };
  /** The notches shown: past the cut and past the smallest common multiple, at most 600. */
  const spanOf = (v) => clamp(Math.ceil((Math.max(v.L, lcm(v.a, v.b)) * 1.25) / 10) * 10, 30, 600);
  return {
    tag: 'Fais glisser les ciseaux le long de la bande',
    first: { a, b, L: Math.max(1, Math.min(a, b) + 1) },
    vars: [
      { ...VARS[0], before: 'tambour tous les', after: 'crans,' },
      { ...VARS[1], before: 'cloche tous les', after: 'crans ; bande de' },
      { id: 'L', min: 1, max: 600, size: 3, after: 'crans' },
    ],
    cases: [
      { label: '12 et 16', set: { a: 12, b: 16, L: 30 } },
      { label: '7 et 11', set: { a: 7, b: 11, L: 77 } },
      { label: 'le piège : le produit', set: (v) => ({ L: clamp(v.a * v.b, 1, 600) }) },
    ],
    quests: [
      {
        ask: 'Coupe la bande pour qu’elle recommence juste.',
        ok: (v) => (moved(v) || v.L !== Math.max(1, Math.min(a, b) + 1)) && v.L % v.a === 0 && v.L % v.b === 0,
      },
      {
        ask: 'Coupe la bande la plus courte qui recommence juste.',
        ok: (v) => v.L === lcm(v.a, v.b) && (moved(v) || v.L !== Math.max(1, Math.min(a, b) + 1)),
      },
    ],
    settle: (v) => ({ L: clamp(v.L, 1, 600) }),
    view: VIEW,
    drag: {
      cut: ([x], v) => {
        const span = spanOf(v);
        return { L: clamp(Math.round(((x - X0) / LONG) * span), 1, 600) };
      },
    },
    draw: (v) => {
      const span = spanOf(v);
      const k = LONG / span;
      const X = (n) => X0 + n * k;
      const m = lcm(v.a, v.b);
      const right = v.L % v.a === 0 && v.L % v.b === 0;
      const hole = (n, y, c) =>
        `<circle cx="${X(n)}" cy="${y}" r="${Math.max(2.5, Math.min(9, k * 0.42))}" fill="${c}"/>`;
      const rowOf = (r) => Array.from({ length: Math.floor(span / r) + 1 }, (_, i) => i * r);
      // the second turn: the first L notches played again after L
      const again = (r) =>
        rowOf(r)
          .filter((n) => n < v.L)
          .map((n) => n + v.L)
          .filter((n) => n <= span);
      const firstOff = (r) => {
        const played = again(r);
        const want = rowOf(r).filter((n) => n >= v.L && n < 2 * v.L);
        const bad = [...played.filter((n) => !want.includes(n)), ...want.filter((n) => !played.includes(n))];
        return bad.length ? Math.min(...bad) : null;
      };
      const [offA, offB] = [firstOff(v.a), firstOff(v.b)];
      const ticks = Array.from({ length: Math.floor(span / 10) + 1 }, (_, i) => i * 10)
        .filter((n) => k * 10 >= 9 || n % 50 === 0)
        .map(
          (n) =>
            `<path d="M${X(n)} 92v12" stroke="#9aa6c4" stroke-width="2"/>${(k * 10 >= 22 || n % 50 === 0) && n ? textSvg(X(n), 86, txtN(n), { size: 13, weight: 700 }) : ''}`,
        )
        .join('');
      const cols = rowOf(m).filter((n) => n <= Math.min(span, v.L - 1));
      const xL = X(v.L) - k / 2;
      return {
        formula: `$${cutTex(v.L, v.a)}$ et $${cutTex(v.L, v.b)}$`,
        tone: right ? 'ok' : 'no',
        svg: `<rect x="${X0 - 12}" y="70" width="${LONG + 24}" height="150" rx="8" fill="#fffaf0" stroke="#e3d2b0" stroke-width="2"/>
          ${xL < X0 + LONG ? `<rect x="${xL}" y="70" width="${X0 + LONG + 12 - xL}" height="150" fill="#eef2fd" opacity="0.9"/>${textSvg(Math.min(xL + 8, X0 + LONG - 80), 214, '2e tour', { size: 14, anchor: 'start', cls: 'is-soft' })}` : ''}
          ${ticks}
          ${cols.map((n) => `<rect x="${X(n) - 7}" y="${ROW.a - 16}" width="14" height="${ROW.b - ROW.a + 32}" rx="7" fill="#fff1c2"/>`).join('')}
          ${rowOf(v.a)
            .filter((n) => n < v.L)
            .map((n) => hole(n, ROW.a, BLUE))
            .join('')}${again(v.a)
            .map((n) => hole(n, ROW.a, BLUE))
            .join('')}
          ${rowOf(v.b)
            .filter((n) => n < v.L)
            .map((n) => hole(n, ROW.b, AMBER))
            .join('')}${again(v.b)
            .map((n) => hole(n, ROW.b, AMBER))
            .join('')}
          ${offA !== null && offA <= span ? `<circle cx="${X(offA)}" cy="${ROW.a}" r="13" fill="none" stroke="#d9480f" stroke-width="3"/>` : ''}
          ${offB !== null && offB <= span ? `<circle cx="${X(offB)}" cy="${ROW.b}" r="13" fill="none" stroke="#d9480f" stroke-width="3"/>` : ''}
          <path d="M${xL} 58V232" stroke="#16203d" stroke-width="2.5" stroke-dasharray="7 5"/>
          ${gripSvg('cut', Math.min(X0 + LONG, xL), 256)}
          ${textSvg(X0, 300, `tambour : un trou tous les ${txtN(v.a)} crans`, { size: 16, anchor: 'start', cls: 'is-blue' })}
          ${textSvg(X0, 326, `cloche : un trou tous les ${txtN(v.b)} crans`, { size: 16, anchor: 'start' })}
          ${textSvg(X0 + LONG, 300, `bande de ${txtN(v.L)} crans`, { size: 17, anchor: 'end', cls: right ? 'is-ok' : 'is-no' })}`,
        lines: right
          ? v.L === m
            ? labLines({ kind: 'tape' }, v.a, v.b)
            : [
                `${txtN(v.L)} est un multiple commun de ${both(v.a, v.b)} : la bande recommence juste.`,
                `Mais elle a déjà sonné double au cran ${txtN(m)} : une bande plus courte marche aussi.`,
              ]
          : [
              v.L % v.a && v.L % v.b
                ? `À ${txtN(v.L)}, ni le tambour ni la cloche n’a fini son pas.`
                : v.L % v.a
                  ? `À ${txtN(v.L)}, le tambour n’a pas fini son pas : ${txtN(v.L)} n’est pas un multiple de ${txtN(v.a)}.`
                  : `À ${txtN(v.L)}, la cloche n’a pas fini son pas : ${txtN(v.L)} n’est pas un multiple de ${txtN(v.b)}.`,
            ],
      };
    },
  };
}

// ───────────────────────── the canvas ─────────────────────────

/** The exponents of both numbers, prime by prime: [{ p, ea, eb }], in order (PURE). */
export function columnsOf(a, b) {
  const [xa, xb] = [powersOf(a), powersOf(b)].map((xs) => new Map(xs.map(({ p, e }) => [p, e])));
  return [...new Set([...xa.keys(), ...xb.keys()])]
    .sort((x, y) => x - y)
    .map((p) => ({ p, ea: xa.get(p) ?? 0, eb: xb.get(p) ?? 0 }));
}
/** One column of cards per prime, its exponent raised by hand: the canvas of that length, its two friezes. */
function canvasBench(a, b) {
  const moved = movedFrom(a, b);
  const FLOOR = 340;
  const top = (cols) => Math.max(1, ...cols.map((c) => Math.max(c.ea, c.eb) + 1));
  const unit = (cols) => Math.min(40, 150 / top(cols));
  const value = (cols, k) => cols.reduce((n, c, i) => n * c.p ** (k[i] ?? 0), 1);
  const low = (a0, b0) => columnsOf(a0, b0).map((c) => Math.min(c.ea, c.eb));
  return {
    tag: 'Monte l’exposant de chaque facteur avec la poignée bleue',
    first: { a, b, k: [] },
    vars: [
      { ...VARS[0], before: 'motifs de', after: 'cm', max: 999, size: 3 },
      { ...VARS[1], before: 'et', after: 'cm', max: 999, size: 3 },
    ],
    cases: [
      { label: '40 et 48', set: { a: 40, b: 48, k: [] } },
      { label: '13 et 20', set: { a: 13, b: 20, k: [] } },
      { label: 'le piège : les plus petits exposants', set: (v) => ({ k: low(v.a, v.b), of: `${v.a}-${v.b}` }) },
    ],
    quests: [
      {
        ask: 'Fais une toile qui contient les deux motifs.',
        ok: (v) => {
          const L = value(columnsOf(v.a, v.b), v.k);
          return (L > 1 || moved(v)) && L % v.a === 0 && L % v.b === 0;
        },
      },
      {
        ask: 'Fais la toile la plus courte qui contient les deux motifs.',
        ok: (v) => {
          const L = value(columnsOf(v.a, v.b), v.k);
          return (L > 1 || moved(v)) && L === lcm(v.a, v.b);
        },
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
        const e = clamp(Math.round((FLOOR - y) / unit(cols)), 0, Math.max(c.ea, c.eb) + 1);
        return { k: v.k.map((old, j) => (j === Number(i) ? e : old)) };
      },
    },
    draw: (v) => {
      const cols = columnsOf(v.a, v.b);
      const u = unit(cols);
      const L = value(cols, v.k);
      const [inA, inB] = [L % v.a === 0, L % v.b === 0];
      const m = lcm(v.a, v.b);
      // the canvas: 600 px for its length, each frieze whole (its count) or cut at the seam
      const CX = 60;
      const CW = 600;
      const frieze = (len, y, color) => {
        const n = Math.floor(L / len);
        const w = (len / L) * CW;
        const rest = L - n * len;
        const shown = Math.min(n, 40);
        return `${Array.from({ length: shown }, (_, i) => `<rect x="${CX + i * w + 1}" y="${y}" width="${Math.max(1, w - 2)}" height="30" rx="4" fill="${color}" opacity="0.35"/>`).join('')}
          ${rest ? `<rect x="${CX + n * w + 1}" y="${y}" width="${Math.max(2, (rest / L) * CW - 2)}" height="30" rx="4" fill="#ffd9b0" stroke="#d9480f" stroke-width="2" stroke-dasharray="5 3"/>` : ''}
          ${textSvg(CX + CW + 10, y + 22, rest ? 'coupé' : `${txtN(n)} entiers`, { size: 15, anchor: 'start', cls: rest ? 'is-no' : 'is-ok' })}`;
      };
      const colW = Math.min(110, 560 / Math.max(cols.length, 1));
      return {
        formula: `$${powTex(cols.map((c, i) => ({ p: c.p, e: v.k[i] ?? 0 })))} = ${texN(L)}$`,
        tone: inA && inB ? 'ok' : 'no',
        svg: `<rect x="${CX}" y="18" width="${CW}" height="84" rx="6" fill="#fffaf0" stroke="${BLUE}" stroke-width="2"/>
          ${frieze(v.a, 26, BLUE)}${frieze(v.b, 64, AMBER)}
          ${textSvg(CX, 128, `toile de ${txtN(L)} cm : motifs de ${txtN(v.a)} cm (bleus) et de ${txtN(v.b)} cm`, { size: 15, anchor: 'start' })}
          ${cols
            .map((c, i) => {
              const x = 80 + i * colW;
              const e = v.k[i] ?? 0;
              const need = Math.max(c.ea, c.eb);
              return `${Array.from({ length: e }, (_, j) => `<rect x="${x}" y="${FLOOR - (j + 1) * u + 2}" width="56" height="${u - 4}" rx="6" fill="${j < need ? '#dbe6ff' : '#ffe2c6'}" stroke="${BLUE}" stroke-width="2"/>${u >= 20 ? textSvg(x + 28, FLOOR - j * u - u / 2 + 6, txtN(c.p), { size: Math.min(17, u - 6) }) : ''}`).join('')}
                <path d="M${x - 6} ${FLOOR}h68" stroke="#16203d" stroke-width="3"/>
                ${textSvg(x + 28, FLOOR + 24, `${txtN(c.p)} : ${txtN(c.ea)} et ${txtN(c.eb)}`, { size: 13, weight: 700 })}
                ${gripSvg(`up:${i}`, x + 28, FLOOR - e * u - 18, 'y')}`;
            })
            .join('')}`,
        lines:
          inA && inB && L === m
            ? labLines({ kind: 'canvas' }, v.a, v.b)
            : inA && inB
              ? [
                  `La toile contient les deux motifs, mais un exposant est plus grand qu’il ne faut : ${txtN(m)} cm suffisent.`,
                ]
              : [
                  !inA && !inB
                    ? `Avec ${txtN(L)} cm, les deux frises sont coupées.`
                    : `Avec ${txtN(L)} cm, la frise de ${txtN(inA ? v.b : v.a)} cm est coupée : il manque un facteur.`,
                ],
      };
    },
  };
}

// ───────────────────────── the gears ─────────────────────────

/** Two meshed wheels to scale, the crank turned by hand. */
function gearsBench(a, b) {
  const CY = 180;
  const geo = (v) => {
    const [na, nb] = [Math.min(v.a, v.b), Math.max(v.a, v.b)];
    const p = Math.min(26, (2 * Math.PI * 140) / nb);
    const ra = (na * p) / (2 * Math.PI);
    const rb = (nb * p) / (2 * Math.PI);
    const A = [40 + ra + 10, CY];
    return { na, nb, p, ra, rb, A, B: [A[0] + ra + rb, CY] };
  };
  const wheel = (cx, cy, n, r, deg, color, phase) => {
    const d = Math.min(8, r * 0.12);
    const pts = [];
    for (let i = 0; i < n; i += 1) {
      const c = ((i + phase) / n) * 2 * Math.PI;
      const h = Math.PI / n;
      for (const [ang, rad] of [
        [c - h * 0.98, r - d],
        [c - h * 0.45, r + d],
        [c + h * 0.45, r + d],
        [c + h * 0.98, r - d],
      ])
        pts.push(`${(Math.cos(ang) * rad).toFixed(1)},${(Math.sin(ang) * rad).toFixed(1)}`);
    }
    const mark = phase ? 180 : 0;
    const mr = (mark * Math.PI) / 180;
    return `<g transform="translate(${cx} ${cy}) rotate(${deg.toFixed(2)})"><polygon points="${pts.join(' ')}" fill="#f4f7ff" stroke="${color}" stroke-width="2.5"/><circle r="${Math.max(8, r * 0.18)}" fill="#fff" stroke="${color}" stroke-width="2"/><circle cx="${(Math.cos(mr) * (r - d - 9)).toFixed(1)}" cy="${(Math.sin(mr) * (r - d - 9)).toFixed(1)}" r="7" fill="#e03131"/></g>`;
  };
  return {
    tag: 'Tourne la manivelle de la petite roue',
    first: { a, b, t: 0 },
    vars: [
      { ...VARS[0], before: 'roues de', after: 'dents', min: 3 },
      { ...VARS[1], before: 'et', after: 'dents ; dents passées :', min: 3 },
      { id: 't', min: 0, max: 9999, size: 4, hook: 'data-am-lab-t' },
    ],
    cases: [
      { label: '20 et 32', set: { a: 20, b: 32, t: 0 } },
      { label: '14 et 35', set: { a: 14, b: 35, t: 0 } },
      { label: 'le piège : a + b dents', set: (v) => ({ t: v.a + v.b }) },
    ],
    quests: [
      {
        ask: 'Tourne jusqu’à ce que les repères se retrouvent face à face.',
        ok: (v) => v.t > 0 && v.t % lcm(v.a, v.b) === 0,
      },
      { ask: 'Va jusqu’au deuxième rendez-vous.', ok: (v) => v.t === 2 * lcm(v.a, v.b) },
    ],
    settle: (v) => ({ t: clamp(Math.round(v.t), 0, 9999) }),
    view: VIEW,
    drag: {
      crank: ([x, y], v) => {
        const g = geo(v);
        const now = (360 * v.t) / g.na;
        const want = (Math.atan2(y - g.A[1], x - g.A[0]) * 180) / Math.PI - 90;
        let d = ((((want - now) % 360) + 540) % 360) - 180;
        if (d <= 0) return {}; // forward only
        d = Math.min(d, 60);
        return { t: clamp(Math.round(v.t + (d / 360) * g.na), 0, 9999) };
      },
    },
    press: { turn: (v) => ({ t: clamp(v.t + geo(v).na, 0, 9999) }) },
    draw: (v) => {
      const g = geo(v);
      const s = meshAt(g.na, g.nb, v.t);
      const m = lcm(v.a, v.b);
      const ang = (s.angA * Math.PI) / 180 + Math.PI / 2;
      const hr = g.ra * 0.62;
      const [hx, hy] = [g.A[0] + Math.cos(ang) * hr, g.A[1] + Math.sin(ang) * hr];
      const RX = 470;
      return {
        formula: `$${cutTex(v.t, g.na)}$ et $${cutTex(v.t, g.nb)}$`,
        tone: s.face ? 'ok' : '',
        svg: `${wheel(...g.A, g.na, g.ra, s.angA, BLUE, 0)}${wheel(...g.B, g.nb, g.rb, s.angB, AMBER, (g.nb / 2 + 0.5) % 1)}
          <path d="M${g.A[0]} ${g.A[1]}L${hx.toFixed(1)} ${hy.toFixed(1)}" stroke="#16203d" stroke-width="6" stroke-linecap="round"/>
          ${gripSvg('crank', hx, hy, 'xy')}
          <rect x="${RX}" y="40" width="236" height="230" rx="14" fill="#fff" stroke="#d6dcf0" stroke-width="2"/>
          ${textSvg(RX + 16, 76, 'dents passées', { size: 15, anchor: 'start', weight: 700 })}${textSvg(RX + 220, 76, txtN(v.t), { size: 22, anchor: 'end', cls: 'is-blue' })}
          ${textSvg(RX + 16, 124, `tours, roue de ${txtN(g.na)}`, { size: 15, anchor: 'start', weight: 700 })}${textSvg(RX + 220, 124, txtN(s.turnsA), { size: 20, anchor: 'end' })}
          ${textSvg(RX + 16, 170, `tours, roue de ${txtN(g.nb)}`, { size: 15, anchor: 'start', weight: 700 })}${textSvg(RX + 220, 170, txtN(s.turnsB), { size: 20, anchor: 'end' })}
          ${s.face ? textSvg(RX + 118, 222, 'repères face à face', { size: 16, cls: 'is-ok' }) : ''}
          <g data-press="turn" transform="translate(${RX} 290)"><rect width="236" height="44" rx="12" fill="${BLUE}"/>${textSvg(118, 29, `un tour de la roue de ${txtN(g.na)}`, { size: 15, cls: 'is-white' })}</g>`,
        lines: s.face
          ? v.t === m
            ? labLines({ kind: 'gears' }, v.a, v.b)
            : [
                `${txtN(v.t)} dents : les repères se retrouvent encore, au ${txtN(v.t / m)}e rendez-vous.`,
                `Le premier était après ${txtN(m)} dents.`,
              ]
          : v.t
            ? [
                v.t === v.a + v.b
                  ? `${txtN(v.t)} dents, c’est ${both(v.a, v.b)} ajoutés : les repères ne sont pas face à face.`
                  : `${txtN(v.t)} dents passées : ${v.t % g.na ? `la roue de ${txtN(g.na)} n’a pas fini son tour` : `la roue de ${txtN(g.nb)} n’a pas fini son tour`}.`,
              ]
            : ['Les repères sont face à face au départ. Tourne : quand se retrouvent-ils ?'],
      };
    },
  };
}

// ───────────────────────── the calendar ─────────────────────────

/** The wall calendar of two automata: one day of play, then their rests; a day touched. */
function calendarBench(r1, r2) {
  const moved = (v) => v.a !== r1 || v.b !== r2;
  const COLS = 14;
  const ROWS = 5;
  const SPAN = COLS * ROWS;
  const CW = 46;
  const CH = 44;
  const X0 = 38;
  const Y0 = 64;
  return {
    tag: 'Touche un jour du calendrier',
    first: { a: r1, b: r2, d: 1 },
    vars: [
      {
        id: 'a',
        before: 'repos de',
        after: 'jours et',
        min: REST_RANGE[0],
        max: REST_RANGE[1],
        size: 2,
        hook: 'data-am-lab-a',
      },
      { id: 'b', after: 'jours ; jour', min: REST_RANGE[0], max: REST_RANGE[1], size: 2, hook: 'data-am-lab-b' },
      { id: 'd', min: 1, max: 999, size: 3, hook: 'data-am-lab-d' },
    ],
    cases: [
      { label: 'repos 3 et 9', set: { a: 3, b: 9, d: 1 } },
      { label: 'repos 5 et 7', set: { a: 5, b: 7, d: 1 } },
      { label: 'le piège : le jour du multiple', set: (v) => ({ d: clamp(lcm(v.a + 1, v.b + 1), 1, 999) }) },
    ],
    quests: [
      {
        ask: 'Touche le premier jour, après le jour 1, où les deux jouent.',
        ok: (v) => (moved(v) || v.d > 1) && v.d === 1 + lcm(v.a + 1, v.b + 1),
      },
    ],
    settle: (v) => ({ d: clamp(v.d, 1, 999) }),
    view: VIEW,
    press: {
      day: (v, d) => ({ d: Number(d) }),
      page: (v, s) => ({ d: clamp(v.d + Number(s) * SPAN, 1, 999) }),
    },
    draw: (v) => {
      const [ca, cb] = [v.a + 1, v.b + 1];
      const first = Math.floor((v.d - 1) / SPAN) * SPAN + 1;
      const m = lcm(ca, cb);
      const pa = playsOn(v.d, ca);
      const pb = playsOn(v.d, cb);
      const cells = Array.from({ length: SPAN }, (_, i) => {
        const d = first + i;
        const x = X0 + (i % COLS) * CW;
        const y = Y0 + Math.floor(i / COLS) * CH;
        const on = [playsOn(d, ca) ? BLUE : null, playsOn(d, cb) ? AMBER : null].filter(Boolean);
        return `<g data-press="day:${d}"><rect x="${x + 2}" y="${y + 2}" width="${CW - 4}" height="${CH - 4}" rx="7" fill="${d === v.d ? '#dbe6ff' : '#fff'}" stroke="${d === v.d ? BLUE : '#d6dcf0'}" stroke-width="${d === v.d ? 3 : 1.5}"/>${textSvg(x + 8, y + 17, txtN(d), { size: 13, anchor: 'start', weight: 700 })}${on.map((c, j) => `<circle cx="${x + 14 + j * 15}" cy="${y + 30}" r="6" fill="${c}"/>`).join('')}</g>`;
      }).join('');
      return {
        formula: `$${texN(v.d)} = 1 + ${texN(v.d - 1)}$`,
        tone: pa && pb && v.d > 1 ? 'ok' : '',
        svg: `${textSvg(X0, 40, `jours ${txtN(first)} à ${txtN(first + SPAN - 1)}`, { size: 16, anchor: 'start' })}
          ${textSvg(X0 + 330, 40, `● repos ${txtN(v.a)} : cycle de ${txtN(ca)}`, { size: 15, anchor: 'start', cls: 'is-blue' })}
          ${textSvg(X0 + 520, 40, `● repos ${txtN(v.b)} : cycle de ${txtN(cb)}`, { size: 15, anchor: 'start' })}
          ${cells}
          ${first > 1 ? `<g data-press="page:-1" transform="translate(${X0} 300)"><rect width="150" height="40" rx="12" fill="#fff" stroke="${BLUE}" stroke-width="2"/>${textSvg(75, 26, '◀ jours d’avant', { size: 15, cls: 'is-blue' })}</g>` : ''}
          ${first + SPAN <= 999 ? `<g data-press="page:1" transform="translate(${X0 + COLS * CW - 150} 300)"><rect width="150" height="40" rx="12" fill="#fff" stroke="${BLUE}" stroke-width="2"/>${textSvg(75, 26, 'jours d’après ▶', { size: 15, cls: 'is-blue' })}</g>` : ''}`,
        lines:
          pa && pb && v.d > 1
            ? v.d === 1 + m
              ? labLines({ kind: 'calendar' }, v.a, v.b)
              : [`Le jour ${txtN(v.d)}, les deux jouent, mais ils avaient déjà rejoué ensemble le jour ${txtN(1 + m)}.`]
            : [
                v.d === 1
                  ? 'Le jour 1, les deux jouent : c’est le départ.'
                  : `Le jour ${txtN(v.d)}, ${pa ? 'le premier joue, le second se repose' : pb ? 'le second joue, le premier se repose' : 'aucun ne joue'}.`,
                ...(v.d === m && v.d > 1 ? [`${txtN(m)} jours APRÈS le jour 1, on est le jour ${txtN(1 + m)}.`] : []),
              ],
      };
    },
  };
}

const BENCHES = { tape: tapeBench, canvas: canvasBench, gears: gearsBench, calendar: calendarBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'tape', first = [12, 16] } = {}) => ({
  prefix: 'am',
  kind,
  ...BENCHES[kind](...first),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
