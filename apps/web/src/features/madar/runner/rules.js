/**
 * « Les rails de Zéro » — THE MATHS GATES (pure: no DOM, no clock).
 *
 * Every so often a sign asks a question and three gates span the three rails. Two forms:
 *   - a RULE or a CALCULATION (« multiple de 6 », « 7 × 8 = ? », « ¾ de 20 = ? »): each gate carries a number, exactly
 *     ONE is right;
 *   - a statement to judge, TRUE or FALSE (« f(x) = x + 3 est une fonction linéaire »): « Vrai » and « Faux » on two
 *     rails, a barrier closes the third (running there is ignoring the question).
 * Running through the right gate: a coin burst and one more step of the multiplier; through another: one step less —
 * never a life, never a pause (MADAR_GAME.md §16ter). After a miss the screen says what is wrong with HIS choice
 * (`whyNot`), never which one was right.
 *
 * THE STUDENT'S GRADE (founder, 2026-12-10): every family, and so every question, is tagged with a grade — 0 (primary:
 * tables, halves), 6, 5, 4, 3 (for 6e…3e). A question is drawn from the grades BELOW his grade 90 % of the time and
 * from HIS grade 10 % of the time (`GRADE_SPLIT`; a 6e's « below » is the primary), never from above. Inside the grade
 * drawn, the server's level (1…50, adapted every three gates by `sniper/adapt.js`) sets the difficulty: the sizes of
 * the numbers, the harder variants.
 *
 * Writing (tokens of `sniper/cards.js`): strings with a decimal comma, a true minus « − », thousands grouped by a
 * narrow no-break space; `{ frac: [n, d] }`; `{ sup: 'k' }`; `{ sqrt: 'n' }`. The canvas draws them (`sniper/mathDraw`),
 * the DOM typesets them with KaTeX (`tex.js › toLatex`).
 */
import { createRng } from '../engine/rng';
import { plain, rat } from '../sniper/cards';

// ── numbers, written the French way ─────────────────────────────────────────

const NNBSP = ' ';
/** An integer: « 1 024 », « −7 ». */
export function intText(n) {
  const s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NNBSP);
  return n < 0 ? `−${s}` : s;
}
/** A decimal given in units of 10^-k: decText(2450, 3) → « 2,45 » (trailing zeros dropped), grouped integer part. */
export function decText(units, k) {
  const neg = units < 0;
  const a = Math.abs(units);
  const whole = Math.floor(a / 10 ** k);
  let frac = String(a % 10 ** k).padStart(k, '0').replace(/0+$/, '');
  if (k === 0) frac = '';
  const s = `${intText(whole)}${frac ? `,${frac}` : ''}`;
  return neg ? `−${s}` : s;
}
const fracTok = (n, d) => ({ frac: [intText(n), intText(d)] });
const HALF = fracTok(1, 2);
const THIRD = fracTok(1, 3);

/** Compare two rationals {n, d} (d > 0): −1, 0, 1. */
const cmp = (a, b) => Math.sign(a.n * b.d - b.n * a.d);
const sign = (c) => (c < 0 ? ' < ' : c > 0 ? ' > ' : ' = ');

const isPrime = (n) => {
  if (n < 2) return false;
  for (let k = 2; k * k <= n; k += 1) if (n % k === 0) return false;
  return true;
};
const smallestFactor = (n) => {
  for (let k = 2; k * k <= n; k += 1) if (n % k === 0) return k;
  return n;
};
const isInt = (v) => v.d === 1;
const intVal = (n) => ({ v: rat(n), tokens: [intText(n)] });
const fracVal = (n, d) => ({ v: rat(n, d), tokens: [fracTok(n, d)] });

/** « 25 = 3 × 8 + 1 » : why an integer is not a multiple of k. */
const euclid = (v, k) => [`${intText(v)} = ${intText(k)} × ${intText(Math.floor(v / k))} + ${intText(v % k)}`];

// ── the families ─────────────────────────────────────────────────────────────

/**
 * A family: `grade` (0 primary, 6, 5, 4, 3); `make(r, level)` → { param, rule (tokens), good (one value), bad (two
 * values) } — `level` 1…50 only sets the difficulty inside the grade; `test(v, param)` says whether a value is right;
 * `why(v, param, tokens)` the tokens that say why HIS value is not — unless the value carries its own `why` (the slip it
 * comes from: « 180 : le produit du haut, sans la division »).
 */
const multiple = (k, grade, size) => ({
  id: `mult${k}`,
  grade,
  make(r, level) {
    const top = size(level);
    const q = r.int(Math.max(3, Math.floor(top / (2 * k))), Math.floor(top / k));
    const near = (off) => q * k + off;
    const offs = r.pick([[1, -1], [2, -1], [1, k + 1], [-2, 1]].filter(([a, b]) => a % k !== 0 && b % k !== 0));
    return { param: k, rule: [`multiple de ${k}`], good: intVal(q * k), bad: offs.map((o) => intVal(near(o))) };
  },
  test: (v, k) => isInt(v) && v.n > 0 && v.n % k === 0,
  why: (v, k) => (k === 2 || k === 5 || k === 10 ? [`${intText(v.n)} se termine par ${v.n % 10}`] : euclid(v.n, k)),
});

const RULES = [
  {
    id: 'even',
    grade: 0,
    make(r) {
      const good = 2 * r.int(6, 49);
      const bad = [good + 2 * r.int(1, 8) - 1, good - 2 * r.int(1, 5) + 1];
      return { param: 0, rule: ['nombre pair'], good: intVal(good), bad: bad.map(intVal) };
    },
    test: (v) => isInt(v) && v.n % 2 === 0,
    why: (v) => [`${intText(v.n)} se termine par ${v.n % 10}`],
  },
  {
    id: 'odd',
    grade: 0,
    make(r) {
      const good = 2 * r.int(6, 49) + 1;
      const bad = [good + 2 * r.int(1, 8) - 1, good - 2 * r.int(1, 5) + 1];
      return { param: 0, rule: ['nombre impair'], good: intVal(good), bad: bad.map(intVal) };
    },
    test: (v) => isInt(v) && Math.abs(v.n) % 2 === 1,
    why: (v) => [`${intText(v.n)} se termine par ${v.n % 10}`],
  },
  multiple(10, 0, (l) => 200 + 10 * l),
  multiple(5, 0, (l) => 100 + 6 * l),
  {
    id: 'gtInt',
    grade: 0,
    make(r, level) {
      const K = r.int(20, 60 + 40 * level);
      const good = K + r.int(1, 9);
      const bad = r.chance(0.5) ? [K, K - r.int(1, 9)] : [K - r.int(10, 19), K - r.int(1, 9)];
      return { param: K, rule: [`plus grand que ${intText(K)}`], good: intVal(good), bad: bad.map(intVal) };
    },
    test: (v, K) => cmp(v, rat(K)) > 0,
    why: (v, K) => [`${intText(v.n)}${sign(cmp(v, rat(K)))}${intText(K)}`],
  },
  {
    id: 'between',
    grade: 0,
    make(r) {
      const a = 10 * r.int(2, 9);
      const b = a + 10;
      const good = a + r.int(1, 9);
      return { param: a, rule: [`entre ${a} et ${b}`], good: intVal(good), bad: [intVal(a - r.int(1, 9)), intVal(b + r.int(1, 9))] };
    },
    test: (v, a) => cmp(v, rat(a)) > 0 && cmp(v, rat(a + 10)) < 0,
    why: (v, a) => (cmp(v, rat(a)) <= 0 ? [`${intText(v.n)}${sign(cmp(v, rat(a)))}${a}`] : [`${intText(v.n)}${sign(cmp(v, rat(a + 10)))}${a + 10}`]),
  },
  multiple(3, 6, (l) => 60 + 4 * l),
  {
    id: 'gtDec',
    grade: 6,
    make(r) {
      // K = k / 10 (one decimal); values in thousandths. The trap: more digits is not more.
      const k = r.int(11, 89);
      const K = k * 100;
      const good = r.pick([K + 50, K + 100, K + 3, K + 20]);
      const bad = r.pick([[K - 50, K - 91], [K - 5, K - 99], [K - 50, K - 1], [K - 100 + 99, K - 70]]);
      const val = (u) => ({ v: rat(u, 1000), tokens: [decText(u, 3)] });
      return { param: k, rule: [`plus grand que ${decText(K, 3)}`], good: val(good), bad: bad.map(val) };
    },
    test: (v, k) => cmp(v, rat(k, 10)) > 0,
    why: (v, k) => [`${decText(Math.round((v.n * 1000) / v.d), 3)}${sign(cmp(v, rat(k, 10)))}${decText(k * 100, 3)}`],
  },
  multiple(9, 6, (l) => 90 + 8 * l),
  multiple(4, 6, (l) => 60 + 5 * l),
  {
    id: 'divisorOf',
    grade: 6,
    make(r) {
      const N = r.pick([24, 36, 48, 60, 72, 84, 90, 96]);
      const divs = [];
      const non = [];
      for (let k = 3; k <= 16; k += 1) (N % k === 0 ? divs : non).push(k);
      const bad1 = r.pick(non);
      const bad2 = r.pick(non.filter((x) => x !== bad1));
      return { param: N, rule: [`diviseur de ${N}`], good: intVal(r.pick(divs)), bad: [intVal(bad1), intVal(bad2)] };
    },
    test: (v, N) => isInt(v) && v.n > 0 && N % v.n === 0,
    why: (v, N) => [`${intText(N)} = ${intText(v.n)} × ${intText(Math.floor(N / v.n))} + ${intText(N % v.n)}`],
  },
  {
    id: 'gtHalf',
    grade: 6,
    make(r) {
      const d = r.int(5, 12);
      const halfUp = Math.floor(d / 2) + 1;
      const good = fracVal(r.int(halfUp, d - 1), d);
      const d2 = r.int(5, 12);
      const low = fracVal(r.int(1, Math.ceil(d2 / 2) - 1), d2);
      const d3 = 2 * r.int(3, 6);
      const bad2 = r.chance(0.5) ? fracVal(d3 / 2, d3) : fracVal(Math.max(1, Math.ceil(d3 / 2) - 1), d3);
      return { param: 0, rule: ['plus grand que ', HALF], good, bad: [low, bad2] };
    },
    test: (v) => cmp(v, rat(1, 2)) > 0,
    why: (v, _p, tokens) => [...tokens, sign(cmp(v, rat(1, 2))), HALF],
  },
  {
    id: 'eqHalf',
    grade: 6,
    make(r) {
      const k = r.int(3, 9);
      const good = fracVal(k, 2 * k);
      const bad = r.pick([[fracVal(k - 1, 2 * k), fracVal(k, 2 * k + 1)], [fracVal(k + 1, 2 * k), fracVal(k, 2 * k - 1)], [fracVal(k, 2 * k - 1), fracVal(k - 1, 2 * k)]]);
      return { param: 0, rule: ['égal à ', HALF], good, bad };
    },
    test: (v) => cmp(v, rat(1, 2)) === 0,
    why: (v, _p, tokens) => [...tokens, sign(cmp(v, rat(1, 2))), HALF],
  },
  {
    id: 'negative',
    grade: 5,
    make(r) {
      const good = -r.int(2, 40);
      const bad = [r.int(2, 40), -good + r.int(1, 3)];
      return { param: 0, rule: ['nombre négatif'], good: intVal(good), bad: [...new Set(bad)].length === 2 ? bad.map(intVal) : [intVal(bad[0]), intVal(bad[0] + 5)] };
    },
    test: (v) => v.n < 0,
    why: (v) => [`${intText(v.n)} > 0`],
  },
  {
    id: 'gtRel',
    grade: 5,
    make(r) {
      const K = -r.int(2, 12);
      const good = K + r.int(1, Math.min(5, -K - 1 || 1));
      const bad = [K - r.int(1, 4), K - r.int(5, 9)];
      return { param: K, rule: [`plus grand que ${intText(K)}`], good: intVal(good === K ? K + 1 : good), bad: bad.map(intVal) };
    },
    test: (v, K) => cmp(v, rat(K)) > 0,
    why: (v, K) => [`${intText(v.n)}${sign(cmp(v, rat(K)))}${intText(K)}`],
  },
  {
    id: 'prime',
    grade: 3,
    make(r, level) {
      const top = level < 22 ? 30 : level < 34 ? 60 : 100;
      const primes = [];
      const traps = [];
      for (let n = 5; n <= top; n += 1) {
        if (isPrime(n)) primes.push(n);
        else if (n % 2 === 1 && n % 5 !== 0) traps.push(n);
      }
      const good = r.pick(primes);
      const t1 = r.pick(traps);
      const t2 = level >= 20 && r.chance(0.2) ? 1 : r.pick(traps.filter((x) => x !== t1));
      return { param: 0, rule: ['nombre premier'], good: intVal(good), bad: [intVal(t1), intVal(t2)] };
    },
    test: (v) => isInt(v) && isPrime(v.n),
    why: (v) => (v.n === 1 ? ['1 n’a qu’un seul diviseur'] : [`${intText(v.n)} = ${smallestFactor(v.n)} × ${intText(v.n / smallestFactor(v.n))}`]),
  },
  {
    id: 'square',
    grade: 4,
    make(r, level) {
      const k = r.int(4, level < 22 ? 12 : 20);
      const near = [k * k + r.int(1, k), (k + 1) * (k + 1) - r.int(1, k), k * k - r.int(1, k - 1)];
      const b1 = r.pick(near);
      const b2 = near.find((x) => x !== b1);
      return { param: 0, rule: ['carré d’un entier'], good: intVal(k * k), bad: [intVal(b1), intVal(b2)] };
    },
    test: (v) => isInt(v) && v.n > 0 && Number.isInteger(Math.sqrt(v.n)),
    why: (v) => {
      const a = Math.floor(Math.sqrt(v.n));
      return [`${a}`, { sup: '2' }, ` < ${intText(v.n)} < ${a + 1}`, { sup: '2' }];
    },
  },
  {
    id: 'eqDec',
    grade: 5,
    make(r) {
      // the target as a decimal; fractions that LOOK like it (0,25 and 2/5, 1/25) are the traps
      const [n, d, text, traps] = r.pick([
        [1, 4, '0,25', [[2, 5], [1, 25]]],
        [3, 4, '0,75', [[3, 7], [7, 5]]],
        [1, 5, '0,2', [[1, 2], [2, 5]]],
        [2, 5, '0,4', [[2, 4], [4, 5]]],
        [1, 8, '0,125', [[1, 25], [8, 10]]],
        [3, 2, '1,5', [[1, 5], [3, 5]]],
        [1, 20, '0,05', [[1, 5], [5, 2]]],
      ]);
      const k = r.int(1, 3);
      return { param: n * 1000 + d, rule: [`égal à ${text}`], good: fracVal(n * k, d * k), bad: traps.map(([a, b]) => fracVal(a, b)) };
    },
    test: (v, p) => cmp(v, rat(Math.floor(p / 1000), p % 1000)) === 0,
    why: (v, _p, tokens) => {
      const dec = decText(Math.round((v.n * 10000) / v.d), 4);
      const exact = (v.n * 10000) % v.d === 0;
      return [...tokens, exact ? ` = ${dec}` : ` ≈ ${dec}`];
    },
  },
  multiple(6, 6, (l) => 60 + 6 * l),
  multiple(7, 6, (l) => 70 + 6 * l),
  {
    id: 'pow2',
    grade: 4,
    make(r) {
      const k = r.int(4, 10);
      const p = 2 ** k;
      const bad = r.pick([[p + p / 2, p - p / 4], [p * 3, p + 2], [10 * k, p - 2]]);
      return { param: 0, rule: ['puissance de 2'], good: intVal(p), bad: bad.map(intVal) };
    },
    test: (v) => isInt(v) && v.n > 0 && (v.n & (v.n - 1)) === 0,
    why: (v) => {
      let a = 0;
      let m = v.n;
      while (m % 2 === 0) {
        m /= 2;
        a += 1;
      }
      return a === 0 ? [`${intText(v.n)} est impair`] : [`${intText(v.n)} = 2`, { sup: String(a) }, ` × ${intText(m)}`];
    },
  },
  {
    id: 'eqPow10',
    grade: 4,
    make(r) {
      const k = r.pick([2, 3, 4, 5, 6, -1, -2]);
      const val = (e) => (e >= 0 ? { v: rat(10 ** e), tokens: [intText(10 ** e)] } : { v: rat(1, 10 ** -e), tokens: [decText(1, -e)] });
      // the two classic slips: 10³ read as 10 × 3, 10⁻² read as −100
      const trap = k > 1 ? intVal(10 * k) : intVal(-(10 ** -k));
      return { param: k, rule: ['égal à 10', { sup: intText(k) }], good: val(k), bad: [r.chance(0.5) ? val(k + 1) : val(k - 1), trap] };
    },
    test: (v, k) => (k >= 0 ? cmp(v, rat(10 ** k)) === 0 : cmp(v, rat(1, 10 ** -k)) === 0),
    why: (v, _k, tokens) => {
      // HIS number as a power of ten, or as a product: never the rule's value
      for (let e = -8; e <= 8; e += 1) {
        const p = e >= 0 ? rat(10 ** e) : rat(1, 10 ** -e);
        if (cmp(v, p) === 0) return [...tokens, ' = 10', { sup: intText(e) }];
      }
      return [...tokens, ` = ${intText(v.n / 10)} × 10`];
    },
  },
  {
    id: 'eqSci',
    grade: 4,
    make(r) {
      const [m, mk] = r.pick([[25, 1], [12, 1], [34, 1], [75, 1], [48, 1], [16, 1]]); // the mantissa m × 10^-mk (an integer value for k ≥ 2)
      const k = r.int(2, 5);
      const val = (e) => intVal(m * 10 ** (e - mk));
      return { param: m * 100 + mk * 10 + k, rule: [`égal à ${decText(m, mk)} × 10`, { sup: String(k) }], good: val(k), bad: [val(k - 1), val(k + 1)], mantissa: [m, mk] };
    },
    test: (v, p) => {
      const m = Math.floor(p / 100);
      const mk = Math.floor(p / 10) % 10;
      const k = p % 10;
      return cmp(v, rat(m * 10 ** (k - mk))) === 0;
    },
    why: (v, p) => {
      const m = Math.floor(p / 100);
      const mk = Math.floor(p / 10) % 10;
      const e = Math.round(Math.log10(v.n / m)) + mk;
      return [`${intText(v.n)} = ${decText(m, mk)} × 10`, { sup: String(e) }];
    },
  },
  {
    id: 'betweenFracs',
    grade: 5,
    make(r) {
      const good = r.pick([[2, 5], [3, 7], [5, 12], [4, 9], [3, 8], [5, 11]]);
      const low = r.pick([[1, 4], [2, 7], [1, 5], [3, 10]]);
      const high = r.pick([[3, 5], [4, 7], [5, 8], [7, 12]]);
      return { param: 0, rule: ['entre ', THIRD, ' et ', HALF], good: fracVal(...good), bad: [fracVal(...low), fracVal(...high)] };
    },
    test: (v) => cmp(v, rat(1, 3)) > 0 && cmp(v, rat(1, 2)) < 0,
    why: (v, _p, tokens) => (cmp(v, rat(1, 3)) <= 0 ? [...tokens, sign(cmp(v, rat(1, 3))), THIRD] : [...tokens, sign(cmp(v, rat(1, 2))), HALF]),
  },
];

// ── calculations: one number is right, each of the two others is a real slip ─────

/** A wrong value with the slip it comes from (what the screen says if he runs under it). */
const slip = (value, why) => ({ ...value, why });
/** A rational as a card: an integer, else a fraction. */
const ratVal = (q) => (q.d === 1 ? intVal(q.n) : fracVal(q.n, q.d));
/** Two slips, drawn among those that differ from the right value and from each other. */
function twoOf(r, good, slips) {
  const seen = new Set([`${good.v.n}/${good.v.d}`]);
  const kept = [];
  for (const x of slips) {
    const key = `${x.v.n}/${x.v.d}`;
    if (!seen.has(key)) {
      seen.add(key);
      kept.push(x);
    }
  }
  for (let k = kept.length - 1; k > 0; k -= 1) {
    const j = Math.floor(r.next() * (k + 1));
    [kept[k], kept[j]] = [kept[j], kept[k]];
  }
  return kept.slice(0, 2);
}
/** A value is right when it equals the answer the family computed. */
const isAnswer = (v, p) => cmp(v, p.answer) === 0;
/** « (−2) » inside a calculation, « 4 » otherwise. */
const inCalc = (n) => (n < 0 ? `(${intText(n)})` : intText(n));
/** « + 3 », « − 3 ». */
const plusMinus = (p) => (p < 0 ? `− ${intText(-p)}` : `+ ${intText(p)}`);
/** The slips of a product a × b: a group too many or too few, a zero too many, the sum. */
const productSlips = (a, b) => [
  slip(intVal(a * (b + 1)), [`${intText(a * (b + 1))} = ${intText(a)} × ${intText(b + 1)}`]),
  slip(intVal((a + 1) * b), [`${intText((a + 1) * b)} = ${intText(a + 1)} × ${intText(b)}`]),
  slip(intVal(a * (b - 1)), [`${intText(a * (b - 1))} = ${intText(a)} × ${intText(b - 1)}`]),
  slip(intVal(a + b), [`${intText(a + b)} = ${intText(a)} + ${intText(b)} : c’est la somme`]),
];
const shuffled = (r, list) => {
  const out = [...list];
  for (let k = out.length - 1; k > 0; k -= 1) {
    const j = Math.floor(r.next() * (k + 1));
    [out[k], out[j]] = [out[j], out[k]];
  }
  return out;
};

const CALCULATIONS = [
  {
    id: 'tables',
    grade: 0,
    make(r, level) {
      const a = r.int(2, level < 15 ? 5 : 9);
      const b = r.int(3, 9);
      const good = intVal(a * b);
      return { param: { a, b, answer: rat(a * b) }, rule: [`${a} × ${b} = ?`], good, bad: twoOf(r, good, productSlips(a, b)) };
    },
    test: isAnswer,
  },
  {
    id: 'halves',
    grade: 0,
    make(r, level) {
      const N = 2 * (level < 15 ? r.int(6, 25) : r.int(13, 60));
      const t = Math.floor(N / 10);
      const u = N % 10;
      const good = intVal(N / 2);
      const back = (v) => slip(intVal(v), [`${intText(v)} + ${intText(v)} = ${intText(2 * v)}`]);
      const slips = [slip(intVal(2 * N), [`${intText(2 * N)} = ${intText(N)} × 2 : c’est le double`])];
      if (t >= 2 && u > 0) slips.push(back(Math.floor(t / 2) * 10 + u)); // only the tens halved
      if (t >= 1) slips.push(back(t * 10 + u / 2)); // only the units halved
      return { param: { N, answer: rat(N / 2) }, rule: [`la moitié de ${intText(N)} = ?`], good, bad: twoOf(r, good, slips) };
    },
    test: isAnswer,
  },
  {
    id: 'products',
    grade: 6,
    make(r, level) {
      const [a, bs] = r.pick([
        [25, [4, 8, 12, 16]],
        [50, [4, 6, 12, 14]],
        [125, [4, 8]],
        [15, [6, 8, 12]],
        [12, [11, 15, 25]],
        ...(level >= 20 ? [[11, [13, 17, 23, 34]], [99, [3, 4, 6]]] : []),
      ]);
      const b = r.pick(bs);
      const good = intVal(a * b);
      const slips = [
        ...productSlips(a, b),
        slip(intVal(a * b * 10), [`${intText(a * b * 10)} = ${intText(a)} × ${intText(b * 10)}`]),
      ];
      return { param: { a, b, answer: rat(a * b) }, rule: [`${intText(a)} × ${intText(b)} = ?`], good, bad: twoOf(r, good, slips) };
    },
    test: isAnswer,
  },
  {
    id: 'fracOf',
    grade: 6,
    make(r, level) {
      const [p, q] = r.pick([[3, 4], [2, 3], [2, 5], [3, 5], [3, 10], [7, 10], ...(level >= 20 ? [[4, 5], [5, 6], [3, 8], [5, 8]] : [])]);
      const m = r.int(2, level < 20 ? 6 : 12);
      const Q = q * m;
      const good = intVal(p * m);
      const slips = [
        slip(intVal(m), [`${intText(m)} = ${intText(Q)} ÷ ${q} : c’est `, fracTok(1, q), ` de ${intText(Q)}`]),
        slip(intVal(p * Q), [`${intText(p * Q)} = ${p} × ${intText(Q)} : la division par ${q} est oubliée`]),
      ];
      return { param: { p, q, Q, answer: rat(p * m) }, rule: [fracTok(p, q), ` de ${intText(Q)} = ?`], good, bad: twoOf(r, good, slips) };
    },
    test: isAnswer,
  },
  {
    id: 'biggerFrac',
    grade: 6,
    make(r, level) {
      const mode = r.pick(level >= 20 ? ['den', 'num', 'half'] : ['den', 'num']);
      let fracs;
      let why;
      if (mode === 'den') {
        const d = r.int(5, 12);
        fracs = shuffled(r, Array.from({ length: d - 1 }, (_, k) => k + 1)).slice(0, 3).map((n) => [n, d]);
        why = ' : même dénominateur, moins de parts';
      } else if (mode === 'num') {
        const n = r.int(1, 5);
        fracs = shuffled(r, Array.from({ length: 9 }, (_, k) => n + 1 + k)).slice(0, 3).map((d) => [n, d]);
        why = ' : même numérateur, des parts plus petites';
      } else {
        // one above ½, two below: ½ is the yardstick
        const above = r.pick([[5, 8], [4, 7], [3, 5], [7, 12], [5, 9], [6, 11]]);
        const below = shuffled(r, [[4, 9], [2, 5], [3, 7], [5, 11], [3, 8], [5, 12]]).slice(0, 2);
        fracs = [above, ...below];
        why = null;
      }
      const vals = fracs.map(([n, d]) => fracVal(n, d));
      const best = vals.reduce((m, x) => (cmp(x.v, m.v) > 0 ? x : m));
      const bad = vals.filter((x) => x !== best).map((x) => slip(x, why ? [...x.tokens, why] : [...x.tokens, ' < ', HALF]));
      return { param: { fracs, answer: best.v }, rule: ['la plus grande fraction'], good: best, bad };
    },
    test: isAnswer,
  },
  {
    id: 'simplifyCalc',
    grade: 5,
    make(r, level) {
      const [f1, f2] = r.pick([[3, 4], [2, 3], [2, 5], [2, 7], [3, 5], ...(level >= 20 ? [[4, 5], [3, 7], [4, 6], [5, 6]] : [])]);
      const g1 = r.int(2, level < 20 ? 5 : 9);
      const g2 = r.int(2, level < 20 ? 5 : 9);
      const D = f1 * f2;
      const N = f1 * f2 * g1 * g2;
      const top = shuffled(r, [f1, f2, g1, g2]).join(' × ');
      const good = intVal(g1 * g2);
      const slips = [
        slip(intVal(N), [`${intText(N)} : le produit du haut, sans diviser par ${D}`]),
        slip(intVal(g1), [`${g1} : le facteur ${g2} est oublié`]),
        slip(intVal(N / f1), [`${intText(N / f1)} = ${intText(N)} ÷ ${f1} : divisé par ${f1} seulement, pas par ${D}`]),
      ];
      return { param: { factors: [f1, f2, g1, g2], D, answer: rat(g1 * g2) }, rule: [{ frac: [top, intText(D)] }, ' = ?'], good, bad: twoOf(r, good, slips) };
    },
    test: isAnswer,
  },
  {
    id: 'fracProduct',
    grade: 4,
    make(r, level) {
      if (level >= 20 && r.chance(0.5)) {
        // a/b × c/d
        const [a, b] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 7], [5, 6]]);
        const [c, d] = r.pick([[3, 4], [5, 2], [2, 7], [4, 3], [5, 8], [7, 3]]);
        const good = { v: rat(a * c, b * d), tokens: [fracTok(a * c, b * d)] };
        const slips = [
          slip(fracVal(a * d, b * c), [fracTok(a * d, b * c), ' = ', fracTok(a, b), ' ÷ ', fracTok(c, d), ' : c’est le quotient']),
          slip(fracVal(a + c, b + d), [fracTok(a + c, b + d), ' : numérateurs et dénominateurs additionnés']),
        ];
        return { param: { a, b, c, d, answer: good.v }, rule: [fracTok(a, b), ' × ', fracTok(c, d), ' = ?'], good, bad: twoOf(r, good, slips) };
      }
      const [p, q] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [5, 6], [3, 7], [4, 9]]);
      const k = level < 20 ? q * r.int(2, 6) : r.int(2, 12);
      const good = ratVal(rat(p * k, q));
      const slips = [
        slip(intVal(p * k), [`${intText(p * k)} = ${p} × ${intText(k)} : la division par ${q} est oubliée`]),
        slip(fracVal(p * k, q * k), [fracTok(p * k, q * k), ` : ${intText(k)} multiplie aussi le dénominateur`]),
      ];
      return { param: { a: p, b: q, c: k, d: 1, answer: good.v }, rule: [fracTok(p, q), ` × ${intText(k)} = ?`], good, bad: twoOf(r, good, slips) };
    },
    test: isAnswer,
  },
  {
    id: 'powRule',
    grade: 4,
    make(r, level) {
      const a = r.pick([2, 3, 5]);
      const top = a === 5 ? 4 : level < 20 ? 4 : 5;
      const m = r.int(2, top);
      const n = r.int(2, top);
      const pw = (base, e) => ({ v: rat(base ** e), tokens: [`${base}`, { sup: `${e}` }] });
      if (level >= 20 && r.chance(0.5)) {
        // (a^m)^n
        const good = pw(a, m * n);
        const slips = [
          slip(pw(a, m + n), [`${a}`, { sup: `${m + n}` }, ` : les exposants ${m} et ${n} additionnés`]),
          slip({ v: rat(a ** m * n), tokens: [`${intText(a ** m * n)}`] }, [`${intText(a ** m * n)} = ${a}`, { sup: `${m}` }, ` × ${n}`]),
        ];
        return { param: { a, m, n, form: 'power', answer: good.v }, rule: ['(', `${a}`, { sup: `${m}` }, ')', { sup: `${n}` }, ' = ?'], good, bad: twoOf(r, good, slips) };
      }
      const good = pw(a, m + n);
      const slips = [
        slip(pw(a, m * n), [`${a}`, { sup: `${m * n}` }, ` : les exposants ${m} et ${n} multipliés`]),
        slip(pw(a * a, m + n), [`${a * a}`, { sup: `${m + n}` }, ` : la base ${a} est multipliée aussi`]),
        slip(intVal(a * (m + n)), [`${a * (m + n)} = ${a} × ${m + n} : un produit, pas une puissance`]),
      ];
      return { param: { a, m, n, form: 'product', answer: good.v }, rule: [`${a}`, { sup: `${m}` }, ' × ', `${a}`, { sup: `${n}` }, ' = ?'], good, bad: twoOf(r, good, slips) };
    },
    test: isAnswer,
  },
  {
    id: 'imageOf',
    grade: 3,
    make(r, level) {
      const m = r.int(2, level < 20 ? 5 : 9);
      const p = level < 25 ? r.int(1, 9) : r.pick([-1, 1]) * r.int(1, 9);
      const k = level < 30 ? r.int(2, 6) : r.pick([-1, 1]) * r.int(1, 6);
      const good = intVal(m * k + p);
      const slips = [
        slip(intVal(m * k), [`${intText(m * k)} = ${m} × ${inCalc(k)} : le ${plusMinus(p)} est oublié`]),
        slip(intVal(m * (k + p)), [`${intText(m * (k + p))} = ${m} × (${intText(k)} ${plusMinus(p)}) : ajouté avant de multiplier`]),
        slip(intVal(m + k + p), [`${intText(m + k + p)} = ${m} + ${inCalc(k)} ${plusMinus(p)} : ${m}x veut dire ${m} × x`]),
      ];
      return { param: { m, p, k, answer: rat(m * k + p) }, rule: [`f(x) = ${m}x ${plusMinus(p)} ; f(${intText(k)}) = ?`], good, bad: twoOf(r, good, slips) };
    },
    test: isAnswer,
  },
  {
    id: 'sqrtOf',
    grade: 3,
    make(r, level) {
      const sq = (c) => slip(intVal(c), [`${intText(c)}`, { sup: '2' }, ` = ${intText(c * c)}`]);
      if (level >= 20 && r.chance(0.4)) {
        // √(a² + b²): the root of a sum is not the sum of the roots
        const [a, b, c] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
        const good = intVal(c);
        const slips = [slip(intVal(a + b), [`${a + b}`, { sup: '2' }, ` = ${intText((a + b) ** 2)}`]), sq(c + 1), sq(c - 1)];
        return { param: { n: a * a + b * b, answer: rat(c) }, rule: [{ sqrt: `${a * a} + ${b * b}` }, ' = ?'], good, bad: twoOf(r, good, slips) };
      }
      const k = r.int(2, level < 20 ? 9 : 15);
      const n = k * k;
      const good = intVal(k);
      const slips = [sq(k + 1), sq(k - 1)];
      if (n % 2 === 0) slips.push(slip(intVal(n / 2), [`${intText(n / 2)} = ${intText(n)} ÷ 2 : la moitié, pas la racine`]));
      return { param: { n, answer: rat(k) }, rule: [{ sqrt: intText(n) }, ' = ?'], good, bad: twoOf(r, good, slips) };
    },
    test: isAnswer,
  },
];

// ── statements to judge: « Vrai », « Faux », and a free rail ────────────────────

const pf = (n) => (n < 0 ? `(${intText(n)})` : intText(n));
const fixed2 = (hundredths) => `${intText(Math.floor(hundredths / 100))},${String(hundredths % 100).padStart(2, '0')}`;
const RANKS = ['centaines', 'dizaines', 'unités'];

/**
 * A statement family: `make(r, level)` → { param: { kind, …its data, truth }, statement (tokens), reason (tokens) }.
 * The reason is a fact of mathematics that settles the statement; it never says « vrai » or « faux ».
 */
const STATEMENTS = [
  {
    id: 'tf0',
    grade: 0,
    make(r, level) {
      const kind = r.pick(['mul', 'half', 'cmp']);
      if (kind === 'mul') {
        const a = r.int(2, level < 15 ? 5 : 9);
        const b = r.int(3, 9);
        const [x, y] = r.chance(0.5) ? [a, b] : r.pick([[a, b + 1], [a + 1, b], [a, b - 1]]);
        const c = x * y;
        return { param: { kind, a, b, c, truth: c === a * b }, statement: [`${a} × ${b} = ${intText(c)}`], reason: [`${intText(c)} = ${x} × ${y}`] };
      }
      if (kind === 'half') {
        const N = 2 * r.int(6, level < 15 ? 25 : 60);
        const H = r.chance(0.5) ? N / 2 : r.pick([N / 2 + 1, N / 2 - 1, Math.floor(N / 20) * 10 + (N % 10), 2 * N]);
        return { param: { kind, N, H, truth: 2 * H === N }, statement: [`la moitié de ${intText(N)} est ${intText(H)}`], reason: [`${intText(H)} + ${intText(H)} = ${intText(2 * H)}`] };
      }
      // the same digits in another order: 305 and 350
      const [h, t, u] = shuffled(r, [r.int(1, 9), r.int(0, 9), r.int(0, 9)]);
      const A = 100 * (h || 1) + 10 * t + u;
      const B = 100 * (h || 1) + 10 * u + t;
      if (A === B) return STATEMENTS[0].make(r, level);
      const op = r.pick(['>', '<']);
      const dA = String(A).split('');
      const dB = String(B).split('');
      const at = dA.findIndex((d, j) => d !== dB[j]);
      return {
        param: { kind, A, B, op, truth: op === '>' ? A > B : A < B },
        statement: [`${A} ${op} ${B}`],
        reason: [`les ${RANKS[at]} : ${dA[at]}${sign(Math.sign(Number(dA[at]) - Number(dB[at])))}${dB[at]}`],
      };
    },
  },
  {
    id: 'tf6',
    grade: 6,
    make(r, level) {
      const kind = r.pick(['decCmp', 'fracOf', 'div', 'mul10']);
      if (kind === 'decCmp') {
        // 2,7 and 2,65: more digits is not more
        const T = 100 * r.int(0, 9) + 10 * r.int(2, 9);
        const S = T - r.int(1, 9);
        const op = r.pick(['>', '<']);
        const [L, R] = r.chance(0.5) ? [T, S] : [S, T];
        return {
          param: { kind, L, R, op, truth: op === '>' ? L > R : L < R },
          statement: [`${decText(L, 2)} ${op} ${decText(R, 2)}`],
          reason: [`${decText(T, 2)} = ${fixed2(T)} : on compare ${T % 100} et ${S % 100} centièmes`],
        };
      }
      if (kind === 'fracOf') {
        const [p, q] = r.pick([[3, 4], [2, 3], [2, 5], [3, 5], [3, 10]]);
        const Q = q * r.int(2, level < 20 ? 6 : 12);
        const c = r.chance(0.5) ? (p * Q) / q : r.pick([Q / q, p * Q]);
        return { param: { kind, p, q, Q, c, truth: c * q === p * Q }, statement: [fracTok(p, q), ` de ${intText(Q)} = ${intText(c)}`], reason: [`${intText(Q)} ÷ ${q} = ${intText(Q / q)} : c’est `, fracTok(1, q), ` de ${intText(Q)}`] };
      }
      if (kind === 'div') {
        const k = r.int(3, 9);
        const N = k * r.int(8, level < 20 ? 15 : 30) + (r.chance(0.5) ? 0 : r.int(1, k - 1));
        return { param: { kind, k, N, truth: N % k === 0 }, statement: [`${k} est un diviseur de ${intText(N)}`], reason: euclid(N, k) };
      }
      // × 10 on a decimal: the zero added at the end is the slip
      const u = 10 * r.int(1, 9) + r.int(1, 9);
      const which = r.pick(['ok', 'ok', 'zero', 'hundred']);
      const claim = which === 'ok' ? [intText(u), rat(u)] : which === 'zero' ? [`${decText(u, 1)}0`, rat(u, 10)] : [intText(u * 10), rat(u * 10)];
      return {
        param: { kind, u, claim: claim[1], truth: cmp(claim[1], rat(u)) === 0 },
        statement: [`${decText(u, 1)} × 10 = ${claim[0]}`],
        reason: which === 'zero' ? [`${decText(u, 1)}0 = ${decText(u, 1)} : un zéro au bout d’un décimal ne change rien`] : ['× 10 : chaque chiffre avance d’un rang vers la gauche'],
      };
    },
  },
  {
    id: 'tf5',
    grade: 5,
    make(r) {
      const kind = r.pick(['relCmp', 'relAdd', 'fracEq', 'prio']);
      if (kind === 'relCmp') {
        const A = -r.int(2, 12);
        const B = r.chance(0.5) ? -r.int(1, 12) : r.int(0, 9);
        if (A === B) return STATEMENTS[2].make(r);
        const op = r.pick(['>', '<']);
        const [L, R] = r.chance(0.5) ? [A, B] : [B, A];
        return {
          param: { kind, L, R, op, truth: op === '>' ? L > R : L < R },
          statement: [`${intText(L)} ${op} ${intText(R)}`],
          reason: [`${intText(Math.min(A, B))} est à gauche de ${intText(Math.max(A, B))} sur la droite graduée`],
        };
      }
      if (kind === 'relAdd') {
        const a = -r.int(2, 9);
        const b = r.chance(0.6) ? r.int(2, 12) : -r.int(2, 9);
        const c = r.chance(0.5) ? a + b : r.pick([a - b, -(a + b), Math.abs(a) + Math.abs(b)]);
        return {
          param: { kind, a, b, c, truth: c === a + b },
          statement: [`${intText(a)} + ${pf(b)} = ${intText(c)}`],
          reason: [b > 0 ? `partir de ${intText(a)} et avancer de ${b}` : `partir de ${intText(a)} et reculer de ${-b}`],
        };
      }
      if (kind === 'fracEq') {
        const [a, b] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 7], [5, 6]]);
        const k = r.int(2, 5);
        const how = r.pick(['times', 'times', 'plus', 'off']);
        const [c, d] = { times: [a * k, b * k], plus: [a + k, b + k], off: [a * k, b * k + 1] }[how];
        const reason = {
          times: [`${c} = ${a} × ${k} et ${d} = ${b} × ${k}`],
          plus: [`${c} = ${a} + ${k} et ${d} = ${b} + ${k} : ajouter ne garde pas la valeur`],
          off: [`${c} = ${a} × ${k} et ${d} = ${b} × ${k} + 1`],
        }[how];
        return { param: { kind, a, b, c, d, truth: a * d === b * c }, statement: [fracTok(a, b), ' = ', fracTok(c, d)], reason };
      }
      const a = r.int(2, 9);
      const b = r.int(2, 6);
      const c = r.int(2, 6);
      const brackets = r.chance(0.5);
      const claim = r.chance(0.5) ? (brackets ? (a + b) * c : a + b * c) : brackets ? a + b * c : (a + b) * c;
      return {
        param: { kind, a, b, c, brackets, claim, truth: claim === (brackets ? (a + b) * c : a + b * c) },
        statement: [brackets ? `(${a} + ${b}) × ${c} = ${claim}` : `${a} + ${b} × ${c} = ${claim}`],
        reason: [brackets ? `les parenthèses d’abord : ${a} + ${b}` : `la multiplication d’abord : ${b} × ${c}`],
      };
    },
  },
  {
    id: 'tf4',
    grade: 4,
    make(r) {
      const kind = r.pick(['pow', 'pow10neg', 'sqSign', 'powProd']);
      if (kind === 'pow') {
        const a = r.int(2, 5);
        const n = r.int(2, 4);
        const c = r.chance(0.5) ? a ** n : r.pick([a * n, n ** a]);
        return { param: { kind, a, n, c, truth: c === a ** n }, statement: [`${a}`, { sup: `${n}` }, ` = ${intText(c)}`], reason: [`${a}`, { sup: `${n}` }, ` = ${Array(n).fill(a).join(' × ')}`] };
      }
      if (kind === 'pow10neg') {
        const k = r.int(1, 4);
        const which = r.pick(['ok', 'ok', 'minus', 'zero']);
        const claim = which === 'ok' ? [decText(1, k), rat(1, 10 ** k)] : which === 'minus' ? [intText(-(10 ** k)), rat(-(10 ** k))] : [decText(1, k + 1), rat(1, 10 ** (k + 1))];
        return {
          param: { kind, k, claim: claim[1], truth: cmp(claim[1], rat(1, 10 ** k)) === 0 },
          statement: ['10', { sup: `−${k}` }, ` = ${claim[0]}`],
          reason: ['10', { sup: `−${k}` }, ' = 1 ÷ 10', { sup: `${k}` }],
        };
      }
      if (kind === 'sqSign') {
        const a = r.int(2, 9);
        const c = r.chance(0.5) ? a * a : -a * a;
        return { param: { kind, a, c, truth: c === a * a }, statement: [`(−${a})`, { sup: '2' }, ` = ${intText(c)}`], reason: [`(−${a})`, { sup: '2' }, ` = (−${a}) × (−${a})`] };
      }
      const a = r.pick([2, 3, 5, 10]);
      const m = r.int(2, 5);
      const n = r.int(2, 5);
      const e = r.chance(0.5) ? m + n : m * n;
      return {
        param: { kind, a, m, n, e, truth: e === m + n },
        statement: [`${a}`, { sup: `${m}` }, ' × ', `${a}`, { sup: `${n}` }, ' = ', `${a}`, { sup: `${e}` }],
        reason: [`${m} facteurs ${a}, puis ${n} facteurs ${a}`],
      };
    },
  },
  {
    id: 'tf3',
    grade: 3,
    make(r, level) {
      const kind = r.pick(['linear', 'affine', 'image', 'sqrt', 'prime', 'sci']);
      if (kind === 'linear' || kind === 'affine') {
        const m = r.int(2, 7);
        const p = r.int(1, 9);
        const form = r.pick(kind === 'linear' ? ['mx', 'mx', 'mx+p', 'x2'] : ['mx+p', 'mx', 'p-x', 'x2']);
        const text = { mx: `${m}x`, 'mx+p': `${m}x + ${p}`, 'p-x': `${p} − x`, x2: null }[form];
        const expr = text ? [`f(x) = ${text}`] : ['f(x) = x', { sup: '2' }, ` + ${p}`];
        const truth = kind === 'linear' ? form === 'mx' : form !== 'x2';
        let reason;
        if (form === 'x2') reason = ['x', { sup: '2' }, ' = x × x : ce n’est pas ', kind === 'linear' ? 'a × x' : 'ax + b'];
        else if (kind === 'linear') reason = form === 'mx' ? [`${m}x = ${m} × x : de la forme a × x`] : [`f(0) = ${p} : une fonction linéaire donne f(0) = 0`];
        else reason = [form === 'p-x' ? `${p} − x = −1 × x + ${p} : de la forme ax + b` : form === 'mx' ? `${m}x = ${m}x + 0 : de la forme ax + b` : `de la forme ax + b, avec a = ${m} et b = ${p}`];
        return { param: { kind, m, p, form, truth }, statement: [...expr, ` est une fonction ${kind === 'linear' ? 'linéaire' : 'affine'}`], reason };
      }
      if (kind === 'image') {
        const m = r.int(2, 6);
        const p = r.pick([-1, 1]) * r.int(1, 9);
        const k = r.int(2, 6);
        const c = r.chance(0.5) ? m * k + p : r.pick([m * k, m * (k + p)]);
        return {
          param: { kind, m, p, k, c, truth: c === m * k + p },
          statement: [`si f(x) = ${m}x ${plusMinus(p)}, f(${k}) = ${intText(c)}`],
          reason: [`f(${k}) = ${m} × ${k} ${plusMinus(p)}`],
        };
      }
      if (kind === 'sqrt') {
        const mode = r.pick(['perfect', 'perfect', 'sum', 'prod']);
        if (mode === 'perfect') {
          const k = r.int(2, level < 20 ? 9 : 15);
          const c = r.chance(0.5) ? k : r.pick([k + 1, k - 1, ...(k % 2 === 0 ? [(k * k) / 2] : [])]);
          return { param: { kind, mode, n: k * k, c, truth: c * c === k * k }, statement: [{ sqrt: intText(k * k) }, ` = ${intText(c)}`], reason: [`${intText(c)}`, { sup: '2' }, ` = ${intText(c * c)}`] };
        }
        const [a, b] = r.pick([[3, 4], [6, 8], [5, 12], [2, 3], [4, 5]]);
        if (mode === 'sum') {
          return {
            param: { kind, mode, a, b, truth: (a + b) ** 2 === a * a + b * b },
            statement: [{ sqrt: `${a * a} + ${b * b}` }, ` = ${a} + ${b}`],
            reason: [`(${a} + ${b})`, { sup: '2' }, ` = ${intText((a + b) ** 2)}`],
          };
        }
        return {
          param: { kind, mode, a, b, truth: (a * b) ** 2 === a * a * b * b },
          statement: [{ sqrt: `${a * a} × ${b * b}` }, ` = ${a} × ${b}`],
          reason: [`(${a} × ${b})`, { sup: '2' }, ` = ${a * a} × ${b * b}`],
        };
      }
      if (kind === 'prime') {
        const n = r.chance(0.5) ? r.pick([23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]) : r.pick([21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93]);
        const f = smallestFactor(n);
        const small = [2, 3, 5, 7].filter((p) => p * p <= n);
        return {
          param: { kind, n, truth: isPrime(n) },
          statement: [`${n} est un nombre premier`],
          reason: f === n ? [`${n} : aucun diviseur parmi ${small.join(', ')}`] : [`${n} = ${f} × ${n / f}`],
        };
      }
      // scientific notation: the exponent counts the shift of the comma
      const mm = r.int(11, 99);
      if (mm % 10 === 0) return STATEMENTS[4].make(r, level);
      const e = r.pick([-4, -3, -2, 2, 3, 4, 5]);
      const ec = r.chance(0.5) ? e : e + r.pick([-1, 1]);
      const write = (x) => (x >= 1 ? intText(mm * 10 ** (x - 1)) : decText(mm, 1 - x));
      return {
        param: { kind, number: write(e), mantissa: decText(mm, 1), ec, truth: ec === e },
        statement: [`${write(e)} = ${decText(mm, 1)} × 10`, { sup: intText(ec) }],
        reason: [`${decText(mm, 1)} × 10`, { sup: intText(ec) }, ` = ${write(ec)}`],
      };
    },
  },
];

// ── the families, the grades, the draw ──────────────────────────────────────

const FAMILIES = [
  ...RULES.map((f) => ({ ...f, form: 'pick' })),
  ...CALCULATIONS.map((f) => ({ ...f, form: 'pick' })),
  // a statement family counts twice: « Vrai / Faux » is one of the founder's families, not one rule among twenty
  ...STATEMENTS.map((f) => ({ ...f, form: 'tf', weight: 2 })),
];

/** The grades, from the first to the last: 0 (primary), then 6e, 5e, 4e, 3e. */
export const GRADES = [0, 6, 5, 4, 3];
/**
 * THE SPLIT (founder, 2026-12-10, said for a 3e student): 90 % of the questions from the grades below his, 10 % from
 * his own grade, never above. Read the same way for 6e, 5e, 4e (the coordinator's reading); « below » is drawn evenly.
 */
export const GRADE_SPLIT = Object.freeze({ below: 0.9, own: 0.1 });

/** The student's grade from his profile ('6e'…'3e'); a teacher or a profile with no grade plays as a 3e. */
export const gradeOfUser = (id) => ({ '6e': 6, '5e': 5, '4e': 4, '3e': 3 })[id] ?? 3;

const rankOf = (g) => Math.max(0, GRADES.indexOf(g));
function pickGrade(r, grade) {
  const rank = rankOf(grade);
  if (rank === 0 || r.next() < GRADE_SPLIT.own) return GRADES[rank];
  return GRADES[Math.floor(r.next() * rank)];
}

export const RULE_FAMILIES = FAMILIES.map((f) => ({ id: f.id, grade: f.grade, form: f.form }));
const byId = Object.fromEntries(RULE_FAMILIES.map(({ id }, k) => [id, FAMILIES[k]]));

function pickFamily(r, pool) {
  const total = pool.reduce((s, f) => s + (f.weight ?? 1), 0);
  let x = r.next() * total;
  for (const f of pool) {
    x -= f.weight ?? 1;
    if (x < 0) return f;
  }
  return pool[pool.length - 1];
}

const keyOfVal = (v) => `${v.n}/${v.d}`;
const TRUE = rat(1);
const FALSE = rat(0);

/** A statement's gate: « Vrai » and « Faux » keep that order, the free rail falls left, middle or right. */
function judgeQuestion(r, fam, i, level, grade) {
  const s = fam.make(r, level);
  const free = r.int(0, 2);
  const two = [
    { v: TRUE, tokens: ['Vrai'], ok: s.param.truth, why: s.reason },
    { v: FALSE, tokens: ['Faux'], ok: !s.param.truth, why: s.reason },
  ];
  const values = [0, 1, 2].map((lane) => (lane === free ? { v: null, tokens: [], ok: false, empty: true } : two.shift()));
  return { i, level, grade, family: fam.id, form: 'tf', param: s.param, rule: s.statement, values, good: values.findIndex((x) => x.ok) };
}

/**
 * The gate question number `i` of a run at `level` for a student of `grade` (0, 6, 5, 4, 3): { grade, family, form,
 * param, rule, values: [{ v, tokens, ok, why?, empty? }] × 3 in lane order, good (its lane) }. A « pick » question:
 * exactly one value is right, the three are distinct, their lanes shuffled. A « tf » question: « Vrai », « Faux » and a
 * free rail. `prev`: the family of the gate before (not drawn twice in a row when another is possible).
 */
export function makeQuestion(seed, i, level, prev = null, grade = 3) {
  const r = createRng((seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0);
  const L = Math.min(50, Math.max(1, level));
  const g = pickGrade(r, grade);
  const pool = FAMILIES.filter((f) => f.grade === g);
  const choices = pool.length > 1 ? pool.filter((f) => f.id !== prev) : pool;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const fam = pickFamily(r, choices);
    if (fam.form === 'tf') {
      const q = judgeQuestion(r, fam, i, L, g);
      if (q.values.some((x) => !x.empty && /vrai|faux/i.test(plain(x.why)))) continue;
      return q;
    }
    const q = fam.make(r, L);
    const vals = [q.good, ...q.bad];
    if (vals.length !== 3) continue;
    const keys = new Set(vals.map((x) => keyOfVal(x.v)));
    const oks = vals.map((x) => fam.test(x.v, q.param));
    if (keys.size !== 3 || oks.filter(Boolean).length !== 1 || vals.some((x) => !Number.isFinite(x.v.n) || x.v.d <= 0)) continue;
    const values = shuffled(r, [0, 1, 2]).map((o) => ({ v: vals[o].v, tokens: vals[o].tokens, ok: oks[o], ...(vals[o].why ? { why: vals[o].why } : {}) }));
    const out = { i, level: L, grade: g, family: fam.id, form: 'pick', param: q.param, rule: q.rule, values, good: values.findIndex((x) => x.ok) };
    // what a miss says never shows the right number, not even inside a product (« 21 = 3 × 7 » when 7 is right)
    const goodText = plain(values[out.good].tokens);
    const shows = (text) => new RegExp(`(^|[^0-9,/^])${goodText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^0-9,/^])`).test(text);
    if (values.some((x, lane) => !x.ok && shows(plain(whyNot(out, lane))))) continue;
    return out;
  }
  // never reached in practice (rules.test.js draws thousands): the next seed
  return makeQuestion(seed + 1, i, level, prev, grade);
}

/** The calculations worked out on the way, however short they are written (25 × 12 = ?, 3/5 de 35 = ?…). */
const WORKED = new Set(['products', 'fracOf', 'fracProduct', 'simplifyCalc', 'powRule', 'imageOf']);
/** From this many signs to read (the rule and its values), a question is long: about one in four. */
const LONG_SIGNS = 25;
/** A long question: its sign is up longer (constants.js › GATES). */
export const isLong = (q) => WORKED.has(q.family) || plain(q.rule).length + q.values.reduce((s, v) => s + plain(v.tokens).length, 0) >= LONG_SIGNS;

/** Why HIS value is wrong (tokens): the slip it comes from, or the rule's reason — never the right value. */
export function whyNot(q, lane) {
  const val = q.values[lane];
  if (val.empty) return [];
  return val.why ?? byId[q.family].why?.(val.v, q.param, val.tokens) ?? [];
}
