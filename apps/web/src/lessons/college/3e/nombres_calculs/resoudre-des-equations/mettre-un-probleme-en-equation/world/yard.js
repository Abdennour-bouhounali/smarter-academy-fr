/**
 * Lesson 2 of « Résoudre des équations » (3e) — « Mettre un problème en équation », played in the flat world « L'île aux
 * énigmes » (`riddle-isle`, GAME_WORLD.md « The island »). Every number the student reads or must find is COMPUTED here
 * from the statement or the equation it belongs to (`world/yard.test.js` checks it against values computed independently).
 * Learning points: P1 choose the unknown and translate a statement into an equation (🗝 traduire); P2 solve an
 * equation with the unknown in both members, brackets included (🗝 resoudre); P3 check a solution and answer the
 * question in its context (🗝 verifier).
 * The game (owner, 2026-12-02): Zéro walks an island; each arm of sea is a villager's problem — he names the unknown,
 * drags the statement's data onto the bridge (the bridge is the balance: the equation), empties it with the same gesture
 * on both sides, checks in the statement, crosses. No story panel: the problem IS the level. What the balance cannot
 * show (a subtraction, brackets) is written in « Le carnet du détective », where the answers count.
 */
import {
  written,
  brevet,
  fiche,
  sorter,
  V,
  numbersOf,
  solutionOf,
  stationOf,
  runOf,
} from '../../../../../../common/gameworld/riddleIsle';
import { GENERATORS } from './waves';

const K = { traduire: 'traduire', resoudre: 'resoudre', verifier: 'verifier' };
const eqT = (a, b, c, d) => `$${V.lin(a, b)} = ${V.lin(c, d)}$`;
const sol = (a, b, c, d) => V.solve(a, b, c, d)[0];

// —— the three villagers: each statement is read as an equation by `stationOf` (crates multiply x, weights do not) ——
export const STATIONS = {
  awa: {
    who: 'Awa',
    coat: '#e0763a',
    cap: 'Le marché d’Awa',
    each: 'panier',
    text: [
      'Sur ma balance, ',
      { clue: 'Lx', n: 3, t: '3 paniers' },
      ' de mangues et ',
      { clue: 'Lc', n: 2, t: '2 kg' },
      ' de dattes pèsent autant que ',
      { clue: 'Rx', n: 1, t: '1 panier' },
      ' et ',
      { clue: 'Rc', n: 8, t: '8 kg' },
      ' de dattes. Le marché ouvre à ',
      { clue: null, t: '7 h' },
      '. Combien pèse ',
      { who: true, t: 'un panier' },
      ' ? Je connais déjà le poids de ',
      { who: false, t: 'mes dattes', why: 'Le poids des dattes est connu : 2 kg et 8 kg.' },
      '.',
    ],
    pans: ['d’un côté', 'de l’autre'],
    unit: 'kg',
    xName: 'le poids d’un panier, en kg',
    zones: { Lx: 'paniers', Lc: 'kg seuls', Rx: 'paniers', Rc: 'kg seuls' },
    answer: (x) => `Un panier pèse ${x} kg.`,
  },
  malo: {
    who: 'Malo',
    coat: '#2fa36b',
    cap: 'La pirogue de Malo',
    each: 'traversée',
    text: [
      'Sans carte, la traversée coûte ',
      { clue: 'Lx', n: 4, t: '4 €' },
      '. Avec la carte à ',
      { clue: 'Rc', n: 12, t: '12 €' },
      ', elle coûte ',
      { clue: 'Rx', n: 1, t: '1 €' },
      '. La pirogue a ',
      { clue: null, t: '6 places' },
      '. Pour ',
      { who: true, t: 'combien de traversées' },
      ' paie-t-on le même prix ? Tu connais déjà ',
      { who: false, t: 'le prix de la carte', why: 'Le prix de la carte est connu : 12 €.' },
      '.',
    ],
    pans: ['sans carte', 'avec la carte'],
    unit: '€',
    xName: 'le nombre de traversées',
    zones: { Lx: 'à chaque traversée', Lc: 'une seule fois', Rx: 'à chaque traversée', Rc: 'une seule fois' },
    answer: (x) => `Pour ${x} traversées, les deux tarifs coûtent pareil.`,
  },
  lina: {
    who: 'Lina',
    coat: '#8a5cd6',
    cap: 'La pêche de Lina',
    each: 'filet',
    text: [
      'J’ai ',
      { clue: 'Lx', n: 5, t: '5 filets' },
      ' pleins et ',
      { clue: 'Lc', n: 3, t: '3 poissons' },
      '. Sami a ',
      { clue: 'Rx', n: 3, t: '3 filets' },
      ' pleins et ',
      { clue: 'Rc', n: 11, t: '11 poissons' },
      '. Nous sommes partis à ',
      { clue: null, t: '2 barques' },
      ' et nous avons autant de poissons. Combien y a-t-il de poissons dans ',
      { who: true, t: 'un filet' },
      ' ? Peu importe ',
      {
        who: false,
        t: 'le nombre de barques',
        why: 'Le nombre de barques est connu, et il ne change rien au compte des poissons.',
      },
      '.',
    ],
    pans: ['Lina', 'Sami'],
    unit: 'poissons',
    xName: 'le nombre de poissons d’un filet',
    zones: { Lx: 'filets', Lc: 'poissons seuls', Rx: 'filets', Rc: 'poissons seuls' },
    answer: (x) => `Il y a ${x} poissons dans un filet.`,
  },
};
/** Malo's two prices, as the revision page shows them: 4x = x + 12. */
const MALO = stationOf(STATIONS.malo);
const MALO_EQ = [MALO.eq.Lx, MALO.eq.Lc, MALO.eq.Rx, MALO.eq.Rc];

// —— the written answers ——
export const W1 = { more: 15, total: 71 }; // x + (x + 15) = 71
export const W2 = [7, -4, 3, 20]; // 7x − 4 = 3x + 20
export const W3 = { k: 3, in: -2, c: 1, d: 10 }; // 3(x − 2) = x + 10
const W3_EQ = [W3.k, W3.k * W3.in, W3.c, W3.d];
const W2_X = sol(...W2),
  W3_X = sol(...W3_EQ);
const sideAt = (a, b, v) => a * v + b;

export const WRITTEN = {
  traduire: {
    intro: 'Sans pont ni caisses, comme sur ta copie : écris l’équation du problème.',
    prompt: `Zoé a $x$ €. Malo a ${W1.more} € de plus qu’elle. À eux deux, ils ont ${W1.total} €.<br>Écris l’équation.`,
    template: ['x + (x + ', { a: W1.more }, ') = ', { a: W1.total }],
    help: `Zoé : $x$. Malo : $x + ${W1.more}$. « À eux deux » : on ajoute, et le total est ${W1.total}.`,
    bravo: `$x + (x + ${W1.more}) = ${W1.total}$ : l’inconnue est l’argent de Zoé.`,
    lineText: 'Zoé + Malo = le total',
    evidence: numbersOf(K.traduire, [W1.more, W1.total]),
  },
  etapes: {
    intro: 'La même chose que sur le pont, mais par écrit — et ici on peut aussi AJOUTER aux deux membres.',
    prompt: `Résous ${eqT(...W2)} : on retire $${W2[2]}x$ aux deux membres, on ajoute ${-W2[1]} aux deux membres.`,
    template: [
      `${W2[0]}x − ${W2[2]}x = ${W2[3]} + `,
      { a: -W2[1] },
      '   donc   ',
      { a: W2[0] - W2[2] },
      'x = ',
      { a: W2[3] - W2[1] },
    ],
    help: `Les $x$ à gauche : $${W2[0]}x − ${W2[2]}x$. Les nombres à droite : $${W2[3]} + ${-W2[1]}$.`,
    bravo: `$${W2[0] - W2[2]}x = ${W2[3] - W2[1]}$ : il reste à diviser par ${W2[0] - W2[2]}.`,
    lineText: eqT(...W2),
  },
  resoudre: {
    intro: 'Dernière ligne : la solution.',
    prompt: `Tu as trouvé $${W2[0] - W2[2]}x = ${W2[3] - W2[1]}$. Donne la solution de ${eqT(...W2)}.`,
    template: ['x = ', { a: W2_X }],
    help: `On divise les deux membres par ${W2[0] - W2[2]}.`,
    bravo: `$x = ${W2_X}$ : la même opération des deux côtés, jusqu’au bout.`,
    lineText: `$${W2[0] - W2[2]}x = ${W2[3] - W2[1]}$`,
    evidence: solutionOf(K.resoudre, W2),
  },
  parentheses: {
    intro: 'Une parenthèse dans l’équation : on la développe d’abord, puis la même opération des deux côtés.',
    prompt: `Résous $${W3.k}(x − ${-W3.in}) = x + ${W3.d}$.`,
    template: [
      `${W3.k}x − `,
      { a: -W3.k * W3.in },
      ` = x + ${W3.d}`,
      '   donc   ',
      `${W3.k - W3.c}x = `,
      { a: W3.d - W3.k * W3.in },
      '   donc   ',
      'x = ',
      { a: W3_X },
    ],
    help: `$${W3.k} \\times ${-W3.in} = ${-W3.k * W3.in}$, puis on retire $x$ et on ajoute ${-W3.k * W3.in} aux deux membres.`,
    bravo: `$x = ${W3_X}$. La parenthèse d’abord, puis la même opération des deux côtés.`,
    lineText: `$${W3.k}(x − ${-W3.in}) = x + ${W3.d}$`,
  },
  verifier: {
    intro: 'Une solution se vérifie : on remplace $x$ dans les DEUX membres.',
    prompt: `On a trouvé $x = ${W2_X}$ pour ${eqT(...W2)}. Calcule chaque membre pour $x = ${W2_X}$.`,
    template: [
      `${W2[0]} × ${W2_X} − ${-W2[1]} = `,
      { a: sideAt(W2[0], W2[1], W2_X) },
      '   et   ',
      `${W2[2]} × ${W2_X} + ${W2[3]} = `,
      { a: sideAt(W2[2], W2[3], W2_X) },
    ],
    help: 'Calcule d’abord chaque produit, puis ajoute ou retire.',
    bravo: `${sideAt(W2[0], W2[1], W2_X)} des deux côtés : $x = ${W2_X}$ est bien la solution.`,
    lineText: `$x = ${W2_X}$ ?`,
    evidence: numbersOf(K.verifier, [sideAt(W2[0], W2[1], W2_X), sideAt(W2[2], W2[3], W2_X)]),
  },
};

// —— the exam sheet: two prices at the cinema ——
export const CINE = { a: 8, b: 5, card: 30, later: 14 };
const CINE_EQ = [CINE.a, 0, CINE.b, CINE.card];
const CINE_X = sol(...CINE_EQ);
export const BREVET = {
  title: 'Deux tarifs au cinéma',
  statement: `Un cinéma propose deux tarifs. <b>Tarif A</b> : ${CINE.a} € la place. <b>Tarif B</b> : une carte à ${CINE.card} €, puis ${CINE.b} € la place. On appelle $x$ le nombre de places achetées dans l’année.`,
  parts: [
    {
      key: K.traduire,
      q: 'Écris l’équation qui dit que les deux tarifs coûtent le même prix.',
      template: [{ a: CINE.a }, 'x = ', { a: CINE.b }, 'x + ', { a: CINE.card }],
      help: `Tarif A : ${CINE.a} € par place. Tarif B : ${CINE.b} € par place, et la carte une seule fois.`,
      ok: eqT(...CINE_EQ),
      evidence: numbersOf(K.traduire, [CINE.a, CINE.b, CINE.card]),
    },
    {
      key: K.resoudre,
      q: 'Résous cette équation.',
      template: ['x = ', { a: CINE_X }],
      help: `Retire $${CINE.b}x$ aux deux membres, puis divise.`,
      ok: `$${CINE.a - CINE.b}x = ${CINE.card}$, donc $x = ${CINE_X}$`,
      evidence: solutionOf(K.resoudre, CINE_EQ),
    },
    {
      key: K.verifier,
      q: `Vérifie : calcule le prix de ${CINE_X} places avec chaque tarif.`,
      template: ['A : ', { a: CINE.a * CINE_X }, ' €   et   B : ', { a: CINE.b * CINE_X + CINE.card }, ' €'],
      help: `Remplace $x$ par ${CINE_X} dans chaque membre.`,
      ok: `${CINE.a * CINE_X} € des deux côtés : pour ${CINE_X} places, les deux tarifs coûtent le même prix.`,
      evidence: numbersOf(K.verifier, [CINE.a * CINE_X, CINE.b * CINE_X + CINE.card]),
    },
    {
      q: `Pour ${CINE.later} places, combien économise-t-on avec le tarif B ?`,
      template: ['économie : ', { a: CINE.a * CINE.later - (CINE.b * CINE.later + CINE.card) }, ' €'],
      help: `Calcule le prix de ${CINE.later} places avec chaque tarif, puis la différence.`,
      ok: `${CINE.a * CINE.later} − ${CINE.b * CINE.later + CINE.card} = ${CINE.a * CINE.later - (CINE.b * CINE.later + CINE.card)} €`,
    },
  ],
};

// —— the warm-up ——
const PATHS = {
  oppose: { title: 'L’opposé d’une expression', path: '/courses/college/3e/nombres_calculs/oppose-d-une-expression' },
  prouver: {
    title: 'Prouver avec des lettres',
    path: '/courses/college/3e/nombres_calculs/prouver-avec-le-calcul-litteral',
  },
};
export const SKILLS = {
  tester: {
    name: 'Tester une égalité',
    recall:
      'On remplace la lettre par le nombre dans les deux membres : l’égalité est vraie s’ils donnent le même résultat.',
    ex: '$3x + 2 = 14$ est vraie pour $x = 4$ : $3 \\times 4 + 2 = 14$.',
    lesson: PATHS.prouver,
    more: [
      {
        q: '$2x + 1 = 9$ pour $x = 4$ ?',
        o: ['vraie', 'pas vraie', 'on ne sait pas'],
        a: 0,
        why: '$2 \\times 4 + 1 = 9$.',
      },
      {
        q: '$5x = 20$ pour $x = 5$ ?',
        o: ['pas vraie', 'vraie', 'on ne sait pas'],
        a: 0,
        why: '$5 \\times 5 = 25$, pas 20.',
      },
      { q: '$x + 7 = 7$ pour $x = 0$ ?', o: ['vraie', 'pas vraie', 'on ne sait pas'], a: 0, why: '$0 + 7 = 7$.' },
    ],
  },
  developper: {
    name: 'Développer',
    recall: 'Le facteur devant la parenthèse multiplie CHAQUE terme de la parenthèse.',
    ex: '$4(x + 3) = 4x + 12$ ; $2(x - 5) = 2x - 10$.',
    lesson: PATHS.oppose,
    more: [
      { q: '$3(x + 2)$', o: ['$3x + 6$', '$3x + 2$', '$x + 6$'], a: 0, why: 'Le 3 multiplie $x$ et 2.' },
      { q: '$5(x - 1)$', o: ['$5x - 5$', '$5x - 1$', '$x - 5$'], a: 0, why: 'Le 5 multiplie $x$ et 1.' },
      {
        q: '$2(3x + 4)$',
        o: ['$6x + 8$', '$6x + 4$', '$5x + 6$'],
        a: 0,
        why: '$2 \\times 3x = 6x$ et $2 \\times 4 = 8$.',
      },
    ],
  },
  reduire: {
    name: 'Réduire',
    recall: 'On regroupe les termes en $x$ entre eux, signe compris, et les nombres entre eux.',
    ex: '$7x - 3x = 4x$ ; $2x + 5 + 3x = 5x + 5$.',
    lesson: PATHS.oppose,
    more: [
      { q: '$6x - 2x$', o: ['$4x$', '$8x$', '$4$'], a: 0, why: 'Six $x$ moins deux $x$.' },
      { q: '$x + x$', o: ['$2x$', '$x^2$', '$2$'], a: 0, why: 'Un $x$ et encore un $x$.' },
      { q: '$3x + 4 - x$', o: ['$2x + 4$', '$4x + 4$', '$6x$'], a: 0, why: 'Les $x$ ensemble : $3x - x = 2x$.' },
    ],
  },
};
const QUESTIONS = [
  {
    skill: 'tester',
    q: '$4x + 1 = 13$ pour $x = 3$ ?',
    o: ['vraie', 'pas vraie', 'on ne sait pas'],
    a: 0,
    why: '$4 \\times 3 + 1 = 13$ : les deux membres sont égaux.',
  },
  {
    skill: 'tester',
    q: '$2x + 3 = 10$ pour $x = 4$ ?',
    o: ['pas vraie', 'vraie', 'on ne sait pas'],
    a: 0,
    why: '$2 \\times 4 + 3 = 11$, pas 10.',
  },
  {
    skill: 'developper',
    q: '$2(x + 6)$',
    o: ['$2x + 12$', '$2x + 6$', '$x + 12$'],
    a: 0,
    why: 'Le 2 multiplie chaque terme : $2 \\times x$ et $2 \\times 6$.',
  },
  {
    skill: 'developper',
    q: '$4(x - 3)$',
    o: ['$4x - 12$', '$4x - 3$', '$x - 12$'],
    a: 0,
    why: '$4 \\times x$ et $4 \\times 3$.',
  },
  { skill: 'reduire', q: '$5x - 2x$', o: ['$3x$', '$7x$', '$3$'], a: 0, why: 'Cinq $x$ moins deux $x$ : trois $x$.' },
  {
    skill: 'reduire',
    q: '$4x + 9 - x$',
    o: ['$3x + 9$', '$5x + 9$', '$12x$'],
    a: 0,
    why: 'On regroupe les $x$ : $4x - x = 3x$.',
  },
];
// after a wrong board the island says what is wrong with HIS choice, one sentence per answer (`null`: the right
// one) — never the right answer (owner, 2026-12-02)
const NO = [
  [
    null,
    'Calcule le membre de gauche pour $x = 3$, puis compare-le avec 13.',
    'On peut le savoir : remplace $x$ par 3 et calcule.',
  ],
  [
    null,
    'Calcule le membre de gauche pour $x = 4$ : obtiens-tu vraiment 10 ?',
    'On peut le savoir : remplace $x$ par 4 et calcule.',
  ],
  [
    null,
    'Dans ton choix, le 2 n’a multiplié que $x$ : il multiplie chaque terme de la parenthèse.',
    'Dans ton choix, le 2 n’a multiplié que le 6 : il multiplie chaque terme de la parenthèse.',
  ],
  [
    null,
    'Dans ton choix, le 4 n’a multiplié que $x$ : il multiplie chaque terme de la parenthèse.',
    'Dans ton choix, le 4 n’a multiplié que le 3 : il multiplie chaque terme de la parenthèse.',
  ],
  [
    null,
    'Tu as ajouté les $x$ : le signe entre eux est un moins.',
    'Les $x$ ne disparaissent pas : des $x$ moins des $x$, ce sont encore des $x$.',
  ],
  [
    null,
    'Tu as ajouté le dernier $x$ : il est précédé d’un moins.',
    '9 n’a pas de $x$ : il ne se regroupe pas avec les $x$.',
  ],
];
export const QUIZ = QUESTIONS.map((q, k) => ({ ...q, no: NO[k] }));
const AWA = stationOf(STATIONS.awa);
const LINA = stationOf(STATIONS.lina);

export const YARD = {
  title: 'Mettre un problème en équation',
  tagline: 'du problème à la solution',
  world: 'L’île aux énigmes',
  hello:
    'Bienvenue sur l’île aux énigmes. Avance avec *→*, saute avec *↑* : les habitants ont des problèmes, et la mer coupe le chemin.',
  // between two steps, Coco the parrot throws the answers of a quick question at Zéro (the runs' own waves)
  volley: {
    gen: runOf(GENERATORS, [
      ['resoudre', { key: K.resoudre }],
      ['verifier', { key: K.verifier }],
      ['deuxCotes', { key: K.resoudre }],
    ]),
  },
  method: 'La méthode : choisir l’inconnue, écrire l’équation, le même geste des deux côtés, vérifier, répondre.',
  next: {
    title: 'Résoudre une équation produit nul',
    path: '/courses/college/3e/nombres_calculs/equation-produit-nul',
  },
  goals: [
    'nommer l’inconnue et écrire l’équation d’un problème',
    'résoudre une équation en faisant la même opération des deux côtés',
    'vérifier la solution et répondre par une phrase',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’embarcadère',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides sur ce que tu sais déjà : tester une égalité, développer, réduire.',
      bravo: 'Les outils sont là. Plus loin, les habitants t’attendent.',
      // played ON the island: three boards hang over the path, he jumps to hit the one that carries the answer
      quiz: {
        intro:
          'Six questions sur ta route : avance avec *→*, et saute sous la bonne réponse pour la toucher. La barrière ne s’ouvre qu’avec elle.',
        items: QUIZ,
        skills: SKILLS,
      },
    },
    {
      id: 'k1',
      name: 'Le marché d’Awa',
      icon: '🗝',
      module: 1,
      key: {
        id: K.traduire,
        name: 'la clé de l’inconnue',
        rule: '$x$ = le nombre que l’on cherche\nl’équation : deux quantités égales',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'On choisit l’inconnue : on appelle $x$ le nombre que l’on cherche, et on dit ce qu’il mesure. Puis on traduit l’énoncé par une égalité entre deux quantités.',
          ],
          ['Vocabulaire', 'Cette égalité est une *équation* ; les deux côtés du signe $=$ sont ses *membres*.'],
        ],
        example: `${AWA.who} : $x$ est ${AWA.xName}. « ${AWA.eq.Lx} paniers et ${AWA.eq.Lc} kg pèsent autant que ${AWA.eq.Rx} panier et ${AWA.eq.Rc} kg » s’écrit ${eqT(AWA.eq.Lx, AWA.eq.Lc, AWA.eq.Rx, AWA.eq.Rc)}.`,
      },
      bravo: 'Tu as nommé l’inconnue, puis posé chaque donnée à sa place : l’équation s’est écrite toute seule.',
      station: STATIONS.awa,
    },
    {
      id: 'k2',
      name: 'La pirogue de Malo',
      icon: '🗝',
      module: 2,
      key: {
        id: K.resoudre,
        name: 'la clé de la balance',
        rule: 'la même opération\nsur les deux membres',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'On fait la même opération sur les deux membres : on regroupe les $x$ d’un côté, les nombres de l’autre, puis on divise par le nombre de $x$.',
          ],
          ['Vocabulaire', 'La valeur de $x$ qui rend l’égalité vraie est la *solution* de l’équation.'],
        ],
        example: `${eqT(...MALO_EQ)} : on retire $${V.lin(MALO.eq.Rx, 0)}$ des deux membres, $${V.lin(MALO.eq.Lx - MALO.eq.Rx, 0)} = ${MALO.eq.Rc - MALO.eq.Lc}$ ; on divise par ${MALO.eq.Lx - MALO.eq.Rx}, $x = ${MALO.x}$.`,
      },
      bravo:
        'Ce qui se paie à chaque traversée multiplie $x$ ; la carte, une seule fois. Puis le même geste des deux côtés.',
      station: STATIONS.malo,
    },
    {
      id: 'k3',
      name: 'La pêche de Lina',
      icon: '🗝',
      module: 3,
      key: {
        id: K.verifier,
        name: 'la clé du contrôle',
        rule: 'on teste la valeur dans les deux membres\non répond par une phrase',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'On vérifie : on remplace $x$ par la valeur trouvée dans chaque membre, les deux résultats doivent être égaux. Puis on répond à la question par une phrase.',
          ],
        ],
        example: `${eqT(LINA.eq.Lx, LINA.eq.Lc, LINA.eq.Rx, LINA.eq.Rc)} donne $x = ${LINA.x}$. Vérification : $${LINA.eq.Lx} \\times ${LINA.x} + ${LINA.eq.Lc} = ${LINA.value}$ et $${LINA.eq.Rx} \\times ${LINA.x} + ${LINA.eq.Rc} = ${LINA.value}$. ${LINA.answer}`,
      },
      bravo: 'Une valeur trouvée se vérifie dans l’énoncé, puis on répond à la question posée.',
      station: STATIONS.lina,
    },
    {
      id: 'carnet',
      name: 'Le carnet du détective',
      icon: '✍️',
      text: 'Ce que le pont ne peut pas montrer — une soustraction, une parenthèse — s’écrit.',
      bravo: 'Sur le pont ou sur ta copie, c’est la même règle : la même opération sur les deux membres.',
      rounds: [
        () => written(WRITTEN.traduire),
        () => written(WRITTEN.etapes),
        () => written(WRITTEN.resoudre),
        () => written(WRITTEN.parentheses),
        () => written(WRITTEN.verifier),
        () =>
          sorter({
            intro: 'La valeur trouvée a-t-elle un sens dans le problème ? Range chaque carte.',
            lineText: 'une valeur, un contexte',
            bins: [
              { id: 'y', label: 'convient au problème' },
              { id: 'n', label: 'ne convient pas' },
            ],
            cards: [
              { t: '$x = 8$\nun nombre d’entrées', bin: 'y', why: 'Huit entrées : un nombre entier, tout va bien.' },
              { t: '$x = 3{,}5$\nun nombre de cars', bin: 'n', why: 'On ne loue pas un demi-car.' },
              { t: '$x = 12{,}5$\nun prix en euros', bin: 'y', why: '12,50 € est un prix possible.' },
              { t: '$x = -2$\nune longueur en mètres', bin: 'n', why: 'Une longueur n’est jamais négative.' },
              { t: '$x = -4$\nune température en °C', bin: 'y', why: 'Il peut faire −4 °C.' },
              { t: '$x = 2{,}5$\nun nombre d’élèves', bin: 'n', why: 'Un nombre d’élèves est entier.' },
            ],
            bravo: 'La même valeur peut convenir à un problème et pas à un autre : on relit la question.',
          }),
      ],
    },
    {
      id: 'brevet',
      name: 'Le phare : défi brevet',
      icon: '🎓',
      module: 5,
      place: 'lighthouse',
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'L’équation, sa solution, la vérification, la réponse : les quatre temps.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'Le coffre : la fiche',
      icon: '📄',
      module: 4,
      place: 'chest',
      text: 'Ta page de révision : les règles, un exemple, les pièges.',
      bravo: 'Tout est dans le coffre : la fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche({
            rules: [
              {
                rule: 'Soit $x$ le nombre cherché',
                name: 'choisir l’inconnue',
                ex: `$x$ : ${MALO.xName}`,
              },
              { rule: 'quantité 1 = quantité 2', name: 'écrire l’équation', ex: eqT(...MALO_EQ) },
              {
                rule: 'la même opération des deux côtés',
                name: 'résoudre',
                ex: `$${V.lin(MALO.eq.Lx - MALO.eq.Rx, 0)} = ${MALO.eq.Rc}$, donc $x = ${MALO.x}$`,
              },
              {
                rule: 'tester, puis une phrase',
                name: 'vérifier et répondre',
                ex: `${MALO.value} € des deux côtés : pour ${MALO.x} traversées`,
              },
            ],
            example: [
              `$${W3.k}(x - ${-W3.in}) = x + ${W3.d}$`,
              eqT(...W3_EQ),
              `$${V.lin(W3.k - W3.c, 0)} = ${W3.d - W3.k * W3.in}$`,
              `$x = ${W3_X}$`,
            ],
            traps: [
              'Oublier les parenthèses quand toute une somme est multipliée.',
              'Changer un seul membre : l’égalité n’est plus vraie.',
              'S’arrêter à la valeur de x sans répondre à la question.',
            ],
            words: [
              ['inconnue', 'le nombre que l’on cherche, appelé x'],
              ['équation', 'une égalité où figure l’inconnue'],
              ['solution', 'la valeur de x qui rend l’égalité vraie'],
              ['membre', 'ce qui est écrit d’un côté du signe ='],
            ],
          }),
      ],
    },
  ],
};
