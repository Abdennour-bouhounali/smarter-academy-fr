/**
 * Lesson 4 of « Résoudre des équations » (3e) — « Résoudre l’équation x² = a », played in the flat world « La chambre
 * forte » (`vault`). Every number the student reads or must find is COMPUTED from the equation it belongs to.
 * Learning points: P1 the number of solutions of x² = a by the sign of a (🗝 combien); P2 for a positive, the two
 * solutions √a and −√a (🗝 racines); P3 an equation that reduces to x² = a (🗝 ramener).
 * Situation: a square terrace of 49 m² — its side is 7 m; but HOW MANY NUMBERS have the square 49? The vault's mirror
 * lock: a key on the number line and its square above it — two keys for one area, one for zero, none below zero.
 */
import {
  text,
  forge,
  written,
  brevet,
  fiche,
  sorter,
  mirror,
  plate,
  C,
  numbersOf,
  squareRootsOf,
  runOf,
} from '../../../../../../common/gameworld/riddleIsle';
import { GENERATORS } from './waves';

const K = { combien: 'combien', racines: 'racines', ramener: 'ramener' };
const eq = (a) => `$x^2 = ${a}$`;

export const TERRACE = 49; // m²
export const LOCKS = { two: 25, one: 0, none: -9, exact: 7, big: 36 };

export const W1 = { two: 81, none: -5 }; // how many solutions?
export const W2 = 64; // x² = 64
export const W3 = { k: 2, c: 50 }; // 2x² = 50
export const W4 = { c: 9 }; // x² + 9 = 0
const W3_A = W3.c / W3.k,
  W3_R = Math.sqrt(W3_A);

export const WRITTEN = {
  combien: {
    intro: 'Sans machine, comme sur ta copie : le signe suffit.',
    prompt: 'Écris le nombre de solutions de chaque équation.',
    template: [
      `$x^2 = ${W1.two}$ : `,
      { a: 2 },
      '   ;   $x^2 = 0$ : ',
      { a: 1 },
      `   ;   $x^2 = ${W1.none}$ : `,
      { a: 0 },
    ],
    help: 'Positif : deux nombres opposés. Zéro : seulement 0. Négatif : aucun, un carré n’est jamais négatif.',
    bravo: 'Deux, une, aucune : tout se lit sur le signe du nombre de droite.',
    lineText: 'combien de solutions ?',
    evidence: numbersOf(K.combien, [2, 1, 0]),
  },
  racines: {
    intro: 'Par écrit : les DEUX solutions.',
    prompt: `Résous ${eq(W2)}. Écris la solution positive en premier.`,
    template: ['x = ', { a: Math.sqrt(W2) }, '   ou   ', 'x = ', { a: -Math.sqrt(W2) }],
    help: `Cherche le nombre positif dont le carré est ${W2}, puis son opposé.`,
    bravo: `$x = ${Math.sqrt(W2)}$ ou $x = -${Math.sqrt(W2)}$ : deux nombres opposés.`,
    lineText: eq(W2),
    evidence: squareRootsOf(K.racines, W2),
  },
  isoler: {
    intro: 'Ici, c’est $2x^2$ qui est donné : isole d’abord $x^2$.',
    prompt: `On veut résoudre $${W3.k}x^2 = ${W3.c}$. Divise les deux membres par ${W3.k}.`,
    template: ['x² = ', { a: W3_A }],
    help: `$${W3.c} \\div ${W3.k}$.`,
    bravo: `${eq(W3_A)} : maintenant on sait résoudre.`,
    lineText: `$${W3.k}x^2 = ${W3.c}$`,
  },
  ramener: {
    intro: 'Et maintenant, les solutions.',
    prompt: `$${W3.k}x^2 = ${W3.c}$ est devenue ${eq(W3_A)}. Écris la solution positive en premier.`,
    template: ['x = ', { a: W3_R }, '   ou   ', 'x = ', { a: -W3_R }],
    help: `Les deux nombres dont le carré est ${W3_A}.`,
    bravo: `$x = ${W3_R}$ ou $x = -${W3_R}$.`,
    lineText: eq(W3_A),
    evidence: squareRootsOf(K.ramener, W3_A),
  },
  aucune: {
    intro: 'Attention au signe une fois $x^2$ isolé.',
    prompt: `On veut résoudre $x^2 + ${W4.c} = 0$. Isole $x^2$, puis écris le nombre de solutions.`,
    template: ['x² = −', { a: W4.c }, '   donc   ', { a: 0 }, ' solution'],
    help: `On retire ${W4.c} aux deux membres : le membre de droite devient négatif.`,
    bravo: `$x^2 = -${W4.c}$ : aucun nombre n’a un carré négatif.`,
    lineText: `$x^2 + ${W4.c} = 0$`,
  },
};

// —— the exam sheet ——
export const EX = { area: 121, k: 3, c: 147, plus: 20, to: 4 };
const EX_A = EX.c / EX.k,
  EX_R = Math.sqrt(EX_A);
export const BREVET = {
  title: 'Un carré et deux équations',
  statement: `Un terrain carré a une aire de <b>${EX.area} m²</b>. On appelle $x$ la longueur de son côté, en mètres : $x^2 = ${EX.area}$.`,
  parts: [
    {
      key: K.racines,
      q: `L’équation $x^2 = ${EX.area}$ a deux solutions. Écris la positive en premier.`,
      template: ['x = ', { a: Math.sqrt(EX.area) }, '   ou   ', 'x = ', { a: -Math.sqrt(EX.area) }],
      help: `Le nombre positif dont le carré est ${EX.area}, et son opposé.`,
      ok: `$x = ${Math.sqrt(EX.area)}$ ou $x = -${Math.sqrt(EX.area)}$`,
      evidence: squareRootsOf(K.racines, EX.area),
    },
    {
      key: K.combien,
      q: 'Quelle est la longueur du côté du terrain, en mètres ?',
      template: ['côté : ', { a: Math.sqrt(EX.area) }, ' m'],
      help: 'Une longueur est positive : une seule des deux solutions convient.',
      ok: `Le côté mesure ${Math.sqrt(EX.area)} m : la solution négative n’est pas une longueur.`,
    },
    {
      key: K.ramener,
      q: `Résous $${EX.k}x^2 = ${EX.c}$. Écris la solution positive en premier.`,
      template: ['x = ', { a: EX_R }, '   ou   ', 'x = ', { a: -EX_R }],
      help: `Divise d’abord les deux membres par ${EX.k}.`,
      ok: `$x^2 = ${EX_A}$, donc $x = ${EX_R}$ ou $x = -${EX_R}$`,
      evidence: squareRootsOf(K.ramener, EX_A),
    },
    {
      key: K.combien,
      q: `Combien de solutions a l’équation $x^2 + ${EX.plus} = ${EX.to}$ ?`,
      template: ['nombre de solutions : ', { a: 0 }],
      help: `Isole $x^2$ : retire ${EX.plus} aux deux membres, puis regarde le signe.`,
      ok: `$x^2 = ${EX.to - EX.plus}$ : aucune solution, un carré n’est jamais négatif.`,
    },
  ],
};

// —— drawings ——
const W = (t, fill = '#fff') => ((t.style.fill = fill), t);
const board = (x, y, w, h, lines) => {
  plate(x, y, w, h);
  lines.forEach((l, i) => W(text(l, x + w / 2, y + 44 + i * 34, i === 0 ? 22 : 20), C.ink));
};
const PATHS = {
  produit: {
    title: 'Résoudre une équation produit nul',
    path: '/courses/college/3e/nombres_calculs/equation-produit-nul',
  },
  carres: {
    title: 'Factoriser une différence de deux carrés',
    path: '/courses/college/3e/nombres_calculs/difference-de-deux-carres',
  },
};
export const SKILLS = {
  carre: {
    name: 'Le carré d’un nombre',
    recall: 'Le carré d’un nombre est ce nombre multiplié par lui-même. Le carré d’un nombre négatif est positif.',
    ex: '$7^2 = 49$ ; $(-7)^2 = (-7) \\times (-7) = 49$.',
    lesson: PATHS.carres,
    more: [
      { q: '$9^2$', o: ['81', '18', '99'], a: 0, why: '$9 \\times 9 = 81$.' },
      { q: '$(-4)^2$', o: ['16', '−16', '−8'], a: 0, why: 'Moins par moins donne plus.' },
      { q: '$(-10)^2$', o: ['100', '−100', '−20'], a: 0, why: '$(-10) \\times (-10) = 100$.' },
    ],
  },
  racine: {
    name: 'La racine carrée',
    recall: 'La racine carrée de $a$ est le nombre POSITIF dont le carré est $a$.',
    ex: '$\\sqrt{36} = 6$, car $6^2 = 36$.',
    lesson: PATHS.carres,
    more: [
      { q: '$\\sqrt{25}$', o: ['5', '12,5', '−5'], a: 0, why: '$5^2 = 25$, et une racine carrée est positive.' },
      { q: '$\\sqrt{100}$', o: ['10', '50', '−10'], a: 0, why: '$10^2 = 100$.' },
      { q: '$\\sqrt{1}$', o: ['1', '0,5', '0'], a: 0, why: '$1^2 = 1$.' },
    ],
  },
  produit: {
    name: 'Un produit nul',
    recall: 'Un produit est nul si et seulement si l’un de ses facteurs est nul.',
    ex: '$(x + 3)(x - 3) = 0$ : $x = -3$ ou $x = 3$.',
    lesson: PATHS.produit,
    more: [
      {
        q: 'Solutions de $(x + 5)(x - 5) = 0$',
        o: ['−5 et 5', '5 seulement', '25'],
        a: 0,
        why: 'Chaque facteur donne une solution.',
      },
      {
        q: 'Solutions de $x(x - 2) = 0$',
        o: ['0 et 2', '2 seulement', '−2 et 0'],
        a: 0,
        why: '$x = 0$ ou $x - 2 = 0$.',
      },
      {
        q: 'Solutions de $(x - 1)(x + 1) = 0$',
        o: ['1 et −1', '1 seulement', '0'],
        a: 0,
        why: 'Chaque facteur donne une solution.',
      },
    ],
  },
};
const QUESTIONS = [
  { skill: 'carre', q: '$8^2$', o: ['64', '16', '88'], a: 0, why: '$8 \\times 8 = 64$.' },
  {
    skill: 'carre',
    q: '$(-6)^2$',
    o: ['36', '−36', '−12'],
    a: 0,
    why: '$(-6) \\times (-6) = 36$ : moins par moins donne plus.',
  },
  {
    skill: 'racine',
    q: '$\\sqrt{81}$',
    o: ['9', '40,5', '−9'],
    a: 0,
    why: '$9^2 = 81$, et une racine carrée est positive.',
  },
  { skill: 'racine', q: '$\\sqrt{144}$', o: ['12', '72', '14'], a: 0, why: '$12^2 = 144$.' },
  {
    skill: 'produit',
    q: 'Solutions de $(x + 4)(x - 4) = 0$',
    o: ['−4 et 4', '4 seulement', '16'],
    a: 0,
    why: 'Chaque facteur égal à 0 donne une solution.',
  },
  {
    skill: 'produit',
    q: 'Solutions de $(x - 9)(x + 9) = 0$',
    o: ['9 et −9', '9 seulement', '81'],
    a: 0,
    why: 'Chaque facteur égal à 0 donne une solution.',
  },
];
// after a wrong board the island says what is wrong with HIS choice, one sentence per answer (`null`: the right
// one) — never the right answer (owner, 2026-12-02)
const NO = [
  [
    null,
    '16, c’est $8 \\times 2$ : un carré multiplie le nombre par lui-même.',
    'Tu as écrit deux fois le chiffre 8 : un carré est un produit.',
  ],
  [
    null,
    'Un carré n’est jamais négatif : regarde le signe de « moins par moins ».',
    '$-12$, c’est $(-6) \\times 2$ : un carré multiplie le nombre par lui-même.',
  ],
  [
    null,
    '40,5 est la moitié de 81 : la racine carrée cherche le nombre dont le *carré* vaut 81.',
    'Le carré de $-9$ vaut bien 81, mais une racine carrée n’est jamais négative.',
  ],
  [
    null,
    '72 est la moitié de 144 : la racine carrée cherche le nombre dont le *carré* vaut 144.',
    'Teste ton choix : $14^2 = 196$, pas 144.',
  ],
  [
    null,
    '4 annule bien un facteur ; regarde aussi l’autre facteur.',
    'Teste ton choix : pour $x = 16$, les facteurs valent 20 et 12, aucun n’est nul.',
  ],
  [
    null,
    '9 annule bien un facteur ; regarde aussi l’autre facteur.',
    'Teste ton choix : pour $x = 81$, les facteurs valent 72 et 90, aucun n’est nul.',
  ],
];
export const QUIZ = QUESTIONS.map((q, k) => ({ ...q, no: NO[k] }));

const three = (p) => ['deux solutions', 'une seule solution', 'aucune solution'].map((o) => ({ o, ok: o === p }));

export const YARD = {
  title: 'Résoudre l’équation x² = a',
  tagline: 'deux, une, ou aucune',
  world: 'L’île aux énigmes',
  // between two steps, Coco the parrot throws the answers of a quick question at Zéro (the runs' own waves)
  volley: {
    gen: runOf(GENERATORS, [
      ['combien', { key: K.combien }],
      ['parfait', { key: K.racines }],
      ['ramener', { key: K.ramener }],
      ['signe', { key: K.combien }],
      ['exactes', { key: K.racines }],
    ]),
  },
  hello:
    'Bienvenue sur l’île aux énigmes ! Plus loin, une machine miroir demande une aire, et attend toutes les clés qui la donnent. Avance avec *→*, saute avec *↑*.',
  next: {
    title: 'Vers le brevet — Résoudre des équations',
    path: '/courses/college/3e/nombres_calculs/vers-le-brevet-resoudre-des-equations',
  },
  goals: [
    'dire combien de solutions a une équation x² = a',
    'donner les deux solutions quand a est positif',
    'isoler x² pour se ramener à x² = a',
  ],
  steps: [
    {
      id: 'warm',
      name: 'Échauffement',
      icon: '⚡',
      module: 0,
      gesture: 'toucher',
      text: 'Six questions rapides : des carrés, des racines, un produit nul.',
      bravo: 'Les carrés et les racines sont là. La suite : une machine à deux clés.',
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
      name: 'La machine miroir',
      icon: '🗝',
      module: 1,
      gesture: 'glisser la clé sur la droite graduée',
      key: {
        id: K.combien,
        name: 'la clé du signe',
        rule: '$a$ positif : deux solutions\n$a = 0$ : une seule ; $a$ négatif : aucune',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Propriété',
            'L’équation $x^2 = a$ a deux solutions si $a$ est positif, une seule si $a = 0$, aucune si $a$ est négatif.',
          ],
          ['Attention', 'Un carré n’est jamais négatif : c’est pour cela qu’un nombre négatif n’a aucune clé.'],
        ],
        example: `${eq(LOCKS.two)} : deux solutions, $${Math.sqrt(LOCKS.two)}$ et $-${Math.sqrt(LOCKS.two)}$. ${eq(LOCKS.one)} : une seule, 0. ${eq(LOCKS.none)} : aucune.`,
      },
      text: 'Glisse la clé : son carré se dessine. Trouve toutes les clés qui donnent l’aire demandée.',
      bet: {
        q: `Combien de nombres ont pour carré ${LOCKS.two} ?`,
        o: ['un seul', 'deux', 'aucun'],
        a: 1,
      },
      rounds: [
        () =>
          mirror({
            a: LOCKS.two,
            intro: `L’aire demandée est ${LOCKS.two}. Glisse la clé jusqu’à ce que son carré vaille ${LOCKS.two}… puis écoute la machine.`,
          }),
        () => mirror({ a: LOCKS.one, intro: 'L’aire demandée est 0. Combien de clés cette fois ?' }),
        () =>
          mirror({
            a: LOCKS.none,
            intro: `L’aire demandée est ${LOCKS.none}. Essaie des clés positives, des clés négatives… et dis ce que tu vois.`,
          }),
        () =>
          sorter({
            intro: 'Sans rien calculer : combien de solutions ? Regarde seulement le signe.',
            lineText: 'le signe décide',
            bins: [
              { id: '2', label: 'deux solutions' },
              { id: '1', label: 'une seule' },
              { id: '0', label: 'aucune' },
            ],
            cards: [
              { t: '$x^2 = 16$', bin: '2', why: '16 est positif : deux nombres opposés.' },
              { t: '$x^2 = -4$', bin: '0', why: 'Un carré n’est jamais négatif.' },
              { t: '$x^2 = 0$', bin: '1', why: 'Seul 0 a pour carré 0.' },
              { t: '$x^2 = 7$', bin: '2', why: '7 est positif : deux solutions, même si elles ne sont pas entières.' },
              { t: '$x^2 = -100$', bin: '0', why: 'Un carré n’est jamais négatif.' },
              { t: '$x^2 = 1$', bin: '2', why: '1 et −1 ont pour carré 1.' },
            ],
            bravo: 'Positif : deux. Zéro : une. Négatif : aucune.',
          }),
        () =>
          forge({
            intro: 'Trois machines, six cartes. Écris TA règle.',
            evidence: {
              head: ['l’équation', 'les clés'],
              rows: [
                [eq(LOCKS.two), `${Math.sqrt(LOCKS.two)} et −${Math.sqrt(LOCKS.two)}`],
                [eq(LOCKS.one), '0'],
                [eq(LOCKS.none), 'aucune'],
              ],
            },
            sentence: [
              'Si $a$ est positif, $x^2 = a$ a ',
              { id: 'p', o: three('deux solutions').map((x) => x.o), a: 'deux solutions' },
              '. Si $a = 0$, elle a ',
              { id: 'z', o: three('une seule solution').map((x) => x.o), a: 'une seule solution' },
              '. Si $a$ est négatif, elle a ',
              { id: 'n', o: three('aucune solution').map((x) => x.o), a: 'aucune solution' },
              '.',
            ],
            idle: () =>
              board(60, 170, 360, 150, ['$x^2 = a$', 'combien de solutions ?', 'cela dépend du signe de $a$']),
            lineText: 'x² = a : combien ?',
            test: (p) =>
              p.p !== 'deux solutions'
                ? {
                    ok: false,
                    msg: `Pour ${eq(LOCKS.two)}, deux verrous ont glissé : ${Math.sqrt(LOCKS.two)} et −${Math.sqrt(LOCKS.two)}.`,
                  }
                : p.z !== 'une seule solution'
                  ? { ok: false, msg: 'Pour $x^2 = 0$, la machine n’avait qu’un verrou : 0.' }
                  : p.n !== 'aucune solution'
                    ? {
                        ok: false,
                        msg: `Pour ${eq(LOCKS.none)}, aucune clé ne convenait : tous les carrés étaient positifs.`,
                      }
                    : { ok: true },
            seal: { name: 'le nombre de solutions', rule: 'positif : deux ; zéro : une ; négatif : aucune' },
          }),
        () => written(WRITTEN.combien),
      ],
    },
    {
      id: 'k2',
      name: 'Deux solutions opposées',
      icon: '🗝',
      module: 2,
      gesture: 'glisser la clé · écrire',
      key: {
        id: K.racines,
        name: 'la clé des racines',
        rule: '$x^2 = a$, $a$ positif\n$x = \\sqrt{a}$ ou $x = -\\sqrt{a}$',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Propriété',
            'Si $a$ est positif, les solutions de $x^2 = a$ sont $\\sqrt{a}$ et $-\\sqrt{a}$ : deux nombres opposés.',
          ],
          [
            'Attention',
            'Quand la racine ne tombe pas juste, on garde l’écriture exacte $\\sqrt{a}$ : la calculatrice ne donne qu’une valeur approchée.',
          ],
        ],
        example: `${eq(LOCKS.exact)} : $x = \\sqrt{${LOCKS.exact}}$ ou $x = -\\sqrt{${LOCKS.exact}}$, et $\\sqrt{${LOCKS.exact}} \\approx ${Math.sqrt(LOCKS.exact).toFixed(2).replace('.', '{,}')}$. ${eq(W2)} : $x = ${Math.sqrt(W2)}$ ou $x = -${Math.sqrt(W2)}$.`,
      },
      text: 'Quand le nombre est positif : deux clés. Mais lesquelles, quand la racine ne tombe pas juste ?',
      bet: {
        q: `Les solutions de ${eq(LOCKS.exact)} sont…`,
        o: [
          '3,5 et −3,5',
          `$\\sqrt{${LOCKS.exact}}$ et $-\\sqrt{${LOCKS.exact}}$`,
          `${LOCKS.exact} et −${LOCKS.exact}`,
        ],
        a: 1,
      },
      rounds: [
        () =>
          mirror({
            a: LOCKS.exact,
            intro: `L’aire demandée est ${LOCKS.exact}. Aucune graduation ne tombe juste : approche-toi, la clé s’accroche à la valeur exacte.`,
          }),
        () =>
          mirror({
            a: LOCKS.big,
            reach: 7,
            intro: `L’aire demandée est ${LOCKS.big}. Tu sais maintenant qu’il y a deux clés : va les chercher directement.`,
          }),
        () =>
          forge({
            intro: 'Écris TA règle pour les deux clés.',
            evidence: {
              head: ['l’équation', 'les deux solutions'],
              rows: [
                [eq(LOCKS.exact), `$\\sqrt{${LOCKS.exact}}$ et $-\\sqrt{${LOCKS.exact}}$`],
                [eq(LOCKS.big), `${Math.sqrt(LOCKS.big)} et −${Math.sqrt(LOCKS.big)}`],
              ],
            },
            sentence: [
              'Pour $a$ positif, les solutions de $x^2 = a$ sont ',
              {
                id: 's',
                o: ['$\\sqrt{a}$ et $-\\sqrt{a}$', '$\\sqrt{a}$ seulement', '$a$ et $-a$'],
                a: '$\\sqrt{a}$ et $-\\sqrt{a}$',
              },
              ' : deux nombres ',
              { id: 'o', o: ['opposés', 'égaux', 'inverses'], a: 'opposés' },
              '.',
            ],
            idle: () => board(60, 170, 360, 150, ['$x^2 = a$, avec $a$ positif', 'deux clés…', 'lesquelles ?']),
            lineText: 'x = ? ou x = ?',
            test: (p) =>
              p.s !== '$\\sqrt{a}$ et $-\\sqrt{a}$'
                ? {
                    ok: false,
                    msg: `Pour ${eq(LOCKS.big)}, les clés étaient ${Math.sqrt(LOCKS.big)} et −${Math.sqrt(LOCKS.big)} : la racine carrée de ${LOCKS.big} et son opposé.`,
                  }
                : p.o !== 'opposés'
                  ? { ok: false, msg: 'Les deux clés étaient à la même distance de 0, de part et d’autre.' }
                  : { ok: true, line: '$x = \\sqrt{a}$ ou $x = -\\sqrt{a}$' },
            seal: { name: 'les deux solutions', rule: '$x = \\sqrt{a}$ ou $x = -\\sqrt{a}$' },
          }),
        () => written(WRITTEN.racines),
      ],
    },
    {
      id: 'k3',
      name: 'Isoler le carré',
      icon: '🗝',
      module: 3,
      gesture: 'glisser les cartes · écrire',
      key: {
        id: K.ramener,
        name: 'la clé du carré isolé',
        rule: 'on isole $x^{2}$ dans un membre\npuis on regarde le signe',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'On isole $x^2$ dans un membre, puis on regarde le signe du nombre obtenu : deux solutions, une seule, ou aucune.',
          ],
          ['Attention', 'Dans un problème, on ne garde que les solutions qui ont un sens : une longueur est positive.'],
        ],
        example: `$${W3.k}x^2 = ${W3.c}$ donne $x^2 = ${W3_A}$ : $x = ${W3_R}$ ou $x = -${W3_R}$. $x^2 + ${W4.c} = 0$ donne $x^2 = -${W4.c}$ : aucune solution.`,
      },
      text: 'La machine ne lit que « x² = un nombre ». Sinon : on isole x² d’abord.',
      bet: {
        q: `$${W3.k}x^2 = ${W3.c}$. Combien vaut $x^2$ ?`,
        o: [String(W3_A), String(W3.c * W3.k), String(W3.c - W3.k)],
        a: 0,
      },
      rounds: [
        () =>
          sorter({
            intro: 'Chaque équation se ramène à l’une de ces trois. Laquelle ?',
            lineText: 'isoler x²',
            bins: [
              { id: 'a', label: '$x^2 = 9$' },
              { id: 'b', label: '$x^2 = -9$' },
              { id: 'c', label: '$x^2 = 36$' },
            ],
            cards: [
              { t: '$x^2 - 9 = 0$', bin: 'a', why: 'On ajoute 9 aux deux membres.' },
              {
                t: '$x^2 + 9 = 0$',
                bin: 'b',
                why: 'On retire 9 aux deux membres : le membre de droite devient négatif.',
              },
              { t: '$4x^2 = 36$', bin: 'a', why: 'On divise les deux membres par 4.' },
              { t: '$x^2 - 36 = 0$', bin: 'c', why: 'On ajoute 36 aux deux membres.' },
              { t: '$2x^2 = 72$', bin: 'c', why: 'On divise les deux membres par 2.' },
              { t: '$x^2 + 10 = 1$', bin: 'b', why: 'On retire 10 aux deux membres : $1 - 10 = -9$.' },
            ],
            bravo: 'Une fois $x^2$ isolé, tout se lit : le signe, puis les solutions.',
          }),
        () => written(WRITTEN.isoler),
        () => written(WRITTEN.ramener),
        () => written(WRITTEN.aucune),
        () =>
          forge({
            intro: 'Écris TA méthode pour ces équations.',
            sentence: [
              'J’isole ',
              { id: 'i', o: ['$x^2$', '$x$', 'le nombre'], a: '$x^2$' },
              ' dans un membre, puis je regarde ',
              { id: 's', o: ['le signe de l’autre membre', 'si le nombre est pair'], a: 'le signe de l’autre membre' },
              '.',
            ],
            idle: () =>
              board(60, 170, 360, 150, [`$${W3.k}x^2 = ${W3.c}$`, eq(W3_A), `$x = ${W3_R}$ ou $x = -${W3_R}$`]),
            lineText: 'isoler, puis le signe',
            test: (p) =>
              p.i !== '$x^2$'
                ? { ok: false, msg: `Dans $${W3.k}x^2 = ${W3.c}$, c’est $x^2$ que tu as isolé : ${eq(W3_A)}.` }
                : p.s !== 'le signe de l’autre membre'
                  ? { ok: false, msg: `Pour $x^2 = -${W4.c}$, c’est le signe qui a dit « aucune solution ».` }
                  : { ok: true },
            seal: { name: 'isoler le carré', rule: 'on isole $x^2$, puis on regarde le signe' },
          }),
      ],
    },
    {
      id: 'brevet',
      place: 'lighthouse',
      name: 'Défi brevet',
      icon: '🎓',
      module: 5,
      gesture: 'écrire',
      text: 'Un terrain carré et deux équations, comme sur le sujet.',
      bravo: 'Deux solutions pour l’équation, une seule longueur pour le terrain.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      place: 'chest',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les trois cas, la méthode, les pièges.',
      rounds: [
        () =>
          fiche({
            rules: [
              {
                rule: '$a$ positif : deux solutions',
                name: 'le signe de a',
                ex: `${eq(LOCKS.two)} : ${Math.sqrt(LOCKS.two)} et −${Math.sqrt(LOCKS.two)}`,
              },
              {
                rule: '$a = 0$ : une ; $a$ négatif : aucune',
                name: 'les deux autres cas',
                ex: `${eq(LOCKS.none)} : aucune solution`,
              },
              {
                rule: '$x = \\sqrt{a}$ ou $x = -\\sqrt{a}$',
                name: 'les deux solutions',
                ex: `${eq(LOCKS.exact)} : $\\sqrt{${LOCKS.exact}}$ et $-\\sqrt{${LOCKS.exact}}$`,
              },
              {
                rule: 'isoler $x^{2}$ d’abord',
                name: 'se ramener à $x^{2} = a$',
                ex: `$${W3.k}x^2 = ${W3.c}$ devient ${eq(W3_A)}`,
              },
            ],
            example: [`$${EX.k}x^2 = ${EX.c}$`, eq(EX_A), `$x = ${EX_R}$ ou $x = -${EX_R}$`],
            traps: [
              'Oublier la solution négative.',
              'Donner une solution à x² = −9 : un carré n’est jamais négatif.',
              'Prendre la racine avant d’avoir isolé x².',
            ],
            words: [
              ['carré', 'un nombre multiplié par lui-même'],
              ['racine carrée', 'le nombre positif dont le carré est a'],
              ['opposés', 'deux nombres comme 7 et −7'],
            ],
          }),
      ],
    },
  ],
};
