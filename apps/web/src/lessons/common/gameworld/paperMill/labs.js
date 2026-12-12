/**
 * « Le moulin à papier » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the mill's own things moved by hand. The window's `lab` carries its kind (`{ kind,
 * first }`, the story's): 'quotient' — a sheet folded and unfolded, its tiles paired on the rack; 'inverse' — a strip of
 * 1 m cut in a again and again, the part under the loupe; 'definition' — the A0 table paved with 2^m sheets An; 'regles'
 * — a pallet of n levels of 10^m, or a roll of 10^p m cut in labels of 10^q m. A bench only shows: it never marks him.
 */
import { bench, clamp, textSvg } from '../kit2d/bench';
import { cellsOf, factorsTex, formatPx, pow, round, texN, txtN, unfoldOf, unfoldTex } from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';
const INK = '#16203d';

/** A power drawn in SVG text: the exponent raised (the last thing of its line). */
const sup = (a, e) => `${a}<tspan dy="-9" font-size="16">${String(e).replace('-', '−')}</tspan>`;
/** A press button of a bench. */
const btn = (id, label, x, y, w = 150) =>
  `<g data-press="${id}" transform="translate(${x} ${y})" style="cursor:pointer"><rect width="${w}" height="42" rx="12" fill="${BLUE}"/>${textSvg(w / 2, 27, label, { size: 16, cls: 'is-white' })}</g>`;
const ints = (v, keys, lo, hi) => Object.fromEntries(keys.map((k) => [k, clamp(Math.round(v[k]), lo, hi)]));

// ───────────────────────── 'quotient': the folds and their pairs ─────────────────────────

/** What remains of d unfolds in b over p folds in a, said (PURE). */
export function quotientLines(a, b, p, d) {
  if (a !== b && p > 0 && d > 0)
    return [
      `Un ${b} en haut et un ${a} en bas ne font pas une paire.`,
      'Rien ne se simplifie : seul un même facteur fait une paire.',
    ];
  const rest = Math.abs(d - p);
  const pairs = a === b ? Math.min(p, d) : 0;
  const head = pairs ? `${pairs} paire${pairs > 1 ? 's' : ''} : chacune vaut 1.` : 'Aucune paire.';
  if (d === p) return [head, 'Il reste 1 : la feuille est revenue à sa taille.'];
  const odd =
    (p + d) % 2 === 1 && a === b ? ['Un nombre impair de gestes ne ramène jamais la feuille à sa taille.'] : [];
  return d > p
    ? [head, `Il reste ${rest} facteur${rest > 1 ? 's' : ''} ${b} en haut : × ${txtN(b ** rest)}.`, ...odd]
    : [head, `Il reste ${rest} facteur${rest > 1 ? 's' : ''} ${a} en bas : ÷ ${txtN(a ** rest)}.`, ...odd];
}

function quotientBench(a = 2, p = 5, d = 2) {
  return {
    tag: 'Plie, déplie : les tuiles se rangent, les paires se barrent',
    first: { a, b: a, p, d },
    vars: [
      { id: 'b', before: 'déplier en', min: 2, max: 5, digits: 0, size: 2, hook: 'data-pm-lab-b' },
      { id: 'a', before: 'plier en', min: 2, max: 5, digits: 0, size: 2, hook: 'data-pm-lab-a' },
      { id: 'd', before: 'déplis', min: 0, max: 8, digits: 0, size: 2, hook: 'data-pm-lab-d' },
      { id: 'p', before: 'plis', min: 0, max: 8, digits: 0, size: 2, hook: 'data-pm-lab-p' },
    ],
    cases: [
      { label: 'la fiche de Sami', set: { a: 2, b: 2, p: 5, d: 2 } },
      { label: 'la carte de Maëlle', set: { a: 2, b: 2, p: 2, d: 4 } },
      { label: 'piège : un 3 et un 2', set: { a: 2, b: 3, p: 1, d: 1 } },
    ],
    quests: [
      {
        ask: 'Avec 2 déplis, rends la feuille 16 fois plus petite.',
        ok: (v) => v.a === 2 && v.b === 2 && v.d === 2 && v.p === 6,
      },
      { ask: 'Ramène la feuille à sa taille en 6 gestes.', ok: (v) => v.a === v.b && v.p === 3 && v.d === 3 },
    ],
    settle: (v) => ({ ...ints(v, ['a', 'b'], 2, 5), ...ints(v, ['p', 'd'], 0, 8) }),
    view: VIEW,
    press: {
      fold: (v) => ({ p: Math.min(8, v.p + 1) }),
      unfold: (v) => ({ d: Math.min(8, v.d + 1) }),
      again: () => ({ p: 0, d: 0 }),
    },
    draw: (v) => {
      const same = v.a === v.b;
      const pairs = same ? Math.min(v.p, v.d) : 0;
      let svg = `<line x1="24" y1="128" x2="400" y2="128" stroke="${INK}" stroke-width="3"/>`;
      svg += textSvg(24, 34, 'dépliés : en haut', { size: 16, anchor: 'start', weight: 700 });
      svg += textSvg(24, 226, 'pliés : en bas', { size: 16, anchor: 'start', weight: 700 });
      const tile = (x, y, s, paired) =>
        `<rect x="${x}" y="${y}" width="40" height="46" rx="8" fill="${paired ? '#e9ecf3' : '#fff'}" stroke="${paired ? '#aab3c7' : BLUE}" stroke-width="2.5"/>${textSvg(x + 20, y + 31, paired ? '1' : s, { size: 20, cls: paired ? 'is-soft' : '' })}`;
      for (let i = 0; i < v.d; i += 1) svg += tile(24 + i * 46, 50, v.b, i < pairs);
      for (let i = 0; i < v.p; i += 1) svg += tile(24 + i * 46, 150, v.a, i < pairs);
      // the sheet: its area b^d ÷ a^p of the outline (an A0 drawn 140 × 198), capped at the bench's room
      const ratio = v.b ** v.d / v.a ** v.p;
      const k = Math.min(1.5, Math.sqrt(ratio));
      const [w, h] = [round(140 * k, 2), round(198 * k, 2)];
      svg += `<rect x="470" y="40" width="140" height="198" fill="none" stroke="#9aa3b5" stroke-width="2" stroke-dasharray="6 5"/>`;
      svg += `<rect x="470" y="40" width="${Math.max(w, 2)}" height="${Math.max(h, 2)}" rx="3" fill="#fff" stroke="${BLUE}" stroke-width="2.5" opacity="0.92"/>`;
      if (ratio > 2.25) svg += textSvg(620, 262, 'plus grande que le cadre', { size: 16, cls: 'is-no' });
      svg +=
        btn('fold', 'plier', 24, 300, 130) +
        btn('unfold', 'déplier', 168, 300, 130) +
        btn('again', 'tout déplier', 312, 300, 150);
      const tex = `\\dfrac{${factorsTex(v.b, v.d)}}{${factorsTex(v.a, v.p)}}`;
      const res = !same
        ? ''
        : v.d === v.p
          ? ' = 1'
          : v.d > v.p
            ? ` = ${factorsTex(v.b, v.d - v.p)}`
            : ` = \\dfrac{1}{${factorsTex(v.a, v.p - v.d)}}`;
      return { formula: `$${tex}${res}$`, tone: same ? 'ok' : 'no', svg, lines: quotientLines(v.a, v.b, v.p, v.d) };
    },
  };
}

// ───────────────────────── 'inverse': a strip cut in a, n times ─────────────────────────

/** a⁻ⁿ said (PURE). */
export function inverseLines(a, n) {
  if (n === 0) return [`$${a}^{0} = 1$ : la bande n’est pas coupée, 1 m.`];
  const v = pow(a, -n);
  return [
    `Une part : $\\dfrac{1}{${a}^{${n}}}$ m, soit ${txtN(v, 8)} m.`,
    'C’est une longueur : un nombre positif, plus petit que 1.',
  ];
}

function inverseBench(a = 10, n = 1) {
  const S = { x: 40, w: 640 };
  return {
    tag: 'Coupe la bande en parts égales, encore et encore',
    first: { a, n },
    vars: [
      { id: 'a', before: 'en', after: 'parts', min: 2, max: 10, digits: 0, size: 2, hook: 'data-pm-lab-a' },
      { id: 'n', before: 'coupes', min: 0, max: 6, digits: 0, size: 2, hook: 'data-pm-lab-n' },
    ],
    cases: [
      { label: '$10^{-3}$ m', set: { a: 10, n: 3 } },
      { label: '$2^{-3}$ m', set: { a: 2, n: 3 } },
      { label: '$5^{-2}$ m', set: { a: 5, n: 2 } },
      { label: 'piège : $2^{-3}$ n’est pas $-8$', set: { a: 2, n: 3 } },
    ],
    quests: [
      { ask: 'Obtiens une part de 0,04 m.', ok: (v) => v.a === 5 && v.n === 2 },
      { ask: 'Obtiens une part de 0,0625 m.', ok: (v) => v.a === 2 && v.n === 4 },
    ],
    settle: (v) => ({ ...ints(v, ['a'], 2, 10), ...ints(v, ['n'], 0, 6) }),
    view: VIEW,
    press: {
      cut: (v) => ({ n: Math.min(6, v.n + 1) }),
      glue: (v) => ({ n: Math.max(0, v.n - 1) }),
    },
    draw: (v) => {
      const len = pow(v.a, -v.n);
      let svg = textSvg(S.x, 34, 'la bande de 1 m', { size: 16, anchor: 'start', weight: 700 });
      svg += `<rect x="${S.x}" y="46" width="${S.w}" height="40" rx="3" fill="#fff" stroke="#9aa3b5" stroke-width="2"/>`;
      svg += `<rect x="${S.x}" y="46" width="${Math.max(2, round(S.w * len, 3))}" height="40" rx="3" fill="#dfe8fb" stroke="${BLUE}" stroke-width="2.5"/>`;
      for (let i = 0; i <= 10; i += 1)
        svg += `<line x1="${S.x + i * 64}" y1="90" x2="${S.x + i * 64}" y2="${i % 5 ? 100 : 106}" stroke="${INK}" stroke-width="1.5"/>`;
      svg +=
        textSvg(S.x, 124, '0', { size: 16, anchor: 'start' }) +
        textSvg(S.x + S.w, 124, '1 m', { size: 16, anchor: 'end' });
      // the loupe: the part fills the width again, its ruler in its own unit
      svg += textSvg(
        S.x,
        168,
        v.n ? `sous la loupe : la part grossie ${txtN(v.a ** v.n)} fois` : 'sous la loupe : rien à grossir',
        {
          size: 16,
          anchor: 'start',
          weight: 700,
        },
      );
      svg += `<rect x="${S.x}" y="180" width="${S.w}" height="40" rx="3" fill="#dfe8fb" stroke="${BLUE}" stroke-width="2.5"/>`;
      svg += textSvg(S.x + S.w / 2, 207, `${txtN(len, 8)} m`, { size: 18 });
      svg +=
        textSvg(S.x, 244, '0', { size: 16, anchor: 'start' }) +
        textSvg(S.x + S.w, 244, `${txtN(len, 8)} m`, { size: 16, anchor: 'end' });
      svg += btn('cut', `couper en ${v.a}`, S.x, 300, 170) + btn('glue', 'recoller', S.x + 190, 300, 150);
      const den = v.n ? `\\dfrac{1}{${v.a}^{${v.n}}}` : '1';
      return {
        formula: `$${v.a}^{${-v.n}} = ${den} = ${texN(len, 8)}$`,
        tone: 'ok',
        svg,
        lines: inverseLines(v.a, v.n),
      };
    },
  };
}

// ───────────────────────── 'definition': the A0 paved with 2^m sheets An ─────────────────────────

/** 2^m sheets An, said (PURE). */
export function definitionLines(m, n) {
  const r = unfoldOf(m, -n, '×');
  const head = `${r.pairs} paire${r.pairs > 1 ? 's' : ''} se simplifie${r.pairs > 1 ? 'nt' : ''}.`;
  if (r.e === 0) return [head, 'Il reste 1 : $2^{0} = 1$ m², la table entière.'];
  return r.e > 0
    ? [head, `Il reste ${r.e} facteur${r.e > 1 ? 's' : ''} 2 en haut : $2^{${r.e}}$ m², plus que la table.`]
    : [head, `Il reste ${-r.e} facteur${r.e < -1 ? 's' : ''} 2 en bas : $2^{${r.e}}$ m², une feuille A${-r.e}.`];
}

function definitionBench(n = 4, m = 3) {
  const T0 = { x: 40, y: 20, k: 300 / 476 };
  return {
    tag: 'Pave la table : des feuilles plus nombreuses ou plus petites',
    first: { n, m },
    vars: [
      { id: 'm', before: '$2^{m}$ feuilles, m =', min: 0, max: 8, digits: 0, size: 2, hook: 'data-pm-lab-m' },
      { id: 'n', before: 'format A', min: 1, max: 8, digits: 0, size: 2, hook: 'data-pm-lab-n' },
    ],
    cases: [
      { label: '$2^{3} \\times 2^{-4}$', set: { m: 3, n: 4 } },
      { label: '$2^{5} \\times 2^{-5}$', set: { m: 5, n: 5 } },
      { label: 'piège : $2^{-4} + 2^{-4}$', set: { m: 1, n: 4 } },
    ],
    quests: [{ ask: 'Pave une feuille A2 avec des feuilles A7.', ok: (v) => v.n === 7 && v.m === 5 }],
    settle: (v) => ({ ...ints(v, ['m'], 0, 8), ...ints(v, ['n'], 1, 8) }),
    view: VIEW,
    press: {
      more: (v) => ({ m: Math.min(8, v.m + 1) }),
      less: (v) => ({ m: Math.max(0, v.m - 1) }),
      smaller: (v) => ({ n: Math.min(8, v.n + 1) }),
      bigger: (v) => ({ n: Math.max(1, v.n - 1) }),
    },
    draw: (v) => {
      const [w, h] = formatPx(0).map((x) => round(x * T0.k, 2));
      let svg = `<rect x="${T0.x}" y="${T0.y}" width="${w}" height="${h}" fill="#f4ead8" stroke="#c9b48c" stroke-width="2"/>`;
      const cells = cellsOf(v.n, 0, 0);
      const count = 2 ** v.m;
      cells.slice(0, Math.min(count, cells.length)).forEach(([x, y, cw, ch]) => {
        svg += `<rect x="${round(T0.x + x * T0.k, 2)}" y="${round(T0.y + y * T0.k, 2)}" width="${round(cw * T0.k, 2)}" height="${round(ch * T0.k, 2)}" fill="#fff" stroke="${BLUE}" stroke-width="${v.n > 6 ? 0.8 : 1.6}"/>`;
      });
      if (count > cells.length)
        svg += textSvg(T0.x + w / 2, T0.y + h + 22, 'les feuilles dépassent la table', { size: 16, cls: 'is-no' });
      svg += textSvg(300, 50, `${count} feuille${count > 1 ? 's' : ''} A${v.n}`, { size: 20, anchor: 'start' });
      svg += btn('more', 'deux fois plus', 300, 90, 170) + btn('less', 'deux fois moins', 490, 90, 170);
      svg += btn('smaller', 'format plus petit', 300, 150, 170) + btn('bigger', 'format plus grand', 490, 150, 170);
      const r = unfoldOf(v.m, -v.n, '×');
      const wide = v.m + v.n > 9;
      const middle = wide ? '' : ` = ${unfoldTex(2, v.m, -v.n, '×', r.pairs)}`;
      return {
        formula: `$2^{${v.m}} \\times 2^{-${v.n}}${middle} = 2^{${r.e}}$`,
        tone: 'ok',
        svg,
        lines: definitionLines(v.m, v.n),
      };
    },
  };
}

// ───────────────────────── 'regles': the pallet and the roll ─────────────────────────

function reglesBench(m = 2, n = 3, p = 4, q = -2) {
  return {
    tag: 'Compte sans tout écrire : la palette ou la bobine',
    first: { tool: 0, m, n, p, q },
    vars: [
      { id: 'm', before: 'un niveau : $10^{m}$, m =', min: 1, max: 4, digits: 0, size: 2, hook: 'data-pm-lab-m' },
      { id: 'n', before: 'niveaux', min: 1, max: 4, digits: 0, size: 2, hook: 'data-pm-lab-n' },
      { id: 'p', before: 'bobine $10^{p}$ m, p =', min: -6, max: 6, digits: 0, size: 2, hook: 'data-pm-lab-p' },
      { id: 'q', before: 'étiquette $10^{q}$ m, q =', min: -6, max: 6, digits: 0, size: 2, hook: 'data-pm-lab-q' },
    ],
    cases: [
      { label: '$(10^{2})^{3}$', set: { tool: 0, m: 2, n: 3 } },
      { label: '$\\dfrac{10^{4}}{10^{-2}}$', set: { tool: 1, p: 4, q: -2 } },
      { label: 'piège : $\\dfrac{10^{-3}}{10^{-5}}$', set: { tool: 1, p: -3, q: -5 } },
    ],
    quests: [
      { ask: 'Charge une palette de $10^{12}$ étiquettes.', ok: (v) => v.tool === 0 && v.m * v.n === 12 && v.n === 3 },
      { ask: 'Trouve une bobine qui donne une seule étiquette.', ok: (v) => v.tool === 1 && v.p === v.q },
    ],
    settle: (v) => ({ tool: v.tool ? 1 : 0, ...ints(v, ['m', 'n'], 1, 4), ...ints(v, ['p', 'q'], -6, 6) }),
    view: VIEW,
    press: { tool: (v, arg) => ({ tool: Number(arg) }) },
    draw: (v) => {
      let svg = btn('tool:0', 'la palette', 24, 14, 140) + btn('tool:1', 'la bobine', 176, 14, 140);
      svg += `<rect x="${v.tool ? 176 : 24}" y="60" width="140" height="5" rx="2" fill="${ORANGE}"/>`;
      if (v.tool === 0) {
        for (let i = 0; i < v.n; i += 1) {
          const y = 290 - i * 56;
          svg += `<rect x="40" y="${y}" width="300" height="48" rx="6" fill="#f3e2c4" stroke="#8a5f2b" stroke-width="2"/>`;
          for (let j = 0; j < v.m; j += 1)
            svg += `<rect x="${54 + j * 40}" y="${y + 8}" width="32" height="32" rx="5" fill="#fff" stroke="${BLUE}" stroke-width="2"/>${textSvg(70 + j * 40, y + 30, '10', { size: 16 })}`;
          svg += textSvg(330, y + 31, `niveau ${i + 1}`, { size: 16, anchor: 'end', weight: 700 });
        }
        svg += textSvg(420, 200, `${v.n} niveaux de ${v.m} facteurs 10`, { size: 17, anchor: 'start' });
        svg += textSvg(420, 240, sup(10, v.m * v.n), { size: 30, anchor: 'start' });
        return {
          formula: `$(10^{${v.m}})^{${v.n}} = 10^{${v.m} \\times ${v.n}} = 10^{${v.m * v.n}}$`,
          tone: 'ok',
          svg,
          lines: [`${v.n} niveaux de ${v.m} facteurs : on multiplie, ${v.m} × ${v.n} = ${v.m * v.n}.`],
        };
      }
      const e = v.p - v.q;
      svg += `<circle cx="110" cy="200" r="70" fill="#fff" stroke="${BLUE}" stroke-width="3"/><circle cx="110" cy="200" r="22" fill="#dfe8fb" stroke="${BLUE}" stroke-width="2"/>`;
      svg += textSvg(110, 300, sup(10, v.p) + ' m', { size: 20 });
      svg += `<rect x="240" y="150" width="90" height="40" rx="4" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>`;
      svg += textSvg(285, 220, `étiquette : ${sup(10, v.q)} m`, { size: 16 });
      svg += textSvg(420, 200, 'étiquettes :', { size: 17, anchor: 'start' });
      svg += textSvg(420, 240, sup(10, e), { size: 30, anchor: 'start', cls: e < 0 ? 'is-no' : '' });
      const sub = v.q < 0 ? `${v.p} - (${v.q})` : `${v.p} - ${v.q}`;
      return {
        formula: `$\\dfrac{10^{${v.p}}}{10^{${v.q}}} = 10^{${sub}} = 10^{${e}}$`,
        tone: e < 0 ? 'no' : 'ok',
        svg,
        lines: [
          `Un quotient : on soustrait les exposants, avec leurs signes.`,
          e < 0
            ? 'L’étiquette est plus longue que la bobine : pas une seule étiquette entière.'
            : e === 0
              ? 'Une seule étiquette : $10^{0} = 1$.'
              : `$10^{${e}}$ étiquettes.`,
        ],
      };
    },
  };
}

const BENCHES = { quotient: quotientBench, inverse: inverseBench, definition: definitionBench, regles: reglesBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'quotient', first = [] } = {}) => ({
  prefix: 'pm',
  kind,
  ...BENCHES[kind](...[].concat(first)),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
