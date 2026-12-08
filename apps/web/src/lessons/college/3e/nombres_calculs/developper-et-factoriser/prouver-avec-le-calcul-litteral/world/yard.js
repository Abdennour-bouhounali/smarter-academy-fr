/**
 * Lesson 4 of « Développer et factoriser » (3e) — « Prouver avec des lettres : programmes de calcul », played in the
 * flat world « Le chantier des dalles » (`slab-yard`). Ported from the prototype `docs/reports/mockups/chantier/l4.js`:
 * the steps, their numbers and their French sentences are the prototype's; its own rounds (`machine`, `twins`,
 * `balance`, `claim`, `three`, `two`) are in this folder, on the slab yard's public API. Every number the student reads
 * or must find in a written answer is COMPUTED here from the programme it belongs to (`world/yard.test.js` checks it).
 * Learning points: P1 translate a programme de calcul into a literal expression; P2 prove that two programmes always give
 * the same result by expanding and reducing; P3 refute a general claim with ONE counter-example; P4 prove a property of
 * integers by writing them with a letter.
 * Situation: two apprentices each have a recipe to count the slabs from the side the customer gives. Do they always agree?
 */
import {
  el,
  text,
  num,
  expand,
  person,
  zeroArt,
  backdrop,
  cheater,
  story,
  quiz,
  arcade,
  written,
  brevet,
  fiche,
} from '../../../../../../common/gameworld/slabYard';
import { rnd, shuffle, par, small, left, right } from './hand';
import { machine } from './machine';
import { twins, balance } from './twins';
import { claim } from './claim';
import { three, two } from './integers';
import { linearSigned, squareChain, programmeChain, sameResult, counterExample, integersChain } from './evidence';

const SIGNS = ['+', '−'];

// —— the recipes of the two apprentices ——
export const INES = {
  short: 'A',
  name: 'la recette d’Inès (A)',
  color: 'var(--hot)',
  steps: ['choisir un nombre', 'ajouter 4', '× le nombre de départ'],
  chain: (v) => [v, v + 4, v * (v + 4)],
};
export const MALIK = {
  short: 'B',
  name: 'la recette de Malik (B)',
  color: 'var(--water)',
  steps: ['choisir un nombre', 'ajouter 2', 'élever au carré', 'soustraire 4'],
  chain: (v) => [v, v + 2, (v + 2) ** 2, (v + 2) ** 2 - 4],
};
export const CHLOE = {
  short: 'C',
  name: 'la recette C',
  color: 'var(--hot)',
  steps: ['choisir un nombre', 'ajouter 1', '× le nombre de départ'],
  chain: (v) => [v, v + 1, v * (v + 1)],
};
export const DAN = {
  short: 'D',
  name: 'la recette D',
  color: 'var(--water)',
  steps: ['choisir un nombre', 'multiplier par 2'],
  chain: (v) => [v, 2 * v],
};
/** The two sides the customers give in the story. */
export const STORY_SIDES = [2, 5];
const last = (P, v) => P.chain(v).at(-1);

// —— drawings of the story ——
function recipeCard(x, y, who, color, lines, vals) {
  el('rect', {
    x,
    y,
    width: 310,
    height: 40 + lines.length * 30,
    rx: 12,
    fill: '#f4f6ff',
    stroke: color,
    'stroke-width': 4,
  });
  text(who, x + 155, y + 27, 18).style.fill = color;
  lines.forEach((l, i) => {
    left(text(l, x + 16, y + 60 + i * 30, 17)).style.fill = '#16203d';
    if (vals) right(text(vals[i], x + 294, y + 60 + i * 30, 18)).style.fill = '#c2410c';
  });
}
const ART_I = ['Choisir un nombre', 'ajouter 4', '× le nombre de départ'],
  ART_M = ['Choisir un nombre', 'ajouter 2', 'élever au carré', 'soustraire 4'];
const art = {
  two(v) {
    backdrop();
    person(null, 175, 250, { shirt: '#e07a3f', s: 1.15 });
    person(null, 785, 250, { shirt: '#3b6fd4', hair: '#1a1a1a', skin: '#c98f65', s: 1.15 });
    zeroArt(null, 480, 330, 1.6, num(v));
    recipeCard(20, 18, 'INÈS', '#c2410c', ART_I, INES.chain(v).map(num));
    recipeCard(630, 18, 'MALIK', '#1d5fb8', ART_M, MALIK.chain(v).map(num));
  },
  ask() {
    backdrop();
    zeroArt(null, 480, 300, 2.2, '?');
    recipeCard(20, 18, 'INÈS', '#c2410c', ART_I, ['x', '?', '?']);
    recipeCard(630, 18, 'MALIK', '#1d5fb8', ART_M, ['x', '?', '?', '?']);
    el('path', {
      d: 'M360 120h240a20 20 0 0 1 20 20v50a20 20 0 0 1-20 20h-100l-20 34-10-34h-110a20 20 0 0 1-20-20v-50a20 20 0 0 1 20-20z',
      fill: '#fff',
      stroke: '#19b6c9',
      'stroke-width': 4,
    });
    text('Toujours ?', 480, 176, 32).style.fill = '#16203d';
  },
};
const [S1, S2] = STORY_SIDES;
export const STORY = [
  {
    art: () => art.two(S1),
    who: 'INÈS ET MALIK',
    say: `Le client donne le côté : ${S1}. Inès trouve ${last(INES, S1)} dalles avec sa recette. Malik aussi : ${last(MALIK, S1)} !`,
    zero: `Côté ${S1} : ${last(INES, S1)} et ${last(MALIK, S1)}. Pareil.`,
    chest: String(S1),
    line: `avec ${S1} :  A donne ${last(INES, S1)}   ·   B donne ${last(MALIK, S1)}`,
  },
  {
    art: () => art.two(S2),
    who: 'INÈS ET MALIK',
    say: `Un autre client : côté ${S2}. Inès : ${last(INES, S2)}. Malik : ${last(MALIK, S2)}. « On a les deux la bonne recette ! »`,
    zero: `Côté ${S2} : ${last(INES, S2)} et ${last(MALIK, S2)}. Encore pareil.`,
    chest: String(S2),
    line: `avec ${S2} :  A donne ${last(INES, S2)}   ·   B donne ${last(MALIK, S2)}`,
  },
  {
    art: art.ask,
    who: 'ZÉRO',
    say: `Pareil pour ${S1} et pour ${S2}. Mais pour TOUS les côtés ? Un essai de plus ne suffira jamais. Une lettre, si.`,
    line: 'A et B : toujours le même résultat ?',
  },
];

// —— key 1: the machines (the first card of each step is the right one; f is the result after the step) ——
export const MACHINES = [
  {
    intro: 'Une machine à deux étapes. Fais-y passer un nombre, puis x.',
    nums: [5, 2, 10],
    final: '2x + 6',
    steps: [
      {
        op: '+ 3',
        cards: [
          ['x + 3', (x) => x + 3],
          ['3x', (x) => 3 * x],
          ['3', () => 3],
        ],
      },
      {
        op: '× 2',
        cards: [
          ['2(x + 3)', (x) => 2 * (x + 3)],
          ['2x + 3', (x) => 2 * x + 3],
          ['x + 6', (x) => x + 6],
        ],
      },
    ],
  },
  {
    intro: 'Trois étapes. Attention à ce que multiplie le dernier « × 2 ».',
    nums: [5, 2, 10],
    final: '6x − 8',
    steps: [
      {
        op: '× 3',
        cards: [
          ['3x', (x) => 3 * x],
          ['x + 3', (x) => x + 3],
          ['x³', (x) => x ** 3],
        ],
      },
      {
        op: '− 4',
        cards: [
          ['3x − 4', (x) => 3 * x - 4],
          ['3(x − 4)', (x) => 3 * (x - 4)],
          ['x − 4', (x) => x - 4],
        ],
      },
      {
        op: '× 2',
        cards: [
          ['2(3x − 4)', (x) => 2 * (3 * x - 4)],
          ['2 × 3x − 4', (x) => 6 * x - 4],
          ['3x − 8', (x) => 3 * x - 8],
        ],
      },
    ],
  },
  {
    intro: 'La recette de Malik. « Au carré » agit sur tout ce qui sort.',
    nums: [5, 1, -2],
    final: 'x² + 4x',
    steps: [
      {
        op: '+ 2',
        cards: [
          ['x + 2', (x) => x + 2],
          ['2x', (x) => 2 * x],
          ['x²', (x) => x * x],
        ],
      },
      {
        op: 'au carré',
        cards: [
          ['(x + 2)²', (x) => (x + 2) ** 2],
          ['x + 2²', (x) => x + 4],
          ['x² + 4', (x) => x * x + 4],
        ],
      },
      {
        op: '− 4',
        cards: [
          ['(x + 2)² − 4', (x) => (x + 2) ** 2 - 4],
          ['(x − 2)²', (x) => (x - 2) ** 2],
          ['x² − 4', (x) => x * x - 4],
        ],
      },
    ],
  },
];

// —— key 2: the balance of the two reduced forms ——
export const BALANCE = {
  intro: 'Pose la forme réduite de chaque recette. Si c’est la même, le « = » se verrouille.',
  A: { name: 'A, la recette d’Inès', color: 'var(--hot)', expr: 'x(x + 4)', red: 'x² + 4x', f: (x) => x * (x + 4) },
  B: {
    name: 'B, la recette de Malik',
    color: 'var(--water)',
    expr: '(x + 2)² − 4',
    red: 'x² + 4x',
    f: (x) => (x + 2) ** 2 - 4,
  },
  cards: [
    { t: 'x² + 4x', f: (x) => x * x + 4 * x },
    { t: 'x² + 4', f: (x) => x * x + 4 },
    { t: 'x² + 4x', f: (x) => x * x + 4 * x },
    { t: 'x² + 4x + 4', f: (x) => x * x + 4 * x + 4 },
    { t: 'x²', f: (x) => x * x },
  ],
};

// —— key 3: the claims to test ——
const cmp = (a, b) => (a > b ? '>' : a === b ? '=' : '<');
export const CLAIMS = [
  {
    intro: 'Cette phrase te paraît vraie ? Teste-la, puis range-la.',
    say: 'Le carré d’un nombre est toujours plus grand que lui.',
    nums: [3, 10, -2, 0.5, 0, 1],
    test: (v) => {
      const s = v * v;
      return { ok: s > v, detail: `${par(v)}² = ${num(s)} ${cmp(s, v)} ${num(v)}` };
    },
  },
  {
    intro: 'Ici, n est un entier. Teste, puis range.',
    say: 'n² + n est toujours pair (n entier).',
    nums: [3, 10, 0, 1, -2, 7],
    test: (v) => {
      const s = v * v + v;
      return { ok: s % 2 === 0, detail: `${par(v)}² + ${par(v)} = ${num(s)}, ${s % 2 === 0 ? 'pair' : 'impair'}` };
    },
  },
  {
    intro: 'Dernière phrase. Teste, puis range.',
    say: 'Le double d’un nombre est toujours plus grand que lui.',
    nums: [3, 10, 1, 0.5, 0, -2],
    test: (v) => {
      const s = 2 * v;
      return { ok: s > v, detail: `2 × ${par(v)} = ${num(s)} ${cmp(s, v)} ${num(v)}` };
    },
  },
];
export const CHEATER = {
  intro: 'Un camarade a « vérifié » avec 0. Démasque-le.',
  who: 'Un camarade affirme, « vérifié avec 0 » :',
  fl: '(x + 1)²',
  gl: 'x² + 1',
  f: (x) => (x + 1) ** 2,
  g: (x) => x * x + 1,
  xs: [0, 1, 2, 3, -1],
};

/**
 * ADDED in the port (the prototype had no written answer for P3): « x² + 6 = 5x pour tout x », « vérifié » with the two
 * numbers where it holds; he chooses a number that contradicts it and writes both sides there.
 */
export const COUNTER = { square: 6, times: 5, options: [2, 3, 4] };
const lhs = (n) => n * n + COUNTER.square;
const rhs = (n) => COUNTER.times * n;
const ROOTS = COUNTER.options.filter((n) => lhs(n) === rhs(n));
const CE = COUNTER.options.find((n) => lhs(n) !== rhs(n));

// —— the programme of key 1's written answer: choose x; add 5; multiply by 4; subtract 7 ——
const P1 = { add: 5, mul: 4, sub: 7 };
/** 4(x + 5) − 7, written as terms. */
const P1_TERMS = [
  { k: P1.mul, f: [[1, P1.add]] },
  { k: -P1.sub, f: [] },
];
const [, P1_1, P1_0] = expand(P1_TERMS);
/** Malik's recipe B: (x + 2)² − 4. */
const B_TERMS = [
  {
    k: 1,
    f: [
      [1, 2],
      [1, 2],
    ],
  },
  { k: -4, f: [] },
];
const [, SQ_1, SQ_0] = expand([B_TERMS[0]]);
const [, B_1] = expand(B_TERMS);
/** n + (n + 1) + (n + 2). */
const N3_TERMS = [
  { k: 1, f: [[1, 0]] },
  { k: 1, f: [[1, 1]] },
  { k: 1, f: [[1, 2]] },
];
const [, N3_1, N3_0] = expand(N3_TERMS);

export const WRITTEN = {
  programme: {
    intro: 'Sans machine, comme sur ta copie.',
    prompt: `Choisir un nombre x ; ajouter ${P1.add} ; multiplier par ${P1.mul} ; soustraire ${P1.sub}.<br>Écris le résultat réduit.`,
    template: ['résultat = ', { a: P1_1 }, 'x ', { a: P1_0 < 0 ? '−' : '+', o: SIGNS }, ' ', { a: Math.abs(P1_0) }],
    help: `Les parenthèses d’abord : ${P1.mul}(x + ${P1.add}) − ${P1.sub} = ${P1.mul}x + ${P1.mul * P1.add} − ${P1.sub}.`,
    bravo: `${P1.mul}(x + ${P1.add}) − ${P1.sub} = ${P1.mul}x + ${P1.mul * P1.add} − ${P1.sub} = ${P1_1}x + ${P1_0}.`,
    lineText: `x → x + ${P1.add} → ${P1.mul}(x + ${P1.add}) → ${P1.mul}(x + ${P1.add}) − ${P1.sub} = ?`,
    evidence: linearSigned('machine', P1_TERMS),
  },
  malik: {
    intro: 'Avec x maintenant. La recette de Malik donne (x + 2)² − 4 : développe et réduis.',
    prompt: 'Développe B, puis réduis.',
    template: ['(x + 2)² − 4 = x² + ', { a: SQ_1 }, 'x + ', { a: SQ_0 }, ' − 4 = x² + ', { a: B_1 }, 'x'],
    help: `(x + 2)² = x² + 2 × x × 2 + 2² = x² + ${SQ_1}x + ${SQ_0}.`,
    bravo: `(x + 2)² − 4 = x² + ${SQ_1}x + ${SQ_0} − 4 = x² + ${B_1}x.`,
    lineText: 'B = (x + 2)² − 4 = ?',
    evidence: squareChain('preuve', B_TERMS),
  },
  counter: {
    intro: 'Par écrit, comme sur ta copie : un seul nombre suffit à réfuter.',
    prompt: `Malik affirme : « x² + ${COUNTER.square} = ${COUNTER.times}x pour tout nombre x, je l’ai vérifié avec ${ROOTS[0]} et avec ${ROOTS[1]}. »<br>Choisis un nombre qui le contredit, puis calcule les deux côtés.`,
    template: [
      'pour x = ',
      { a: String(CE), o: COUNTER.options.map(String) },
      ` :  x² + ${COUNTER.square} = `,
      { a: lhs(CE) },
      `  et  ${COUNTER.times}x = `,
      { a: rhs(CE) },
    ],
    help: `Avec ${ROOTS[0]} : ${ROOTS[0]}² + ${COUNTER.square} = ${lhs(ROOTS[0])} et ${COUNTER.times} × ${ROOTS[0]} = ${rhs(ROOTS[0])}, les deux côtés sont égaux : ${ROOTS[0]} ne contredit rien. Cherche un nombre pour lequel ils diffèrent.`,
    bravo: `${CE}² + ${COUNTER.square} = ${lhs(CE)} et ${COUNTER.times} × ${CE} = ${rhs(CE)} : ${lhs(CE)} ≠ ${rhs(CE)}. Un seul contre-exemple, et l’affirmation de Malik tombe.`,
    lineText: `x² + ${COUNTER.square} = ${COUNTER.times}x pour tout nombre x ?`,
    evidence: counterExample('contre-exemple', COUNTER),
  },
  entiers: {
    intro: 'Par écrit, la preuve des trois entiers.',
    prompt: 'Réduis, puis factorise par 3.',
    template: ['n + (n + 1) + (n + 2) = ', { a: N3_1 }, 'n + ', { a: N3_0 }, ' = 3(n + ', { a: N3_0 / 3 }, ')'],
    help: `Trois n, et 1 + 2 = ${N3_0} dalles. Puis ${N3_1}n + ${N3_0} = 3 × n + 3 × ${N3_0 / 3}.`,
    bravo: `${N3_1}n + ${N3_0} = 3(n + ${N3_0 / 3}) : un multiple de 3, quel que soit n.`,
    lineText: 'n + (n + 1) + (n + 2) = ?',
    evidence: integersChain('entiers', N3_TERMS),
  },
};

// —— the brevet: programme A (add 5; × 2; subtract 10) and programme B (× 2) ——
const PROG_A = { add: 5, mul: 2, sub: 10 };
const A = (v) => (v + PROG_A.add) * PROG_A.mul - PROG_A.sub;
const A_TERMS = [
  { k: PROG_A.mul, f: [[1, PROG_A.add]] },
  { k: -PROG_A.sub, f: [] },
];
const PROG_B_TERMS = [{ k: 2, f: [[1, 0]] }];
const [, A_1, A_0] = expand(A_TERMS);
const [, B2_1] = expand(PROG_B_TERMS);
const AT = [3, -2];
const chainOf = (v) =>
  `${num(v)} + ${PROG_A.add} = ${num(v + PROG_A.add)} ; ${num(v + PROG_A.add)} × ${PROG_A.mul} = ${num((v + PROG_A.add) * PROG_A.mul)} ; ${num((v + PROG_A.add) * PROG_A.mul)} − ${PROG_A.sub} = ${num(A(v))}.`;
export const BREVET = {
  title: 'Deux programmes de calcul',
  statement: `<b>Programme A</b> : choisir un nombre ; ajouter ${PROG_A.add} ; multiplier le résultat par ${PROG_A.mul} ; soustraire ${PROG_A.sub}.<br><b>Programme B</b> : choisir un nombre ; le multiplier par 2.`,
  parts: [
    {
      q: `Quel résultat donne le programme A avec ${AT[0]} ?`,
      template: ['A donne ', { a: A(AT[0]) }],
      help: chainOf(AT[0]),
      ok: `(${num(AT[0])} + ${PROG_A.add}) × ${PROG_A.mul} − ${PROG_A.sub} = ${num(A(AT[0]))}`,
    },
    {
      q: `Et avec ${num(AT[1])} ?`,
      template: ['A donne ', { a: A(AT[1]) }],
      help: chainOf(AT[1]),
      ok: `(${num(AT[1])} + ${PROG_A.add}) × ${PROG_A.mul} − ${PROG_A.sub} = ${num(A(AT[1]))}`,
    },
    {
      q: 'On choisit x. Écris le résultat de A, puis réduis-le.',
      template: [
        `${PROG_A.mul}(x + `,
        { a: PROG_A.add },
        `) − ${PROG_A.sub} = `,
        { a: PROG_A.mul },
        'x + ',
        { a: PROG_A.mul * PROG_A.add },
        ` − ${PROG_A.sub} = `,
        { a: A_1 },
        'x',
      ],
      help: `x + ${PROG_A.add}, le tout × ${PROG_A.mul} : ${PROG_A.mul}(x + ${PROG_A.add}) = ${PROG_A.mul}x + ${PROG_A.mul * PROG_A.add}.`,
      ok: `${PROG_A.mul}(x + ${PROG_A.add}) − ${PROG_A.sub} = ${A_1}x`,
      evidence: programmeChain('preuve', A_TERMS),
    },
    {
      q: 'A et B donnent-ils toujours le même résultat ?',
      template: [
        `A = ${A_1}x et B = `,
        { a: B2_1 },
        'x : ',
        { a: A_1 === B2_1 && A_0 === 0 ? 'oui' : 'non', o: ['oui', 'non'] },
      ],
      help: 'B : x multiplié par 2. Compare les deux expressions réduites.',
      ok: `A = B = ${B2_1}x pour tout x : c’est prouvé.`,
      evidence: sameResult('preuve', PROG_B_TERMS),
    },
  ],
};

// —— the sprint: a short programme in words, three expressions ——
export function gen() {
  for (;;) {
    const f = rnd(0, 4),
      a = rnd(1, 7),
      k = rnd(2, 5),
      m = rnd(2, 3);
    let q, o;
    if (f === 0) {
      q = `ajouter ${a}, puis multiplier par ${k}`;
      o = [`${k}(x + ${a})`, `${k}x + ${a}`, `x + ${k * a}`];
    } else if (f === 1) {
      q = `multiplier par ${k}, puis ajouter ${a}`;
      o = [`${k}x + ${a}`, `${k}(x + ${a})`, `${k + a}x`];
    } else if (f === 2) {
      q = `ajouter ${a}, puis élever au carré`;
      o = [`(x + ${a})²`, `x + ${a}²`, `x² + ${a * a}`];
    } else if (f === 3) {
      q = `soustraire ${a}, puis multiplier par ${k}`;
      o = [`${k}(x − ${a})`, `${k}x − ${a}`, `${k}(x + ${a})`];
    } else {
      q = `multiplier par ${k}, ajouter ${a}, puis multiplier par ${m}`;
      o = [`${m}(${k}x + ${a})`, `${m * k}x + ${a}`, `${m + k}x + ${a}`];
    }
    if (new Set(o).size === 3) return { q: small(`Choisir x, ${q}.`, 1.55), o, a: 0 };
  }
}

/** The warm-up: the words of 4e it stands on (their answers are checked by `yard.test.js`). */
const QUESTIONS = [
  {
    q: 'le double de x',
    o: ['2x', 'x²', 'x + 2'],
    a: 0,
    why: 'Le double, c’est 2 fois : x + x = 2x. x², c’est x fois x.',
  },
  {
    q: 'le carré de x',
    o: ['x²', '2x', 'x + x'],
    a: 0,
    why: 'Le carré, c’est x × x. Avec 3 : 3² = 9, et 2 × 3 = 6.',
  },
  {
    q: small('ajouter 3 à x, puis multiplier le résultat par 2', 1.7),
    o: ['2(x + 3)', '2x + 3', 'x + 6'],
    a: 0,
    why: 'Avec 5 : 5 + 3 = 8, puis 8 × 2 = 16. Or 2 × 5 + 3 = 13.',
  },
  { q: 'l’entier qui suit n', o: ['n + 1', 'n − 1', '2n'], a: 0, why: 'Après 7 vient 8 = 7 + 1.' },
  {
    q: small('un nombre pair s’écrit… (n entier)', 1.9),
    o: ['2n', 'n + 2', 'n²'],
    a: 0,
    why: 'Pair = double d’un entier. Avec n = 3 : n + 2 = 5, impair.',
  },
  {
    q: '3(x + 2)',
    o: ['3x + 6', '3x + 2', 'x + 6'],
    a: 0,
    why: 'Le 3 multiplie chaque terme : 3 × x et 3 × 2.',
  },
];
// after a wrong pallet the yard says what is wrong with HIS choice, one sentence per answer (`null`: the right
// one) — never the right answer (owner, 2026-12-02)
const NO = [
  [null, 'x², c’est x fois x : le double, c’est deux fois x.', 'Ton choix ajoute 2 : le double multiplie par 2.'],
  [
    null,
    '2x est le double de x : avec 3, il donne 6, et le carré de 3 n’est pas 6.',
    'x + x est le double de x, pas son carré.',
  ],
  [
    null,
    'Dans ton choix, seul x est multiplié par 2 : c’est tout le résultat de la première étape qui doit l’être.',
    'Dans ton choix, seul le 3 est multiplié par 2 : c’est tout le résultat de la première étape qui doit l’être.',
  ],
  [null, 'n − 1 est l’entier qui vient juste avant n.', '2n est le double de n : après 7, il donnerait 14.'],
  [null, 'Avec n = 3, ton choix donne 5, qui est impair.', 'Avec n = 3, ton choix donne 9, qui est impair.'],
  [
    null,
    'Dans ton choix, le 3 n’a multiplié que x : il multiplie chaque terme de la parenthèse.',
    'Dans ton choix, le 3 n’a multiplié que le 2 : il multiplie chaque terme de la parenthèse.',
  ],
];
/**
 * WHAT THE WARM-UP MEASURES (what this lesson rests on) — for its report: the idea in one sentence and an example,
 * other questions on the same idea (one is asked after a miss), and the lesson it comes from.
 */
export const SKILLS = {
  traduire: {
    name: 'Traduire des mots par une expression',
    recall:
      'Le double, c’est 2 fois ; le carré, c’est le nombre fois lui-même. Quand une étape agit sur tout un résultat, ce résultat se met entre parenthèses.',
    ex: 'Le triple de x : 3x. Ajouter 1 puis doubler : 2(x + 1).',
    lesson: { title: 'Calcul littéral (4e)', path: '/courses/college/4e/nombres_calculs/calcul-litteral-4e' },
    more: [
      { q: 'le triple de x', o: ['3x', 'x³', 'x + 3'], a: 0, why: 'Le triple, c’est 3 fois.' },
      { q: 'ajouter 5 à x', o: ['x + 5', '5x', 'x⁵'], a: 0, why: 'Ajouter, c’est une addition.' },
      { q: 'le produit de x par 4', o: ['4x', 'x + 4', 'x⁴'], a: 0, why: 'Un produit, c’est une multiplication.' },
    ],
  },
  entiers: {
    name: 'Écrire des entiers avec n',
    recall: 'L’entier qui suit n est n + 1. Un nombre pair est le double d’un entier : 2n.',
    ex: 'Après 12 vient 13 = 12 + 1 ; 14 = 2 × 7 est pair.',
    lesson: { title: 'Calcul littéral (4e)', path: '/courses/college/4e/nombres_calculs/calcul-litteral-4e' },
    more: [
      { q: 'l’entier qui précède n', o: ['n − 1', 'n + 1', '−n'], a: 0, why: 'Avant 7 vient 6 = 7 − 1.' },
      {
        q: 'un multiple de 3 s’écrit… (n entier)',
        o: ['3n', 'n + 3', 'n³'],
        a: 0,
        why: 'Un multiple de 3 est 3 fois un entier.',
      },
      {
        q: 'un nombre impair s’écrit… (n entier)',
        o: ['2n + 1', '2n', 'n + 1'],
        a: 0,
        why: 'Un nombre impair suit un nombre pair.',
      },
    ],
  },
  distribuer: {
    name: 'La distributivité simple',
    recall: 'Le facteur devant la parenthèse multiplie chaque terme de la parenthèse.',
    ex: '4(x + 3) = 4 × x + 4 × 3 = 4x + 12.',
    lesson: { title: 'Calcul littéral (4e)', path: '/courses/college/4e/nombres_calculs/calcul-litteral-4e' },
    more: [
      { q: '2(x + 5)', o: ['2x + 10', '2x + 5', 'x + 10'], a: 0, why: 'Le 2 multiplie x et aussi 5.' },
      { q: '5(x + 1)', o: ['5x + 5', '5x + 1', 'x + 5'], a: 0, why: 'Le 5 multiplie x et aussi 1.' },
      { q: '4(x + 3)', o: ['4x + 12', '4x + 3', 'x + 12'], a: 0, why: 'Le 4 multiplie x et aussi 3.' },
    ],
  },
};
// the idea behind each question, in the order of the questions
const SKILL_OF = ['traduire', 'traduire', 'traduire', 'entiers', 'entiers', 'distribuer'];
export const QUIZ = QUESTIONS.map((it, k) => ({ ...it, skill: SKILL_OF[k], no: NO[k] }));

/** « La fiche » — the rules, an example, the traps, the words (the source of `revision.js`). */
export const FICHE = {
  rules: [
    {
      rule: 'programme de calcul = expression',
      name: 'chaque étape agit sur TOUT le résultat',
      ex: 'ajouter 3, puis × 2 : 2(x + 3)',
    },
    {
      rule: 'mêmes formes réduites ⇒ toujours égaux',
      name: 'prouver avec une lettre',
      ex: 'x(x + 4) = x² + 4x = (x + 2)² − 4',
    },
    {
      rule: 'un contre-exemple suffit à réfuter',
      name: 'réfuter',
      ex: '(x + 1)² = x² + 1 ? pour x = 1 : 4 et 2',
    },
    {
      rule: '$n$, $n + 1$, $n + 2$ : somme $3(n + 1)$',
      name: 'les entiers avec n',
      ex: 'n + (n + 1) + (n + 2) = 3n + 3',
    },
  ],
  example: [
    'A : ajouter 5 ; × 2 ; soustraire 10.  B : × 2.',
    'A = 2(x + 5) − 10 = 2x + 10 − 10 = 2x',
    'A = B = 2x : toujours le même résultat, c’est prouvé.',
  ],
  traps: [
    'Oublier les parenthèses : « ajouter 3 puis × 2 », c’est 2(x + 3), pas 2x + 3.',
    'Croire qu’une phrase est vraie parce qu’elle marche pour 1, 2 et 3.',
    'Croire qu’un contre-exemple ne suffit pas : un seul suffit.',
  ],
  words: [
    ['programme de calcul', 'une suite d’étapes à partir d’un nombre choisi'],
    ['conjecture', 'ce qu’on croit vrai après des essais'],
    ['contre-exemple', 'un nombre pour lequel la phrase ne marche pas'],
    ['prouver', 'montrer que c’est vrai pour TOUS les nombres, avec une lettre'],
  ],
};

export const YARD = {
  title: 'Prouver avec des lettres',
  tagline: 'les programmes de calcul',
  world: 'Le chantier des dalles',
  hello:
    'Deux apprentis, deux recettes pour compter les dalles. Donnent-elles toujours pareil ? Clique la première étape.',
  next: {
    title: 'Vers le brevet',
    path: '/courses/college/3e/nombres_calculs/vers-le-brevet-developper-et-factoriser',
  },
  goals: [
    'écrire un programme de calcul avec une lettre',
    'prouver que deux programmes donnent toujours le même résultat',
    'réfuter une affirmation avec un seul contre-exemple',
    'prouver une propriété des entiers avec n',
  ],
  steps: [
    {
      id: 'warm',
      name: 'Échauffement',
      icon: '⚡',
      module: 0,
      gesture: 'toucher',
      text: 'Six traductions rapides : des mots vers l’écriture avec une lettre.',
      bravo: 'Les mots deviennent des lettres. La suite : des programmes entiers.',
      rounds: [
        () => quiz({ intro: 'Six traductions éclair : des mots vers les lettres.', items: QUIZ, skills: SKILLS }),
      ],
    },
    {
      id: 'story',
      name: 'Les deux recettes',
      icon: '💬',
      auto: true,
      text: 'Deux apprentis, deux recettes, un patron qui doute.',
      rounds: [() => story(STORY)],
    },
    {
      id: 'k1',
      name: 'La machine',
      icon: '🗝',
      module: 1,
      gesture: 'glisser un nombre · glisser une carte',
      key: {
        id: 'machine',
        name: 'la clé de la machine',
        rule: 'un programme de calcul = une expression\nchaque étape agit sur TOUT le résultat précédent',
        // the class board's naming card and copybook: the knowledge sheet's example and its hook (`knowledge.js`)
        math: ['(x + 7) \\times 3 = 3(x + 7)'],
        notes: ['Chaque étape agit sur tout le résultat d’avant.'],
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Un programme de calcul se traduit par une expression : on appelle $x$ le nombre de départ, et chaque étape agit sur *tout* le résultat précédent — d’où les parenthèses.',
          ],
        ],
        example: '« Choisir un nombre, ajouter 5, multiplier par 2 » s’écrit $(x + 5) \\times 2$, soit $2x + 10$.',
      },
      text: 'Glisse un nombre dans l’entrée de la machine, puis la lettre x. À chaque étape, glisse la carte qui dit ce qui sort.',
      rounds: [
        () => machine(MACHINES[0]),
        () => machine(MACHINES[1]),
        () => machine(MACHINES[2]),
        () => written(WRITTEN.programme),
      ],
    },
    {
      id: 'k2',
      name: 'Toujours égaux ?',
      icon: '🗝',
      module: 2,
      gesture: 'glisser des nombres · écrire · glisser des cartes',
      key: {
        id: 'preuve',
        name: 'la clé de la preuve',
        rule: 'des essais ne prouvent pas\ndeux expressions égales après réduction : toujours égaux',
        math: ['x(x + 10) = x^2 + 10x', '(x + 5)^2 - 25 = x^2 + 10x'],
        notes: ['Une lettre parle pour tous les nombres.', 'La même forme réduite : toujours égaux.'],
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Propriété',
            'Des essais ne prouvent pas : ils ne montrent que quelques nombres. Deux expressions égales après réduction donnent *toujours* le même résultat.',
          ],
          ['Méthode', 'Pour prouver, on écrit le programme avec une lettre, on développe et on réduit.'],
        ],
        example: '$2(x + 3) - 6 = 2x + 6 - 6 = 2x$ : ce programme donne toujours le double du nombre de départ.',
      },
      text: 'Fais passer des nombres dans les deux recettes. Puis prouve, avec x, qu’elles donnent toujours pareil.',
      bet: {
        q: 'Deux programmes donnent le même résultat pour 1, 2 et 3. Sont-ils toujours égaux ?',
        o: ['oui, c’est prouvé', 'on ne sait pas encore', 'non'],
        a: 1,
      },
      rounds: [
        () =>
          twins({
            intro: 'Un nombre dans l’entrée va dans les deux recettes. Essaie-en plusieurs, dont 0 et un négatif.',
            A: INES,
            B: MALIK,
            nums: [3, 10, 0, -3, 1, -1],
          }),
        () => written(WRITTEN.malik),
        () => balance({ ...BALANCE, cards: shuffle(BALANCE.cards) }),
        () =>
          twins({
            intro: 'Deux autres recettes, C et D. Avec 0 : pareil. Avec 1 : pareil. Trouve le nombre qui les sépare.',
            A: CHLOE,
            B: DAN,
            nums: [0, 1, 2, -1, 3],
            mode: 'separate',
          }),
      ],
    },
    {
      id: 'k3',
      name: 'Le contre-exemple',
      icon: '🗝',
      module: 3,
      gesture: 'cliquer · glisser un nombre · glisser la phrase · écrire',
      key: {
        id: 'contre-exemple',
        name: 'la clé du contre-exemple',
        rule: 'un seul contre-exemple suffit à réfuter\nmille exemples ne prouvent rien',
        math: ['x = 1 :\\ (1 + 3)^2 = 16 \\neq 1^2 + 9 = 10'],
        notes: ['Un seul nombre suffit à réfuter cette égalité.'],
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          ['Vocabulaire', 'Un *contre-exemple* est un exemple pour lequel une affirmation n’est pas vraie.'],
          ['Propriété', 'Un seul contre-exemple suffit à réfuter une affirmation ; mille exemples ne la prouvent pas.'],
        ],
        example:
          '« $n^2$ est toujours plus grand que $n$ » : pour $n = 1$, $n^2 = 1$. Ce contre-exemple suffit à réfuter l’affirmation.',
      },
      text: 'Une phrase « toujours vraie » ? Glisse des nombres dedans. Un seul qui ne marche pas, et elle tombe.',
      bet: {
        q: 'Une phrase marche pour mille nombres, mais pas pour un seul. Est-elle vraie pour tous ?',
        o: ['oui, presque', 'non, elle est réfutée', 'on ne peut pas savoir'],
        a: 1,
      },
      rounds: [
        () => cheater(CHEATER),
        () => claim(CLAIMS[0]),
        () => claim(CLAIMS[1]),
        () => claim(CLAIMS[2]),
        () => written(WRITTEN.counter),
      ],
    },
    {
      id: 'k4',
      name: 'Les entiers',
      icon: '🗝',
      module: 4,
      gesture: 'cliquer · glisser une dalle · écrire',
      key: {
        id: 'entiers',
        name: 'la clé des entiers',
        rule: 'trois entiers qui se suivent : $n$, $n + 1$, $n + 2$\nleur somme : $3n + 3 = 3(n + 1)$',
        math: ['n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)'],
        notes: ['Le suivant : on ajoute 1.'],
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Trois entiers qui se suivent s’écrivent $n$, $n + 1$ et $n + 2$. Un nombre pair s’écrit $2n$, un multiple de 3 s’écrit $3n$.',
          ],
        ],
        example:
          '$n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)$ : la somme de trois entiers qui se suivent est toujours un multiple de 3.',
      },
      text: 'Des rangées de dalles pour des entiers qui se suivent. Avec des nombres, puis avec n.',
      bet: {
        q: 'La somme de trois entiers qui se suivent est toujours…',
        o: ['paire', 'un multiple de 3', 'impaire'],
        a: 1,
      },
      rounds: [
        () => three('Trois entiers qui se suivent, en rangées de dalles. Clique un départ.'),
        () =>
          two(
            'Deux entiers qui se suivent : n et n + 1. Glisse la bande du bas sur celle du haut pour faire une paire.',
          ),
        () => written(WRITTEN.entiers),
      ],
    },
    {
      id: 'sprint',
      name: 'La course de Zéro',
      icon: '🏁',
      gesture: 'toucher vite',
      text: 'Soixante secondes. Un programme, trois expressions, tu touches la bonne.',
      bravo: 'Les parenthèses tombent juste, même à toute vitesse.',
      rounds: [
        () =>
          arcade({
            intro: 'À toi de me piloter ! Flèches pour courir, espace pour sauter : pose-moi sur la bonne réponse.',
            gen,
            goals: [5, 8, 11],
          }),
      ],
    },
    {
      id: 'brevet',
      name: 'Défi brevet',
      icon: '🎓',
      module: 6,
      gesture: 'écrire',
      text: 'Le grand classique du brevet : deux programmes, quatre questions.',
      bravo: 'Le programme de calcul du brevet : c’est fait.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 5,
      auto: true,
      text: 'Ta page de révision : les règles, un exemple, les pièges.',
      rounds: [() => fiche(FICHE)],
    },
  ],
};
