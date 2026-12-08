/**
 * Lesson 4 of « Fonctions linéaires et affines » (3e) — « Choisir une fonction pour résoudre un problème », played in
 * « Le monde réglable » (`tunable-world`) as ONE story, « En route pour la fête » (`world/places.js`): two taxis, then
 * Léa's kitchen. This file is the lesson's YARD: what the platform reads of any lesson (its keys and their rules, the
 * warm-up questions, the written answers, the brevet challenge, the fiche). Every number the student reads or must
 * find is COMPUTED here from the tariff it belongs to (`world/yard.test.js` checks it independently).
 * Learning points: P1 a quantity written as a function of another by a formula (🗝 formule); P2 two affine situations
 * compared, on a graph or by an equation (🗝 comparer); P3 a problem solved by choosing between the table, the graph
 * and the calculation (🗝 choisir).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { formule: 'formule', comparer: 'comparer', choisir: 'choisir' };

// —— the tariffs of the story: DATA only (`a` per unit, `b` once) ——
/** The blue taxi: 5 € when he gets in, then 2 € a kilometre. */
export const BLEU = { a: 2, b: 5 };
/** The green taxi: 3 € a kilometre, nothing else. */
export const VERT = { a: 3, b: 0 };
/** Léa's scale: the bowl weighs 250 g, a ladle of flour 30 g. */
export const BOL = { a: 30, b: 250 };
const at = ({ a, b }, x) => a * x + b;
/** Where two tariffs cost the same. */
const meet = (p, q) => (q.b - p.b) / (p.a - q.a);
const TAXIS_MEET = meet(BLEU, VERT);

/** A table of values as KaTeX. */
const tableTex = (name, xs, ys) =>
  `$\\begin{array}{|c|${'c|'.repeat(xs.length)}}\\hline x & ${xs.join(' & ')} \\\\ \\hline ${name}(x) & ${ys.join(
    ' & ',
  )} \\\\ \\hline\\end{array}$`;

// —— the written answers ——
/** P1: a bike rental — 6 € for the helmet, then 4 € an hour. */
export const W1 = { a: 4, b: 6, x: 5 };
/** P2: a laser game — A: 9 € a game; B: a 35 € card, then 4 € a game. */
export const W2 = { A: { a: 9, b: 0 }, B: { a: 4, b: 35 }, x: 10 };
/** P3: a rain tank — 300 L in it already, the gutter adds 45 L a minute. */
export const W3 = { a: 45, b: 300, xs: [0, 2, 4, 6, 8], read: 6, target: 930 };
const W2_MEET = meet(W2.A, W2.B);
const W3_X = (W3.target - W3.b) / W3.a;

export const WRITTEN = {
  formule: {
    intro: 'Sans le taxi, comme sur ta copie : une phrase à écrire avec $x$.',
    prompt: `Un loueur de vélos demande $${W1.b}$ € pour le casque, puis $${W1.a}$ € par heure. On note $p(x)$ le prix, en euros, pour $x$ heures. Écris $p(x)$, puis calcule le prix pour $${W1.x}$ heures.`,
    template: ['p(x) = ', { a: W1.a }, 'x + ', { a: W1.b }, ' ; prix demandé : ', { a: at(W1, W1.x) }, ' €'],
    help: 'Ce qui est payé une seule fois est le nombre seul ; ce qui est payé à chaque heure multiplie $x$.',
    bravo: `$p(x) = ${W1.a}x + ${W1.b}$ et $p(${W1.x}) = ${W1.a} \\times ${W1.x} + ${W1.b} = ${at(W1, W1.x)}$ : $${at(W1, W1.x)}$ € pour $${W1.x}$ heures.`,
    lineText: 'le loueur de vélos',
    evidence: numbersOf(K.formule, [W1.a, W1.b, at(W1, W1.x)]),
  },
  comparer: {
    intro: 'Deux formules, une équation.',
    prompt: `Au laser game, la formule A coûte $${W2.A.a}$ € la partie. La formule B coûte $${W2.B.b}$ € de carte, puis $${W2.B.a}$ € la partie. Pour combien de parties paie-t-on le même prix ? Et combien coûte la formule B pour $${W2.x}$ parties ?`,
    template: ['même prix pour ', { a: W2_MEET }, ' parties ; prix de la formule B : ', { a: at(W2.B, W2.x) }, ' €'],
    help: `Écris les deux prix avec $x$, le nombre de parties : $${W2.A.a}x$ et $${W2.B.a}x + ${W2.B.b}$. Ils sont égaux quand $${W2.A.a}x = ${W2.B.a}x + ${W2.B.b}$.`,
    bravo: `$${W2.A.a}x = ${W2.B.a}x + ${W2.B.b}$ donne $${W2.A.a - W2.B.a}x = ${W2.B.b}$, donc $x = ${W2_MEET}$. Pour $${W2.x}$ parties : $${at(W2.A, W2.x)}$ € avec A, $${at(W2.B, W2.x)}$ € avec B.`,
    lineText: 'le laser game',
    evidence: numbersOf(K.comparer, [W2_MEET, at(W2.B, W2.x)]),
  },
  choisir: {
    intro: 'Le tableau quand la valeur y est, le calcul quand elle n’y est pas.',
    prompt: `Une cuve contient déjà $${W3.b}$ L d’eau de pluie ; la gouttière ajoute $${W3.a}$ L par minute. Le volume, en litres, au bout de $x$ minutes est $v(x) = ${W3.a}x + ${W3.b}$. ${tableTex(
      'v',
      W3.xs,
      W3.xs.map((x) => at(W3, x)),
    )} Quel est le volume au bout de $${W3.read}$ min ? Au bout de combien de minutes la cuve contient-elle $${W3.target}$ L ?`,
    template: ['volume lu dans le tableau : ', { a: at(W3, W3.read) }, ' L ; durée calculée : ', { a: W3_X }, ' min'],
    help: `La première réponse se lit dans le tableau. La seconde n’y est pas : résous $${W3.a}x + ${W3.b} = ${W3.target}$.`,
    bravo: `Dans le tableau, $v(${W3.read}) = ${at(W3, W3.read)}$. Par le calcul : $${W3.a}x = ${W3.target - W3.b}$, donc $x = ${W3_X}$.`,
    lineText: 'la cuve d’eau de pluie',
    evidence: numbersOf(K.choisir, [at(W3, W3.read), W3_X]),
  },
};

// —— the exam sheet: a climbing club and its two formulas ——
export const CLUB = { A: { a: 7, b: 0 }, B: { a: 3, b: 20 }, budget: 62 };
const CLUB_MEET = meet(CLUB.A, CLUB.B);
const CLUB_X = (CLUB.budget - CLUB.B.b) / CLUB.B.a;
export const BREVET = {
  title: 'Le club d’escalade',
  statement: `Un club d’escalade propose deux formules. Formule A : $${CLUB.A.a}$ € l’entrée. Formule B : une carte à $${CLUB.B.b}$ €, puis $${CLUB.B.a}$ € l’entrée. On note $x$ le nombre d’entrées dans l’année.`,
  parts: [
    {
      key: K.formule,
      q: 'Écris le prix $B(x)$, en euros, de $x$ entrées avec la formule B.',
      template: ['B(x) = ', { a: CLUB.B.a }, 'x + ', { a: CLUB.B.b }],
      help: 'La carte se paie une seule fois ; chaque entrée se paie à chaque fois.',
      ok: `$B(x) = ${CLUB.B.a}x + ${CLUB.B.b}$ ; et $A(x) = ${CLUB.A.a}x$.`,
      evidence: numbersOf(K.formule, [CLUB.B.a, CLUB.B.b]),
    },
    {
      key: K.comparer,
      q: 'Pour quel nombre d’entrées les deux formules coûtent-elles le même prix, et quel est ce prix ?',
      template: ['pour ', { a: CLUB_MEET }, ' entrées, les deux formules coûtent ', { a: at(CLUB.A, CLUB_MEET) }, ' €'],
      help: `Résous $${CLUB.A.a}x = ${CLUB.B.a}x + ${CLUB.B.b}$.`,
      ok: `$${CLUB.A.a - CLUB.B.a}x = ${CLUB.B.b}$, donc $x = ${CLUB_MEET}$ : $${at(CLUB.A, CLUB_MEET)}$ € des deux côtés. Au-delà, la formule B est la moins chère.`,
      evidence: numbersOf(K.comparer, [CLUB_MEET, at(CLUB.A, CLUB_MEET)]),
    },
    {
      key: K.choisir,
      q: `Mia a $${CLUB.budget}$ € pour l’année et choisit la formule B. Combien d’entrées peut-elle payer ?`,
      template: ['Mia peut payer ', { a: CLUB_X }, ' entrées'],
      help: `Par le calcul : résous $${CLUB.B.a}x + ${CLUB.B.b} = ${CLUB.budget}$.`,
      ok: `$${CLUB.B.a}x = ${CLUB.budget - CLUB.B.b}$, donc $x = ${CLUB_X}$ : Mia peut payer $${CLUB_X}$ entrées.`,
      evidence: numbersOf(K.choisir, [CLUB_X]),
    },
  ],
};

// —— the warm-up road ——
const BASE = '/courses/college/3e/organisation_gestion_donnees_fonctions';
const PATHS = {
  notion: { title: 'Qu’est-ce qu’une fonction ? Image et antécédent', path: `${BASE}/notion-de-fonction` },
  lire: { title: 'Lire une fonction dans un tableau ou sur une courbe', path: `${BASE}/lire-une-fonction` },
  antecedent: { title: 'Trouver un antécédent par le calcul', path: `${BASE}/antecedent-par-le-calcul` },
};
export const SKILLS = {
  image: {
    name: 'L’image d’un nombre',
    recall: 'L’image de $a$ par $f$, c’est $f(a)$ : on remplace $x$ par $a$, puis on calcule.',
    ex: 'Avec $f(x) = 3x + 4$ : $f(5) = 3 \\times 5 + 4 = 19$.',
    lesson: PATHS.notion,
    more: [
      { q: '$g(x) = 4x + 1$ : $g(3)$', o: ['$13$', '$16$', '$8$'], a: 0, why: '$4 \\times 3 + 1$.' },
      { q: '$h(x) = 6x$ : $h(7)$', o: ['$42$', '$13$', '$67$'], a: 0, why: '$6 \\times 7$.' },
      { q: '$k(x) = 2x + 10$ : $k(0)$', o: ['$10$', '$12$', '$0$'], a: 0, why: '$2 \\times 0 + 10$.' },
    ],
  },
  antecedent: {
    name: 'Trouver un antécédent',
    recall: 'L’antécédent de $c$ par $f$ est le nombre $x$ tel que $f(x) = c$ : on résout l’équation.',
    ex: '$3x + 4 = 19$ : $3x = 15$, donc $x = 5$.',
    lesson: PATHS.antecedent,
    more: [
      { q: '$2x + 6 = 20$', o: ['$x = 7$', '$x = 13$', '$x = 10$'], a: 0, why: '$2x = 14$, puis on divise par $2$.' },
      { q: '$5x = 45$', o: ['$x = 9$', '$x = 40$', '$x = 225$'], a: 0, why: '$45 \\div 5$.' },
      {
        q: '$4x + 3 = 31$',
        o: ['$x = 7$', '$x = 28$', '$x = 8{,}5$'],
        a: 0,
        why: '$4x = 28$, puis on divise par $4$.',
      },
    ],
  },
  tableau: {
    name: 'Lire un tableau de valeurs',
    recall: 'Dans un tableau de valeurs, l’image d’un nombre de la première ligne est écrite juste en dessous.',
    ex: 'Si le tableau donne $2$ au-dessus de $11$, alors $f(2) = 11$.',
    lesson: PATHS.lire,
    more: [
      {
        q: `${tableTex('f', [1, 2, 3], [7, 9, 11])} $f(3)$ vaut…`,
        o: ['$11$', '$3$', '$9$'],
        a: 0,
        why: 'Sous $3$, on lit $11$.',
      },
      {
        q: `${tableTex('g', [0, 5, 10], [4, 14, 24])} L’antécédent de $14$ est…`,
        o: ['$5$', '$14$', '$24$'],
        a: 0,
        why: '$14$ est écrit sous $5$.',
      },
    ],
  },
};
const QUESTIONS = [
  {
    skill: 'image',
    q: 'Avec $f(x) = 2x + 5$, l’image de $4$ est…',
    o: ['$13$', '$18$', '$11$'],
    a: 0,
    why: '$f(4) = 2 \\times 4 + 5 = 8 + 5$.',
  },
  {
    skill: 'image',
    q: 'Avec $g(x) = 3x$, $g(6)$ vaut…',
    o: ['$18$', '$9$', '$36$'],
    a: 0,
    why: '$3x$ veut dire $3 \\times x$ : $3 \\times 6$.',
  },
  {
    skill: 'antecedent',
    q: 'La solution de $2x + 5 = 21$ est…',
    o: ['$x = 8$', '$x = 13$', '$x = 16$'],
    a: 0,
    why: 'On retire $5$ aux deux membres : $2x = 16$ ; on divise par $2$.',
  },
  {
    skill: 'antecedent',
    q: 'L’antécédent de $24$ par $g : x \\mapsto 3x$ est…',
    o: ['$8$', '$72$', '$21$'],
    a: 0,
    why: 'On cherche $x$ tel que $3x = 24$ : $24 \\div 3$.',
  },
  {
    skill: 'tableau',
    q: `${tableTex('h', [0, 2, 4, 6], [5, 9, 13, 17])} L’image de $4$ par $h$ est…`,
    o: ['$13$', '$2$', '$9$'],
    a: 0,
    why: 'On cherche $4$ dans la première ligne : dessous, on lit $13$.',
  },
  {
    skill: 'tableau',
    q: `${tableTex('h', [0, 2, 4, 6], [5, 9, 13, 17])} L’antécédent de $17$ par $h$ est…`,
    o: ['$6$', '$17$', '$4$'],
    a: 0,
    why: 'On cherche $17$ dans la seconde ligne : au-dessus, on lit $6$.',
  },
];
const NO = [
  [
    null,
    'Tu as ajouté $5$ avant de multiplier : dans $2x + 5$, on multiplie $x$ d’abord.',
    'Regarde bien : $2x$ veut dire $2 \\times x$, pas $2 + x$.',
  ],
  [
    null,
    'Tu as ajouté $3$ et $6$ : entre $3$ et $x$, il y a une multiplication.',
    'Tu as multiplié $6$ par lui-même : c’est $3$ qui multiplie $x$.',
  ],
  [
    null,
    'Après avoir retiré $5$, il reste encore à diviser par $2$.',
    'Calcule $2 \\times 16 + 5$ : retrouves-tu $21$ ?',
  ],
  [
    null,
    'Tu as calculé l’image de $24$ : ici $24$ est ce qui sort de la machine.',
    'La machine multiplie par $3$ : pour revenir en arrière, on ne soustrait pas.',
  ],
  [
    null,
    'Tu as lu au-dessus : l’image s’écrit en dessous du nombre.',
    'Vérifie la colonne : es-tu bien sous le nombre $4$ ?',
  ],
  [
    null,
    'C’est le nombre donné : l’antécédent est écrit au-dessus de lui.',
    'Vérifie la colonne : es-tu bien au-dessus de $17$ ?',
  ],
];
export const QUIZ = QUESTIONS.map((q, k) => ({ ...q, no: NO[k] }));

export const YARD = {
  title: 'Choisir une fonction pour résoudre un problème',
  tagline: 'une formule, deux tarifs, trois outils',
  world: 'En route pour la fête',
  hello:
    'Léa t’attend pour préparer le gâteau de la fête. En route : deux taxis, deux tarifs. Regarde bien les compteurs.',
  method:
    'La méthode : j’écris la grandeur avec $x$ (ce qui est fixe, ce qui dépend de $x$) ; pour comparer, je regarde quelle droite est en dessous ou je résous $f(x) = g(x)$ ; je choisis le tableau, le graphique ou le calcul selon la question.',
  goals: [
    'écrire une grandeur en fonction d’une autre par une formule',
    'comparer deux tarifs par un graphique ou par une équation',
    'choisir entre le tableau, le graphique et le calcul',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : une image, un antécédent, un tableau.',
      bravo: 'Tout est prêt. Le taxi bleu t’attend.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le taxi bleu',
      icon: '🗝',
      module: 1,
      key: {
        id: K.formule,
        name: 'la clé de la formule',
        rule: 'ce qui est fixe : le nombre seul\nce qui se répète à chaque unité : le nombre devant $x$',
      },
      // stated after the place, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'On repère ce qui est payé *une seule fois* et ce qui est payé *à chaque kilomètre*. Avec $x$ le nombre de kilomètres, le prix s’écrit $f(x) = a \\times x + b$.',
          ],
          [
            'Vocabulaire',
            'On dit que la fonction $f$ *modélise* la situation : sa formule remplace toutes les phrases du tarif.',
          ],
        ],
        example: `Le taxi bleu : $${BLEU.b}$ € en montant, puis $${BLEU.a}$ € par kilomètre. $f(x) = ${BLEU.a}x + ${BLEU.b}$, et $f(8) = ${BLEU.a} \\times 8 + ${BLEU.b} = ${at(BLEU, 8)}$.`,
      },
      bravo: `$f(x) = ${BLEU.a}x + ${BLEU.b}$ : la prise en charge une fois, le prix du kilomètre autant de fois qu’il y a de kilomètres.`,
    },
    {
      id: 'k2',
      name: 'Quel taxi choisir ?',
      icon: '🗝',
      module: 2,
      key: {
        id: K.comparer,
        name: 'la clé de la comparaison',
        rule: 'la droite la plus basse : le tarif le moins cher\nmême prix : $f(x) = g(x)$',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Pour comparer deux tarifs $f$ et $g$ : sur le graphique, la droite la plus *basse* est le tarif le moins cher, et les droites se croisent là où les deux prix sont égaux. Par le calcul, on résout l’équation $f(x) = g(x)$.',
          ],
        ],
        example: `$${BLEU.a}x + ${BLEU.b} = ${VERT.a}x$ donne $x = ${TAXIS_MEET}$ : pour $${TAXIS_MEET}$ km, les deux taxis coûtent $${at(VERT, TAXIS_MEET)}$ €. Avant, le taxi vert est le moins cher ; après, c’est le taxi bleu.`,
      },
      bravo: `Avant $${TAXIS_MEET}$ km, la droite du taxi vert est en dessous ; après, c’est celle du taxi bleu.`,
    },
    {
      id: 'k3',
      name: 'La cuisine de Léa',
      icon: '🗝',
      module: 3,
      key: {
        id: K.choisir,
        name: 'la clé du bon outil',
        rule: 'le tableau : la valeur y est déjà\nle graphique : l’allure, une valeur approchée\nle calcul : la valeur exacte',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Le *tableau* répond vite quand la valeur y figure. Le *graphique* montre l’allure et donne une valeur approchée. Le *calcul* donne la valeur exacte, même loin du tableau.',
          ],
        ],
        example: `La balance affiche $p(x) = ${BOL.a}x + ${BOL.b}$ avec $x$ louches. Pour lire $${at(BOL, 12)}$ g, on résout $${BOL.a}x + ${BOL.b} = ${at(BOL, 12)}$ : $${BOL.a}x = ${at(BOL, 12) - BOL.b}$, donc $x = 12$.`,
      },
      bravo: 'Le tableau quand la valeur y est, le graphique pour voir, le calcul pour être sûr.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Dans le taxi ou sur ta copie : une formule, une comparaison, le bon outil.',
      rounds: [() => written(WRITTEN.formule), () => written(WRITTEN.comparer), () => written(WRITTEN.choisir)],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'La formule, l’équation des deux tarifs, la réponse par le calcul : les trois clés.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les méthodes, un exemple, les pièges.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche({
            rules: [
              {
                rule: 'fixe : le nombre seul ; à chaque unité : devant $x$',
                name: 'écrire la formule',
                ex: `$f(x) = ${BLEU.a}x + ${BLEU.b}$`,
              },
              {
                rule: 'la droite la plus basse ; $f(x) = g(x)$',
                name: 'comparer deux tarifs',
                ex: `$${BLEU.a}x + ${BLEU.b} = ${VERT.a}x$ pour $x = ${TAXIS_MEET}$`,
              },
              {
                rule: 'tableau, graphique ou calcul',
                name: 'choisir son outil',
                ex: `$${BOL.a}x + ${BOL.b} = ${at(BOL, 12)}$ : $x = 12$`,
              },
            ],
            example: [
              `$B(x) = ${CLUB.B.a}x + ${CLUB.B.b}$ et $A(x) = ${CLUB.A.a}x$`,
              `même prix pour $x = ${CLUB_MEET}$ : $${at(CLUB.A, CLUB_MEET)}$ €`,
              `$${CLUB.B.a}x + ${CLUB.B.b} = ${CLUB.budget}$ : $x = ${CLUB_X}$`,
            ],
            traps: [
              'Multiplier la prise en charge par $x$ : elle ne se paie qu’une fois.',
              'Croire qu’un tarif est toujours le moins cher : cela dépend de $x$.',
              'Lire une valeur exacte sur un graphique : il ne donne qu’une valeur approchée.',
              'Oublier l’unité dans la phrase de réponse.',
            ],
            words: [
              ['modéliser', 'remplacer une situation par une fonction et sa formule'],
              ['fonction affine', 'une fonction de la forme $x \\mapsto ax + b$'],
              ['fonction linéaire', 'une fonction de la forme $x \\mapsto ax$ : une situation de proportionnalité'],
            ],
          }),
      ],
    },
  ],
};
