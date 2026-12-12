/**
 * Lesson 3 of « Statistiques et probabilités » (3e) — « Calculer une probabilité en comptant les issues ». The lesson
 * PLAYS in its own flat world « Le samedi des jeux » (`games-saturday`, on kit2d) from `world/story.js`: a die's
 * stickers in a woodwork workshop, letter tiles on a rack at the médiathèque, a 20-faced die's ring in a role-play room.
 * This file is the lesson's YARD: what the platform reads of any lesson beside its game (its keys and their rules, the
 * warm-up questions, the written answers, the brevet challenge, the fiche). Every number the student reads or must
 * find is COMPUTED here from the experiment it belongs to. No money, no bet: a die, a bag of tiles are experiments.
 * Learning points: P1 listing the outcomes and telling whether they are equally likely (🗝 issues); P2 a probability
 * by counting (🗝 compter); P3 the probability of the contrary event (🗝 contraire).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { issues: 'issues', compter: 'compter', contraire: 'contraire' };

/** French typography outside the formulas: U+00A0 before « : » and inside « », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) =>
      i % 2
        ? p
        : p
            .replace(/ :/g, ' :')
            .replace(/ ([;?!])/g, ' $1')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
/** Every sentence of a piece of content, typeset (functions and numbers are left as they are). */
const typeset = (v) =>
  typeof v === 'string'
    ? fr(v)
    : Array.isArray(v)
      ? v.map(typeset)
      : v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype
        ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, typeset(w)]))
        : v;

// —— what an experiment gives ——
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const sum = (s) => s.reduce((t, v) => t + v, 0);
/** A fraction as it is written in a sentence. */
const fracOf = (a, n) => `$\\dfrac{${a}}{${n}}$`;
/** Its irreducible writing. */
const shortOf = (a, n) => fracOf(a / gcd(a, n), n / gcd(a, n));
/** The animals of a die, as they are named. */
export const ANIMALS = ['lapin', 'tortue', 'renard'];

// —— the experiments of the story: DATA only ——
/** The die of the first lesson window: six faces, three rabbits, two tortoises, one fox. */
export const DE = [3, 2, 1];
/** The bag of the second lesson window: the tiles of a word, a consonant makes him play again. */
export const SAC = 'MEDIATHEQUE';
/** The bridge of the third lesson window: a 20-faced die, at least 7 to cross. */
export const PONT = { faces: 20, need: 7 };

// —— the written answers ——
/** P1: a balanced die; the multiples of 3. */
export const W1 = { faces: 6, multiple: 3 };
/** P2: an urn of balls that feel the same: red, green, blue. */
export const W2 = { balls: [5, 4, 3], pick: 1 };
/** P3: a class; the students who come by bike. */
export const W3 = { total: 25, bike: 7 };

const w1 = Array.from({ length: W1.faces }, (_, i) => i + 1).filter((v) => v % W1.multiple === 0);
const w2 = sum(W2.balls);
export const WRITTEN = typeset({
  issues: {
    intro: 'Sans le dé de l’atelier, comme sur ta copie : une expérience est décrite, à toi de lister ses issues.',
    prompt: `On lance un dé équilibré dont les $${W1.faces}$ faces sont numérotées de $1$ à $${W1.faces}$, et on lit le nombre obtenu. Combien d’issues cette expérience a-t-elle ? Combien de ces issues sont des multiples de $${W1.multiple}$ ?`,
    template: ['issues : ', { a: W1.faces }, ' ; multiples de 3 : ', { a: w1.length }],
    help: 'Une issue est un résultat possible du lancer. Le dé est équilibré : chaque face a autant de chances que les autres.',
    bravo: `Les $${W1.faces}$ faces sont $${W1.faces}$ issues équiprobables. Les multiples de $${W1.multiple}$ sont $${w1.join('$ et $')}$ : $${w1.length}$ issues.`,
    lineText: 'le dé',
    evidence: numbersOf(K.issues, [W1.faces, w1.length]),
  },
  compter: {
    intro: 'Un tirage dans une urne : compte les issues favorables, puis toutes les issues.',
    prompt: `Une urne contient $${W2.balls[0]}$ boules rouges, $${W2.balls[1]}$ boules vertes et $${W2.balls[2]}$ boules bleues, indiscernables au toucher. On tire une boule au hasard. Pour la probabilité de tirer une boule verte : combien d’issues favorables, combien d’issues possibles ?`,
    template: ['issues favorables : ', { a: W2.balls[W2.pick] }, ' ; issues possibles : ', { a: w2 }],
    help: 'Chaque boule a autant de chances d’être tirée : une issue est une boule, pas une couleur.',
    bravo: `$${W2.balls.join(' + ')} = ${w2}$ boules, dont $${W2.balls[W2.pick]}$ vertes : la probabilité est ${fracOf(W2.balls[W2.pick], w2)}, soit ${shortOf(W2.balls[W2.pick], w2)}.`,
    lineText: 'l’urne',
    evidence: numbersOf(K.compter, [W2.balls[W2.pick], w2]),
  },
  contraire: {
    intro: 'Un événement et son contraire : la probabilité de l’un donne celle de l’autre.',
    prompt: `Dans une classe de $${W3.total}$ élèves, $${W3.bike}$ viennent à vélo. On choisit un élève au hasard : la probabilité qu’il vienne à vélo est ${fracOf(W3.bike, W3.total)}. Quelle est la probabilité qu’il ne vienne pas à vélo ? Écris son numérateur et son dénominateur.`,
    template: ['numérateur : ', { a: W3.total - W3.bike }, ' ; dénominateur : ', { a: W3.total }],
    help: 'Un événement et son contraire se partagent toutes les issues : leurs probabilités ont pour somme $1$.',
    bravo: `$1 - \\dfrac{${W3.bike}}{${W3.total}} = \\dfrac{${W3.total - W3.bike}}{${W3.total}}$ : c’est la probabilité qu’il ne vienne pas à vélo.`,
    lineText: 'la classe',
    evidence: numbersOf(K.contraire, [W3.total - W3.bike, W3.total]),
  },
});

// —— the exam sheet: the challenge of the maison des jeunes ——
export const DEFI = { tiles: 32, vowels: 11, faces: 12, atLeast: 5 };
const D = DEFI;
const lose = D.atLeast - 1;
const win = D.faces - lose;
export const BREVET = typeset({
  title: 'Le défi de la maison des jeunes',
  statement: `Clara tire une tuile au hasard dans un sac de $${D.tiles}$ tuiles indiscernables au toucher, dont $${D.vowels}$ voyelles. Ewen lance un dé équilibré à $${D.faces}$ faces numérotées de $1$ à $${D.faces}$ : il gagne s’il obtient au moins $${D.atLeast}$.`,
  parts: [
    {
      key: K.issues,
      q: 'Combien d’issues équiprobables le lancer d’Ewen a-t-il ? Et le tirage de Clara, si on distingue chaque tuile ?',
      template: ['dé : ', { a: D.faces }, ' ; sac : ', { a: D.tiles }],
      help: 'Le dé est équilibré, les tuiles sont indiscernables au toucher : chaque face, chaque tuile est une issue.',
      ok: `Les $${D.faces}$ faces du dé sont équiprobables, et les $${D.tiles}$ tuiles du sac aussi.`,
      evidence: numbersOf(K.issues, [D.faces, D.tiles]),
    },
    {
      key: K.compter,
      q: 'Pour la probabilité que Clara tire une voyelle : combien d’issues favorables, combien d’issues possibles ?',
      template: ['favorables : ', { a: D.vowels }, ' ; possibles : ', { a: D.tiles }],
      help: 'Compte les tuiles, pas les lettres : chaque tuile est une issue.',
      ok: `$${D.vowels}$ voyelles sur $${D.tiles}$ tuiles : la probabilité est ${fracOf(D.vowels, D.tiles)}.`,
      evidence: numbersOf(K.compter, [D.vowels, D.tiles]),
    },
    {
      key: K.contraire,
      q: `La probabilité qu’Ewen obtienne moins de $${D.atLeast}$ est ${fracOf(lose, D.faces)}. Quelle est la probabilité qu’il obtienne au moins $${D.atLeast}$ ? Écris son numérateur et son dénominateur.`,
      template: ['numérateur : ', { a: win }, ' ; dénominateur : ', { a: D.faces }],
      help: `« Obtenir au moins ${D.atLeast} » est l’événement contraire de « obtenir moins de ${D.atLeast} ».`,
      ok: `$1 - \\dfrac{${lose}}{${D.faces}} = \\dfrac{${win}}{${D.faces}}$, soit ${shortOf(win, D.faces)}.`,
      evidence: numbersOf(K.contraire, [win, D.faces]),
    },
  ],
});

// —— the warm-up road ——
export const SKILLS = typeset({
  issue: {
    name: 'Reconnaître une issue',
    recall: 'Une issue est un résultat possible d’une expérience dont on ne peut pas prévoir le résultat.',
    ex: 'On lance un dé à six faces : ses issues sont $1$, $2$, $3$, $4$, $5$ et $6$.',
    more: [
      {
        q: 'On tire une lettre du mot « MATHS ». Le nombre d’issues',
        o: ['$5$', '$1$', '$26$'],
        a: 0,
        why: 'Le mot a cinq lettres différentes.',
      },
      {
        q: 'On lance un dé à quatre faces numérotées de $1$ à $4$. Une issue',
        o: ['$3$', '$5$', '$0$'],
        a: 0,
        why: 'Le dé peut montrer $3$.',
      },
    ],
  },
  part: {
    name: 'Écrire une part en fraction',
    recall: 'Une part d’un tout s’écrit comme une fraction : le nombre d’éléments de la part sur le nombre total.',
    ex: '$3$ crayons rouges dans une boîte de $10$ crayons : $\\dfrac{3}{10}$ des crayons sont rouges.',
    more: [
      {
        q: '$5$ élèves sur $20$ portent des lunettes. La fraction',
        o: ['$\\dfrac{5}{20}$', '$\\dfrac{20}{5}$', '$\\dfrac{5}{15}$'],
        a: 0,
        why: '$5$ élèves sur $20$.',
      },
      {
        q: 'La fraction $\\dfrac{6}{8}$ est égale à',
        o: ['$\\dfrac{3}{4}$', '$\\dfrac{2}{4}$', '$\\dfrac{6}{4}$'],
        a: 0,
        why: '$6 \\div 2 = 3$ et $8 \\div 2 = 4$.',
      },
    ],
  },
  reste: {
    name: 'Retirer une fraction à l’unité',
    recall: 'Pour retirer une fraction à $1$, on écrit $1$ avec le même dénominateur.',
    ex: '$1 - \\dfrac{3}{8} = \\dfrac{8}{8} - \\dfrac{3}{8} = \\dfrac{5}{8}$.',
    more: [
      {
        q: '$1 - \\dfrac{2}{5}$',
        o: ['$\\dfrac{3}{5}$', '$\\dfrac{2}{5}$', '$\\dfrac{1}{5}$'],
        a: 0,
        why: '$\\dfrac{5}{5} - \\dfrac{2}{5}$.',
      },
      {
        q: '$1 - \\dfrac{7}{12}$',
        o: ['$\\dfrac{5}{12}$', '$\\dfrac{7}{12}$', '$\\dfrac{6}{12}$'],
        a: 0,
        why: '$\\dfrac{12}{12} - \\dfrac{7}{12}$.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'issue',
    q: 'On lance un dé à six faces et on lit le nombre obtenu. Le nombre d’issues est…',
    o: ['$6$', '$1$', '$12$'],
    a: 0,
    why: 'Le dé peut montrer $1$, $2$, $3$, $4$, $5$ ou $6$.',
  },
  {
    skill: 'issue',
    q: 'Un sac contient un jeton rouge, un jeton bleu et un jeton vert. On en tire un. Lequel de ces résultats est une issue ?',
    o: ['le jeton bleu', 'un jeton jaune', 'deux jetons'],
    a: 0,
    why: 'Le jeton bleu est dans le sac.',
  },
  {
    skill: 'part',
    q: 'Dans une boîte de $10$ crayons, $3$ sont rouges. La fraction de crayons rouges est…',
    o: ['$\\dfrac{3}{10}$', '$\\dfrac{10}{3}$', '$\\dfrac{3}{7}$'],
    a: 0,
    why: '$3$ crayons sur $10$.',
  },
  {
    skill: 'part',
    q: 'La fraction $\\dfrac{4}{12}$ est égale à…',
    o: ['$\\dfrac{1}{3}$', '$\\dfrac{1}{4}$', '$\\dfrac{4}{3}$'],
    a: 0,
    why: '$4 \\div 4 = 1$ et $12 \\div 4 = 3$.',
  },
  {
    skill: 'reste',
    q: 'Le calcul $1 - \\dfrac{3}{8}$ donne…',
    o: ['$\\dfrac{5}{8}$', '$\\dfrac{2}{8}$', '$\\dfrac{3}{8}$'],
    a: 0,
    why: '$\\dfrac{8}{8} - \\dfrac{3}{8}$.',
  },
  {
    skill: 'reste',
    q: 'Un gâteau est coupé en $10$ parts égales ; $7$ sont mangées. La fraction qui reste est…',
    o: ['$\\dfrac{3}{10}$', '$\\dfrac{7}{10}$', '$\\dfrac{3}{7}$'],
    a: 0,
    why: '$10 - 7 = 3$ parts sur $10$.',
  },
];
const NO = [
  [
    null,
    'Un lancer donne un seul résultat, mais plusieurs résultats sont possibles.',
    'Le dé n’a pas autant de faces.',
  ],
  [null, 'Ce jeton n’est pas dans le sac.', 'On ne tire qu’un seul jeton.'],
  [
    null,
    'Cette fraction dépasse $1$ : une part ne dépasse pas le tout.',
    'Le dénominateur compte tous les crayons, pas seulement les autres.',
  ],
  [
    null,
    'Divise le numérateur et le dénominateur par le même nombre.',
    'Cette fraction dépasse $1$, alors que $4$ est plus petit que $12$.',
  ],
  [null, 'Écris d’abord $1$ avec le dénominateur $8$.', 'C’est la fraction qu’on retire, pas ce qui reste.'],
  [null, 'C’est la fraction mangée.', 'Le dénominateur compte toutes les parts du gâteau.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

const consonnes = [...SAC].filter((c) => !'AEIOUY'.includes(c)).length;
const tomber = PONT.need - 1;
const franchir = PONT.faces - tomber;
export const YARD = typeset({
  title: 'Calculer une probabilité en comptant les issues',
  tagline: 'des issues qui ont autant de chances',
  world: 'Le samedi des jeux',
  hello:
    'C’est le samedi des jeux. À l’atelier, Mme Delorme répare les dés de « La course des animaux ». Regarde bien les faces de chaque dé.',
  method:
    'La méthode : je liste les issues et je vérifie qu’elles ont toutes autant de chances ; alors la probabilité d’un événement est le nombre d’issues favorables divisé par le nombre d’issues possibles ; pour l’événement contraire, je retire cette probabilité à $1$.',
  goals: [
    'lister les issues d’une expérience et dire si elles sont équiprobables',
    'calculer une probabilité en comptant les issues favorables',
    'calculer la probabilité d’un événement contraire',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : reconnaître une issue, écrire une part en fraction, retirer une fraction à $1$.',
      bravo: 'Tout est prêt. L’atelier des dés ouvre ses portes.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'L’atelier des dés',
      icon: '🗝',
      module: 1,
      key: {
        id: K.issues,
        name: 'la clé des issues',
        rule: 'des issues équiprobables :\nelles ont toutes autant de chances',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'Une *expérience aléatoire* a plusieurs résultats possibles, ses *issues*, et on ne peut pas prévoir lequel se produira.',
          ],
          ['Définition', 'Des issues sont *équiprobables* quand elles ont toutes autant de chances de se produire.'],
          [
            'Remarque',
            'Sur un dé équilibré, les dessins sont équiprobables seulement s’ils sont sur le même nombre de faces.',
          ],
        ],
        example: `Un dé équilibré de $${sum(DE)}$ faces : ${DE.map((k, i) => `$${k}$ pour le ${ANIMALS[i]}`).join(', ')}. Si on note l’animal, il y a $${DE.length}$ issues, et elles ne sont pas équiprobables. Si on note la face, il y a $${sum(DE)}$ issues équiprobables.`,
      },
      bravo:
        'Une issue est un résultat possible. Trois animaux ne font pas trois chances égales : ce sont les faces qui comptent.',
    },
    {
      id: 'k2',
      name: 'La table des mots',
      icon: '🗝',
      module: 2,
      key: {
        id: K.compter,
        name: 'la clé du comptage',
        rule: 'issues équiprobables :\nfavorables $\\div$ possibles',
      },
      lesson: {
        blocks: [
          [
            'Propriété',
            'Quand les issues sont équiprobables, la *probabilité* d’un événement est le nombre d’issues favorables divisé par le nombre d’issues possibles.',
          ],
          ['Notation', 'La probabilité d’un événement $A$ se note $p(A)$. C’est un nombre compris entre $0$ et $1$.'],
        ],
        example: `Le sac des $${SAC.length}$ tuiles de ${SAC}, dont $${consonnes}$ consonnes. Chaque tuile a autant de chances d’être tirée : $p(\\text{consonne}) = \\dfrac{${consonnes}}{${SAC.length}}$.`,
      },
      bravo: `Je compte les issues favorables, puis toutes les issues : $${consonnes}$ consonnes sur $${SAC.length}$ tuiles, la probabilité est ${fracOf(consonnes, SAC.length)}.`,
    },
    {
      id: 'k3',
      name: 'La salle des aventuriers',
      icon: '🗝',
      module: 3,
      key: {
        id: K.contraire,
        name: 'la clé du contraire',
        rule: 'événement contraire :\n$p(\\text{non } A) = 1 - p(A)$',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'L’*événement contraire* d’un événement $A$ se réalise exactement quand $A$ ne se réalise pas. On le note « non $A$ ».',
          ],
          [
            'Propriété',
            'Un événement et son contraire se partagent toutes les issues : $p(\\text{non } A) = 1 - p(A)$.',
          ],
        ],
        example: `Un dé équilibré de $${PONT.faces}$ faces : on tombe du pont avec moins de $${PONT.need}$, $p(\\text{tomber}) = \\dfrac{${tomber}}{${PONT.faces}}$. Donc $p(\\text{franchir}) = 1 - \\dfrac{${tomber}}{${PONT.faces}} = \\dfrac{${franchir}}{${PONT.faces}}$.`,
      },
      bravo: `Pas besoin de tout recompter : $1 - \\dfrac{${tomber}}{${PONT.faces}} = \\dfrac{${franchir}}{${PONT.faces}}$. L’événement et son contraire font le tour de l’anneau.`,
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Au samedi des jeux ou sur ta copie : des issues équiprobables, puis favorables sur possibles.',
      rounds: [() => written(WRITTEN.issues), () => written(WRITTEN.compter), () => written(WRITTEN.contraire)],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'Des issues listées, une probabilité comptée, un contraire calculé : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les issues, le comptage, le contraire.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'équiprobables $=$ autant de chances',
                  name: 'des issues équiprobables',
                  ex: `dé équilibré de $${sum(DE)}$ faces : $${sum(DE)}$ issues équiprobables`,
                },
                {
                  rule: '$p(A) = \\dfrac{\\text{issues favorables}}{\\text{issues possibles}}$',
                  name: 'compter les issues',
                  ex: `$p(\\text{consonne}) = \\dfrac{${consonnes}}{${SAC.length}}$`,
                },
                {
                  rule: '$p(\\text{non } A) = 1 - p(A)$',
                  name: 'l’événement contraire',
                  ex: `$1 - \\dfrac{${tomber}}{${PONT.faces}} = \\dfrac{${franchir}}{${PONT.faces}}$`,
                },
              ],
              example: [
                `sac de $${D.tiles}$ tuiles, dé de $${D.faces}$ faces : des issues équiprobables`,
                `une voyelle : $${D.vowels}$ favorables sur $${D.tiles}$, $p = \\dfrac{${D.vowels}}{${D.tiles}}$`,
                `au moins $${D.atLeast}$ : $1 - \\dfrac{${lose}}{${D.faces}} = \\dfrac{${win}}{${D.faces}}$`,
              ],
              traps: [
                'Compter les dessins à la place des faces : trois animaux ne font pas trois chances égales.',
                'Diviser par le nombre des autres issues : le dénominateur compte toutes les issues possibles.',
                'Écrire une probabilité plus grande que $1$.',
                'Pour le contraire, changer le dénominateur : seul le numérateur change.',
              ],
              words: [
                ['issue', 'un résultat possible de l’expérience'],
                ['équiprobables', 'qui ont toutes autant de chances de se produire'],
                ['événement contraire', 'il se réalise quand l’événement ne se réalise pas'],
              ],
            }),
          ),
      ],
    },
  ],
});
