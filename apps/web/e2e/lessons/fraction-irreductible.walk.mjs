// The walks of the third French lesson `fraction-irreductible` (3e, « Rendre une fraction irréductible ») around its story —
// a DESCRIPTOR for lib/lessonWalk (README there): only what the lesson's files cannot say, the walk's own arithmetic of
// each practice wave and trainer question. The STORY plays in the flat world « La fresque du préau » (`mural-wall`) and is
// walked by e2e/mural-wall.mjs; its former road of `divisor-isles` (bridges, forges, dash) is gone since 2026-12-11, its
// entries with it.
// Run: E2E_SIZE=1366x768 node apps/web/e2e/lesson.mjs fraction-irreductible board [outDir]
// ONLY `board`: the library's `story`, `hub`, `launch`, `sitting` (and `all`) wait for the title screen and the segments of a
// 3D world, which a flat world has not — the entries below (waves, trainer, launch) are kept for the day it learns one.
import { getItem } from '@smarter-academy/core/curriculum/fr/net/learningNet.js';
import { gcd } from '../lib/lessonWalk/experiments.mjs';

/** A fraction in lowest terms, computed here. */
const reduce = (p, q) => {
  const g = gcd(p, q);
  return [p / g, q / g];
};
/** A calculation x/y op z/w, unreduced (a sum over y × w). */
const resultOf = ({ op, x, y, z, w }) =>
  op === '+' ? [x * w + z * y, y * w] : op === '*' || op === '×' ? [x * z, y * w] : null;

export default {
  id: 'fraction-irreductible',
  uid: 9330,
  // the practice waves (world/practice.js) and the trainer's taps — each from the wave's question only
  gate: {
    // a/b, its common primes struck: the denominator left
    barrer: (x, n) => n === reduce(x.a, x.b)[1],
    stays: (x, n) => Number.isInteger(n) && n >= 1 && gcd(n, x.n) === 1,
    pgcdW: (x, n) => n === reduce(x.a, x.b)[x.side === 'd' ? 1 : 0],
    // x/y op z/w (a = x·100 + y, b = z·100 + w; the sign read in the sentence): the irreducible result's denominator
    calcul: (x, n) => {
      const op = /\\times/.test(x.say) ? '*' : '+';
      const [N, D] = resultOf({ op, x: Math.floor(x.a / 100), y: x.a % 100, z: Math.floor(x.b / 100), w: x.b % 100 });
      return n === reduce(N, D)[1];
    },
  },
  solve: {
    barrer: (q) => {
      const [p, d] = reduce(q.a, q.b);
      return { p, q: d };
    },
    // the verdict by its words on screen (« irréductible » / « réductible »), given as the id of the option that bears
    // them: the library's wrong try picks « another option » by id, and an id never equals a word — with the words, its
    // « other » could be the right option (2026-11-26 walk: question 5, a « wrong » verdict was the right one → « Bravo »)
    verdict: (q) => {
      const word = gcd(q.a, q.b) === 1 ? 'irréductible' : 'réductible';
      const options = q.form.lines.flatMap((l) => l.tokens).find((t) => t?.choice === 'verdict')?.options ?? [];
      const id = options.find((o) => o.text === word)?.value;
      if (id == null || options.length !== 2) throw new Error(`fraction-irreductible.walk: no option « ${word} »`);
      return { g: gcd(q.a, q.b), verdict: id };
    },
    diviser: (q) => {
      const [p, d] = reduce(q.a, q.b);
      return { g: gcd(q.a, q.b), p, q: d };
    },
    calcul: (q) => {
      const [s, t] = resultOf(q);
      const [p, d] = reduce(s, t);
      return { s, t, p, q: d };
    },
  },
  // the trainer's wrong try of a verdict: the right PGCD, the OTHER verdict — checked to differ from the right one (C17;
  // to move to LIB/: `trainer.mjs › wrongOf` should never pick « another option » that is the right one)
  wrong: {
    verdict: (q, v) => {
      const options = q.form.lines.flatMap((l) => l.tokens).find((t) => t?.choice === 'verdict')?.options ?? [];
      const other = options.find((o) => o.value !== v.verdict)?.value;
      if (other == null || other === v.verdict) throw new Error('fraction-irreductible.walk: no wrong verdict');
      return { ...v, verdict: other };
    },
  },
  // the learning net gives this lesson TWO core tools, in this order: lesson 1's decomposition (3e) and the equal
  // fractions (4e, no French lesson yet: « Revois d’abord » names the item itself)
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
        item: '4e.m1.r07',
        name: 'Les fractions égales',
        year: 'vu en 4e',
        home: getItem('4e.m1.r07').text,
        memo: 4,
        second: 'sort',
        // the very first question: an equal fraction to write, its DENOMINATOR asked (families.js › fracWrite, `first`)
        firstOk: (q) => q.calc?.op === 'frac' && q.calc.side === 'bottom',
      },
    ],
  },
};

// the walk's own arithmetic is checked once at load: a product, a sum, an irreducible writing
if (
  reduce(255, 2958).join() !== '5,58' ||
  resultOf({ op: '×', x: 3, y: 34, z: 85, w: 87 }).join() !== '255,2958' ||
  reduce(...resultOf({ op: '+', x: 1, y: 4, z: 5, w: 12 })).join() !== '2,3'
)
  throw new Error('fraction-irreductible.walk: arithmetic');
