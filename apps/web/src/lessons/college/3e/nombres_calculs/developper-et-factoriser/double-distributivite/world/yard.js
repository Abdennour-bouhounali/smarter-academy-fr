/**
 * Lesson 2 of « Développer et factoriser » (3e) — « Développer un produit de deux sommes », played in the flat world
 * « Le chantier des dalles » (`slab-yard`). Ported from the prototype `docs/reports/mockups/chantier/l2.js`: the steps,
 * their numbers and their French sentences are the prototype's; every number the student reads or must find is
 * COMPUTED here from the expression it belongs to (`world/yard.test.js` checks it). The prototype's own rounds
 * (`bands`, `proof`, `copies`) are in `rounds.js`.
 * Learning points: P1 expand (a + b)(c + d) by multiplying each term by each term; P2 show the equality by applying the
 * simple distributivity twice; P3 expand and reduce with minus signs and isolated terms; P4 check an expansion with a
 * value.
 * Situation: a customer wants a terrace x + 3 by x + 2 but has not chosen x; the tiler (Zéro) must order the slabs now.
 * Added to the prototype (each learning point needs a written answer that counts): the written answer at the end of
 * key 1, « (x + 6)(x + 7) », and the one at the end of key 2, « x(x + 9) + 8(x + 9) ».
 */
import {
  el,
  text,
  sum,
  poly,
  side,
  num,
  expand,
  person,
  zeroArt,
  backdrop,
  FILL,
  NEG,
  cover,
  order,
  stretch,
  cutter,
  canceller,
  cheater,
  terraceTest,
  holesMsg,
  story,
  quiz,
  arcade,
  forge,
  written,
  brevet,
  fiche,
} from '../../../../../../common/gameworld/slabYard';
import { bands, proof, copies, shuffle, BANDS, COPIES } from './rounds';
import { quadPlus, quadSigned, linearSigned, checkAt } from './evidence';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pickOne = (a) => a[rnd(0, a.length - 1)];
const O = ['+', '−'];
/** « (x + a)(x + b) ». */
const prod = (a, b) => `(${side(a)})(${side(b)})`;
/** (x + a)(x + b) as Σ k·Π(a·x + b). */
const pair = (a, b) => [
  {
    k: 1,
    f: [
      [1, a],
      [1, b],
    ],
  },
];
/** The holes « [±] [n] » of a signed coefficient. */
const signed = (n) => [{ a: n < 0 ? '−' : '+', o: O }, ' ', { a: Math.abs(n) }];
/** A template « lead x² [±] [c1]x [±] [c0] » whose holes hold the expansion of `terms`. */
const quadTemplate = (lead, terms) => {
  const [, c1, c0] = expand(terms);
  return [`${lead}x² `, ...signed(c1), 'x ', ...signed(c0)];
};
/** A template « lead [c1]x [±] [c0] ». */
const linearTemplate = (lead, terms) => {
  const [, c1, c0] = expand(terms);
  return [lead, { a: c1 }, 'x ', ...signed(c0)];
};

// —— the story's terrace: x + 3 by x + 2 ——
export const TERRACE = [3, 2];
const [TA, TB] = TERRACE;

// —— key 1: the terraces, the block to cut, the forge's test terrace ——
export const K1 = { cover: [3, 2], order: [1, 4], cut: [3, 4] };
export const TEST = [2, 5];
const evidenceRow = ([a, b]) => [prod(a, b), String(a + b), String(a * b)];
const [TS, TU] = TEST;
/** What each choice of the forge's sentence orders for (x + 2)(x + 5). */
export const RULE = { 'a + b': TS + TU, 'a × b': TS * TU, a: TS, b: TU };
function testOrder(pk) {
  const s = RULE[pk.s],
    u = RULE[pk.u],
    r = terraceTest(TS, TU, [1, s, u]);
  if (!r.empty && !r.over)
    return {
      ok: true,
      line: `${prod(TS, TU)} = ${poly(1, TS + TU, TS * TU)}`,
      msg: `Ta règle commande ${s} bandes et ${u} dalles 1 : la terrasse est couverte, rien en trop.`,
    };
  return {
    ok: false,
    line: `${prod(TS, TU)} = x² + ${s}x + ${u} ?`,
    msg: `Ta règle commande ${s} bandes et ${u} dalles 1. ${holesMsg(r)}`,
  };
}

// —— key 3: the products with minus signs ——
export const K3 = [
  [-3, 2],
  [4, -1],
  [-2, -3],
];

// —— key 4: the camarade's expansion, unmasked by a value ——
export const CHEAT = { a: -3, b: 2, wrong: [1, 0, -6] };

// —— the written answers (data: the lesson's tests read them) ——
const P1_T = pair(6, 7);
const P1_SAY = prod(6, 7);
const [, P1_1, P1_0] = expand(P1_T);
/** (x + 8)(x + 9) = x(x + 9) + 8(x + 9) */
const P2_T = [
  {
    k: 1,
    f: [
      [1, 0],
      [1, 9],
    ],
  },
  { k: 8, f: [[1, 9]] },
];
const P2_SAY = 'x(x + 9) + 8(x + 9)';
const [, P2_1, P2_0] = expand(P2_T);
const P3A_T = pair(-4, 6);
const [, P3A_1, P3A_0] = expand(P3A_T);
/** (x + 3)(x − 2) − (x² − 5) */
const P3B_T = [
  ...pair(3, -2),
  {
    k: -1,
    f: [
      [1, 0],
      [1, 0],
    ],
  },
  { k: 5, f: [] },
];
const P3B_SAY = `${prod(3, -2)} − (x² − 5)`;
const [, P3B_1, P3B_0] = expand(P3B_T);
/** the check: (2x − 1)(x + 3) = 2x² + 5x − 3, at x = 2 */
export const CHECK = {
  factors: [
    [2, -1],
    [1, 3],
  ],
  at: 2,
};
const CHECK_T = [{ k: 1, f: CHECK.factors }];
const CHECK_C = expand(CHECK_T);
const [F1, F2] = CHECK.factors.map(([a, b]) => a * CHECK.at + b);
const CHECK_RIGHT = poly(...CHECK_C);

export const WRITTEN = {
  produits: {
    intro: 'Sans dalles, comme sur ta copie : chaque terme par chaque terme, puis réduis.',
    prompt: 'Développe et réduis.',
    template: [`${P1_SAY} = x² + `, { a: P1_1 }, 'x + ', { a: P1_0 }],
    help: `x × x, x × 7, 6 × x, 6 × 7 : ${sum([
      [1, 'x²'],
      [7, 'x'],
      [6, 'x'],
      [6 * 7, ''],
    ])}.`,
    bravo: `${sum([
      [1, 'x²'],
      [7, 'x'],
      [6, 'x'],
      [6 * 7, ''],
    ])} = ${poly(1, P1_1, P1_0)} : quatre produits, puis on réduit.`,
    evidence: quadPlus('quatre-produits', P1_T),
  },
  preuve: {
    intro: 'Sans plateau, la preuve sur ta copie : deux distributivités simples, puis tu réduis.',
    prompt: `${prod(8, 9)} = ${P2_SAY}. Développe chaque produit, puis réduis.`,
    template: [`${P2_SAY} = x² + `, { a: P2_1 }, 'x + ', { a: P2_0 }],
    help: `x(x + 9) = ${poly(1, 9, 0)} et 8(x + 9) = ${poly(0, 8, 8 * 9)} : puis 9x + 8x.`,
    bravo: `${sum([
      [1, 'x²'],
      [9, 'x'],
      [8, 'x'],
      [8 * 9, ''],
    ])} = ${poly(1, P2_1, P2_0)} : la distributivité simple, deux fois.`,
    lineText: `${prod(8, 9)} = ${P2_SAY} = ?`,
    evidence: quadPlus('preuve', P2_T),
  },
  signes: {
    intro: 'Sans dalles, comme sur ta copie : développe et réduis.',
    prompt: 'Développe et réduis.',
    template: quadTemplate(`${prod(-4, 6)} = `, P3A_T),
    help: `${sum([
      [1, 'x²'],
      [6, 'x'],
      [-4, 'x'],
      [-4 * 6, ''],
    ])} : les bandes donnent 6x − 4x, les dalles −4 × 6.`,
    bravo: `${poly(1, P3A_1, P3A_0)} : 6 bandes posées, 4 retirées, et −4 × 6 = ${num(-4 * 6)}.`,
    evidence: quadSigned('signes', P3A_T),
  },
  isoles: {
    intro: 'Un produit, puis un moins devant une parenthèse : deux leçons d’un coup.',
    prompt: 'Développe, puis réduis.',
    template: linearTemplate(`${P3B_SAY} = `, P3B_T),
    help: `${sum([
      [1, 'x²'],
      [-2, 'x'],
      [3, 'x'],
      [3 * -2, ''],
      [-1, 'x²'],
      [5, ''],
    ])} : le moins change le signe de x² ET de −5.`,
    bravo: `${sum([
      [1, 'x²'],
      [1, 'x'],
      [-6, ''],
      [-1, 'x²'],
      [5, ''],
    ])} = ${poly(0, P3B_1, P3B_0)} : les x² s’annulent.`,
    evidence: linearSigned('signes', P3B_T),
  },
  controle: {
    intro: `Ton tour de contrôler : calcule les deux côtés pour x = ${CHECK.at}.`,
    prompt: `On a développé : (2x − 1)(x + 3) = ${CHECK_RIGHT}. Contrôle avec x = ${CHECK.at}.`,
    template: [
      '(2x − 1)(x + 3) = ',
      { a: F1, w: 50 },
      ' × ',
      { a: F2, w: 50 },
      ' = ',
      { a: F1 * F2, w: 56 },
      ` ; ${CHECK_RIGHT} = `,
      { a: CHECK_C[0] * CHECK.at ** 2 + CHECK_C[1] * CHECK.at + CHECK_C[2], w: 56 },
    ],
    help: `2 × 2 − 1 = ${F1} et 2 + 3 = ${F2}. Puis 2 × 2² = 2 × 4 = ${2 * 4} (pas 16), 5 × 2 = ${5 * 2}, et 8 + 10 − 3.`,
    bravo: `Les deux côtés valent ${F1 * F2} : le contrôle passe. Il ne prouve rien, mais il aurait attrapé une erreur.`,
    lineText: `x = ${CHECK.at} : (2x − 1)(x + 3) = ?   ${CHECK_RIGHT} = ?`,
    evidence: checkAt('controle', CHECK.factors, CHECK.at),
  },
};

// —— the brevet: A = (x + 5)(x − 2) − x(x + 6), at x = −4 ——
const B1_T = pair(5, -2);
const B2_T = [
  {
    k: 1,
    f: [
      [1, 0],
      [1, 6],
    ],
  },
];
const A_T = [
  ...B1_T,
  {
    k: -1,
    f: [
      [1, 0],
      [1, 6],
    ],
  },
];
const [, B1_1, B1_0] = expand(B1_T);
const [, B2_1] = expand(B2_T);
const [, A_1, A_0] = expand(A_T);
export const AT_X = -4;
const A_AT = A_1 * AT_X + A_0;

export const BREVET = {
  title: 'Une expression à réduire',
  statement: 'On donne <b>A = (x + 5)(x − 2) − x(x + 6)</b>.',
  parts: [
    {
      q: `Développe ${prod(5, -2)}.`,
      template: quadTemplate(`${prod(5, -2)} = `, B1_T),
      help: `x × x, x × (−2), 5 × x, 5 × (−2) : ${sum([
        [1, 'x²'],
        [-2, 'x'],
        [5, 'x'],
        [5 * -2, ''],
      ])}.`,
      ok: `${prod(5, -2)} = ${poly(1, B1_1, B1_0)}`,
      evidence: quadSigned('quatre-produits', B1_T),
    },
    {
      q: 'Développe x(x + 6).',
      template: ['x(x + 6) = x² + ', { a: B2_1 }, 'x'],
      help: 'x × x = x² et x × 6 = 6x.',
      ok: `x(x + 6) = ${poly(1, B2_1, 0)}`,
    },
    {
      q: 'Déduis-en la forme réduite de A.',
      template: linearTemplate('A = ', A_T),
      help: `A = ${poly(1, B1_1, B1_0)} − (${poly(1, B2_1, 0)}) = ${sum([
        [1, 'x²'],
        [B1_1, 'x'],
        [B1_0, ''],
        [-1, 'x²'],
        [-B2_1, 'x'],
      ])}.`,
      ok: `A = ${poly(0, A_1, A_0)}`,
      evidence: linearSigned('signes', A_T),
    },
    {
      q: `Calcule A pour x = ${num(AT_X)}.`,
      template: ['A = ', { a: A_AT }],
      help: `Dans ${poly(0, A_1, A_0)} : ${num(A_1)} × (${num(AT_X)}) = ${num(A_1 * AT_X)}, puis ${A_1 * AT_X} − ${-A_0}.`,
      ok: `${num(A_1)} × (${num(AT_X)}) − ${-A_0} = ${num(A_AT)}`,
    },
  ],
};

// —— drawings of the story ——
const dark = (x, y, w, h) => el('rect', { x, y, width: w, height: h, rx: 14, fill: '#0e1426', opacity: 0.85 });
const white = (t, x, y, s = 20) => {
  const e = text(t, x, y, s);
  e.style.fill = '#fff';
  return e;
};
/** The customer's plan: a terrace outline x + 3 by x + 2 (x drawn 120 px, 1 m drawn 30 px). */
function plan(x0, y0, inside = 'x = ?') {
  el('rect', {
    x: x0 - 40,
    y: y0 - 56,
    width: 330,
    height: 290,
    rx: 12,
    fill: '#f4f6ff',
    transform: `rotate(-2 ${x0 + 125} ${y0 + 90})`,
  });
  el('rect', {
    x: x0 + 20,
    y: y0,
    width: 120 + TA * 30,
    height: 120 + TB * 30,
    fill: '#dfe6f7',
    stroke: '#16203d',
    'stroke-width': 4,
    'stroke-dasharray': '12 7',
  });
  text(side(TA), x0 + 125, y0 - 16, 22).style.fill = '#16203d';
  text(side(TB), x0 - 12, y0 + 96, 22).style.fill = '#16203d';
  text(inside, x0 + 125, y0 + 100, 30).style.fill = '#3b6fd4';
}
const art = {
  ask() {
    backdrop();
    person(null, 170, 222, { shirt: '#e07a3f', s: 1.35 });
    zeroArt(null, 830, 300, 1.7, '?');
    plan(380, 120);
  },
  slabs() {
    backdrop();
    zeroArt(null, 150, 290, 1.9, '3');
    dark(300, 110, 600, 260);
    el('rect', { x: 330, y: 140, width: 120, height: 120, rx: 8, fill: FILL.sq });
    white('x sur x', 390, 296, 18);
    white('x²', 390, 208, 26);
    el('rect', { x: 490, y: 140, width: 40, height: 120, rx: 6, fill: FILL.strip });
    white('bande x', 510, 296, 18);
    el('rect', { x: 600, y: 220, width: 40, height: 40, rx: 6, fill: FILL.unit });
    white('dalle 1', 620, 296, 18);
    el('rect', { x: 740, y: 140, width: 40, height: 120, rx: 6, fill: NEG });
    white('à retirer', 760, 296, 18);
    white('le côté x d’une bande = le côté du grand carré', 600, 348, 16);
  },
  question() {
    backdrop();
    zeroArt(null, 180, 290, 2.1, '?');
    plan(470, 120, '? ? ?');
  },
};

// —— the sprint: (x + a)(x + b) with a, b between −6 and 6, not zero; distractors = the real mistakes ——
export function gen() {
  const nz = () => pickOne([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
  const a = nz(),
    b = nz(),
    s = a + b,
    p = a * b;
  const o = [poly(1, s, p)];
  const add = (list) => {
    for (const t of list)
      if (!o.includes(t)) {
        o.push(t);
        return;
      }
  };
  add([...shuffle([poly(1, 0, p), poly(1, -s, p)]), poly(1, -s, -p)]); // the middle term forgotten, or its sign wrong
  add([poly(1, s, s), poly(1, s, -p), poly(1, s, p + 1)]); // the constant a + b instead of ab (or its sign wrong)
  return { q: prod(a, b), o, a: 0 };
}

/** The warm-up: the tools of 4e it stands on (their answers are checked by `yard.test.js`). */
const QUESTIONS = [
  {
    q: '3(x + 4)',
    o: ['3x + 12', '3x + 4', '3x + 7'],
    a: 0,
    why: 'Le 3 multiplie chaque terme : 3 × x et 3 × 4.',
  },
  { q: '3x + 2x', o: ['5x', '6x', '5x²'], a: 0, why: 'Trois bandes x et deux bandes x : cinq bandes x.' },
  { q: 'x × x', o: ['x²', '2x', 'x'], a: 0, why: 'x × x, c’est x au carré. 2x, c’est x + x.' },
  { q: 'x × 3', o: ['3x', 'x + 3', 'x³'], a: 0, why: 'x × 3 = 3 × x = 3x : trois fois x.' },
  {
    q: 'L’aire d’un rectangle de 5 m sur 3 m',
    o: ['15 m²', '8 m²', '16 m²'],
    a: 0,
    why: 'Une aire, c’est longueur × largeur : 5 × 3.',
  },
  {
    q: '2(x + 5)',
    o: ['2x + 10', '2x + 5', '2x + 7'],
    a: 0,
    why: 'Le 2 multiplie les deux termes : 2 × x et 2 × 5.',
  },
];
// after a wrong pallet the yard says what is wrong with HIS choice, one sentence per answer (`null`: the right
// one) — never the right answer (owner, 2026-12-02)
const NO = [
  [
    null,
    'Dans ton choix, le 3 n’a multiplié que x : il multiplie chaque terme de la parenthèse.',
    'Dans ton choix, le 3 est ajouté à 4 : devant une parenthèse, il multiplie.',
  ],
  [
    null,
    'Tu as multiplié 3 par 2 : on ajoute les nombres de x.',
    'Ajouter des x ne change pas leur sorte : on n’obtient pas de x².',
  ],
  [null, '2x, c’est x + x : ici on multiplie.', 'x fois x ne redonne pas x : essaie avec x = 3.'],
  [null, 'Ton choix ajoute 3 : ici on multiplie par 3.', 'x³, c’est x × x × x : ici x n’est multiplié que par 3.'],
  [
    null,
    '8, c’est 5 + 3 : une aire multiplie la longueur par la largeur.',
    '16, c’est le tour du rectangle, son périmètre : on demande son aire.',
  ],
  [
    null,
    'Dans ton choix, le 2 n’a multiplié que x : il multiplie chaque terme de la parenthèse.',
    'Dans ton choix, le 2 est ajouté à 5 : devant une parenthèse, il multiplie.',
  ],
];
/**
 * WHAT THE WARM-UP MEASURES (what this lesson rests on) — for its report: the idea in one sentence and an example,
 * other questions on the same idea (one is asked after a miss), and the lesson it comes from.
 */
export const SKILLS = {
  distribuer: {
    name: 'La distributivité simple',
    recall: 'Le facteur devant la parenthèse multiplie chaque terme de la parenthèse.',
    ex: '4(x + 3) = 4 × x + 4 × 3 = 4x + 12.',
    lesson: { title: 'Calcul littéral (4e)', path: '/courses/college/4e/nombres_calculs/calcul-litteral-4e' },
    more: [
      { q: '5(x + 2)', o: ['5x + 10', '5x + 2', '5x + 7'], a: 0, why: 'Le 5 multiplie x et aussi 2.' },
      { q: '4(x + 1)', o: ['4x + 4', '4x + 1', '4x + 5'], a: 0, why: 'Le 4 multiplie x et aussi 1.' },
      { q: '2(x + 7)', o: ['2x + 14', '2x + 7', '2x + 9'], a: 0, why: 'Le 2 multiplie x et aussi 7.' },
    ],
  },
  reduire: {
    name: 'Réduire : regrouper les x',
    recall: 'On compte les x ensemble : on ajoute leurs nombres.',
    ex: '4x + 3x = 7x.',
    lesson: { title: 'Calcul littéral (4e)', path: '/courses/college/4e/nombres_calculs/calcul-litteral-4e' },
    more: [
      { q: '6x + 3x', o: ['9x', '18x', '9x²'], a: 0, why: 'Six x et trois x : neuf x.' },
      { q: '2x + 7x', o: ['9x', '14x', '9x²'], a: 0, why: 'Deux x et sept x : neuf x.' },
      { q: 'x + 4x', o: ['5x', '4x', '5x²'], a: 0, why: 'Un x et quatre x : cinq x.' },
    ],
  },
  produit: {
    name: 'Multiplier : x par x, x par un nombre',
    recall: 'x × x s’écrit x² ; un nombre fois x s’écrit devant x. Une aire est un produit : longueur × largeur.',
    ex: 'x × x = x² ; x × 5 = 5x ; 4 m sur 2 m : 8 m².',
    lesson: { title: 'Calcul littéral (4e)', path: '/courses/college/4e/nombres_calculs/calcul-litteral-4e' },
    more: [
      { q: 'x × 4', o: ['4x', 'x + 4', 'x⁴'], a: 0, why: 'x × 4 = 4 × x = 4x.' },
      { q: '2 × x', o: ['2x', 'x + 2', 'x²'], a: 0, why: 'Deux fois x s’écrit 2x.' },
      {
        q: 'L’aire d’un rectangle de 6 m sur 2 m',
        o: ['12 m²', '8 m²', '16 m²'],
        a: 0,
        why: 'Longueur × largeur : 6 × 2.',
      },
    ],
  },
};
// the idea behind each question, in the order of the questions
const SKILL_OF = ['distribuer', 'reduire', 'produit', 'produit', 'produit', 'distribuer'];
export const QUIZ = QUESTIONS.map((it, k) => ({ ...it, skill: SKILL_OF[k], no: NO[k] }));

const FICHE_SIGNS = pair(-3, 2);

export const YARD = {
  title: 'Développer un produit de deux sommes',
  tagline: 'la double distributivité',
  world: 'Le chantier des dalles',
  hello:
    'Un client veut une terrasse… mais il n’a pas encore choisi sa taille. On commande quand même ! Clique la première étape.',
  goals: [
    'développer (a + b)(c + d) : chaque terme par chaque terme',
    'prouver cette règle avec deux distributivités simples',
    'développer et réduire avec des moins et des termes isolés',
    'contrôler un développement en remplaçant x par une valeur',
  ],
  next: {
    title: 'Factoriser une différence de deux carrés',
    path: '/courses/college/3e/nombres_calculs/difference-de-deux-carres',
  },
  steps: [
    {
      id: 'warm',
      name: 'Échauffement',
      icon: '⚡',
      module: 0,
      gesture: 'toucher',
      text: 'Six calculs rapides sur ce que tu sais déjà : distribuer, réduire, multiplier des x, une aire.',
      bravo: 'Tes outils sont prêts. La suite : multiplier deux sommes entre elles.',
      rounds: [
        () =>
          quiz({
            intro: 'Six calculs éclair pour réveiller les outils de cette leçon.',
            items: QUIZ,
            skills: SKILLS,
          }),
      ],
    },
    {
      id: 'story',
      name: 'La terrasse',
      icon: '💬',
      auto: true,
      text: 'Un client, une terrasse… et une taille inconnue.',
      rounds: [
        () =>
          story([
            {
              art: art.ask,
              who: 'LE CLIENT',
              say: `Ma terrasse fera ${side(TA)} mètres sur ${side(TB)} mètres. Le x ? Je le choisirai plus tard !`,
              zero: 'Une terrasse dont on ne connaît pas la taille…',
              line: `la terrasse : (${side(TA)}) sur (${side(TB)})`,
            },
            {
              art: art.slabs,
              who: 'ZÉRO',
              say: 'Au dépôt, trois sortes de dalles : x sur x, la bande x (x sur 1) et la dalle 1. Hachurée rouge : une dalle à retirer.',
              zero: 'Trois sortes de dalles, et une dalle à retirer.',
              chest: '3',
              line: 'x²   ·   x   ·   1',
            },
            {
              art: art.question,
              who: 'ZÉRO',
              say: 'Je dois commander MAINTENANT. Combien de dalles de chaque sorte, quel que soit x ?',
              line: `${prod(TA, TB)} = ?`,
            },
          ]),
      ],
    },
    {
      id: 'k1',
      name: 'Quatre produits',
      icon: '🗝',
      module: 1,
      gesture: 'glisser · commander · tirer · couper · écrire sa règle',
      key: { id: 'quatre-produits', name: 'la clé des quatre produits', rule: '$(a + b)(c + d) = ac + ad + bc + bd$' },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Propriété',
            'Pour développer un produit de deux sommes, on multiplie chaque terme de la première par chaque terme de la seconde : $(a + b)(c + d) = ac + ad + bc + bd$.',
          ],
          [
            'Vocabulaire',
            'Cette règle est la *double distributivité*. *Développer*, c’est transformer un produit en somme.',
          ],
        ],
        example: '$(x + 3)(x + 2) = x^2 + 2x + 3x + 6 = x^2 + 5x + 6$.',
      },
      text: 'Couvre la terrasse, commande avant de poser, puis découpe : chaque morceau doit avoir un nom simple.',
      bet: {
        q: `Pour couvrir ${side(TA)} sur ${side(TB)}, combien de bandes x ?`,
        o: ['3', String(TA + TB), '6'],
        a: 1,
      },
      rounds: [
        () =>
          cover(
            K1.cover[0],
            K1.cover[1],
            `La terrasse ${side(K1.cover[0])} sur ${side(K1.cover[1])}. Glisse les dalles du dépôt jusqu’à la couvrir, sans trou.`,
          ),
        () =>
          order(
            K1.order[0],
            K1.order[1],
            `Terrasse ${side(K1.order[0])} sur ${side(K1.order[1])}. Cette fois, commande AVANT de poser : combien de chaque sorte ?`,
          ),
        () =>
          stretch(
            K1.order[0],
            K1.order[1],
            'Le client hésite sur x. Tire la poignée : la terrasse change… et ta commande ?',
          ),
        () =>
          cutter(
            ['x', ...Array(K1.cut[0]).fill(1)],
            ['x', ...Array(K1.cut[1]).fill(1)],
            2,
            `Un bloc ${prod(K1.cut[0], K1.cut[1])}. Coupe-le pour que chaque morceau ait un nom simple.`,
          ),
        () =>
          forge({
            intro: `Trois terrasses réussies. Écris TA règle ; je la teste sur une terrasse jamais vue : ${prod(TS, TU)}.`,
            evidence: {
              head: ['la terrasse', 'bandes x', 'dalles 1'],
              rows: [K1.cover, K1.order, K1.cut].map(evidenceRow),
            },
            sentence: [
              'Pour (x + a)(x + b) : bandes x = ',
              { id: 's', o: ['a + b', 'a × b', 'a', 'b'], a: 'a + b' },
              ' ; dalles 1 = ',
              { id: 'u', o: ['a + b', 'a × b', 'a', 'b'], a: 'a × b' },
              '.',
            ],
            idle: () => terraceTest(TS, TU, [0, 0, 0]),
            lineText: `${prod(TS, TU)} = x² + ?x + ?`,
            test: testOrder,
            seal: { name: 'la double distributivité', rule: '$(a + b)(c + d) = ac + ad + bc + bd$' },
          }),
        () => written(WRITTEN.produits),
      ],
    },
    {
      id: 'k2',
      name: 'En deux temps',
      icon: '🗝',
      module: 2,
      gesture: 'couper · glisser · ranger · écrire',
      key: { id: 'preuve', name: 'la clé de la preuve', rule: '$(a + b)(c + d) = a(c + d) + b(c + d)$' },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'On peut distribuer en deux temps : d’abord la première somme, $(a + b)(c + d) = a(c + d) + b(c + d)$, puis chaque parenthèse. Ce sont deux distributivités simples.',
          ],
        ],
        example: '$(x + 3)(2x + 1) = x(2x + 1) + 3(2x + 1) = 2x^2 + x + 6x + 3 = 2x^2 + 7x + 3$.',
      },
      text: 'Pourquoi quatre produits ? Coupe en deux temps : d’abord une somme, puis l’autre. Chaque coupe est une distributivité simple.',
      rounds: [
        () => bands(1, `Le bloc ${BANDS.block}. Une seule coupe, verticale : fais glisser les ciseaux de haut en bas.`),
        () => bands(2, 'Chaque bande est encore un produit. Coupe-les en travers, puis nomme les quatre morceaux.'),
        () =>
          proof('Même chose avec des lettres : range les trois lignes de la preuve, et donne la raison de chacune.'),
        () =>
          cutter(['x', 1, 1, 1], ['x', 'x', 1], 2, '(x + 3)(2x + 1) : deux x côte à côte. Faut-il couper entre eux ?'),
        () => written(WRITTEN.preuve),
      ],
    },
    {
      id: 'k3',
      name: 'Avec des moins',
      icon: '🗝',
      module: 3,
      gesture: 'glisser · valider · écrire',
      key: { id: 'signes', name: 'la clé des signes', rule: 'poser et retirer s’annulent\nmoins par moins donne plus' },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Avec des signes moins, chaque terme garde son signe dans les quatre produits : plus par moins donne moins, moins par moins donne plus. Puis on réduit.',
          ],
        ],
        example: '$(x - 3)(x + 2) = x^2 + 2x - 3x - 6 = x^2 - x - 6$.',
      },
      text: 'Des bandes à retirer (hachurées) arrivent. Glisse une bande sur une bande de signe contraire : elles s’annulent.',
      bet: {
        q: `${prod(...K3[0])} : après avoir annulé les paires, il restera…`,
        o: ['+ x', '− x', 'aucune bande'],
        a: 1,
      },
      rounds: [
        () =>
          canceller(
            ...K3[0],
            `${prod(...K3[0])} : ${-K3[0][0]} bandes à retirer, ${K3[0][1]} à poser. Annule les paires, puis valide.`,
          ),
        () =>
          canceller(...K3[1], `${prod(...K3[1])} : regarde les ${K3[1][0]} dalles 1. Pourquoi sont-elles à retirer ?`),
        () => canceller(...K3[2], `${prod(...K3[2])} : que des bandes à retirer. Et les dalles 1 ?`),
        () => written(WRITTEN.signes),
        () => written(WRITTEN.isoles),
      ],
    },
    {
      id: 'k4',
      name: 'Le contrôle',
      icon: '🗝',
      module: 4,
      gesture: 'choisir une valeur · glisser · écrire',
      key: {
        id: 'controle',
        name: 'la clé du contrôle',
        rule: 'une valeur qui ne marche pas suffit à réfuter\nune valeur qui marche ne prouve rien',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Pour contrôler un développement, on remplace $x$ par une même valeur dans les deux écritures, et on compare.',
          ],
          [
            'Attention',
            'Une valeur qui ne marche pas suffit à dire que le développement est inexact ; une valeur qui marche ne prouve pas qu’il est juste.',
          ],
        ],
        example:
          'Pour $x = 1$ : $(x + 3)(x + 2) = 4 \\times 3 = 12$ et $x^2 + 5x + 6 = 1 + 5 + 6 = 12$. Les deux écritures donnent le même nombre.',
      },
      text: 'Remplace x par un nombre : si les deux côtés diffèrent, le développement a une erreur.',
      rounds: [
        () =>
          cheater({
            intro: `Un camarade a écrit ${prod(CHEAT.a, CHEAT.b)} = ${poly(...CHEAT.wrong)}. Teste-le avec des valeurs de x.`,
            who: 'Un camarade a développé :',
            fl: prod(CHEAT.a, CHEAT.b),
            gl: poly(...CHEAT.wrong),
            f: (x) => (x + CHEAT.a) * (x + CHEAT.b),
            g: (x) => CHEAT.wrong[0] * x * x + CHEAT.wrong[1] * x + CHEAT.wrong[2],
          }),
        () =>
          copies(`Trois copies de ${COPIES.product}, une seule est juste. Démasque les autres avec des valeurs de x.`),
        () => written(WRITTEN.controle),
      ],
    },
    {
      id: 'sprint',
      name: 'La course de Zéro',
      icon: '🏁',
      gesture: 'toucher vite',
      text: 'Soixante secondes. Un produit, trois développements, tu touches le bon.',
      bravo: 'Quatre produits et leurs signes, même à toute vitesse.',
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
      text: 'Un exercice comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Quatre réponses justes : c’est exactement ce qu’on te demandera.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 5,
      auto: true,
      text: 'Ta page de révision : les règles, un exemple, les pièges.',
      rounds: [
        () =>
          fiche({
            rules: [
              {
                rule: '$(a + b)(c + d) = ac + ad + bc + bd$',
                name: 'la double distributivité',
                ex: `${prod(TA, TB)} = ${poly(...expand(pair(TA, TB)))}`,
              },
              {
                rule: '$(a + b)(c + d) = a(c + d) + b(c + d)$',
                name: 'la preuve : la distributivité simple, deux fois',
                ex: `${BANDS.block} = ${BANDS.band.L} + ${BANDS.band.R}`,
              },
              {
                rule: 'moins par plus donne moins, moins par moins donne plus',
                name: 'les signes',
                ex: `${prod(-3, 2)} = ${sum([
                  [1, 'x²'],
                  [2, 'x'],
                  [-3, 'x'],
                  [-3 * 2, ''],
                ])} = ${poly(...expand(FICHE_SIGNS))}`,
              },
              {
                rule: 'une valeur qui ne marche pas suffit à réfuter',
                name: 'le contrôle',
                ex: `x = 1 : ${prod(CHEAT.a, CHEAT.b)} = ${num((1 + CHEAT.a) * (1 + CHEAT.b))} mais ${poly(...CHEAT.wrong)} = ${num(1 + CHEAT.wrong[2])}`,
              },
            ],
            example: [
              'A = (x + 5)(x − 2) − x(x + 6)',
              `= ${sum([
                [1, 'x²'],
                [-2, 'x'],
                [5, 'x'],
                [-10, ''],
                [-1, 'x²'],
                [-6, 'x'],
              ])}`,
              `= ${poly(0, A_1, A_0)}`,
            ],
            traps: [
              '(a + b)(c + d) n’est pas ac + bd : il manque ad et bc, deux trous sur la terrasse.',
              `Les signes : dans ${prod(-3, 2)}, −3 × 2 = ${num(-3 * 2)} et −3x + 2x = −x.`,
              'Une valeur qui marche ne prouve rien : x = 0 ne voit pas qu’un terme en x manque.',
            ],
            words: [
              ['développer', 'transformer un produit en somme'],
              ['réduire', 'regrouper les termes de même sorte'],
              ['terme', 'ce qu’on additionne ou soustrait dans une somme'],
              ['facteur', 'ce qu’on multiplie dans un produit'],
            ],
          }),
      ],
    },
  ],
};
