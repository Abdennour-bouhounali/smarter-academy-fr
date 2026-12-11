/**
 * Lesson 2 of « Statistiques et probabilités » (3e) — « Lire et tracer un histogramme ». The lesson PLAYS in its own
 * flat world « La pesée des cartables » (`schoolbag-day`, on kit2d) from `world/story.js`. This file is the lesson's
 * YARD: what the platform reads of any lesson beside its game (its keys and their rules, the warm-up questions, the
 * written answers, the brevet challenge, the fiche). Its series were written for the lesson's first story, a school
 * fair (a throwing lawn cut in bands, a sack race); they are still exact, and every number the student reads or must
 * find is COMPUTED here from the series it belongs to. The classes' maths is the world's (`schoolbagDay/field.js`).
 * Learning points: P1 reading an histogram (🗝 classes); P2 drawing one from a list of values (🗝 tracer); P3 the
 * count and the frequency of a group of values (🗝 groupe).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { boundsOf, countsOf, groupOf, sumOf } from '../../../../../../common/gameworld/schoolbagDay/field';

const K = { classes: 'classes', tracer: 'tracer', groupe: 'groupe' };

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

// —— what an histogram gives ——
/** A class as it is written in a sentence: $[10\,;15[$. */
const classOf = (A, k) => `$[${boundsOf(A)[k]}\\,;${boundsOf(A)[k + 1]}[$`;
/** A percentage: the share of `have` in `total`. */
const percentOf = (have, total) => (100 * have) / total;
const dec = (v) => String(v).replace('.', '{,}');
/** A list of values written in tenths, as it is read: 12 ; 18,5. */
const listOf = (values) => values.map((v) => `$${dec(v / 10)}$`).join(' ; ');
/** The bars of an histogram, in a sentence: one class and its count after the other. */
const barsOf = (A, counts) => counts.map((c, k) => `${classOf(A, k)} : $${c}$`).join(' ; ');

// —— the series of the story: DATA only ——
/** The lawn of the lesson windows: five bands of 5 m, the twenty throws of a morning. */
const LAWN = { start: 0, step: 5, count: 5, unit: 'm' };
const MATIN = [2, 5, 7, 4, 2];
/** The race of the second lesson window: four classes of 5 s, ten times (in tenths of a second). */
const RACE = { start: 10, step: 5, count: 4, unit: 's' };
const SACS = [120, 150, 185, 225, 150, 205, 260, 175, 295, 100];

// —— the written answers ——
/** P1: the journeys of a class, classes of 10 min. */
export const W1 = { axis: { start: 0, step: 10, count: 4, unit: 'min' }, counts: [6, 9, 7, 3] };
/** P2: the sizes of ten seedlings, three classes of 10 cm (in tenths of a centimetre). */
export const W2 = {
  axis: { start: 0, step: 10, count: 3, unit: 'cm' },
  values: [120, 250, 80, 200, 170, 100, 290, 40, 220, 260],
};
/** P3: the hours of sleep of twenty-five students, classes of 1 h; the group « at least 8 h ». */
export const W3 = { axis: { start: 5, step: 1, count: 5, unit: 'h' }, counts: [2, 4, 7, 9, 3], lo: 3, hi: 4 };

const top1 = Math.max(...W1.counts);
const w2 = countsOf(W2.axis, W2.values);
const w3 = groupOf(W3.counts, W3.lo, W3.hi);
const cut3 = boundsOf(W3.axis)[W3.lo];
export const WRITTEN = typeset({
  classes: {
    intro: 'Sans la pelouse, comme sur ta copie : les barres sont décrites, à toi de les lire.',
    prompt: `Les durées des trajets des élèves d’une classe, en minutes, sont représentées par un histogramme. Ses classes et les hauteurs de ses barres : ${barsOf(W1.axis, W1.counts)}. Combien d’élèves la classe compte-t-elle ? Quel est le plus grand effectif ? Quelle est la borne de gauche de la classe qui a cet effectif ?`,
    template: [
      'élèves : ',
      { a: sumOf(W1.counts) },
      ' ; plus grand effectif : ',
      { a: top1 },
      ' ; borne de gauche : ',
      { a: boundsOf(W1.axis)[W1.counts.indexOf(top1)] },
    ],
    help: 'L’effectif total est la somme des hauteurs. Le plus grand effectif est la hauteur de la plus haute barre : sa classe est écrite devant lui.',
    bravo: `$${W1.counts.join(' + ')} = ${sumOf(W1.counts)}$ élèves. La plus haute barre, de hauteur $${top1}$, est celle de la classe ${classOf(W1.axis, W1.counts.indexOf(top1))}.`,
    lineText: 'les trajets',
    evidence: numbersOf(K.classes, [sumOf(W1.counts), top1, boundsOf(W1.axis)[W1.counts.indexOf(top1)]]),
  },
  tracer: {
    intro: 'Un relevé à regrouper : range chaque valeur dans sa classe, puis compte.',
    prompt: `Les tailles de dix semis, en cm : ${listOf(W2.values)}. On trace leur histogramme avec les classes ${classOf(W2.axis, 0)}, ${classOf(W2.axis, 1)} et ${classOf(W2.axis, 2)}. Quelle est la hauteur de chaque barre ?`,
    template: ['première : ', { a: w2[0] }, ' ; deuxième : ', { a: w2[1] }, ' ; troisième : ', { a: w2[2] }],
    help: `Une taille égale à une borne appartient à la classe qu’elle ouvre. Vérifie que la somme des trois hauteurs est $${W2.values.length}$.`,
    bravo: `Les hauteurs sont $${w2[0]}$, $${w2[1]}$ et $${w2[2]}$ : leur somme est bien $${sumOf(w2)}$.`,
    lineText: 'les semis',
    evidence: numbersOf(K.tracer, w2),
  },
  groupe: {
    intro: 'Un groupe de valeurs : son effectif, puis sa fréquence.',
    prompt: `Les durées de sommeil de $${sumOf(W3.counts)}$ élèves, en heures, sont représentées par un histogramme : ${barsOf(W3.axis, W3.counts)}. Combien d’élèves dorment au moins $${cut3}$ h ? Quelle est la fréquence de ce groupe, en pourcentage ?`,
    template: ['élèves : ', { a: w3 }, ' ; fréquence : ', { a: percentOf(w3, sumOf(W3.counts)) }, ' %'],
    help: `« Au moins $${cut3}$ h » commence à la classe qui s’ouvre à $${cut3}$. Divise ensuite l’effectif du groupe par l’effectif total.`,
    bravo: `$${W3.counts.slice(W3.lo).join(' + ')} = ${w3}$ élèves, et $\\dfrac{${w3}}{${sumOf(W3.counts)}} = ${dec(w3 / sumOf(W3.counts))}$ : $${percentOf(w3, sumOf(W3.counts))}\\,\\%$ des élèves dorment au moins $${cut3}$ h.`,
    lineText: 'le sommeil',
    evidence: numbersOf(K.groupe, [w3, percentOf(w3, sumOf(W3.counts))]),
  },
});

// —— the exam sheet: the cross of the school, forty runners, classes of 2 min ——
export const CROSS = {
  axis: { start: 10, step: 2, count: 5, unit: 'min' },
  counts: [4, 10, 14, 8, 4],
  /** Three runners arrive after the histogram was drawn (tenths of a minute). */
  late: [135, 160, 172],
  /** The group of the last question: less than 14 min. */
  lo: 0,
  hi: 1,
};
const X = CROSS;
const after = X.counts.map((c, k) => c + countsOf(X.axis, X.late)[k]);
const fast = groupOf(X.counts, X.lo, X.hi);
const runners = sumOf(X.counts);
export const BREVET = typeset({
  title: 'Le cross du collège',
  statement: `Les durées de course des $${runners}$ premiers arrivés du cross, en minutes, sont représentées par un histogramme. Ses classes et les hauteurs de ses barres : ${barsOf(X.axis, X.counts)}.`,
  parts: [
    {
      key: K.classes,
      q: `Combien de coureurs ont mis au moins $14$ min et moins de $16$ min ? Vérifie l’effectif total : combien de coureurs l’histogramme représente-t-il ?`,
      template: ['dans la classe : ', { a: X.counts[2] }, ' ; en tout : ', { a: runners }],
      help: 'La hauteur d’une barre est l’effectif de sa classe ; la somme des hauteurs est l’effectif total.',
      ok: `La classe ${classOf(X.axis, 2)} a pour effectif $${X.counts[2]}$, et $${X.counts.join(' + ')} = ${runners}$.`,
      evidence: numbersOf(K.classes, [X.counts[2], runners]),
    },
    {
      key: K.tracer,
      q: `Trois retardataires arrivent, en ${listOf(X.late)} minutes. Quelles sont les nouvelles hauteurs des barres des classes ${classOf(X.axis, 1)} et ${classOf(X.axis, 3)} ?`,
      template: ['première barre : ', { a: after[1] }, ' ; seconde barre : ', { a: after[3] }],
      help: 'Range chaque nouvelle durée dans sa classe : une durée égale à une borne appartient à la classe qu’elle ouvre.',
      ok: `$13{,}5$ entre dans ${classOf(X.axis, 1)} : $${X.counts[1]} + 1 = ${after[1]}$. $16$ et $17{,}2$ entrent dans ${classOf(X.axis, 3)} : $${X.counts[3]} + 2 = ${after[3]}$.`,
      evidence: numbersOf(K.tracer, [after[1], after[3]]),
    },
    {
      key: K.groupe,
      q: `Parmi les $${runners}$ premiers arrivés, combien ont mis moins de $14$ min ? Quelle est la fréquence de ce groupe, en pourcentage ?`,
      template: ['coureurs : ', { a: fast }, ' ; fréquence : ', { a: percentOf(fast, runners) }, ' %'],
      help: 'Additionne les effectifs des classes qui s’arrêtent avant $14$, puis divise par l’effectif total.',
      ok: `$${X.counts.slice(0, X.hi + 1).join(' + ')} = ${fast}$ coureurs, et $\\dfrac{${fast}}{${runners}} = ${dec(fast / runners)}$ : $${percentOf(fast, runners)}\\,\\%$ des coureurs ont mis moins de $14$ min.`,
      evidence: numbersOf(K.groupe, [fast, percentOf(fast, runners)]),
    },
  ],
});

// —— the warm-up road ——
const STAT4 = { title: 'Statistiques (4e)', path: '/courses/college/4e/donnees_probabilites/statistiques-4e' };
const STAT5 = { title: 'Statistiques (5e)', path: '/courses/college/5e/donnees_probabilites/statistiques-5e' };
export const SKILLS = typeset({
  encadrer: {
    name: 'Encadrer un nombre',
    recall: 'Un nombre est entre deux bornes s’il est au moins égal à la première et plus petit que la seconde.',
    ex: '$10 \\leqslant 12{,}4 < 15$ : $12{,}4$ est entre $10$ et $15$.',
    lesson: STAT5,
    more: [
      {
        q: 'Le nombre $7{,}5$ est entre…',
        o: ['$5$ et $10$', '$0$ et $5$', '$10$ et $15$'],
        a: 0,
        why: '$5 \\leqslant 7{,}5 < 10$.',
      },
      {
        q: 'Parmi ces nombres, lequel est au moins égal à $20$ et plus petit que $30$ ?',
        o: ['$20$', '$30$', '$19{,}9$'],
        a: 0,
        why: '$20$ est au moins égal à $20$.',
      },
      {
        q: 'Le nombre $18{,}2$ est entre…',
        o: ['$15$ et $20$', '$10$ et $15$', '$20$ et $25$'],
        a: 0,
        why: '$15 \\leqslant 18{,}2 < 20$.',
      },
    ],
  },
  effectif: {
    name: 'Lire un effectif',
    recall:
      'L’effectif d’une valeur est le nombre de fois où elle apparaît. L’effectif total est le nombre de valeurs.',
    ex: 'Dans $4$ ; $7$ ; $4$ ; $9$, l’effectif de $4$ est $2$ et l’effectif total est $4$.',
    lesson: STAT5,
    more: [
      {
        q: 'Dans $2$ ; $5$ ; $5$ ; $3$ ; $5$, l’effectif de $5$',
        o: ['$3$', '$5$', '$15$'],
        a: 0,
        why: 'La valeur $5$ apparaît trois fois.',
      },
      {
        q: '$6$ élèves ont $13$ ans et $9$ ont $14$ ans. L’effectif total',
        o: ['$15$', '$27$', '$2$'],
        a: 0,
        why: '$6 + 9$.',
      },
    ],
  },
  frequence: {
    name: 'Calculer une fréquence',
    recall: 'La fréquence d’une valeur est son effectif divisé par l’effectif total.',
    ex: '$5$ élèves sur $20$ : $\\dfrac{5}{20} = 0{,}25$, soit $25\\,\\%$.',
    lesson: STAT4,
    more: [
      {
        q: '$1$ élève sur $4$, en pourcentage',
        o: ['$25\\,\\%$', '$4\\,\\%$', '$14\\,\\%$'],
        a: 0,
        why: '$1 \\div 4 = 0{,}25$.',
      },
      {
        q: '$10$ réponses sur $50$, en pourcentage',
        o: ['$20\\,\\%$', '$10\\,\\%$', '$5\\,\\%$'],
        a: 0,
        why: '$10 \\div 50 = 0{,}2$.',
      },
      {
        q: '$3$ jours sur $10$, en pourcentage',
        o: ['$30\\,\\%$', '$3\\,\\%$', '$13\\,\\%$'],
        a: 0,
        why: '$3 \\div 10 = 0{,}3$.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'encadrer',
    q: 'Le nombre $12{,}4$ est entre…',
    o: ['$10$ et $15$', '$5$ et $10$', '$15$ et $20$'],
    a: 0,
    why: '$10 \\leqslant 12{,}4 < 15$.',
  },
  {
    skill: 'encadrer',
    q: 'Lequel de ces nombres est au moins égal à $10$ et plus petit que $15$ ?',
    o: ['$10$', '$15$', '$9{,}8$'],
    a: 0,
    why: '$10$ est au moins égal à $10$.',
  },
  {
    skill: 'effectif',
    q: 'Dans la série $4$ ; $7$ ; $4$ ; $9$ ; $4$ ; $7$, l’effectif de la valeur $7$ est…',
    o: ['$2$', '$7$', '$6$'],
    a: 0,
    why: 'La valeur $7$ apparaît deux fois.',
  },
  {
    skill: 'effectif',
    q: 'Dans un club, $8$ membres ont $12$ ans, $11$ ont $13$ ans et $6$ ont $14$ ans. L’effectif total est…',
    o: ['$25$', '$39$', '$3$'],
    a: 0,
    why: '$8 + 11 + 6$.',
  },
  {
    skill: 'frequence',
    q: 'Sur $20$ élèves, $5$ viennent à vélo. La fréquence est…',
    o: ['$25\\,\\%$', '$5\\,\\%$', '$15\\,\\%$'],
    a: 0,
    why: '$5 \\div 20 = 0{,}25$.',
  },
  {
    skill: 'frequence',
    q: 'Sur $25$ élèves, $10$ jouent d’un instrument. La fréquence est…',
    o: ['$40\\,\\%$', '$10\\,\\%$', '$15\\,\\%$'],
    a: 0,
    why: '$10 \\div 25 = 0{,}4$.',
  },
];
const NO = [
  [null, 'Ce nombre dépasse la plus grande de ces deux bornes.', 'Ce nombre est plus petit que ces deux bornes.'],
  [
    null,
    'Ce nombre n’est pas plus petit que $15$ : il lui est égal.',
    'Ce nombre est plus petit que $10$, même de peu.',
  ],
  [
    null,
    'C’est la valeur elle-même : l’effectif dit combien de fois elle apparaît.',
    'C’est l’effectif total : compte seulement les fois où la valeur apparaît.',
  ],
  [
    null,
    'Tu as additionné les âges : l’effectif compte les membres.',
    'C’est le nombre d’âges différents : l’effectif compte les membres.',
  ],
  [null, 'C’est l’effectif : la fréquence le compare au total.', 'Tu as retiré : la fréquence est un quotient.'],
  [null, 'C’est l’effectif : la fréquence le compare au total.', 'Tu as retiré : la fréquence est un quotient.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

const total = sumOf(MATIN);
const far = groupOf(MATIN, 2, 4);
const sacs = countsOf(RACE, SACS);
export const YARD = typeset({
  title: 'Lire et tracer un histogramme',
  tagline: 'des classes, une barre par classe',
  world: 'La fête du collège',
  hello:
    'La fête du collège continue. Au lancer de balle, la pelouse est découpée en bandes de $5$ m : chaque lancer tombe dans une bande. Regarde ce que les bandes racontent.',
  method:
    'La méthode : une barre par classe, sa hauteur est l’effectif ; chaque valeur va dans une seule classe, borne de gauche comprise ; pour un groupe de valeurs, j’additionne ses barres, puis je divise par l’effectif total.',
  goals: [
    'lire et interpréter un histogramme',
    'tracer l’histogramme d’une série regroupée en classes',
    'calculer l’effectif et la fréquence d’un groupe de valeurs',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : encadrer un nombre, lire un effectif, calculer une fréquence.',
      bravo: 'Tout est prêt. La pelouse du lancer de balle est derrière le gymnase.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le lancer de balle',
      icon: '🗝',
      module: 1,
      key: {
        id: K.classes,
        name: 'la clé des classes',
        rule: 'une barre par classe :\nsa hauteur est l’effectif',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'Un *histogramme* représente une série dont les valeurs sont regroupées en *classes* de même amplitude. La hauteur de chaque barre est l’*effectif* de sa classe.',
          ],
          [
            'Notation',
            'La classe $[10\\,;15[$ contient les valeurs au moins égales à $10$ et plus petites que $15$ : $10$ en fait partie, $15$ n’en fait pas partie.',
          ],
          ['Remarque', 'Les barres se touchent, car les classes se suivent sans trou.'],
        ],
        example: `Les lancers d’une matinée : ${barsOf(LAWN, MATIN)}. La classe ${classOf(LAWN, 2)} a le plus grand effectif, $${MATIN[2]}$. En tout : $${MATIN.join(' + ')} = ${total}$ lancers.`,
      },
      bravo: `Une bande est une classe, sa pile est une barre : sa hauteur compte les lancers. Et $10$ m tombe dans ${classOf(LAWN, 2)}.`,
    },
    {
      id: 'k2',
      name: 'La course en sac',
      icon: '🗝',
      module: 2,
      key: {
        id: K.tracer,
        name: 'la clé du tracé',
        rule: 'chaque valeur dans sa classe :\nla somme des hauteurs est l’effectif total',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Pour tracer un histogramme : on range chaque valeur dans sa classe, on compte l’effectif de chaque classe, puis on trace une barre de cette hauteur.',
          ],
          ['Remarque', 'Chaque valeur est comptée une seule fois : la somme des hauteurs est l’*effectif total*.'],
        ],
        example: `Les temps ${listOf(SACS)}, en secondes, se rangent en quatre classes de $5$ s. Les hauteurs sont $${sacs.join('$, $')}$ : leur somme est $${sumOf(sacs)}$.`,
      },
      bravo: `Quatre barres pour dix temps : $${sacs.join(' + ')} = ${sumOf(sacs)}$. Chaque coureur est dans une barre, et une seule.`,
    },
    {
      id: 'k3',
      name: 'Le tableau des résultats',
      icon: '🗝',
      module: 3,
      key: {
        id: K.groupe,
        name: 'la clé du groupe',
        rule: 'un groupe de valeurs :\neffectif du groupe $\\div$ effectif total',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'L’effectif d’un groupe de valeurs (au moins, moins de, entre deux valeurs) est la somme des effectifs des classes du groupe.',
          ],
          [
            'Définition',
            'La *fréquence* d’un groupe est son effectif divisé par l’effectif total. On l’écrit souvent en pourcentage.',
          ],
        ],
        example: `Les lancers d’au moins $10$ m : $${MATIN.slice(2).join(' + ')} = ${far}$. Leur fréquence : $\\dfrac{${far}}{${total}} = ${dec(far / total)}$, soit $${percentOf(far, total)}\\,\\%$.`,
      },
      bravo: `J’additionne les barres du groupe, puis je compare au total : $${far}$ lancers sur $${total}$, c’est $${percentOf(far, total)}\\,\\%$.`,
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Sur la pelouse ou sur ta copie : une barre par classe, et chaque valeur dans une seule.',
      rounds: [() => written(WRITTEN.classes), () => written(WRITTEN.tracer), () => written(WRITTEN.groupe)],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'Des barres lues, des valeurs rangées, un groupe compté : tout l’histogramme.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : lire, tracer, compter un groupe.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'hauteur de la barre $=$ effectif de la classe',
                  name: 'lire un histogramme',
                  ex: `${classOf(LAWN, 2)} : $${MATIN[2]}$ lancers`,
                },
                {
                  rule: 'chaque valeur dans une seule classe',
                  name: 'tracer un histogramme',
                  ex: `$${sacs.join(' + ')} = ${sumOf(sacs)}$`,
                },
                {
                  rule: 'effectif du groupe $\\div$ effectif total',
                  name: 'la fréquence d’un groupe',
                  ex: `$\\dfrac{${far}}{${total}} = ${dec(far / total)}$, soit $${percentOf(far, total)}\\,\\%$`,
                },
              ],
              example: [
                `cross : ${barsOf(X.axis, X.counts)}`,
                `moins de $14$ min : $${X.counts.slice(0, 2).join(' + ')} = ${fast}$ coureurs`,
                `fréquence : $\\dfrac{${fast}}{${runners}} = ${dec(fast / runners)}$, soit $${percentOf(fast, runners)}\\,\\%$`,
              ],
              traps: [
                'Ranger une valeur égale à une borne dans la classe de gauche : elle ouvre la classe de droite.',
                'Compter une valeur dans deux classes : la somme des hauteurs doit être l’effectif total.',
                'Pour « au moins », oublier la classe qui commence à cette valeur.',
                'Donner l’effectif d’un groupe à la place de sa fréquence.',
              ],
              words: [
                ['classe', 'un intervalle de valeurs, borne de gauche comprise'],
                ['amplitude', 'la largeur d’une classe : borne de droite moins borne de gauche'],
                ['fréquence', 'l’effectif d’un groupe divisé par l’effectif total'],
              ],
            }),
          ),
      ],
    },
  ],
});
