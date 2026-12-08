/**
 * Lesson 2 of « Fonctions linéaires et affines » (3e) — « Fonction affine et sa droite », played in « Le monde
 * réglable » (`tunable-world`) as ONE story, « La tour panoramique » (`world/places.js`): the lifts of a tower — the
 * glass lift, the panoramic one, the car park's cabins, a mystery cabin. This file is the lesson's YARD: what the
 * platform reads of any lesson (its keys and their rules, the warm-up questions, the written answers, the brevet
 * challenge, the fiche). Every number the student reads or must find is COMPUTED here from the situation it belongs to.
 * Learning points: P1 an affine function recognised by its expression f(x) = ax + b (🗝 affine); P2 its graph, a
 * straight line drawn from two points (🗝 droite); P3 the signs of a and b read on the line (🗝 signes); P4 the
 * expression found by calculation from two numbers and their images (🗝 calcul — beyond the programme, the owner's
 * marked extra point).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { affine: 'affine', droite: 'droite', signes: 'signes', calcul: 'calcul' };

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

// —— the lifts of the story: DATA only (`a` metres a second, `b` metres above the ground at the start) ——
/** The glass lift: it leaves a footbridge 12 m above the ground and climbs 3 m a second. */
export const ASCENSEUR = { a: 3, b: 12 };
/** The panoramic lift: it leaves a landing 6 m above the ground and climbs 4 m a second. */
export const PANORAMIQUE = { a: 4, b: 6 };
/** Two readings of a cabin (the lesson window of 🗝 calcul): at 2 s 14 m, at 5 s 23 m. */
export const MESURES = { x1: 2, y1: 14, x2: 5, y2: 23 };
const M_A = (MESURES.y2 - MESURES.y1) / (MESURES.x2 - MESURES.x1);
const M_B = MESURES.y1 - M_A * MESURES.x1;

// —— the written answers ——
/** P1: a pool that already holds 200 L, a hose adds 15 L a minute. */
export const W1 = { a: 15, b: 200, x: 8 };
/** P2: the line of g(x) = 2x + 3 — its points of abscissas 0 and 4. */
export const W2 = { a: 2, b: 3, x: 4 };
/** P3: a cabin that goes DOWN, k(x) = −2x + 18 — where it starts, where it is after 4 s. */
export const W3 = { a: -2, b: 18, x: 4 };
/** P4: f is affine, f(1) = 5 and f(3) = 11. */
export const W4 = { x1: 1, y1: 5, x2: 3, y2: 11 };
const W4_A = (W4.y2 - W4.y1) / (W4.x2 - W4.x1);
const W4_B = W4.y1 - W4_A * W4.x1;
const at = ({ a, b }, x) => a * x + b;

export const WRITTEN = typeset({
  affine: {
    intro: 'Sans l’ascenseur, comme sur ta copie : une fonction à écrire avec $x$.',
    prompt: `Un bassin contient déjà $${W1.b}$ L d’eau. Un tuyau y ajoute $${W1.a}$ L chaque minute. On note $v(x)$ le volume, en litres, au bout de $x$ minutes. Écris $v(x)$, puis calcule le volume au bout de $${W1.x}$ minutes.`,
    template: ['v(x) = ', { a: W1.a }, 'x + ', { a: W1.b }, ' ; volume demandé : ', { a: at(W1, W1.x) }, ' L'],
    help: 'Ce qui revient chaque minute multiplie $x$ ; ce qui est là au départ s’ajoute.',
    bravo: `$v(x) = ${W1.a}x + ${W1.b}$ et $v(${W1.x}) = ${W1.a} \\times ${W1.x} + ${W1.b} = ${at(W1, W1.x)}$ : $${at(W1, W1.x)}$ L au bout de $${W1.x}$ minutes.`,
    lineText: 'le bassin',
    evidence: numbersOf(K.affine, [W1.a, W1.b, at(W1, W1.x)]),
  },
  droite: {
    intro: 'Deux points d’une droite, sans la tracer.',
    prompt: `On trace la droite qui représente la fonction affine $g(x) = ${W2.a}x + ${W2.b}$. Quelle est l’ordonnée de son point d’abscisse $0$ ? Et celle de son point d’abscisse $${W2.x}$ ?`,
    template: ['ordonnée à l’origine : ', { a: at(W2, 0) }, ' ; ordonnée du second point : ', { a: at(W2, W2.x) }],
    help: `L’ordonnée d’un point de la droite est l’image de son abscisse : calcule $g(0)$, puis $g(${W2.x})$.`,
    bravo: `$g(0) = ${at(W2, 0)}$ et $g(${W2.x}) = ${at(W2, W2.x)}$ : la droite passe par $(0\\,;${at(W2, 0)})$ et $(${W2.x}\\,;${at(W2, W2.x)})$.`,
    lineText: 'la droite de g',
    evidence: numbersOf(K.droite, [at(W2, 0), at(W2, W2.x)]),
  },
  signes: {
    intro: 'Une cabine qui descend : un coefficient négatif.',
    prompt: `Une cabine suit $k(x) = ${W3.a}x + ${W3.b}$, où $x$ est la durée en secondes et $k(x)$ sa hauteur en mètres. De quelle hauteur part-elle ? À quelle hauteur est-elle au bout de $${W3.x}$ secondes ?`,
    template: ['hauteur de départ : ', { a: at(W3, 0) }, ' m ; hauteur demandée : ', { a: at(W3, W3.x) }, ' m'],
    help: `La hauteur de départ est l’image de $0$ : c’est $b$. Puis remplace $x$ par $${W3.x}$, en gardant le signe de $a$.`,
    bravo: `$k(0) = ${at(W3, 0)}$ et $k(${W3.x}) = ${W3.a} \\times ${W3.x} + ${W3.b} = ${at(W3, W3.x)}$ : $a$ est négatif, la cabine descend.`,
    lineText: 'la cabine qui descend',
    evidence: numbersOf(K.signes, [at(W3, 0), at(W3, W3.x)]),
  },
  calcul: {
    intro: 'Deux nombres, leurs images : la fonction.',
    prompt: `$f$ est une fonction affine, $f(${W4.x1}) = ${W4.y1}$ et $f(${W4.x2}) = ${W4.y2}$. Écris $f(x)$.`,
    template: ['f(x) = ', { a: W4_A }, 'x + ', { a: W4_B }],
    help: `Entre $${W4.x1}$ et $${W4.x2}$, l’image passe de $${W4.y1}$ à $${W4.y2}$ : divise la différence des images par la différence des nombres, puis retrouve $b$.`,
    bravo: `$a = \\dfrac{${W4.y2} - ${W4.y1}}{${W4.x2} - ${W4.x1}} = ${W4_A}$ et $b = ${W4.y1} - ${W4_A} \\times ${W4.x1} = ${W4_B}$ : $f(x) = ${W4_A}x + ${W4_B}$.`,
    lineText: 'la fonction f',
    evidence: numbersOf(K.calcul, [W4_A, W4_B]),
  },
});

// —— the exam sheet: a tank and its pump ——
export const CITERNE = { x1: 4, y1: 180, x2: 10, y2: 270, k: 6, vide: { a: -20, b: 300 } };
const C_A = (CITERNE.y2 - CITERNE.y1) / (CITERNE.x2 - CITERNE.x1);
const C_B = CITERNE.y1 - C_A * CITERNE.x1;
const C_END = CITERNE.vide.b / -CITERNE.vide.a;
export const BREVET = typeset({
  title: 'La citerne et sa pompe',
  statement: `Une citerne contient déjà de l’eau. Une pompe y ajoute de l’eau à débit régulier : au bout de $${CITERNE.x1}$ minutes la citerne contient $${CITERNE.y1}$ L, au bout de $${CITERNE.x2}$ minutes $${CITERNE.y2}$ L. On note $v(x)$ le volume, en litres, au bout de $x$ minutes. La fonction $v$ est affine.`,
  parts: [
    {
      key: K.calcul,
      q: 'Écris $v(x)$.',
      template: ['v(x) = ', { a: C_A }, 'x + ', { a: C_B }],
      help: `Entre $${CITERNE.x1}$ et $${CITERNE.x2}$ minutes, le volume augmente de $${CITERNE.y2} - ${CITERNE.y1}$ litres : divise par la différence des durées, puis retrouve $b$.`,
      ok: `$a = \\dfrac{${CITERNE.y2} - ${CITERNE.y1}}{${CITERNE.x2} - ${CITERNE.x1}} = ${C_A}$ et $b = ${CITERNE.y1} - ${C_A} \\times ${CITERNE.x1} = ${C_B}$ : $v(x) = ${C_A}x + ${C_B}$.`,
      evidence: numbersOf(K.calcul, [C_A, C_B]),
    },
    {
      key: K.affine,
      q: `Quel volume la citerne contient-elle au bout de $${CITERNE.k}$ minutes ?`,
      template: ['volume demandé : ', { a: C_A * CITERNE.k + C_B }, ' L'],
      help: `Remplace $x$ par $${CITERNE.k}$ dans la formule que tu viens d’écrire.`,
      ok: `$v(${CITERNE.k}) = ${C_A} \\times ${CITERNE.k} + ${C_B} = ${C_A * CITERNE.k + C_B}$.`,
      evidence: numbersOf(K.affine, [C_A * CITERNE.k + C_B]),
    },
    {
      key: K.droite,
      q: 'On trace la droite de $v$ dans un repère. Quelle est son ordonnée à l’origine ?',
      template: ['l’ordonnée à l’origine est ', { a: C_B }],
      help: 'C’est l’ordonnée du point d’abscisse $0$ : calcule $v(0)$.',
      ok: `$v(0) = ${C_B}$ : la droite coupe l’axe des ordonnées au point $(0\\,;${C_B})$. La citerne contenait $${C_B}$ L au départ.`,
      evidence: numbersOf(K.droite, [C_B]),
    },
    {
      key: K.signes,
      q: `Une seconde citerne se vide : son volume est $w(x) = ${CITERNE.vide.a}x + ${CITERNE.vide.b}$. Au bout de combien de minutes est-elle vide ?`,
      template: ['elle est vide au bout de ', { a: C_END }, ' minutes'],
      help: `Le coefficient est négatif : le volume diminue. Résous $${CITERNE.vide.a}x + ${CITERNE.vide.b} = 0$.`,
      ok: `$${-CITERNE.vide.a}x = ${CITERNE.vide.b}$ donne $x = ${C_END}$ : la droite de $w$ descend, et le volume vaut $0$ au bout de $${C_END}$ minutes.`,
      evidence: numbersOf(K.signes, [C_END]),
    },
  ],
});

// —— the warm-up road ——
const BASE = '/courses/college/3e/organisation_gestion_donnees_fonctions';
const PATHS = {
  lineaire: { title: 'Fonction linéaire et proportionnalité', path: `${BASE}/fonction-lineaire` },
  notion: { title: 'Qu’est-ce qu’une fonction ? Image et antécédent', path: `${BASE}/notion-de-fonction` },
  lire: { title: 'Lire une fonction dans un tableau ou sur une courbe', path: `${BASE}/lire-une-fonction` },
};
export const SKILLS = typeset({
  lineaire: {
    name: 'La fonction linéaire',
    recall: 'Une fonction linéaire multiplie $x$ par un nombre fixe : $f(x) = ax$. Sa droite passe par l’origine.',
    ex: 'Avec $f(x) = 6x$ : $f(5) = 6 \\times 5 = 30$.',
    lesson: PATHS.lineaire,
    more: [
      { q: '$g(x) = 7x$ : $g(8)$', o: ['$56$', '$15$', '$78$'], a: 0, why: '$7 \\times 8$.' },
      { q: '$h(x) = 12x$ : $h(0)$', o: ['$0$', '$12$', '$120$'], a: 0, why: '$12 \\times 0$.' },
      {
        q: '$k$ est linéaire et $k(4) = 20$. Son coefficient :',
        o: ['$5$', '$16$', '$80$'],
        a: 0,
        why: '$20 \\div 4$.',
      },
    ],
  },
  image: {
    name: 'Calculer une image',
    recall: 'Pour calculer une image, on remplace $x$ par le nombre : la multiplication d’abord, puis l’addition.',
    ex: 'Avec $f(x) = 3x + 5$ : $f(4) = 3 \\times 4 + 5 = 17$.',
    lesson: PATHS.notion,
    more: [
      { q: '$f(x) = 2x + 9$ : $f(5)$', o: ['$19$', '$28$', '$16$'], a: 0, why: '$2 \\times 5 + 9$.' },
      { q: '$g(x) = 6x + 1$ : $g(3)$', o: ['$19$', '$24$', '$10$'], a: 0, why: '$6 \\times 3 + 1$.' },
      { q: '$-3 \\times 5 + 20$', o: ['$5$', '$35$', '$-75$'], a: 0, why: '$-15 + 20$.' },
    ],
  },
  point: {
    name: 'Un point dans un repère',
    recall:
      'Un point se repère par son abscisse, lue sur l’axe horizontal, puis son ordonnée, lue sur l’axe vertical : $(x\\,; y)$.',
    ex: 'Le point $(3\\,;7)$ : abscisse $3$, ordonnée $7$.',
    lesson: PATHS.lire,
    more: [
      {
        q: 'L’ordonnée du point $(4\\,;11)$ est…',
        o: ['$11$', '$4$', '$15$'],
        a: 0,
        why: 'L’ordonnée s’écrit en second.',
      },
      {
        q: 'Le point d’abscisse $0$ et d’ordonnée $6$ est sur…',
        o: ['l’axe des ordonnées', 'l’axe des abscisses', 'aucun des deux axes'],
        a: 0,
        why: 'Son abscisse est $0$ : il ne s’écarte pas de l’axe vertical.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'lineaire',
    q: 'Avec $f(x) = 9x$, l’image de $4$ est…',
    o: ['$36$', '$13$', '$94$'],
    a: 0,
    why: '$f(4) = 9 \\times 4$.',
  },
  {
    skill: 'lineaire',
    q: 'La droite qui représente une fonction linéaire passe toujours par…',
    o: ['l’origine du repère', 'le point $(1\\,;1)$', 'le point $(0\\,;1)$'],
    a: 0,
    why: 'L’image de $0$ est $a \\times 0 = 0$.',
  },
  {
    skill: 'image',
    q: 'Avec $f(x) = 3x + 5$, $f(4)$ vaut…',
    o: ['$17$', '$27$', '$12$'],
    a: 0,
    why: '$3 \\times 4 + 5$ : la multiplication d’abord.',
  },
  {
    skill: 'image',
    q: 'Le calcul $-2 \\times 4 + 18$ donne…',
    o: ['$10$', '$26$', '$-44$'],
    a: 0,
    why: '$-2 \\times 4 = -8$, puis $-8 + 18$.',
  },
  {
    skill: 'point',
    q: 'Le point d’abscisse $2$ et d’ordonnée $9$ s’écrit…',
    o: ['$(2\\,;9)$', '$(9\\,;2)$', '$(2\\,;-9)$'],
    a: 0,
    why: 'L’abscisse en premier, l’ordonnée en second.',
  },
  {
    skill: 'point',
    q: 'Un point de l’axe des ordonnées a toujours pour abscisse…',
    o: ['$0$', '$1$', 'son ordonnée'],
    a: 0,
    why: 'Sur l’axe vertical, on ne s’écarte ni à droite ni à gauche.',
  },
];
const NO = [
  [
    null,
    'Tu as ajouté $9$ et $4$ : $9x$ est un produit.',
    'Tu as écrit les deux chiffres côte à côte : $9x$ veut dire $9 \\times x$.',
  ],
  [
    null,
    'Le point $(1\\,;1)$ n’est sur la droite que pour un seul coefficient.',
    'Calcule l’image de $0$ par $f(x) = ax$ : ce n’est pas $1$.',
  ],
  [
    null,
    'Tu as ajouté $4$ et $5$ avant de multiplier : la multiplication se fait d’abord.',
    'Tu as additionné les trois nombres : $3x$ est un produit.',
  ],
  [
    null,
    'Tu as oublié le signe de $-2$ : son produit par $4$ est négatif.',
    'Tu as ajouté $4$ et $18$ avant de multiplier : la multiplication se fait d’abord.',
  ],
  [null, 'L’abscisse s’écrit en premier.', 'L’ordonnée est $9$ : aucun signe ne change.'],
  [
    null,
    'Place ce point : il est à une unité à droite de l’axe des ordonnées.',
    'Essaie avec le point d’ordonnée $5$ : est-il sur l’axe vertical quand son abscisse vaut $5$ ?',
  ],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

export const YARD = typeset({
  title: 'Fonction affine et sa droite',
  tagline: 'on multiplie, puis on ajoute',
  world: 'La tour panoramique',
  hello:
    'Aujourd’hui, on monte en haut de la tour panoramique. D’abord l’ascenseur de verre, puis les autres cabines. Regarde bien ce qu’affiche l’altimètre.',
  method:
    'La méthode : je reconnais $f(x) = ax + b$ (un nombre multiplie $x$, un autre s’ajoute) ; je trace sa droite avec deux points ; je lis le signe de $a$ (elle monte ou descend) et de $b$ (son départ) ; je retrouve $a$ et $b$ à partir de deux images.',
  goals: [
    'reconnaître une fonction affine à son expression',
    'tracer sa droite à partir de deux points',
    'lire le signe de $a$ et de $b$ sur la droite',
    'retrouver $a$ et $b$ à partir de deux images',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : une fonction linéaire, une image, un point dans un repère.',
      bravo: 'Tout est prêt. L’ascenseur de verre t’attend au pied de la tour.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'L’ascenseur de verre',
      icon: '🗝',
      module: 1,
      key: {
        id: K.affine,
        name: 'la clé de la fonction affine',
        rule: 'une fonction affine : $f(x) = ax + b$\n$a$ multiplie $x$, $b$ s’ajoute',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'Une fonction *affine* est une fonction qui multiplie $x$ par un nombre $a$, puis ajoute un nombre $b$ : $f(x) = ax + b$.',
          ],
          [
            'Propriété',
            'L’image de $0$ est $b$ : $f(0) = a \\times 0 + b = b$. Quand $b = 0$, la fonction est linéaire.',
          ],
        ],
        example: `L’ascenseur part de $${ASCENSEUR.b}$ m et monte de $${ASCENSEUR.a}$ m chaque seconde : $h(x) = ${ASCENSEUR.a}x + ${ASCENSEUR.b}$. En $5$ secondes, $h(5) = ${ASCENSEUR.a} \\times 5 + ${ASCENSEUR.b} = ${at(ASCENSEUR, 5)}$ m.`,
      },
      bravo: `$h(x) = ${ASCENSEUR.a}x + ${ASCENSEUR.b}$ : ce que chaque seconde ajoute multiplie $x$, la hauteur de départ s’ajoute.`,
    },
    {
      id: 'k2',
      name: 'Le panoramique',
      icon: '🗝',
      module: 2,
      key: {
        id: K.droite,
        name: 'la clé de la droite',
        rule: 'sa représentation : une droite\ndeux points suffisent pour la tracer',
      },
      lesson: {
        blocks: [
          ['Propriété', 'Dans un repère, la représentation graphique d’une fonction affine est une *droite*.'],
          [
            'Méthode',
            'Pour la tracer, *deux points suffisent* : on calcule les images de deux nombres, on place les deux points, on trace la droite.',
          ],
          ['Vocabulaire', 'Le point d’abscisse $0$ a pour ordonnée $b$ : on appelle $b$ l’*ordonnée à l’origine*.'],
        ],
        example: `$h(x) = ${PANORAMIQUE.a}x + ${PANORAMIQUE.b}$ : $h(0) = ${PANORAMIQUE.b}$ et $h(5) = ${at(PANORAMIQUE, 5)}$. La droite passe par les points $(0\\,;${PANORAMIQUE.b})$ et $(5\\,;${at(PANORAMIQUE, 5)})$.`,
      },
      bravo: 'Le départ donne un point de l’axe des ordonnées. Un second point fixe la droite.',
    },
    {
      id: 'k3',
      name: 'Le parking',
      icon: '🗝',
      module: 3,
      key: {
        id: K.signes,
        name: 'la clé des signes',
        rule: '$a > 0$ : la droite monte\n$a < 0$ : la droite descend',
      },
      lesson: {
        blocks: [
          ['Vocabulaire', 'Dans $f(x) = ax + b$, le nombre $a$ s’appelle le *coefficient directeur* de la droite.'],
          [
            'Propriété',
            'Si $a > 0$, la droite monte ; si $a < 0$, elle descend. Si $b > 0$, elle coupe l’axe des ordonnées au-dessus de l’origine ; si $b < 0$, en dessous.',
          ],
        ],
        example:
          'Une cabine part de $9$ m sous le sol et monte : $b < 0$ et $a > 0$, comme $f(x) = 3x - 9$. Une autre part de $20$ m et descend : $b > 0$ et $a < 0$, comme $g(x) = -2x + 20$.',
      },
      bravo: 'Le sens de la droite donne le signe de $a$ ; son départ donne celui de $b$.',
    },
    {
      id: 'k4',
      name: 'La cabine mystère',
      icon: '🗝',
      module: 4,
      key: {
        id: K.calcul,
        name: 'la clé des deux images',
        rule: 'deux nombres et leurs images suffisent\nd’abord $a$, par les différences ; ensuite $b$',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Avec deux nombres et leurs images : $a$ est la *différence des images* divisée par la *différence des nombres*. Ensuite, $b$ est une image moins $a$ fois son nombre.',
          ],
        ],
        example: `$h(${MESURES.x1}) = ${MESURES.y1}$ et $h(${MESURES.x2}) = ${MESURES.y2}$ : $a = \\dfrac{${MESURES.y2} - ${MESURES.y1}}{${MESURES.x2} - ${MESURES.x1}} = ${M_A}$, puis $b = ${MESURES.y1} - ${M_A} \\times ${MESURES.x1} = ${M_B}$. Donc $h(x) = ${M_A}x + ${M_B}$.`,
      },
      bravo: 'La différence des images divisée par la différence des nombres : voilà $a$. Une image donne ensuite $b$.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Quatre réponses à écrire, comme sur ta copie.',
      bravo: 'Dans la tour ou sur ta copie : une fonction, une droite, des signes, deux images.',
      rounds: [
        () => written(WRITTEN.affine),
        () => written(WRITTEN.droite),
        () => written(WRITTEN.signes),
        () => written(WRITTEN.calcul),
      ],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 6,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'La fonction, une image, l’ordonnée à l’origine, une citerne qui se vide : les quatre clés.',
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
                  rule: '$f(x) = ax + b$ : on multiplie, puis on ajoute',
                  name: 'reconnaître',
                  ex: `$h(x) = ${ASCENSEUR.a}x + ${ASCENSEUR.b}$`,
                },
                {
                  rule: 'une droite : deux points suffisent',
                  name: 'tracer',
                  ex: `$(0\\,;${PANORAMIQUE.b})$ et $(5\\,;${at(PANORAMIQUE, 5)})$`,
                },
                {
                  rule: '$a$ : le sens ; $b$ : le départ',
                  name: 'lire les signes',
                  ex: '$-2x + 20$ descend, part de $20$',
                },
                {
                  rule: '$a$ par les différences, puis $b$',
                  name: 'retrouver $a$ et $b$',
                  ex: `$\\dfrac{${MESURES.y2} - ${MESURES.y1}}{${MESURES.x2} - ${MESURES.x1}} = ${M_A}$`,
                },
              ],
              example: [
                `$v(${CITERNE.x1}) = ${CITERNE.y1}$ et $v(${CITERNE.x2}) = ${CITERNE.y2}$ donnent $a = ${C_A}$`,
                `$b = ${CITERNE.y1} - ${C_A} \\times ${CITERNE.x1} = ${C_B}$ : $v(x) = ${C_A}x + ${C_B}$`,
                `la droite coupe l’axe des ordonnées en $(0\\,;${C_B})$`,
              ],
              traps: [
                'Échanger $a$ et $b$ : ce qui se répète multiplie $x$.',
                'Faire partir la droite de l’origine alors que $b$ n’est pas $0$.',
                'Lire le signe de $b$ sur la pente de la droite.',
                'Diviser une image par son nombre, comme pour une fonction linéaire.',
              ],
              words: [
                ['fonction affine', 'une fonction de la forme $x \\mapsto ax + b$'],
                ['coefficient directeur', 'le nombre $a$ : il dit si la droite monte ou descend'],
                ['ordonnée à l’origine', 'le nombre $b$ : l’image de $0$'],
              ],
            }),
          ),
      ],
    },
  ],
});
