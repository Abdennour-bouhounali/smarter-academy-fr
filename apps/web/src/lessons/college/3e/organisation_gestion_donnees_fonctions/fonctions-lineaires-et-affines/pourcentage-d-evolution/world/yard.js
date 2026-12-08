/**
 * Lesson 3 of « Fonctions linéaires et affines » (3e) — « Augmenter ou baisser d’un pourcentage », played in « Le monde
 * réglable » (`tunable-world`) as ONE story, « L’atelier d’affiches » (`world/places.js`): the print workshop of the
 * school's exhibition — a machine that enlarges, a machine that reduces, machines that lost their label. This file is
 * the lesson's YARD: what the platform reads of any lesson (its keys and their rules, the warm-up questions, the written
 * answers, the brevet challenge, the fiche). Every number the student reads or must find is COMPUTED here from the
 * situation it belongs to, in HUNDREDTHS (no rounding).
 * Learning points: P1 an increase of t % is a multiplication by 1 + t/100 (🗝 hausse); P2 a decrease of t % is a
 * multiplication by 1 − t/100 (🗝 baisse); P3 the percentage read in a multiplier (🗝 taux).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { hausse: 'hausse', baisse: 'baisse', taux: 'taux' };

/** French typography outside the formulas: U+00A0 before « : », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) => (i % 2 ? p : p.replace(/ :/g, ' :').replace(/ ([;?!])/g, ' $1')))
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

/** A number in a formula: a decimal comma. */
const d = (v) => String(v).replace('.', '{,}');
/** The multiplier of an evolution of t % (t signed), computed in hundredths. */
export const coef = (t) => (100 + t) / 100;
/** What an evolution of t % makes of n. */
export const after = (n, t) => (n * (100 + t)) / 100;
/**
 * The claim of a written answer whose holes may hold a multiplier: each value is read in the unit of its hole (`per`:
 * 100 for a multiplier, counted in hundredths; 1 for a whole number) — a value that is not a whole number of that unit
 * claims nothing.
 */
export const countedOf = (key, expected, per) => (values) => {
  const whole = (v, k) => {
    const n = typeof v === 'number' ? Math.round(v * per[k]) : null;
    return n !== null && Math.abs(v * per[k] - n) < 1e-9 ? n : null;
  };
  return numbersOf(key, expected.map(whole))(values.map(whole));
};

// —— the machines of the story: DATA only (`t`: the percentage, signed) ——
/** The enlarger: every poster comes out 20 % wider. */
export const AGRANDISSEUR = { t: 20 };
/** The reducer: every poster comes out 20 % narrower. */
export const REDUCTEUR = { t: -20 };
/** The poster of the lesson windows (cm). */
export const AFFICHE = 50;
/** Two machines without a label (the lesson window of 🗝 taux): their multipliers, in hundredths. */
export const SANS = { up: 135, down: 70 };

// —— the written answers ——
/** P1: a club of 160 members, 25 % more. */
export const W1 = { n: 160, t: 25 };
/** P2: a session of 60 minutes, 35 % shorter. */
export const W2 = { n: 60, t: -35 };
/** P3: a width that goes from 50 cm to 44 cm. */
export const W3 = { from: 50, to: 44 };
const W3_H = (W3.to * 100) / W3.from; // its multiplier, in hundredths
const W3_C = W3_H / 100;
const W3_T = 100 - W3_H;

export const WRITTEN = typeset({
  hausse: {
    intro: 'Sans la machine, comme sur ta copie : une augmentation, une seule multiplication.',
    prompt: `Un club compte $${W1.n}$ adhérents. L’an prochain, leur nombre augmente de $${W1.t}\\,\\%$. Par quel nombre multiplie-t-on $${W1.n}$ ? Combien d’adhérents le club comptera-t-il ?`,
    template: ['on multiplie par ', { a: coef(W1.t), w: 110 }, ' ; nombre d’adhérents : ', { a: after(W1.n, W1.t) }],
    help: `Le club garde ses adhérents et en gagne $${W1.t}\\,\\%$ : le coefficient est $1 + \\dfrac{${W1.t}}{100}$, écrit avec une virgule.`,
    bravo: `Augmenter de $${W1.t}\\,\\%$ revient à multiplier par $${d(coef(W1.t))}$ : $${W1.n} \\times ${d(coef(W1.t))} = ${after(W1.n, W1.t)}$ adhérents.`,
    lineText: 'le club',
    evidence: countedOf(K.hausse, [coef(W1.t), after(W1.n, W1.t)], [100, 1]),
  },
  baisse: {
    intro: 'Une diminution : on multiplie par ce qui reste.',
    prompt: `Une séance d’entraînement dure $${W2.n}$ minutes. Elle est raccourcie de $${-W2.t}\\,\\%$. Par quel nombre multiplie-t-on $${W2.n}$ ? Combien de minutes dure-t-elle maintenant ?`,
    template: ['on multiplie par ', { a: coef(W2.t), w: 110 }, ' ; durée : ', { a: after(W2.n, W2.t) }, ' minutes'],
    help: `Il reste $100\\,\\% - ${-W2.t}\\,\\%$ de la durée : le coefficient est $1 - \\dfrac{${-W2.t}}{100}$, écrit avec une virgule.`,
    bravo: `Diminuer de $${-W2.t}\\,\\%$ revient à multiplier par $${d(coef(W2.t))}$ : $${W2.n} \\times ${d(coef(W2.t))} = ${after(W2.n, W2.t)}$ minutes.`,
    lineText: 'la séance',
    evidence: countedOf(K.baisse, [coef(W2.t), after(W2.n, W2.t)], [100, 1]),
  },
  taux: {
    intro: 'Deux valeurs : le coefficient, puis le pourcentage.',
    prompt: `La largeur d’une photo passe de $${W3.from}$ cm à $${W3.to}$ cm. Par quel nombre a-t-elle été multipliée ? De quel pourcentage a-t-elle diminué ?`,
    template: ['coefficient : ', { a: W3_C, w: 110 }, ' ; c’est une diminution de ', { a: W3_T }, ' $\\%$'],
    help: `Divise la largeur d’arrivée par la largeur de départ : $${W3.to} \\div ${W3.from}$. Puis compare ce coefficient à $1$.`,
    bravo: `$${W3.to} \\div ${W3.from} = ${d(W3_C)}$ et $1 - ${d(W3_C)} = ${d(W3_T / 100)}$ : une diminution de $${W3_T}\\,\\%$.`,
    lineText: 'la photo',
    evidence: countedOf(K.taux, [W3_C, W3_T], [100, 1]),
  },
});

// —— the exam sheet: the entries of a media library, three weeks ——
export const MEDIATHEQUE = { n: 400, t1: 15, t2: -20 };
const M2 = after(MEDIATHEQUE.n, MEDIATHEQUE.t1);
const M3 = after(M2, MEDIATHEQUE.t2);
const M_H = (M3 * 100) / MEDIATHEQUE.n; // the multiplier of the three weeks, in hundredths
const M_C = M_H / 100;
const M_T = 100 - M_H;
export const BREVET = typeset({
  title: 'Les entrées de la médiathèque',
  statement: `La première semaine de janvier, une médiathèque enregistre $${MEDIATHEQUE.n}$ entrées. La deuxième semaine, ce nombre augmente de $${MEDIATHEQUE.t1}\\,\\%$. La troisième semaine, il diminue de $${-MEDIATHEQUE.t2}\\,\\%$ par rapport à la deuxième.`,
  parts: [
    {
      key: K.hausse,
      q: `Par quel nombre multiplie-t-on $${MEDIATHEQUE.n}$ pour l’augmenter de $${MEDIATHEQUE.t1}\\,\\%$ ? Combien d’entrées la deuxième semaine ?`,
      template: ['on multiplie par ', { a: coef(MEDIATHEQUE.t1), w: 110 }, ' ; entrées : ', { a: M2 }],
      help: `Le coefficient d’une augmentation de $${MEDIATHEQUE.t1}\\,\\%$ est $1 + \\dfrac{${MEDIATHEQUE.t1}}{100}$.`,
      ok: `$${MEDIATHEQUE.n} \\times ${d(coef(MEDIATHEQUE.t1))} = ${M2}$ entrées la deuxième semaine.`,
      evidence: countedOf(K.hausse, [coef(MEDIATHEQUE.t1), M2], [100, 1]),
    },
    {
      key: K.baisse,
      q: `Par quel nombre multiplie-t-on le nombre d’entrées de la deuxième semaine ? Combien d’entrées la troisième semaine ?`,
      template: ['on multiplie par ', { a: coef(MEDIATHEQUE.t2), w: 110 }, ' ; entrées : ', { a: M3 }],
      help: `Le coefficient d’une diminution de $${-MEDIATHEQUE.t2}\\,\\%$ est $1 - \\dfrac{${-MEDIATHEQUE.t2}}{100}$ : il s’applique aux entrées de la deuxième semaine.`,
      ok: `$${M2} \\times ${d(coef(MEDIATHEQUE.t2))} = ${M3}$ entrées la troisième semaine.`,
      evidence: countedOf(K.baisse, [coef(MEDIATHEQUE.t2), M3], [100, 1]),
    },
    {
      key: K.taux,
      q: 'De la première à la troisième semaine, par quel nombre le nombre d’entrées a-t-il été multiplié ? De quel pourcentage a-t-il diminué ?',
      template: ['coefficient : ', { a: M_C, w: 110 }, ' ; une diminution de ', { a: M_T }, ' $\\%$'],
      help: `Multiplie les deux coefficients, ou divise $${M3}$ par $${MEDIATHEQUE.n}$. Puis compare le résultat à $1$.`,
      ok: `$${d(coef(MEDIATHEQUE.t1))} \\times ${d(coef(MEDIATHEQUE.t2))} = ${d(M_C)}$ et $1 - ${d(M_C)} = ${d(M_T / 100)}$ : une diminution de $${M_T}\\,\\%$, et non de $${-MEDIATHEQUE.t2 - MEDIATHEQUE.t1}\\,\\%$.`,
      evidence: countedOf(K.taux, [M_C, M_T], [100, 1]),
    },
  ],
});

// —— the warm-up road ——
const BASE = '/courses/college/3e/organisation_gestion_donnees_fonctions';
const LINEAIRE = { title: 'Fonction linéaire et proportionnalité', path: `${BASE}/fonction-lineaire` };
export const SKILLS = typeset({
  pourcentage: {
    name: 'Prendre un pourcentage d’un nombre',
    recall: 'Prendre $t\\,\\%$ d’un nombre, c’est le multiplier par $\\dfrac{t}{100}$.',
    ex: '$20\\,\\%$ de $50$ : $\\dfrac{20}{100} \\times 50 = 10$.',
    lesson: LINEAIRE,
    more: [
      {
        q: '$10\\,\\%$ de $70$',
        o: ['$7$', '$10$', '$60$'],
        a: 0,
        why: '$\\dfrac{10}{100} \\times 70$.',
      },
      {
        q: '$50\\,\\%$ de $36$',
        o: ['$18$', '$50$', '$86$'],
        a: 0,
        why: '$\\dfrac{50}{100} \\times 36$.',
      },
      {
        q: '$\\dfrac{35}{100}$ s’écrit…',
        o: ['$0{,}35$', '$3{,}5$', '$0{,}035$'],
        a: 0,
        why: 'Trente-cinq centièmes.',
      },
    ],
  },
  decimal: {
    name: 'Multiplier par un nombre décimal',
    recall:
      'Multiplier par un nombre plus grand que $1$ agrandit ; multiplier par un nombre plus petit que $1$ réduit.',
    ex: '$50 \\times 1{,}2 = 60$ et $50 \\times 0{,}8 = 40$.',
    lesson: LINEAIRE,
    more: [
      { q: '$30 \\times 1{,}5$', o: ['$45$', '$31{,}5$', '$450$'], a: 0, why: '$30 + 15$.' },
      { q: '$200 \\times 0{,}7$', o: ['$140$', '$1\\,400$', '$200{,}7$'], a: 0, why: '$2 \\times 70$.' },
      { q: '$40 \\times 1{,}1$', o: ['$44$', '$41{,}1$', '$440$'], a: 0, why: '$40 + 4$.' },
    ],
  },
  lineaire: {
    name: 'La fonction linéaire',
    recall: 'Une fonction linéaire multiplie $x$ par un nombre fixe, son coefficient : $f(x) = ax$.',
    ex: 'Avec $f(x) = 1{,}5x$ : $f(20) = 1{,}5 \\times 20 = 30$.',
    lesson: LINEAIRE,
    more: [
      { q: '$f(x) = 3x$ : $f(12)$', o: ['$36$', '$15$', '$312$'], a: 0, why: '$3 \\times 12$.' },
      {
        q: '$k$ est linéaire et $k(5) = 20$. Son coefficient :',
        o: ['$4$', '$15$', '$100$'],
        a: 0,
        why: '$20 \\div 5$.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'pourcentage',
    q: '$20\\,\\%$ de $50$, c’est…',
    o: ['$10$', '$20$', '$30$'],
    a: 0,
    why: '$\\dfrac{20}{100} \\times 50$.',
  },
  {
    skill: 'pourcentage',
    q: 'La fraction $\\dfrac{8}{100}$ s’écrit aussi…',
    o: ['$0{,}08$', '$0{,}8$', '$8{,}00$'],
    a: 0,
    why: 'Huit centièmes : le $8$ est au deuxième rang après la virgule.',
  },
  {
    skill: 'decimal',
    q: 'Le produit $50 \\times 1{,}2$ vaut…',
    o: ['$60$', '$51{,}2$', '$600$'],
    a: 0,
    why: '$50 \\times 1 + 50 \\times 0{,}2$.',
  },
  {
    skill: 'decimal',
    q: 'Le produit $80 \\times 0{,}5$ vaut…',
    o: ['$40$', '$400$', '$80{,}5$'],
    a: 0,
    why: 'Multiplier par $0{,}5$, c’est prendre la moitié.',
  },
  {
    skill: 'lineaire',
    q: 'Une fonction linéaire multiplie $x$ par $0{,}9$. Elle s’écrit…',
    o: ['$f(x) = 0{,}9x$', '$f(x) = x + 0{,}9$', '$f(x) = x - 0{,}9$'],
    a: 0,
    why: 'Le coefficient s’écrit devant $x$.',
  },
  {
    skill: 'lineaire',
    q: '$g$ est linéaire et $g(10) = 12$. Son coefficient est…',
    o: ['$1{,}2$', '$2$', '$120$'],
    a: 0,
    why: '$12 \\div 10$.',
  },
];
const NO = [
  [
    null,
    'Tu as recopié le nombre du pourcentage : il reste à en prendre les centièmes de $50$.',
    'Tu as retiré $20$ à $50$ : prendre un pourcentage, c’est multiplier.',
  ],
  [
    null,
    'Ce nombre vaut huit dixièmes : ici, ce sont des centièmes.',
    'Diviser par $100$ change le nombre : la virgule se déplace.',
  ],
  [
    null,
    'Tu as ajouté $1{,}2$ à $50$ : c’est un produit.',
    'Tu as multiplié par $12$ : $1{,}2$ est dix fois plus petit.',
  ],
  [
    null,
    'Multiplier par un nombre plus petit que $1$ donne un résultat plus petit que $80$.',
    'Tu as ajouté $0{,}5$ à $80$ : c’est un produit.',
  ],
  [
    null,
    'Ici, on ajoute $0{,}9$ : une fonction linéaire multiplie.',
    'Ici, on retire $0{,}9$ : une fonction linéaire multiplie.',
  ],
  [
    null,
    'Tu as soustrait les deux nombres : le coefficient est un quotient.',
    'Tu as multiplié $12$ par $10$ : le coefficient est l’image divisée par le nombre.',
  ],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

const UP = AGRANDISSEUR.t;
const DOWN = -REDUCTEUR.t;
export const YARD = typeset({
  title: 'Augmenter ou baisser d’un pourcentage',
  tagline: 'un pourcentage devient une multiplication',
  world: 'L’atelier d’affiches',
  hello:
    'Aujourd’hui, on prépare les affiches de l’exposition du collège. Dans l’atelier, des machines agrandissent ou réduisent les affiches d’un pourcentage. Regarde bien ce qui en sort.',
  method:
    'La méthode : pour augmenter de $t\\,\\%$, je multiplie par $1 + \\dfrac{t}{100}$ ; pour diminuer de $t\\,\\%$, je multiplie par $1 - \\dfrac{t}{100}$ ; pour retrouver le pourcentage, je compare le coefficient à $1$.',
  goals: [
    'traduire une augmentation en pourcentage par une multiplication',
    'traduire une diminution en pourcentage par une multiplication',
    'retrouver le pourcentage à partir du coefficient multiplicateur',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : un pourcentage d’un nombre, un produit par un décimal, une fonction linéaire.',
      bravo: 'Tout est prêt. L’atelier d’affiches est au bout du couloir.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'L’agrandisseur',
      icon: '🗝',
      module: 1,
      key: {
        id: K.hausse,
        name: 'la clé de l’augmentation',
        rule: 'augmenter de $t\\,\\%$ :\nmultiplier par $1 + \\dfrac{t}{100}$',
      },
      lesson: {
        blocks: [
          ['Propriété', 'Augmenter un nombre de $t\\,\\%$, c’est le multiplier par $1 + \\dfrac{t}{100}$.'],
          [
            'Vocabulaire',
            'Ce nombre s’appelle le *coefficient multiplicateur*. Pour une augmentation, il est plus grand que $1$.',
          ],
          [
            'Remarque',
            'Une augmentation en pourcentage est une *fonction linéaire* : $x \\mapsto \\left(1 + \\dfrac{t}{100}\\right)x$.',
          ],
        ],
        example: `Augmenter de $${UP}\\,\\%$ : $1 + \\dfrac{${UP}}{100} = ${d(coef(UP))}$. Une affiche de $${AFFICHE}$ cm sort à $${AFFICHE} \\times ${d(coef(UP))} = ${after(AFFICHE, UP)}$ cm.`,
      },
      bravo: `L’affiche entière, plus $${UP}\\,\\%$ d’elle-même : une seule multiplication, par $${d(coef(UP))}$.`,
    },
    {
      id: 'k2',
      name: 'Le réducteur',
      icon: '🗝',
      module: 2,
      key: {
        id: K.baisse,
        name: 'la clé de la diminution',
        rule: 'diminuer de $t\\,\\%$ :\nmultiplier par $1 - \\dfrac{t}{100}$',
      },
      lesson: {
        blocks: [
          ['Propriété', 'Diminuer un nombre de $t\\,\\%$, c’est le multiplier par $1 - \\dfrac{t}{100}$.'],
          [
            'Remarque',
            'Ce coefficient multiplicateur est plus petit que $1$ : il dit la part *qui reste*, pas celle qui part.',
          ],
        ],
        example: `Diminuer de $${DOWN}\\,\\%$ : $1 - \\dfrac{${DOWN}}{100} = ${d(coef(-DOWN))}$. Une affiche de $${AFFICHE}$ cm sort à $${AFFICHE} \\times ${d(coef(-DOWN))} = ${after(AFFICHE, -DOWN)}$ cm.`,
      },
      bravo: `Il reste $${100 - DOWN}\\,\\%$ de l’affiche : une seule multiplication, par $${d(coef(-DOWN))}$.`,
    },
    {
      id: 'k3',
      name: 'Les machines sans étiquette',
      icon: '🗝',
      module: 3,
      key: {
        id: K.taux,
        name: 'la clé du pourcentage',
        rule: 'coefficient plus grand que $1$ : augmentation\ncoefficient plus petit que $1$ : diminution',
      },
      lesson: {
        blocks: [
          [
            'Propriété',
            'Multiplier par un nombre *plus grand que $1$*, c’est augmenter. Multiplier par un nombre *plus petit que $1$* (et positif), c’est diminuer.',
          ],
          ['Méthode', 'L’*écart* entre le coefficient et $1$, écrit en centièmes, donne le pourcentage d’évolution.'],
        ],
        example: `$${d(SANS.up / 100)} - 1 = ${d((SANS.up - 100) / 100)}$ : multiplier par $${d(SANS.up / 100)}$, c’est augmenter de $${SANS.up - 100}\\,\\%$. $1 - ${d(SANS.down / 100)} = ${d((100 - SANS.down) / 100)}$ : multiplier par $${d(SANS.down / 100)}$, c’est diminuer de $${100 - SANS.down}\\,\\%$.`,
      },
      bravo: 'Au-dessus de $1$, l’affiche grandit ; en dessous, elle rétrécit. L’écart avec $1$ dit de combien.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Dans l’atelier ou sur ta copie : un pourcentage, un coefficient, une multiplication.',
      rounds: [() => written(WRITTEN.hausse), () => written(WRITTEN.baisse), () => written(WRITTEN.taux)],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo:
        'Une hausse, une baisse, le bilan : deux pourcentages ne s’ajoutent pas, leurs coefficients se multiplient.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les méthodes, un exemple, les pièges.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: '$+\\,t\\,\\%$ : multiplier par $1 + \\dfrac{t}{100}$',
                  name: 'augmenter',
                  ex: `$+\\,${UP}\\,\\%$ : $\\times\\,${d(coef(UP))}$`,
                },
                {
                  rule: '$-\\,t\\,\\%$ : multiplier par $1 - \\dfrac{t}{100}$',
                  name: 'diminuer',
                  ex: `$-\\,${DOWN}\\,\\%$ : $\\times\\,${d(coef(-DOWN))}$`,
                },
                {
                  rule: 'l’écart du coefficient avec $1$',
                  name: 'retrouver le pourcentage',
                  ex: `$\\times\\,${d(SANS.down / 100)}$ : $-\\,${100 - SANS.down}\\,\\%$`,
                },
              ],
              example: [
                `$${MEDIATHEQUE.n} \\times ${d(coef(MEDIATHEQUE.t1))} = ${M2}$, puis $${M2} \\times ${d(coef(MEDIATHEQUE.t2))} = ${M3}$`,
                `$${d(coef(MEDIATHEQUE.t1))} \\times ${d(coef(MEDIATHEQUE.t2))} = ${d(M_C)}$`,
                `au total : une diminution de $${M_T}\\,\\%$`,
              ],
              traps: [
                'Écrire $1{,}8$ pour une augmentation de $8\\,\\%$ : c’est $1{,}08$.',
                'Multiplier par $0{,}2$ pour une diminution de $20\\,\\%$ : on multiplie par ce qui reste.',
                'Lire $-70\\,\\%$ dans le coefficient $0{,}7$ : $70\\,\\%$ est ce qui reste.',
                'Ajouter deux pourcentages qui se suivent : ce sont les coefficients qui se multiplient.',
              ],
              words: [
                ['coefficient multiplicateur', 'le nombre par lequel une évolution multiplie la valeur de départ'],
                ['pourcentage d’évolution', 'l’écart du coefficient avec $1$, écrit en centièmes'],
              ],
            }),
          ),
      ],
    },
  ],
});
