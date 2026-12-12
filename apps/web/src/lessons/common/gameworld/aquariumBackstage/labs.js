/**
 * « Les coulisses de l’aquarium » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind:
 *   'ecrire'   « Le panneau »          — a number painted as digit tiles, the brass comma clip dragged between them (or
 *                                        pressed ◀ ▶), the line a × 10ⁿ and the tank's gauge following;
 *   'calculer' « Le plan de travail »  — two labels' pieces in the two trays, × or ÷, the raw result, « Casser » when its
 *                                        front has two digits or starts with 0;
 *   'ordre'    « Le ruban des fois »   — two cards in the frame « combien de fois ? » (dragged, the frame turned), the
 *                                        small laid along the big by packs, a ruler of powers of ten ringing the nearest.
 * A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { clipOf, dec, div, isFront, mul, panelOf, sciOf, sciTex, tx, txt, underOne } from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';
const INK = '#16203d';

/** A float of a field as an exact decimal (a field never holds more than 6 decimals). PURE. */
const exact = (v) => dec(Number(v).toFixed(8).replace(/0+$/, '').replace(/\.$/, ''));
const press = (id, x, y, label, w = 70) =>
  `<g class="aq-kpress" data-press="${id}" transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-20" width="${w}" height="40" rx="10" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(0, 7, label, { size: 18 })}</g>`;

// ───────────────────────── 'ecrire': the panel and its comma clip ─────────────────────────

const TP = { w: 56, pitch: 64, y: 56, h: 76 };
/** The tiles' row for x: { P, x0 } (centred on 360). PURE. */
const rowOf = (x) => {
  const P = panelOf(exact(x));
  return { P, x0: 360 - (P.D.length * TP.pitch - 8) / 2 };
};
const clipXOf = (x0, c) => x0 + c * TP.pitch - 4;

/** What the panel says for the number x with the comma after c digits (PURE). */
export function panelLines(x, n) {
  const P = panelOf(exact(x));
  const { a } = clipOf(P, P.c0 - n);
  if (isFront(a)) return { a, tone: 'ok', lines: ['même nombre ✓', 'Un seul chiffre, non nul, avant la virgule.'] };
  const why = underOne(a) ? `Il y a un zéro avant la virgule.` : `$${tx(a)}$ a plusieurs chiffres avant la virgule.`;
  return { a, tone: 'no', lines: ['même nombre ✓', why] };
}

function ecrireBench(first = 2400000) {
  const settleN = (v) => {
    const P = panelOf(exact(v.x));
    return clamp(Math.round(v.n), P.c0 - P.D.length, P.c0);
  };
  return {
    tag: 'Fais glisser la virgule entre les chiffres',
    first: { x: first, n: 0 },
    vars: [{ id: 'x', before: 'nombre', min: 0.000001, max: 99999999, digits: 6, size: 8, hook: 'data-aq-lab-x' }],
    cases: [
      { label: 'Le grand bassin', set: { x: 2400000, n: 0 } },
      { label: 'La larve', set: { x: 0.0035, n: 0 } },
      { label: 'piège : la loutre', set: { x: 1.1, n: 0 } },
      { label: 'Le panneau d’Enzo', set: { x: 380000, n: 4 } },
    ],
    quests: [
      { ask: 'Écris $0{,}000\\,25$ en notation scientifique.', ok: (v) => v.x === 0.00025 && v.n === -4 },
      {
        ask: 'Trouve un nombre dont l’exposant est $-2$.',
        ok: (v) => v.n === -2 && isFront(panelLines(v.x, v.n).a),
      },
    ],
    settle: (v) => ({ n: settleN(v) }),
    view: VIEW,
    drag: {
      comma: ([x], v) => {
        const { P, x0 } = rowOf(v.x);
        const c = clamp(Math.round((x + 4 - x0) / TP.pitch), 0, P.D.length);
        return { n: P.c0 - c };
      },
    },
    press: {
      left: (v) => ({ n: v.n + 1 }),
      right: (v) => ({ n: v.n - 1 }),
    },
    draw: (v) => {
      const { P, x0 } = rowOf(v.x);
      const c = P.c0 - v.n;
      const shown = panelLines(v.x, v.n);
      let svg = `<rect x="20" y="30" width="680" height="128" rx="14" fill="#eef7fa" stroke="#c7dbe2" stroke-width="2"/>`;
      [...P.D].forEach((d, j) => {
        const x = x0 + j * TP.pitch;
        svg += `<rect x="${x}" y="${TP.y}" width="${TP.w}" height="${TP.h}" rx="8" fill="#fff" stroke="${BLUE}" stroke-width="2"/>${textSvg(x + TP.w / 2, TP.y + 54, d, { size: 40 })}`;
      });
      const cx = clipXOf(x0, c);
      svg += `<rect x="${cx - 8}" y="${TP.y - 6}" width="16" height="${TP.h + 12}" rx="5" fill="${ORANGE}"/>`;
      svg += gripSvg('comma', cx, 196, 'x');
      svg += textSvg(cx, 22, `${Math.abs(v.n)} rang${Math.abs(v.n) > 1 ? 's' : ''}`, { size: 16 });
      svg += press('left', 60, 196, '◀') + press('right', 660, 196, '▶');
      // the tank's gauge, laid flat: 30 marks of 20 px; the water reaches a marks (worth 10ⁿ each)
      const marks = Math.min(Number(shown.a.i) * 10 ** shown.a.p, 29.9);
      svg += `<rect x="60" y="262" width="600" height="34" rx="10" fill="#f4f8fb" stroke="#c7dbe2" stroke-width="2"/>`;
      svg += `<rect x="62" y="264" width="${Math.max(0, marks * 20 - 4)}" height="30" rx="8" fill="#bfe0ec"/>`;
      for (let m = 5; m <= 30; m += 5) svg += textSvg(60 + m * 20, 318, String(m), { size: 14 });
      svg += textSvg(360, 350, `une graduation : 10 puissance ${v.n < 0 ? '−' : ''}${Math.abs(v.n)}`, { size: 16 });
      return {
        formula: `$${tx(P.x)} = ${sciTex(shown.a, v.n)}$`,
        tone: shown.tone,
        svg,
        lines: shown.lines,
      };
    },
  };
}

// ───────────────────────── 'calculer': the counter's two trays ─────────────────────────

/** The raw result of (a × 10ᵐ) op (b × 10ⁿ), and its scientific writing (PURE). */
export function counterOf({ a, m, b, n, op }) {
  const A = exact(a);
  const B = exact(b);
  const front = op === '×' ? mul(A, B) : div(A, B);
  const exp = op === '×' ? m + n : m - n;
  if (!front) return null;
  const s = sciOf(front);
  return { front, exp, a: s.a, n: exp + s.n, split: !isFront(front) };
}

function calculerBench(first = [5, 5, 4, 2, '×']) {
  const [a, m, b, n, op] = first;
  return {
    tag: 'Range les étiquettes, puis casse le résultat',
    first: { a, m, b, n, op, step: 0 },
    vars: [
      { id: 'a', before: 'nombre', min: 1, max: 9.9, digits: 1, size: 3, hook: 'data-aq-lab-a' },
      { id: 'm', before: '$\\times\\,10$ puissance', min: -9, max: 9, size: 2, hook: 'data-aq-lab-m' },
      { id: 'b', before: 'nombre', min: 1, max: 9.9, digits: 1, size: 3, hook: 'data-aq-lab-b' },
      { id: 'n', before: '$\\times\\,10$ puissance', min: -9, max: 9, size: 2, hook: 'data-aq-lab-n' },
    ],
    cases: [
      { label: 'Le bac A', set: { a: 3, m: 4, b: 2, n: 2, op: '×', step: 0 } },
      { label: 'piège : le bac B', set: { a: 5, m: 5, b: 4, n: 2, op: '×', step: 0 } },
      { label: 'Les 70 bacs', set: { a: 2.8, m: 6, b: 7, n: 1, op: '÷', step: 0 } },
      { label: 'Les granulés', set: { a: 3, m: -1, b: 6, n: -4, op: '÷', step: 0 } },
    ],
    quests: [
      {
        ask: 'Fais un produit dont le résultat a pour exposant $0$.',
        ok: (v) => v.op === '×' && counterOf(v)?.n === 0,
      },
      {
        ask: 'Fais un quotient dont le nombre de devant passe sous $1$.',
        ok: (v) => v.op === '÷' && underOne(counterOf(v)?.front ?? { i: 1, p: 0 }),
      },
    ],
    settle: (v) => ({ step: counterOf(v)?.split ? v.step : 0 }),
    view: VIEW,
    press: {
      op: (v, arg) => ({ op: arg, step: 0 }),
      split: () => ({ step: 1 }),
    },
    draw: (v) => {
      const R = counterOf(v);
      const tray = (x, name) =>
        `<rect x="${x}" y="40" width="240" height="130" rx="16" fill="#f4f8fb" stroke="#c7dbe2" stroke-width="2"/>${textSvg(x + 120, 28, name, { size: 15, weight: 700 })}`;
      let svg = tray(60, 'les nombres') + tray(420, 'les puissances de 10');
      const piece = (x, y, text) =>
        `<rect x="${x}" y="${y}" width="86" height="46" rx="9" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(x + 43, y + 31, text, { size: 20 })}`;
      const pw = (k) => `10<tspan dy="-9" font-size="14">${k < 0 ? '−' : ''}${Math.abs(k)}</tspan>`;
      svg += piece(80, 60, txt(exact(v.a))) + piece(194, 60, txt(exact(v.b)));
      svg += piece(440, 60, pw(v.m)) + piece(554, 60, pw(v.n));
      svg += textSvg(180, 90, v.op, { size: 22 }) + textSvg(540, 90, v.op, { size: 22 });
      svg += press('op:×', 300, 230, '×', 60) + press('op:÷', 380, 230, '÷', 60);
      if (!R) return { formula: '$\\dots$', svg, lines: ['Ce quotient ne tombe pas juste.'] };
      const shownFront = v.step ? R.a : R.front;
      const shownExp = v.step ? R.n : R.exp;
      svg += `<rect x="130" y="128" width="100" height="34" rx="8" fill="#fff3c4" stroke="${ORANGE}" stroke-width="2"/>${textSvg(180, 152, txt(shownFront), { size: 18 })}`;
      svg += `<rect x="490" y="128" width="100" height="34" rx="8" fill="#fff3c4" stroke="${ORANGE}" stroke-width="2"/>${textSvg(540, 152, pw(shownExp), { size: 18 })}`;
      if (R.split && !v.step) svg += press('split', 360, 300, 'Casser ✂', 120);
      const op = v.op === '×' ? '\\times' : '\\div';
      const head = `(${tx(exact(v.a))} \\times 10^{${v.m}}) ${op} (${tx(exact(v.b))} \\times 10^{${v.n}})`;
      const lines = [
        `Les nombres : $${tx(exact(v.a))} ${op} ${tx(exact(v.b))} = ${tx(R.front)}$`,
        `Les exposants : $${v.m} ${v.op === '×' ? '+' : '-'} ${v.n < 0 ? `(${v.n})` : v.n} = ${R.exp}$`,
      ];
      if (R.split)
        lines.push(
          v.step
            ? `On casse : $${sciTex(R.front, R.exp)} = ${sciTex(R.a, R.n)}$`
            : underOne(R.front)
              ? 'Un zéro avant la virgule : à casser.'
              : 'Deux chiffres avant la virgule : à casser.',
        );
      return {
        formula: `$${head} = ${sciTex(shownFront, shownExp)}$`,
        tone: R.split && !v.step ? 'no' : 'ok',
        svg,
        lines,
      };
    },
  };
}

// ───────────────────────── 'ordre': the strip of « combien de fois » ─────────────────────────

/** big ÷ small: its scientific writing (rounded to 3 digits when it does not end) and its order of magnitude (PURE). */
export function timesLine(big, small) {
  const q = big / small;
  const n = Math.floor(Math.log10(q) + 1e-12);
  const a = q / 10 ** n;
  const exactQ = div(exact(big), exact(small));
  const front = exactQ && String(Math.abs(sciOf(exactQ).a.i)).length <= 4 ? sciOf(exactQ).a : null;
  const order = a < Math.sqrt(10) ? n : a >= 5.5 ? n + 1 : null;
  return { q, n, a, front, order };
}

const RULER = { x0: 60, x1: 660, y: 300, lo: -4, hi: 8 };
const rX = (k) => RULER.x0 + ((k - RULER.lo) / (RULER.hi - RULER.lo)) * (RULER.x1 - RULER.x0);

function ordreBench(first = [2.4, 0.0012]) {
  const [big, small] = first;
  return {
    tag: 'Pose les deux cartes dans le cadre',
    first: { big, small, top: 'big' },
    vars: [
      { id: 'big', before: 'le grand', min: 0.001, max: 99999999, digits: 3, size: 8, hook: 'data-aq-lab-big' },
      { id: 'small', before: 'le petit', min: 0.000001, max: 9999, digits: 6, size: 8, hook: 'data-aq-lab-small' },
    ],
    cases: [
      { label: 'Requin et copépode', set: { big: 2.4, small: 0.0012, top: 'big' } },
      { label: 'piège : raie et rotifère', set: { big: 1.5, small: 0.00025, top: 'big' } },
      { label: 'La pompe des raies', set: { big: 480000, small: 160, top: 'big' } },
      { label: 'Le cadre d’Enzo', set: { big: 2.4, small: 0.0012, top: 'small' } },
    ],
    quests: [
      {
        ask: 'Trouve deux tailles dont le rapport est environ un million.',
        ok: (v) => v.top === 'big' && timesLine(v.big, v.small).order === 6,
      },
      {
        ask: 'Fais un cas où l’ordre de grandeur n’est pas la puissance de 10 de l’écriture.',
        ok: (v) => v.top === 'big' && v.big > v.small && timesLine(v.big, v.small).a >= 5.5,
      },
    ],
    view: VIEW,
    drag: {
      'card-big': ([, y]) => ({ top: y < 78 ? 'big' : 'small' }),
      'card-small': ([, y]) => ({ top: y < 78 ? 'small' : 'big' }),
    },
    press: { turn: (v) => ({ top: v.top === 'big' ? 'small' : 'big' }) },
    draw: (v) => {
      const up = v.top === 'big' ? v.big : v.small;
      const down = v.top === 'big' ? v.small : v.big;
      const L = timesLine(up, down);
      const card = (id, y, text) =>
        `<g data-drag="card-${id}" transform="translate(250 ${y})"><rect width="220" height="46" rx="10" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(110, 31, text, { size: 18 })}</g>`;
      let svg = `<rect x="230" y="12" width="260" height="132" rx="14" fill="#f4f8fb" stroke="#c7dbe2" stroke-width="2"/>`;
      svg += card(v.top === 'big' ? 'big' : 'small', 20, `${txt(exact(up))} m`);
      svg += `<line x1="250" y1="78" x2="470" y2="78" stroke="${INK}" stroke-width="3"/>`;
      svg += card(v.top === 'big' ? 'small' : 'big', 86, `${txt(exact(down))} m`);
      svg += press('turn', 560, 78, 'Retourner ↕', 150);
      // the strip: the big thing 600 px long, the small laid along it by packs of 10ᵏ
      svg += `<rect x="60" y="176" width="600" height="30" rx="6" fill="#eef7fa" stroke="#c7dbe2" stroke-width="2"/>`;
      if (v.top === 'big' && L.q >= 1) {
        const k = L.n;
        const packs = Math.floor(L.a + 1e-9);
        const packW = 600 / L.a;
        for (let j = 0; j < Math.min(packs, 9); j += 1)
          svg += `<rect x="${61 + j * packW}" y="180" width="${Math.max(1, packW - 2)}" height="22" rx="4" fill="#bfe0ec" stroke="${BLUE}" stroke-width="1.5"/>`;
        svg += textSvg(360, 232, `des paquets de 10 puissance ${k} petits`, { size: 15, weight: 700 });
      } else svg += textSvg(360, 232, 'moins d’un petit sous le grand', { size: 15, cls: 'is-no' });
      // the ruler of powers of ten: the result's marker, the nearest power ringed
      svg += `<line x1="${RULER.x0}" y1="${RULER.y}" x2="${RULER.x1}" y2="${RULER.y}" stroke="${INK}" stroke-width="2"/>`;
      for (let k = RULER.lo; k <= RULER.hi; k += 1)
        svg += `<line x1="${rX(k)}" y1="${RULER.y - 6}" x2="${rX(k)}" y2="${RULER.y + 6}" stroke="${INK}" stroke-width="1.5"/>${k % 2 ? '' : textSvg(rX(k), RULER.y + 30, `10<tspan dy="-8" font-size="14">${k < 0 ? '−' : ''}${Math.abs(k)}</tspan>`, { size: 16 })}`;
      const lg = Math.log10(L.q);
      if (lg >= RULER.lo && lg <= RULER.hi) svg += `<circle cx="${rX(lg)}" cy="${RULER.y}" r="8" fill="${ORANGE}"/>`;
      if (L.order !== null && L.order >= RULER.lo && L.order <= RULER.hi)
        svg += `<circle cx="${rX(L.order)}" cy="${RULER.y}" r="15" fill="none" stroke="${BLUE}" stroke-width="3"/>`;
      const writing = L.front ? `= ${sciTex(L.front, L.n)}` : `\\approx ${sciTex(exact(Number(L.a.toFixed(2))), L.n)}`;
      const lines = [];
      if (v.top !== 'big') lines.push('Le petit divisé par le grand : moins de 1 fois.');
      else lines.push(L.order === null ? 'Entre deux puissances de 10.' : `Ordre de grandeur : $10^{${L.order}}$`);
      return {
        formula: `$\\dfrac{${tx(exact(up))}}{${tx(exact(down))}} ${writing}$`,
        tone: v.top === 'big' ? 'ok' : 'no',
        svg,
        lines,
      };
    },
  };
}

const BENCHES = { ecrire: ecrireBench, calculer: calculerBench, ordre: ordreBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'ecrire', first } = {}) => ({
  prefix: 'aq',
  kind,
  ...(first === undefined ? BENCHES[kind]() : BENCHES[kind](first)),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
