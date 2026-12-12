// The walks of the fourth French lesson `multiples-et-diviseurs-communs` (3e, « Engrenages et rendez-vous : quand deux
// rythmes se retrouvent ») OUTSIDE its story — a DESCRIPTOR for lib/lessonWalk (README there): only what the lesson's
// files cannot say, the walk's own arithmetic. The STORY is walked by e2e/automata-museum.mjs: since 2026-12-11 the
// lesson plays in the flat world `automata-museum` (« Le musée des automates »), which has no 3D road, no forge, no
// walkway and no dash, so this file holds none of their entries and the parts `story` and `all` of e2e/lesson.mjs do not
// apply to it. The part `launch` starts on an island of a 3D road: it does not apply either; its entry is kept as the
// record of the two tools.
// Run: E2E_SIZE=1366x768 node apps/web/e2e/lesson.mjs multiples-et-diviseurs-communs [hub|board|sitting] [outDir]
import { getItem } from '@smarter-academy/core/curriculum/fr/net/learningNet.js';
import { gcd } from '../lib/lessonWalk/experiments.mjs';

const lcm = (a, b) => (a / gcd(a, b)) * b;
const lcmOf = (xs) => xs.reduce(lcm, 1);
const valueOf = (fs) => fs.reduce((v, f) => v * f.p ** f.e, 1);
/** Every prime of the decompositions, each with its larger exponent — the walk's own smallest common multiple. */
const bigOf = (...lists) => {
  const best = new Map();
  for (const fs of lists) for (const { p, e } of fs) best.set(p, Math.max(best.get(p) ?? 0, e));
  return [...best.entries()].sort((a, b) => a[0] - b[0]).map(([p, e]) => ({ p, e }));
};
/** The first day after day 1 when teams of these cycles all work. */
const together = (cycles) => 1 + lcmOf(cycles);

// ───────────────────────── reading a sentence (the dash, the trainer's statements and reasons) ─────────────────────────
/** A sentence as plain text: no `$`, × for \times, ^n for ^{n}, thousands joined, white space one space. */
const clean = (t) =>
  String(t)
    .replace(/\$/g, '')
    .replace(/\\times/g, '×')
    .replace(/\^\{(\d+)\}/g, '^$1')
    .replace(/(\d)\\,(?=\d{3}\b)/g, '$1')
    .replace(/\\[,;:!]/g, ' ')
    .replace(/[\s  ]+/g, ' ')
    .replace(/(\d) (?=\d{3}\b)/g, '$1')
    .trim();
/** « 2^3 × 3 » (+ r): its value; NaN when it is not a product. */
const valueOfText = (s) => {
  const [p, plus] = String(s).split('+');
  const v = p.split('×').reduce((x, term) => {
    const m = term.trim().match(/^(\d+)(?:\^(\d+))?$/);
    return m ? x * Number(m[1]) ** Number(m[2] ?? 1) : NaN;
  }, 1);
  return plus == null ? v : v + Number(plus.trim());
};
const PROD = String.raw`\d+(?:\^\d+)?(?: × \d+(?:\^\d+)?)*`;

/** « Vrai ou faux ? » — the walk's own reading of each form the trainer writes (null: unknown). */
function statementTrue(text) {
  const t = clean(text);
  let m = t.match(/^(\d+) est un multiple commun de (\d+) et de (\d+)$/);
  if (m) return Number(m[1]) % Number(m[2]) === 0 && Number(m[1]) % Number(m[3]) === 0;
  m = t.match(new RegExp(`^Le plus petit multiple commun non nul de A = (${PROD}) et de B = (${PROD}) est (${PROD})$`));
  if (m) return valueOfText(m[3]) === lcm(valueOfText(m[1]), valueOfText(m[2]));
  m = t.match(/^Deux roues de (\d+) et de (\d+) dents : .+ pour la première fois après (\d+) dents$/);
  if (m) return Number(m[3]) === lcm(Number(m[1]), Number(m[2]));
  m = t.match(
    /se repose (\d+) jours?, une autre 1 jour puis se repose (\d+) jours? : .+ de nouveau ensemble le jour (\d+)$/,
  );
  if (m) return Number(m[3]) === together([Number(m[1]) + 1, Number(m[2]) + 1]);
  if (/^Pour couper deux baguettes/.test(t)) return /plus grand diviseur commun$/.test(t);
  if (/^Pour savoir quand les marques/.test(t)) return /plus petit multiple commun$/.test(t);
  return null;
}

/** Is a reason of « Justifie » TRUE? Every equality it writes (products with powers, a remainder added) holds. */
function reasonTrue(text) {
  const t = clean(text).replace(/^Parce que /, '');
  for (const m of t.matchAll(/[\d^×+ ]+(?:=[\d^×+ ]+)+/g)) {
    const vals = m[0]
      .split('=')
      .map((x) => x.trim())
      .filter(Boolean)
      .map(valueOfText);
    if (vals.length >= 2 && !vals.some(Number.isNaN) && !vals.every((v) => v === vals[0])) return false;
  }
  return true;
}

export default {
  id: 'multiples-et-diviseurs-communs',
  uid: 9340,
  // the board: the pillar each figure station asks — the walkways' figure writes each crew's plank on its planks; the
  // pillar where every crew ends is the walk's own first common multiple of those lengths (lib/lessonWalk/board.mjs)
  board: {
    // (the planks only: the post `P0`–`P1` writes the pillar's distance, the answer, which the walk does not read)
    'pilier-88': (st) =>
      lcmOf([...new Set((st.figure?.segments ?? []).filter((x) => x.from[0] !== 'P').map((x) => Number(x.label)))]),
  },
  // the practice waves (world/practice.js) and the trainer's taps — each from the wave's question only
  gate: {
    common: (x, n) => n >= 1 && n % x.a === 0 && n % x.b === 0,
    smallest: (x, n) => n === lcm(x.a, x.b),
    powers: (x, n) => n === lcm(x.a, x.b),
    turns: (x, n) => n === lcm(x.a, x.b) / x.a,
    // two cycles a and b
    together: (x, n) => n === together([x.a, x.b]),
  },
  statement: statementTrue,
  reasonTrue,
  solve: {
    pilier: (q) => {
      const m = lcm(q.a, q.b);
      return { m, x: m / q.a, y: m / q.b };
    },
    rendezvous: (q) => {
      const m = lcm(q.a, q.b);
      return { m, x: m / q.a, y: m / q.b };
    },
    // the decompositions shown (`q.xs`): every prime with its larger exponent, then the value
    facteurs: (q) => {
      const big = bigOf(...q.xs);
      return { ...Object.fromEntries(big.map((f) => [`e${f.p}`, f.e])), g: valueOf(big) };
    },
    horaire: (q) => {
      const m = lcm(q.a, q.b);
      const t = q.start[0] * 60 + q.start[1] + m;
      return { m, h: Math.floor(t / 60), min: t % 60 };
    },
    fenetre: (q) => {
      const m = lcm(q.a, q.b);
      return { m, n: Math.floor(q.window / m) };
    },
    jours: (q) => {
      const m = lcmOf(q.rests.map((r) => r + 1));
      return { m, d: 1 + m };
    },
    outil: (q) => ({ g: gcd(q.a, q.b), m: lcm(q.a, q.b) }),
    budget: (q) => {
      const m = lcm(q.a, q.b);
      const cost = (m / q.a) * q.prices[0] + (m / q.b) * q.prices[1];
      return { m, n: Math.floor(q.budget / cost) };
    },
  },
  // the learning net gives this lesson TWO core tools, in this order: lesson 1's decomposition (3e) and the divisors of a
  // number (4e, no French lesson yet: « Revois d’abord » names the item itself) — the same two as lesson 2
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

// the walk's own arithmetic is checked once at load
if (lcm(16, 20) !== 80 || lcm(414, 192) !== 13248 || together([8, 17, 20]) !== 681)
  throw new Error('multiples-et-diviseurs-communs.walk: arithmetic');
