/**
 * THE MATHEMATICS THE STUDENT READS, TYPESET (GAME_WORLD.md « The slab yard » › LaTeX) — the platform's ONE convention:
 * in a sentence, `$…$` is LaTeX (as `kit/parts.jsx › M`, `components/MathText`). Two renderers, one per surface:
 *   tex(s)          HTML: each `$…$` typeset by KaTeX (`renderToString`, `throwOnError: false`) in an island that never
 *                   breaks across two lines; the rest of the sentence is kept as written (it may hold <b>, <br>).
 *   setText(node,s) SVG: a `<text>` of the board gets the formula in KaTeX's own fonts — the letters in KaTeX_Math
 *                   italic, the rest in KaTeX_Main, real exponents (smaller, raised) — as `<tspan>`s of ONE `<text>`, so
 *                   it scales with the board, takes `fill` (the light and the dark look), and centres on its anchor.
 *                   A sentence with no `$` is written as plain text, as before.
 * The KaTeX import is the platform's (`katex` and its CSS, as `components/MathText.jsx`): the yard is a lazy chunk, the
 * entry bundle gains nothing. The engine's formatters give the TeX (`poly.js › tx`, `m`, `polyT`…).
 */
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { tx } from './poly';

const NS = 'http://www.w3.org/2000/svg';
const cache = new Map();
/** A formula of a sentence as KaTeX's input: the engine's plain writing made TeX, the French pair « a ; b » spaced. */
const norm = (f) =>
  tx(f)
    .replace(/ ; /g, '\\,;\\,')
    .replace(/=\s*\?/g, '= \\;?');

/** One formula (no dollars) as KaTeX HTML — cached: the board writes the same lines again and again. */
export function texHtml(f) {
  let h = cache.get(f);
  if (h === undefined) {
    h = katex.renderToString(norm(f), { throwOnError: false, strict: 'ignore' });
    if (cache.size > 800) cache.clear();
    cache.set(f, h);
  }
  return h;
}
/**
 * THE FORMULAS A SENTENCE HOLDS, FOUND BY THEMSELVES (owner, 2026-12-01: « use mathlatex for all math symboles letters
 * like : x , y , a , b , c .... »): a lesson may mark a formula with `$…$`, and what it did not mark is found here — a run
 * of words made only of digits, ONE-letter names, signs, brackets and exponents (« −3(x + 2) », « 2x + 3 », « x² »,
 * « k(a + b) ») is a formula as soon as one of its words is plainly mathematics (a letter beside a digit, a bracket, an
 * exponent, a sign, the letters x, n, k alone). A number alone (« 60 secondes ») and the French words « a », « y »
 * stay text.
 */
const TOKEN = /^[0-9xynabck()²³−+×=,]+$/;
const TAIL = /[.,;:!?…»]+$/;
const strong = (w) => /^[xnk]$/.test(w) || /[²³−+×=()]/.test(w) || (/[0-9]/.test(w) && /[xynabck]/.test(w));
// two letters side by side are a product (« 2ab », « −ka », « kb »); three are a word, and so is « an »
const mathWord = (w) => TOKEN.test(w) && !/[xynabck]{3}/.test(w) && w !== 'an' && !/^,+$/.test(w);
export function marked(text) {
  const str = String(text ?? '');
  if (!/[0-9xnk²³−+×=(]/.test(str)) return str;
  return str
    .split(/(\$[^$]+\$|<[^>]+>)/)
    .map((part) => {
      if (!part || part.startsWith('$') || part.startsWith('<')) return part;
      const out = [];
      let run = [];
      const weak = (w) => !w.trim() || !strong(w.replace(TAIL, ''));
      const flush = (whole = false) => {
        // spaces and weak words at the two ends go back to the sentence
        let i = 0,
          j = run.length;
        // …but a number or a letter that a sign binds to the formula stays in it (« a − b », « 2x + 3 »)
        const sign = (w) => /^[−+×=]$/.test((w ?? '').replace(TAIL, ''));
        const next = (k, d) => {
          let n = k + d;
          while (run[n] !== undefined && !run[n].trim()) n += d;
          return run[n];
        };
        while (i < j && weak(run[i]) && !(run[i].trim() && sign(next(i, 1)))) i++;
        while (j > i && weak(run[j - 1]) && !(run[j - 1].trim() && sign(next(j - 1, -1)))) j--;
        out.push(...run.slice(0, i));
        if (j > i) {
          const body = run.slice(i, j).join('');
          const tail = whole ? '' : (TAIL.exec(body)?.[0] ?? '');
          out.push(`$${tail ? body.slice(0, -tail.length) : body}$${tail}`);
        }
        out.push(...run.slice(j));
        run = [];
      };
      for (const w of part.split(/( +)/)) {
        const core = w.replace(TAIL, '');
        if (!w.trim()) {
          // several spaces set two formulas apart (« a − (b + c) = ?     a − (b − c) = ? »)
          if (w.length >= 2) flush();
          (run.length ? run : out).push(w);
          continue;
        }
        if (w === '?' && run.length) {
          // « … = ? »: the question mark an equality waits for belongs to it, and ends it
          run.push(w);
          flush(true);
        } else if (core && mathWord(core)) {
          run.push(w);
          if (w !== core) flush(); // a word that ends a clause ends the formula
        } else {
          flush();
          out.push(w);
        }
      }
      flush();
      return out.join('');
    })
    .join('');
}
/** A sentence of a lesson as HTML: every formula typeset, in an island that does not break (`.sy-m`). */
export const tex = (s) =>
  s === null || s === undefined
    ? ''
    : (String(s).includes('class="sy-m"') ? String(s) : marked(s)).replace(
        /\$([^$]+)\$/g,
        // a table of values stands on its own line, never in the middle of a sentence
        (_, f) =>
          `<span class="sy-m${f.trimStart().startsWith('\\begin{array}') ? ' sy-m--table' : ''}">${texHtml(f)}</span>`,
      );

// ———————————————————————— the board's SVG text: KaTeX's fonts on <tspan> ————————————————————————
const CMD = {
  times: '×',
  cdot: '·',
  div: '÷',
  pm: '±',
  neq: '≠',
  ne: '≠',
  le: '≤',
  leq: '≤',
  ge: '≥',
  geq: '≥',
  approx: '≈',
  ldots: '…',
  dots: '…',
  cdots: '⋯',
  pi: 'π',
  infty: '∞',
  to: '→',
  Rightarrow: '⇒',
  iff: '⇔',
};
const OP = new Set(['+', '−', '×', '·', '÷', '±', '=', '≠', '≤', '≥', '<', '>', '≈', '→', '⇒', '⇔']);
const SPACE = new Set([',', ';', ':', ' ', 'quad', 'qquad', 'enspace']);

/** The atoms of one formula: { s, k: 'i' (a letter) | 'n' (the rest) | 'op' (an operator), pos: 1 up, −1 down, 0 }. */
function atoms(src, pos = 0, out = []) {
  let i = 0;
  const arg = () => {
    while (src[i] === ' ') i++;
    if (src[i] === '{') {
      let d = 0;
      let j = i;
      for (; j < src.length; j++) {
        if (src[j] === '{') d++;
        else if (src[j] === '}' && --d === 0) break;
      }
      const g = src.slice(i + 1, j);
      i = j + 1;
      return g;
    }
    if (src[i] === '\\') {
      const c = /^\\([a-zA-Z]+|.)/.exec(src.slice(i));
      i += c[0].length;
      return c[0];
    }
    return src[i++] ?? '';
  };
  while (i < src.length) {
    const c = src[i];
    if (c === ' ') {
      i++;
      continue;
    }
    if (c === '{') {
      atoms(arg(), pos, out);
      continue;
    }
    if (c === '^' || c === '_') {
      i++;
      atoms(arg(), c === '^' ? 1 : -1, out);
      continue;
    }
    if (c === '\\') {
      const cmd = /^\\([a-zA-Z]+|.)/.exec(src.slice(i));
      i += cmd[0].length;
      const name = cmd[1];
      if (SPACE.has(name)) out.push({ s: ' ', k: 'n', pos });
      else if (name === '!' || name === 'left' || name === 'right' || name === 'displaystyle') continue;
      else if (/^(text|textbf|mathrm|mathbf|operatorname)$/.test(name)) out.push({ s: arg(), k: 'n', pos });
      else if (/^[dt]?frac$/.test(name)) {
        const [a, b] = [arg(), arg()];
        const wrap = (g) => (g.length > 1 ? `(${g})` : g);
        atoms(`${wrap(a)}/${wrap(b)}`, pos, out);
      } else if (name === 'sqrt') {
        out.push({ s: '√', k: 'n', pos });
        atoms(`(${arg()})`, pos, out);
      } else if (CMD[name]) out.push({ s: CMD[name], k: OP.has(CMD[name]) ? 'op' : 'n', pos });
      else out.push({ s: name, k: 'n', pos });
      continue;
    }
    i++;
    if (/[A-Za-z]/.test(c)) out.push({ s: c, k: 'i', pos });
    else if (c === '-' || c === '−') out.push({ s: '−', k: 'op', pos });
    else if (OP.has(c)) out.push({ s: c, k: 'op', pos });
    else out.push({ s: c, k: 'n', pos });
  }
  return out;
}
/** A binary operator or a relation gets a space on each side; a sign (« −x », « (−3) », « = −4 ») gets none. */
function spaced(list) {
  return list.map((a, n) => {
    if (a.k !== 'op') return a;
    const prev = list[n - 1];
    // a change of height makes a sign only when the operator itself is raised or lowered (« x^{-2} »);
    // an operator on the baseline after an exponent is binary (« 4,0^2 = 16 »)
    const unary = !prev || (prev.pos !== a.pos && a.pos !== 0) || prev.k === 'op' || prev.s === '(' || prev.s === '[';
    return unary ? { ...a, k: 'n' } : { ...a, k: 'n', s: ` ${a.s} ` };
  });
}
const SHIFT = { 1: -0.36, 0: 0, '-1': 0.22 }; // the baseline of an exponent, an index, in em of the formula
const SCALE = { 1: 0.7, 0: 1, '-1': 0.7 };

/** Writes a sentence into an SVG `<text>` (or `<tspan>`): plain words as they are, each `$…$` in KaTeX's fonts. */
export function setText(node, s) {
  const str = marked(s);
  if (!str.includes('$')) {
    node.textContent = str;
    return node;
  }
  node.textContent = '';
  let level = 0;
  const run = (txt, cls, pos) => {
    const t = document.createElementNS(NS, 'tspan');
    if (cls) t.setAttribute('class', cls);
    if (pos !== level) {
      t.setAttribute('dy', `${((SHIFT[pos] - SHIFT[level]) / SCALE[pos]).toFixed(3)}em`);
      level = pos;
    }
    if (pos !== 0) t.setAttribute('font-size', '70%');
    t.textContent = txt;
    node.appendChild(t);
  };
  str.split(/(\$[^$]+\$)/).forEach((part) => {
    if (!part) return;
    if (!(part.startsWith('$') && part.endsWith('$') && part.length > 2)) return run(part, '', 0);
    // one run per stretch of the same font at the same height
    const list = spaced(atoms(tx(part.slice(1, -1))));
    let cur = null;
    for (const a of list) {
      const cls = a.k === 'i' ? 'sy-tx sy-tx-i' : 'sy-tx';
      if (cur && cur.cls === cls && cur.pos === a.pos) cur.s += a.s;
      else {
        if (cur) run(cur.s, cur.cls, cur.pos);
        cur = { s: a.s, cls, pos: a.pos };
      }
    }
    if (cur) run(cur.s, cur.cls, cur.pos);
  });
  return node;
}
