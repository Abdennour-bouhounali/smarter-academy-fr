/**
 * Lesson 1 of « Fonctions linéaires et affines » (3e) — « Fonction linéaire et proportionnalité », played in « Le monde
 * réglable » (`tunable-world`) as ONE story, « La randonnée au lac » (`world/places.js`): a fountain, a trail, other
 * walkers, the hut's kitchen — he WALKS the whole way. This file is the lesson's YARD: what the platform reads of any
 * lesson (its keys and their rules, the warm-up questions, the written answers, the brevet challenge, the fiche).
 * Every number the student reads or must find is COMPUTED here from the situation it belongs to.
 * Learning points: P1 a linear function recognised by its expression f(x) = ax (🗝 lineaire); P2 its graph, a straight
 * line through the origin (🗝 droite); P4 its coefficient from a number and its image (🗝 coefficient); P3 a situation
 * of proportionality modelled by a linear function (🗝 modeliser). The keys follow the story, not the numbering.
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { lineaire: 'lineaire', droite: 'droite', coefficient: 'coefficient', modeliser: 'modeliser' };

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

// —— the meters of the story: DATA only (`a` per unit; nothing at the start: b = 0) ——
/** The fountain's tap: 15 cL a second into the can. */
export const FONTAINE = { a: 15, b: 0 };
/** His walk on the trail: 52 m a minute. */
export const SENTIER = { a: 52, b: 0 };
/** The hut's crêpe batter: 40 g of flour a ladle, the scale set to zero under the bowl. */
export const REFUGE = { a: 40, b: 0 };

/** A table of values as KaTeX. */
const tableTex = (top, bottom, xs, ys) =>
  `$\\begin{array}{|c|${'c|'.repeat(xs.length)}}\\hline ${top} & ${xs.join(' & ')} \\\\ \\hline ${bottom} & ${ys.join(
    ' & ',
  )} \\\\ \\hline\\end{array}$`;

// —— the written answers ——
/** P1: a drinks dispenser — 18 cL a second. */
export const W1 = { a: 18, x: 7 };
/** P2: the line of g(x) = 9x — the point of abscissa 6, the point of ordinate 108. */
export const W2 = { a: 9, x: 6, y: 108 };
/** P4: h is linear and h(8) = 360. */
export const W4 = { x: 8, y: 360, k: 3 };
/** P3: a cake — 35 g of sugar a person. */
export const W3 = { a: 35, x: 12, y: 525 };
const W4_A = W4.y / W4.x;

export const WRITTEN = typeset({
  lineaire: {
    intro: 'Sans la fontaine, comme sur ta copie : une fonction à écrire avec $x$.',
    prompt: `Un distributeur verse $${W1.a}$ cL de jus chaque seconde. On note $f(x)$ le volume, en centilitres, versé en $x$ secondes. Écris $f(x)$, puis calcule le volume versé en $${W1.x}$ secondes.`,
    template: ['f(x) = ', { a: W1.a }, 'x ; volume demandé : ', { a: W1.a * W1.x }, ' cL'],
    help: 'Chaque seconde ajoute la même quantité : le nombre de secondes est multiplié par cette quantité.',
    bravo: `$f(x) = ${W1.a}x$ et $f(${W1.x}) = ${W1.a} \\times ${W1.x} = ${W1.a * W1.x}$ : $${W1.a * W1.x}$ cL en $${W1.x}$ secondes.`,
    lineText: 'le distributeur de jus',
    evidence: numbersOf(K.lineaire, [W1.a, W1.a * W1.x]),
  },
  droite: {
    intro: 'Deux points d’une droite, sans la tracer.',
    prompt: `On trace la droite qui représente la fonction linéaire $g(x) = ${W2.a}x$. Quelle est l’ordonnée de son point d’abscisse $${W2.x}$ ? Quelle est l’abscisse de son point d’ordonnée $${W2.y}$ ?`,
    template: ['ordonnée cherchée : ', { a: W2.a * W2.x }, ' ; abscisse cherchée : ', { a: W2.y / W2.a }],
    help: `L’ordonnée d’un point de la droite est l’image de son abscisse : $g(${W2.x})$. Pour l’abscisse, résous $${W2.a}x = ${W2.y}$.`,
    bravo: `$g(${W2.x}) = ${W2.a * W2.x}$ : le point $(${W2.x}\\,;${W2.a * W2.x})$. Et $${W2.a}x = ${W2.y}$ donne $x = ${W2.y / W2.a}$.`,
    lineText: 'la droite de g',
    evidence: numbersOf(K.droite, [W2.a * W2.x, W2.y / W2.a]),
  },
  coefficient: {
    intro: 'Un nombre, son image : le coefficient.',
    prompt: `$h$ est une fonction linéaire et $h(${W4.x}) = ${W4.y}$. Quel est son coefficient ? Calcule ensuite $h(${W4.k})$.`,
    template: ['coefficient : ', { a: W4_A }, ' ; image demandée : ', { a: W4_A * W4.k }],
    help: `$h(x) = ax$, donc $a \\times ${W4.x} = ${W4.y}$ : divise l’image par le nombre.`,
    bravo: `$a = ${W4.y} \\div ${W4.x} = ${W4_A}$, donc $h(x) = ${W4_A}x$ et $h(${W4.k}) = ${W4_A * W4.k}$.`,
    lineText: 'la fonction h',
    evidence: numbersOf(K.coefficient, [W4_A, W4_A * W4.k]),
  },
  modeliser: {
    intro: 'Une recette : une situation de proportionnalité.',
    prompt: `Pour un gâteau, on compte $${W3.a}$ g de sucre par personne. On note $s(x)$ la masse de sucre, en grammes, pour $x$ personnes. Quelle masse faut-il pour $${W3.x}$ personnes ? Pour combien de personnes utilise-t-on $${W3.y}$ g de sucre ?`,
    template: ['masse de sucre : ', { a: W3.a * W3.x }, ' g ; nombre de personnes : ', { a: W3.y / W3.a }],
    help: `La masse est proportionnelle au nombre de personnes : $s(x) = ${W3.a}x$. Pour la seconde question, résous $${W3.a}x = ${W3.y}$.`,
    bravo: `$s(${W3.x}) = ${W3.a} \\times ${W3.x} = ${W3.a * W3.x}$. Et $${W3.a}x = ${W3.y}$ donne $x = ${W3.y / W3.a}$.`,
    lineText: 'la recette du gâteau',
    evidence: numbersOf(K.modeliser, [W3.a * W3.x, W3.y / W3.a]),
  },
});

// —— the exam sheet: a pump and its basin ——
export const POMPE = { x: 3, y: 54, k: 7, at: 10, target: 270 };
const POMPE_A = POMPE.y / POMPE.x;
export const BREVET = typeset({
  title: 'La pompe et le bassin',
  statement: `Une pompe remplit un bassin vide à débit régulier : elle verse $${POMPE.y}$ L en $${POMPE.x}$ minutes. On note $v(x)$ le volume d’eau, en litres, au bout de $x$ minutes. La fonction $v$ est linéaire.`,
  parts: [
    {
      key: K.coefficient,
      q: 'Quel est le coefficient de la fonction $v$ ?',
      template: ['le coefficient est ', { a: POMPE_A }],
      help: `On sait que $v(${POMPE.x}) = ${POMPE.y}$ : divise l’image par le nombre.`,
      ok: `$${POMPE.y} \\div ${POMPE.x} = ${POMPE_A}$ : la pompe verse $${POMPE_A}$ L par minute.`,
      evidence: numbersOf(K.coefficient, [POMPE_A]),
    },
    {
      key: K.lineaire,
      q: `Écris $v(x)$, puis calcule le volume au bout de $${POMPE.k}$ minutes.`,
      template: ['v(x) = ', { a: POMPE_A }, 'x ; volume demandé : ', { a: POMPE_A * POMPE.k }, ' L'],
      help: 'Une fonction linéaire s’écrit $ax$, avec le coefficient que tu viens de trouver.',
      ok: `$v(x) = ${POMPE_A}x$ et $v(${POMPE.k}) = ${POMPE_A} \\times ${POMPE.k} = ${POMPE_A * POMPE.k}$.`,
      evidence: numbersOf(K.lineaire, [POMPE_A, POMPE_A * POMPE.k]),
    },
    {
      key: K.droite,
      q: `On trace la droite de $v$ dans un repère. Quelle est l’ordonnée de son point d’abscisse $${POMPE.at}$ ?`,
      template: ['l’ordonnée de ce point est ', { a: POMPE_A * POMPE.at }],
      help: `L’ordonnée est l’image de l’abscisse : calcule $v(${POMPE.at})$.`,
      ok: `$v(${POMPE.at}) = ${POMPE_A * POMPE.at}$ : la droite passe par l’origine et par le point $(${POMPE.at}\\,;${POMPE_A * POMPE.at})$.`,
      evidence: numbersOf(K.droite, [POMPE_A * POMPE.at]),
    },
    {
      key: K.modeliser,
      q: `Le bassin contient $${POMPE.target}$ L. Au bout de combien de minutes est-il plein ?`,
      template: ['le bassin est plein au bout de ', { a: POMPE.target / POMPE_A }, ' minutes'],
      help: `Résous $${POMPE_A}x = ${POMPE.target}$.`,
      ok: `$x = ${POMPE.target} \\div ${POMPE_A} = ${POMPE.target / POMPE_A}$ : le bassin est plein au bout de $${POMPE.target / POMPE_A}$ minutes.`,
      evidence: numbersOf(K.modeliser, [POMPE.target / POMPE_A]),
    },
  ],
});

// —— the warm-up road ——
const BASE = '/courses/college/3e/organisation_gestion_donnees_fonctions';
const PATHS = {
  notion: { title: 'Qu’est-ce qu’une fonction ? Image et antécédent', path: `${BASE}/notion-de-fonction` },
  lire: { title: 'Lire une fonction dans un tableau ou sur une courbe', path: `${BASE}/lire-une-fonction` },
  antecedent: { title: 'Trouver un antécédent par le calcul', path: `${BASE}/antecedent-par-le-calcul` },
};
export const SKILLS = typeset({
  image: {
    name: 'L’image d’un nombre',
    recall: 'L’image de $a$ par $f$, c’est $f(a)$ : on remplace $x$ par $a$, puis on calcule.',
    ex: 'Avec $f(x) = 6x$ : $f(5) = 6 \\times 5 = 30$.',
    lesson: PATHS.notion,
    more: [
      { q: '$g(x) = 4x$ : $g(9)$', o: ['$36$', '$13$', '$49$'], a: 0, why: '$4 \\times 9$.' },
      { q: '$h(x) = 11x$ : $h(3)$', o: ['$33$', '$14$', '$113$'], a: 0, why: '$11 \\times 3$.' },
      { q: '$k(x) = 8x$ : $k(0)$', o: ['$0$', '$8$', '$80$'], a: 0, why: '$8 \\times 0$.' },
    ],
  },
  tableau: {
    name: 'Un tableau de proportionnalité',
    recall:
      'Dans un tableau de proportionnalité, on passe de la première ligne à la seconde en multipliant toujours par le même nombre.',
    ex: 'De $3$ à $21$ et de $5$ à $35$ : on multiplie par $7$.',
    lesson: PATHS.lire,
    more: [
      {
        q: `${tableTex('x', 'y', [2, 6], [10, 30])} On multiplie par…`,
        o: ['$5$', '$8$', '$20$'],
        a: 0,
        why: '$10 \\div 2 = 30 \\div 6 = 5$.',
      },
      {
        q: `${tableTex('x', 'y', [4, 9], [12, '?'])} Le nombre qui manque est…`,
        o: ['$27$', '$17$', '$36$'],
        a: 0,
        why: 'On multiplie par $3$ : $9 \\times 3$.',
      },
    ],
  },
  antecedent: {
    name: 'Trouver un antécédent',
    recall: 'L’antécédent de $c$ par $f$ est le nombre $x$ tel que $f(x) = c$ : on résout l’équation.',
    ex: '$6x = 54$ : $x = 54 \\div 6 = 9$.',
    lesson: PATHS.antecedent,
    more: [
      { q: '$5x = 45$', o: ['$x = 9$', '$x = 40$', '$x = 225$'], a: 0, why: '$45 \\div 5$.' },
      { q: '$12x = 60$', o: ['$x = 5$', '$x = 48$', '$x = 72$'], a: 0, why: '$60 \\div 12$.' },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'image',
    q: 'Avec $f(x) = 7x$, l’image de $6$ est…',
    o: ['$42$', '$13$', '$76$'],
    a: 0,
    why: '$f(6) = 7 \\times 6$.',
  },
  {
    skill: 'image',
    q: 'Avec $g(x) = 15x$, $g(4)$ vaut…',
    o: ['$60$', '$19$', '$154$'],
    a: 0,
    why: '$15x$ veut dire $15 \\times x$ : $15 \\times 4$.',
  },
  {
    skill: 'tableau',
    q: `${tableTex('x', 'y', [3, 5, 8], [24, 40, 64])} Dans ce tableau de proportionnalité, on multiplie par…`,
    o: ['$8$', '$21$', '$16$'],
    a: 0,
    why: '$24 \\div 3 = 40 \\div 5 = 8$.',
  },
  {
    skill: 'tableau',
    q: `${tableTex('x', 'y', [2, 7], [12, '?'])} Dans ce tableau de proportionnalité, le nombre qui manque est…`,
    o: ['$42$', '$17$', '$84$'],
    a: 0,
    why: 'On multiplie par $6$ : $7 \\times 6$.',
  },
  {
    skill: 'antecedent',
    q: 'La solution de $9x = 72$ est…',
    o: ['$x = 8$', '$x = 63$', '$x = 648$'],
    a: 0,
    why: 'On divise les deux membres par $9$.',
  },
  {
    skill: 'antecedent',
    q: 'L’antécédent de $100$ par $h : x \\mapsto 25x$ est…',
    o: ['$4$', '$75$', '$2\\,500$'],
    a: 0,
    why: 'On cherche $x$ tel que $25x = 100$ : $100 \\div 25$.',
  },
];
const NO = [
  [
    null,
    'Tu as ajouté $7$ et $6$ : entre $7$ et $x$, il y a une multiplication.',
    'Tu as écrit les deux chiffres côte à côte : $7x$ veut dire $7 \\times x$.',
  ],
  [
    null,
    'Tu as ajouté $15$ et $4$ : $15x$ est un produit.',
    'Tu as collé le $4$ derrière $15$ : $15x$ veut dire $15 \\times x$.',
  ],
  [
    null,
    'Tu as soustrait : dans un tableau de proportionnalité, on multiplie.',
    'Vérifie avec la première colonne : $3$ multiplié par ton nombre donne-t-il $24$ ?',
  ],
  [
    null,
    'Tu as ajouté le même nombre : dans un tableau de proportionnalité, on multiplie.',
    'Cherche d’abord par combien on multiplie $2$ pour obtenir $12$, puis utilise ce nombre.',
  ],
  [
    null,
    'Tu as soustrait $9$ : $9x$ est un produit, on le défait par une division.',
    'Tu as multiplié : pour défaire une multiplication par $9$, on divise.',
  ],
  [
    null,
    'Tu as soustrait $25$ : la fonction multiplie, on revient en arrière en divisant.',
    'Tu as calculé l’image de $100$ : ici $100$ est ce qui sort de la fonction.',
  ],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

export const YARD = typeset({
  title: 'Fonction linéaire et proportionnalité',
  tagline: 'un seul nombre, une droite par l’origine',
  world: 'La randonnée au lac',
  hello:
    'Aujourd’hui, on marche jusqu’au lac. D’abord la fontaine pour remplir le bidon, puis le sentier. Regarde bien ce que comptent la jauge et le podomètre.',
  method:
    'La méthode : je reconnais $f(x) = ax$ (un nombre qui multiplie $x$, rien d’autre) ; je trace sa droite depuis l’origine avec un autre point ; je retrouve $a$ en divisant une image par son nombre ; je modélise une situation de proportionnalité par $x \\mapsto ax$.',
  goals: [
    'reconnaître une fonction linéaire à son expression',
    'tracer sa droite, qui passe par l’origine',
    'trouver son coefficient avec un nombre et son image',
    'modéliser une situation de proportionnalité',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : une image, un tableau de proportionnalité, un antécédent.',
      bravo: 'Tout est prêt. La fontaine est au bout de l’allée.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'La fontaine',
      icon: '🗝',
      module: 1,
      key: {
        id: K.lineaire,
        name: 'la clé de la fonction linéaire',
        rule: 'une fonction linéaire : $f(x) = ax$\nun seul nombre, et il multiplie $x$',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'Une fonction *linéaire* est une fonction qui multiplie $x$ par un nombre fixe $a$ : $f(x) = ax$. Le nombre $a$ s’appelle son *coefficient*.',
          ],
          ['Propriété', 'L’image de $0$ par une fonction linéaire est toujours $0$ : $f(0) = a \\times 0 = 0$.'],
        ],
        example: `Le robinet verse $${FONTAINE.a}$ cL chaque seconde : $f(x) = ${FONTAINE.a}x$. En $8$ secondes, $f(8) = ${FONTAINE.a} \\times 8 = ${FONTAINE.a * 8}$ cL.`,
      },
      bravo: `$f(x) = ${FONTAINE.a}x$ : le nombre de secondes, multiplié par ce que verse le robinet en une seconde.`,
    },
    {
      id: 'k2',
      name: 'Le sentier',
      icon: '🗝',
      module: 2,
      key: {
        id: K.droite,
        name: 'la clé de la droite',
        rule: 'sa représentation : une droite qui passe par l’origine\nun autre point suffit : $(x\\,; ax)$',
      },
      lesson: {
        blocks: [
          [
            'Propriété',
            'Dans un repère, la représentation graphique d’une fonction linéaire est une *droite qui passe par l’origine*.',
          ],
          [
            'Méthode',
            'Pour la tracer, on calcule l’image d’un nombre, on place ce point, puis on trace la droite qui passe par l’origine et par ce point.',
          ],
        ],
        example: `$d(x) = ${SENTIER.a}x$ : $d(5) = ${SENTIER.a * 5}$. La droite passe par l’origine et par le point $(5\\,;${SENTIER.a * 5})$.`,
      },
      bravo: 'Au départ, $0$ minute et $0$ mètre : la droite part de l’origine. Un seul autre point la fixe.',
    },
    {
      id: 'k3',
      name: 'Les marcheurs',
      icon: '🗝',
      module: 3,
      key: {
        id: K.coefficient,
        name: 'la clé du coefficient',
        rule: 'un nombre et son image suffisent\n$a = f(x) \\div x$',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Si l’on connaît un nombre non nul et son image par une fonction linéaire, on trouve le coefficient en *divisant l’image par le nombre*.',
          ],
        ],
        example:
          'Une marcheuse parcourt $280$ m en $4$ min : $a = 280 \\div 4 = 70$, donc $d(x) = 70x$. On vérifie : $70 \\times 4 = 280$.',
      },
      bravo: 'L’image divisée par le nombre : voilà le coefficient.',
    },
    {
      id: 'k4',
      name: 'Le refuge',
      icon: '🗝',
      module: 4,
      key: {
        id: K.modeliser,
        name: 'la clé de la proportionnalité',
        rule: 'une situation de proportionnalité : $f(x) = ax$\npour 1 unité : $a$',
      },
      lesson: {
        blocks: [
          [
            'Propriété',
            'Une situation de *proportionnalité* se modélise par une fonction linéaire. Son coefficient est le coefficient de proportionnalité : ce qui correspond à *une* unité.',
          ],
          [
            'Vocabulaire',
            'On dit que la fonction *modélise* la situation : sa formule permet de calculer une image, ou de retrouver un antécédent en résolvant $ax = c$.',
          ],
        ],
        example: `Une louche pèse $${REFUGE.a}$ g : $m(x) = ${REFUGE.a}x$. Pour $${REFUGE.a * 13}$ g de farine, on résout $${REFUGE.a}x = ${REFUGE.a * 13}$ : $x = 13$ louches.`,
      },
      bravo: 'Chaque louche ajoute la même masse, et sans louche il n’y a rien : c’est proportionnel.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Quatre réponses à écrire, comme sur ta copie.',
      bravo: 'Sur le sentier ou sur ta copie : une fonction, une droite, un coefficient, une situation.',
      rounds: [
        () => written(WRITTEN.lineaire),
        () => written(WRITTEN.droite),
        () => written(WRITTEN.coefficient),
        () => written(WRITTEN.modeliser),
      ],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 6,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Le coefficient, la fonction, un point de la droite, une durée : les quatre clés.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 5,
      text: 'Ta page de révision : les méthodes, un exemple, les pièges.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: '$f(x) = ax$ : un nombre qui multiplie $x$',
                  name: 'reconnaître',
                  ex: `$f(x) = ${FONTAINE.a}x$`,
                },
                {
                  rule: 'une droite qui passe par l’origine',
                  name: 'tracer',
                  ex: `l’origine et $(5\\,;${SENTIER.a * 5})$`,
                },
                { rule: '$a = f(x) \\div x$', name: 'trouver le coefficient', ex: '$280 \\div 4 = 70$' },
                {
                  rule: 'proportionnalité : $f(x) = ax$',
                  name: 'modéliser',
                  ex: `$${REFUGE.a}x = ${REFUGE.a * 13}$ : $x = 13$`,
                },
              ],
              example: [
                `$v(${POMPE.x}) = ${POMPE.y}$ donne $a = ${POMPE_A}$ : $v(x) = ${POMPE_A}x$`,
                `la droite passe par l’origine et par $(${POMPE.at}\\,;${POMPE_A * POMPE.at})$`,
                `$${POMPE_A}x = ${POMPE.target}$ : $x = ${POMPE.target / POMPE_A}$`,
              ],
              traps: [
                'Prendre $ax + b$ ou $x + a$ pour une fonction linéaire.',
                'Tracer une droite qui ne passe pas par l’origine.',
                'Diviser le nombre par son image pour trouver le coefficient.',
                'Utiliser une fonction linéaire quand la grandeur ne part pas de $0$.',
              ],
              words: [
                ['fonction linéaire', 'une fonction de la forme $x \\mapsto ax$'],
                ['coefficient', 'le nombre $a$ qui multiplie $x$'],
                ['origine', 'le point $(0\\,;0)$ du repère'],
              ],
            }),
          ),
      ],
    },
  ],
});
