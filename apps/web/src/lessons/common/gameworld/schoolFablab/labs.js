/**
 * « Le fablab du collège » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the day's own objects, large, moved by hand. The window's `lab` carries its data
 * (`{ kind, … }`, the story's).
 *   simuler     a wheel of N equal parts he paints (a tap on a part paints up to it), the spreadsheet's bounds, the runs
 *               of 100 draws: the orange count and its frequency;
 *   stabiliser  a bag of N tokens, k golden (typed, or a tap on a token): the rows 10 / 100 / 1 000 / 10 000 draws and
 *               the probability's dashed line;
 *   juger       a die of f faces (a hollow under the last face, or not), its throws typed: the tubes, the band where a
 *               balanced die is expected, the biggest gap.
 * Every series is drawn from a SEED (`kit2d/resume.js › seeded`): the same state, the same draws — a bench is pure and
 * only shows, it never marks. Pure readers (`orangeOf`, `goldAt`, `dieTally`; `gapOf` is field.js's) are tested.
 */
import { seeded } from '../kit2d/resume';
import { bench, clamp, textSvg } from '../kit2d/bench';
import { fr } from '../kit2d/num';
import { COLORS, INK, gapOf, polar, sector } from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const RED = '#e0405e';
const dec = (v, digits = 2) => fr(Math.round(v * 10 ** digits) / 10 ** digits, digits).replace(',', '{,}');
const sp = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
const txtN = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// ───────────────────────── pure readers ─────────────────────────

/** The orange draws among `n` draws of =ALEA.ENTRE.BORNES(lo;parts), orange if 1 ≤ draw ≤ k; zero: draws on no part. */
export function orangeOf({ lo, parts, k, n }, seed = 7) {
  const r = seeded(seed + 97 * parts + lo);
  let hits = 0;
  let none = 0;
  for (let i = 0; i < n; i += 1) {
    const d = lo + Math.floor(r() * (parts - lo + 1));
    if (d < 1) none += 1;
    else if (d <= k) hits += 1;
  }
  return { hits, none };
}
/** The golden draws among the first `m` of a bag of `tokens`, `k` golden (each draw put back). PURE. */
export function goldAt({ tokens, k }, m, seed = 11) {
  const r = seeded(seed + 31 * tokens + k);
  let g = 0;
  for (let i = 0; i < m; i += 1) if (r() * tokens < k) g += 1;
  return g;
}
/** The tally of a die of `faces` thrown `throws` times; `hollow`: the last face comes ~1,8 times as often. PURE. */
export function dieTally({ faces, throws, hollow }, seed = 5) {
  const r = seeded(seed + 13 * faces);
  const w = Array.from({ length: faces }, (_, i) => (hollow && i === faces - 1 ? 1.8 : 1));
  const total = w.reduce((s, x) => s + x, 0);
  const t = Array(faces).fill(0);
  for (let i = 0; i < throws; i += 1) {
    let x = r() * total;
    let f = 0;
    while (x >= w[f] && f < faces - 1) {
      x -= w[f];
      f += 1;
    }
    t[f] += 1;
  }
  return t;
}
/** The biggest gap between a tally and the expected count. PURE. */

// ───────────────────────── simuler: the wheel and the spreadsheet ─────────────────────────

function simulerBench(lab) {
  const [CX, CY, R] = [170, 190, 130];
  return {
    tag: 'Peins la roue, règle les bornes, puis lance des tirages',
    first: { lo: 1, parts: lab.parts ?? 12, k: lab.k ?? 5, n: 0 },
    vars: [
      { id: 'parts', before: 'une roue de', after: 'parts', min: 2, max: 12, size: 2, hook: 'data-fb-lab-x' },
      { id: 'k', before: 'dont', after: 'orange', min: 0, max: (v) => v.parts, size: 2 },
      { id: 'lo', before: 'borne du bas', min: 0, max: 1, size: 1 },
    ],
    cases: [
      { label: 'une pièce : pile ou face', set: { lo: 1, parts: 2, k: 1, n: 0 } },
      { label: 'le piège : bornes 0 et 6', set: { lo: 0, parts: 6, k: 1, n: 0 } },
    ],
    quests: [
      {
        ask: 'Simule une roue où l’orange a 2 chances sur 3.',
        ok: (v) => v.lo === 1 && v.parts >= 3 && 3 * v.k === 2 * v.parts,
      },
      {
        ask: 'Simule une pièce de monnaie : « pile » si $n \\leqslant 1$.',
        ok: (v) => v.lo === 1 && v.parts === 2 && v.k === 1,
      },
    ],
    settle: (v) => ({ k: clamp(v.k, 0, v.parts), n: v.n }),
    view: VIEW,
    press: {
      part: (v, arg) => ({ k: Number(arg) + 1 === v.k ? Number(arg) : Number(arg) + 1, n: 0 }),
      run: (v) => ({ n: Math.min(10000, v.n + (v.n >= 1000 ? 1000 : 100)) }),
      zero: () => ({ n: 0 }),
    },
    draw: (v) => {
      const { hits, none } = orangeOf(v);
      const A = (i) => (i * 360) / v.parts; // degrees from the top, clockwise (field.js's `sector`)
      let wheel = '';
      for (let i = 0; i < v.parts; i += 1) {
        const [nx, ny] = polar(CX, CY, R - 26, (A(i) + A(i + 1)) / 2);
        wheel += `<path d="${sector(CX, CY, R, A(i), A(i + 1))}" fill="${i < v.k ? COLORS.orange : '#fff'}" stroke="${INK}" stroke-width="2" data-press="part:${i}" style="cursor:pointer"/>${textSvg(
          nx,
          ny + 6,
          i + 1,
          { size: 15 },
        )}`;
      }
      const btn = (id, x, label) =>
        `<g data-press="${id}" style="cursor:pointer"><rect x="${x}" y="300" width="150" height="44" rx="22" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(x + 75, 328, label, { size: 17, cls: 'is-blue' })}</g>`;
      const p = v.n ? (100 * hits) / v.n : 0;
      return {
        formula: `$\\texttt{=ALEA.ENTRE.BORNES(${v.lo};${v.parts})}$`,
        tone: v.lo === 0 ? 'no' : '',
        svg: `${wheel}
          ${textSvg(370, 70, `${txtN(v.n)} tirages`, { size: 20, anchor: 'start' })}
          ${textSvg(370, 112, v.n ? `orange : ${txtN(hits)}` : 'pas encore de tirage', { size: 20, anchor: 'start' })}
          ${v.lo === 0 && v.n ? textSvg(370, 154, `le 0 : ${txtN(none)} fois, sur aucune part`, { size: 18, anchor: 'start', cls: 'is-no' }) : ''}
          ${btn('run', 370, v.n >= 1000 ? '+ 1 000 tirages' : '+ 100 tirages')}${btn('zero', 540, 'effacer')}`,
        lines: [
          `Orange si $n \\leqslant ${v.k}$ : $${v.k}$ nombre${v.k > 1 ? 's' : ''} sur $${v.parts}$, probabilité $\\dfrac{${v.k}}{${v.parts}}$.`,
          v.n
            ? `Fréquence de l’orange : $\\dfrac{${sp(hits)}}{${sp(v.n)}} \\approx ${dec(p, 1)}\\,\\%$.`
            : 'Lance des tirages : la fréquence s’écrit ici.',
          ...(v.lo === 0 ? ['Le piège : la borne $0$ tire un nombre qui ne tombe sur aucune part.'] : []),
        ],
      };
    },
  };
}

// ───────────────────────── stabiliser: the bag and its rows ─────────────────────────

const ROWS = [10, 100, 1000, 10000];
function stabiliserBench(lab) {
  const [X0, X1] = [150, 680];
  const px = (p) => X0 + ((X1 - X0) * p) / 100;
  return {
    tag: 'Règle le sac, puis tire de plus en plus',
    first: { tokens: lab.tokens ?? 25, k: lab.k ?? 9, rows: 1 },
    vars: [
      { id: 'tokens', before: 'un sac de', after: 'jetons', min: 2, max: 50, size: 2, hook: 'data-fb-lab-x' },
      { id: 'k', before: 'dont', after: 'dorés', min: 0, max: (v) => v.tokens, size: 2 },
    ],
    cases: [
      { label: 'dix tirages seulement', set: { rows: 1 } },
      { label: 'le piège : or ou pas or, 50 % ?', set: { tokens: 25, k: 9, rows: 4 } },
    ],
    quests: [
      { ask: 'Fabrique un sac où l’or a $25\\,\\%$ de chances.', ok: (v) => v.k > 0 && 4 * v.k === v.tokens },
      {
        ask: 'Un sac scellé de 10 jetons donne environ $30\\,\\%$ d’or sur 10 000 tirages. Refais-le.',
        ok: (v) => v.tokens === 10 && v.k === 3,
      },
    ],
    settle: (v) => ({ k: clamp(v.k, 0, v.tokens) }),
    view: VIEW,
    press: { more: (v) => ({ rows: Math.min(4, v.rows + 1) }), less: () => ({ rows: 1 }) },
    draw: (v) => {
      const proba = (100 * v.k) / v.tokens;
      let rows = '';
      for (let i = 0; i < 4; i += 1) {
        const y = 70 + 62 * i;
        rows += `${textSvg(X0 - 14, y + 6, txtN(ROWS[i]), { size: 16, anchor: 'end' })}<rect x="${X0}" y="${y - 7}" width="${X1 - X0}" height="14" rx="7" fill="#eef2fb" stroke="#cfd8ee"/>`;
        if (i < v.rows) {
          const p = (100 * goldAt(v, ROWS[i])) / ROWS[i];
          rows += `<circle cx="${px(p).toFixed(1)}" cy="${y}" r="9" fill="${BLUE}" stroke="#fff" stroke-width="2.5"/>${textSvg(Math.min(px(p) + 14, 640), y - 12, `${fr(Math.round(p * 100) / 100, 2)} %`, { size: 14, anchor: 'start' })}`;
        }
      }
      let ticks = '';
      for (let p = 0; p <= 100; p += 25) ticks += textSvg(px(p), 330, `${p} %`, { size: 13, cls: 'is-soft' });
      const last = ROWS[v.rows - 1];
      const g = goldAt(v, last);
      return {
        formula: `$\\text{probabilité} = \\dfrac{${v.k}}{${v.tokens}} = ${dec(proba, 2)}\\,\\%$`,
        tone: '',
        svg: `${rows}${ticks}
          <path d="M${px(proba).toFixed(1)} 46V${70 + 62 * 3 + 20}" stroke="${BLUE}" stroke-width="3" stroke-dasharray="9 7"/>
          <g data-press="more" style="cursor:pointer"><rect x="470" y="0" width="200" height="34" rx="17" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(570, 23, v.rows < 4 ? 'dix fois plus' : 'déjà 10 000', { size: 16, cls: 'is-blue' })}</g>
          <g data-press="less" style="cursor:pointer"><rect x="290" y="0" width="160" height="34" rx="17" fill="#fff" stroke="#9aa6c4" stroke-width="2"/>${textSvg(370, 23, 'recommencer', { size: 16, cls: 'is-soft' })}</g>`,
        lines: [
          `Fréquence de l’or sur $${sp(last)}$ tirages : $\\dfrac{${sp(g)}}{${sp(last)}} = ${dec((100 * g) / last, 2)}\\,\\%$.`,
          v.rows < 3
            ? 'Peu de tirages : la fréquence peut être loin de la probabilité.'
            : 'Beaucoup de tirages : la fréquence se pose près de la probabilité.',
          ...(v.tokens === 25 && v.k === 9 && v.rows === 4
            ? ['Le piège : or ou pas or, deux issues, mais pas $50\\,\\%$ chacune.']
            : []),
        ],
      };
    },
  };
}

// ───────────────────────── juger: the shaker's tubes ─────────────────────────

function jugerBench(lab) {
  const [B, TOP] = [300, 40]; // the tubes' floor and top (view units)
  return {
    tag: 'Choisis un dé et ses lancers : la bande, puis les tubes',
    first: { faces: lab.faces ?? 6, throws: lab.throws ?? 300, hollow: false },
    vars: [
      { id: 'faces', before: 'un dé de', after: 'faces', min: 4, max: 12, size: 2, hook: 'data-fb-lab-x' },
      { id: 'throws', before: 'lancé', after: 'fois', min: 12, max: 3000, size: 4 },
    ],
    cases: [
      { label: '12 lancers seulement', set: { throws: 12, hollow: false } },
      { label: 'un creux sous la dernière face', set: { hollow: true, throws: 1200 } },
    ],
    quests: [
      {
        ask: 'Un dé à 6 faces : combien de lancers pour attendre chaque face 75 fois ?',
        ok: (v) => v.faces === 6 && v.throws === 450,
      },
      {
        ask: 'Mets un creux au dé, puis lance-le assez pour qu’un écart d’au moins 100 le trahisse.',
        ok: (v) => v.hollow && gapOf(dieTally(v), v.throws / v.faces) >= 100,
      },
    ],
    settle: () => ({}),
    view: VIEW,
    press: { hollow: (v) => ({ hollow: !v.hollow }) },
    draw: (v) => {
      const t = dieTally(v);
      const e = v.throws / v.faces;
      const top = Math.max(2 * e, Math.max(...t) * 1.1);
      const y = (c) => B - ((B - TOP) * c) / top;
      const pitch = Math.min(46, 480 / v.faces);
      let tubes = '';
      t.forEach((c, i) => {
        const x = 120 + pitch * i;
        tubes += `<rect x="${x}" y="${TOP}" width="${pitch - 10}" height="${B - TOP}" rx="6" fill="#fff" stroke="#9fb3e8" stroke-width="2"/><rect x="${x + 3}" y="${y(c).toFixed(1)}" width="${pitch - 16}" height="${(B - y(c)).toFixed(1)}" rx="3" fill="${BLUE}" opacity="0.8"/>${textSvg(x + (pitch - 10) / 2, B + 22, i + 1, { size: 15 })}${textSvg(x + (pitch - 10) / 2, y(c) - 6, txtN(c), { size: 15 })}`;
      });
      const end = 120 + pitch * v.faces;
      const gap = gapOf(t, e);
      return {
        formula: `$\\dfrac{1}{${v.faces}} \\times ${sp(v.throws)} = ${dec(e, 2).replace(/\{,\}00$/, '')}$`,
        tone: v.hollow && gap >= 100 ? 'no' : '',
        svg: `${tubes}<path d="M110 ${y(e).toFixed(1)}H${end}" stroke="${RED}" stroke-width="5" stroke-linecap="round"/>
          <g data-press="hollow" style="cursor:pointer"><rect x="560" y="60" width="150" height="44" rx="22" fill="${v.hollow ? '#fdeedd' : '#fff'}" stroke="${v.hollow ? '#d9730d' : BLUE}" stroke-width="2.5"/>${textSvg(635, 88, v.hollow ? 'creux : oui' : 'creux : non', { size: 17, cls: v.hollow ? 'is-no' : 'is-blue' })}</g>
          ${textSvg(635, 150, `écart le plus`, { size: 15, cls: 'is-soft' })}${textSvg(635, 172, `grand : ${fr(Math.round(gap * 10) / 10, 1)}`, { size: 15, cls: 'is-soft' })}`,
        lines: [
          `Chaque face est attendue $${dec(e, 2).replace(/\{,\}00$/, '')}$ fois ; l’écart le plus grand est $${fr(Math.round(gap * 10) / 10, 1).replace(',', '{,}')}$.`,
          v.throws < 100
            ? 'Trop peu de lancers pour juger : le hasard fait de grands écarts.'
            : v.hollow && gap >= 100
              ? 'Un grand écart sur beaucoup de lancers : le modèle est mis en doute.'
              : 'De petits écarts : le hasard en fait autant, on garde le modèle.',
        ],
      };
    },
  };
}

/** French typography outside the formulas: a no-break space before « : ; ! ? » and inside « » (PURE). */
const nbs = (s) =>
  typeof s === 'string'
    ? s
        .split(/(\$[^$]*\$)/)
        .map((p, i) => (i % 2 ? p : p.replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ')))
        .join('')
    : s;
const french = (spec) => ({
  ...spec,
  tag: nbs(spec.tag),
  cases: spec.cases?.map((c) => ({ ...c, label: nbs(c.label) })),
  quests: spec.quests?.map((q) => ({ ...q, ask: nbs(q.ask) })),
  vars: spec.vars?.map((f) => ({
    ...f,
    before: nbs(f.before),
    after: typeof f.after === 'function' ? (v) => nbs(f.after(v)) : nbs(f.after),
  })),
  draw: (v) => {
    const d = spec.draw(v);
    return { ...d, lines: d.lines?.map(nbs) };
  },
});

const BENCHES = { simuler: simulerBench, stabiliser: stabiliserBench, juger: jugerBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = (lab = {}) => french({ prefix: 'fb', kind: lab.kind, ...BENCHES[lab.kind](lab) });
/** kit2d's `spec.labOf`: the window's `lab` (its kind and the story's data) mounted into the fiche's column. */
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
