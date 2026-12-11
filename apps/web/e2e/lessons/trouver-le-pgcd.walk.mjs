// The walks of the second French lesson `trouver-le-pgcd` (3e, « Trouver le PGCD de deux nombres ») OUTSIDE its story — a
// DESCRIPTOR for lib/lessonWalk (README there): only what the lesson's files cannot say, the walk's own arithmetic.
// The STORY is walked by e2e/nest-boxes.mjs: since 2026-12-11 the lesson plays in the flat world `nest-boxes`
// (« L'atelier des nichoirs »), which has no 3D road, no forge and no dash, so this file holds none of their entries and
// the parts `story` and `all` of e2e/lesson.mjs do not apply to it. The part `launch` starts on an island of a 3D road:
// it does not apply either; its entry is kept as the record of the two tools.
// Run: E2E_SIZE=1366x768 node apps/web/e2e/lesson.mjs trouver-le-pgcd [hub|board|sitting] [outDir]
import { getItem } from '@smarter-academy/core/curriculum/fr/net/learningNet.js';
import { gcd, common, divisions, isPrime, primeFactorsOf } from '../lib/lessonWalk/experiments.mjs';

/**
 * A sentence as plain text: no `$`, « PGCD » for \mathrm{PGCD}, × for \times, ^n for ^{n}, French thousands joined
 * (« 1\,073 », « 1 073 » → 1073), every white space (the no-break ones included) one space.
 */
const clean = (t) =>
  String(t)
    .replace(/\$/g, '')
    .replace(/\\mathrm\{PGCD\}/g, 'PGCD')
    .replace(/\\times/g, '×')
    .replace(/\\square/g, '□')
    .replace(/\^\{(\d+)\}/g, '^$1')
    .replace(/(\d)\\,(?=\d{3}\b)/g, '$1')
    .replace(/\\[,;:!]/g, ' ')
    .replace(/[\s  ]+/g, ' ')
    .replace(/(\d) (?=\d{3}\b)/g, '$1')
    .trim();

/** A product « 2^3 × 5 × 7 » (+ r): its value; NaN when it is not one. */
const PROD = String.raw`\d+(?:\^\d+)?(?: × \d+(?:\^\d+)?)*`;
const valueOf = (s) => {
  const [p, plus] = String(s).split('+');
  const v = p.split('×').reduce((x, term) => {
    const m = term.trim().match(/^(\d+)(?:\^(\d+))?$/);
    return m ? x * Number(m[1]) ** Number(m[2] ?? 1) : NaN;
  }, 1);
  return plus == null ? v : v + Number(plus.trim());
};
/** Every PGCD(x ; y) the sentence writes, as [x, y] values (□ read as null). */
const pgcds = (t) =>
  [...clean(t).matchAll(/PGCD\(([^;()]+) ; ([^;()]+)\)/g)].map((m) =>
    [m[1], m[2]].map((x) => (x.trim() === '□' ? null : valueOf(x.trim()))),
  );

/**
 * Is a reason of « Justifie » TRUE? Its equalities (products with powers, a remainder added), every « d (ne) divise
 * (pas) n (et m) », every « PGCD(x ; y) = z », « les diviseurs communs de a et b sont …, et le plus grand est g ».
 */
function reasonTrue(text) {
  const t = clean(text).replace(/^Parce que /, '');
  for (const m of t.matchAll(/[\d^×+ ]+(?:=[\d^×+ ]+)+/g)) {
    const vals = m[0]
      .split('=')
      .map((x) => x.trim())
      .filter(Boolean)
      .map(valueOf);
    if (vals.length >= 2 && !vals.some(Number.isNaN) && !vals.every((v) => v === vals[0])) return false;
  }
  for (const m of t.matchAll(new RegExp(`(${PROD}) (ne divise pas|divise) (${PROD})(?: et (${PROD}))?`, 'g'))) {
    const d = valueOf(m[1]);
    for (const n of [m[3], m[4]].filter(Boolean)) if ((valueOf(n) % d === 0) === (m[2] !== 'divise')) return false;
  }
  for (const m of t.matchAll(new RegExp(`PGCD\\((${PROD}) ; (${PROD})\\) = (${PROD})(?![\\d^])`, 'g')))
    if (gcd(valueOf(m[1]), valueOf(m[2])) !== valueOf(m[3])) return false;
  const c = t.match(/les diviseurs communs de (\d+) et (\d+) sont (.+?), et le plus grand est (\d+)/);
  if (c) {
    const said = c[3].split(/, | et /).map(Number);
    const [a, b] = [Number(c[1]), Number(c[2])];
    if (JSON.stringify(said) !== JSON.stringify(common(a, b)) || Number(c[4]) !== gcd(a, b)) return false;
  }
  return true;
}

/** Is a statement of « Vrai ou faux ? » true — the walk's own reading of each form the trainer writes (null: unknown). */
function statementTrue(text) {
  const t = clean(text);
  let m = t.match(/^Avec (\d+) .+ et (\d+) .+, on peut faire (\d+) .+ identiques, sans qu’il reste rien$/);
  if (m) return Number(m[1]) % Number(m[3]) === 0 && Number(m[2]) % Number(m[3]) === 0;
  const P = pgcds(t);
  // « PGCD(a ; b) = PGCD(b ; r) »
  if (P.length === 2) return gcd(...P[0]) === gcd(...P[1]);
  // « PGCD(x ; y) = z », x, y, z products of powers or numbers
  m = t.match(new RegExp(`^PGCD\\((${PROD}) ; (${PROD})\\) = (${PROD})$`));
  if (m) return gcd(valueOf(m[1]), valueOf(m[2])) === valueOf(m[3]);
  return null;
}

const isGcd = (x, n) => n === gcd(x.a, x.b);
/** A decomposition [{ p, e }] of n, computed here. */
const powersOf = (n) => {
  const out = [];
  for (const p of primeFactorsOf(n)) {
    const f = out.find((x) => x.p === p);
    if (f) f.e += 1;
    else out.push({ p, e: 1 });
  }
  return out;
};
export default {
  id: 'trouver-le-pgcd',
  uid: 9310,
  // the practice waves (world/practice.js) and the trainer's taps
  gate: {
    common: (x, n) => n > 1 && x.a % n === 0 && x.b % n === 0,
    pgcd: isGcd,
    lots: isGcd,
    pgcdPow: isGcd,
    euclidRest: (x, n) => n >= 1 && gcd(x.b, n) === gcd(x.a, x.b),
    euclidLast: isGcd,
  },
  statement: statementTrue,
  reasonTrue,
  solve: {
    // « Écris les diviseurs communs de a et b, puis leur PGCD »: six boxes c0 … c5, then g
    communs: (q) => ({ ...Object.fromEntries(common(q.a, q.b).map((d, i) => [`c${i}`, d])), g: gcd(q.a, q.b) }),
    lots: (q) => {
      const g = gcd(q.a, q.b);
      return { n: g, x: q.a / g, y: q.b / g };
    },
    // the PGCD of the two decompositions shown, read from their factors (never from a stored value)
    facteurs: (q) => {
      const A = q.xs.reduce((v, f) => v * f.p ** f.e, 1);
      const B = q.ys.reduce((v, f) => v * f.p ** f.e, 1);
      const g = gcd(A, B);
      return { ...Object.fromEntries(powersOf(g).map((f) => [`e${f.p}`, f.e])), g };
    },
    euclide: (q) => {
      const [first] = divisions(q.a, q.b);
      return { q: first.q, r: first.r, g: gcd(q.a, q.b) };
    },
  },
  // the learning net gives this lesson TWO core tools, in this order: lesson 1's decomposition (3e) and the divisors of a
  // number (4e, no French lesson yet: « Revois d’abord » names the item itself)
  launch: {
    scenario: 'pair',
    tools: [
      {
        item: '3e.m1.r05',
        name: 'Produits de nombres premiers',
        year: 'vu en 3e',
        home: 'Décomposer un nombre en facteurs premiers',
        memo: 4,
        second: 'sort',
        firstOk: (q) => q.calc?.op === 'factor' && q.calc.n === 24,
      },
      {
        item: '4e.m1.r08',
        name: 'Les diviseurs d’un nombre',
        year: 'vu en 4e',
        home: getItem('4e.m1.r08').text,
        memo: 4,
        second: 'sort',
        firstOk: (q) => q.gesture === 'write' && q.a === q.b * Math.round(q.a / q.b),
      },
    ],
  },
};

// the walk's own arithmetic is checked once at load: a prime is prime, a division row is a division
if (!isPrime(103) || divisions(52015, 31209).at(-1).b !== 10403) throw new Error('trouver-le-pgcd.walk: arithmetic');
