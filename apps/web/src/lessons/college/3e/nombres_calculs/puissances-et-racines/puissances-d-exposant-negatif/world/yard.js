/**
 * Lesson 1 of « Puissances et racine carrée » (3e) — « Les puissances d’exposant négatif », played in the flat world « Le
 * Grand Zoom » (`grand-zoom`, GAME_WORLD.md « The great zoom »). Every number the student reads or must find is COMPUTED
 * here from the level it belongs to (`world/yard.test.js` checks it against values computed independently).
 * Learning points: P1 simplify a quotient of equal factors (🗝 quotient); P2 a⁻ⁿ is the inverse of aⁿ (🗝 inverse);
 * P3 one power, back to the definition (🗝 definition); P4 the rules on exponents — beyond the programme, last
 * (🗝 regles).
 * The game (owner, 2026-12-02): Zéro climbs on a jetpack; a machine waits at each stop — the WINCH (wheels « × a » go up
 * a floor, wheels « ÷ a » go down: a pair is 1; he plants a flag where the cabin will stop and the cabin runs the wheels
 * that remain) and the COUNTER (too many wheels to draw). No story panel: the machine IS the level. What the machines
 * do not ask — a fraction, a decimal writing — is written in « Le carnet de bord », where the answers count.
 */
import {
  written,
  brevet,
  fiche,
  numbersOf,
  runOf,
  winchOf,
  ruleOf,
} from '../../../../../../common/gameworld/grandZoom';
import { GENERATORS } from './waves';

const K = { quotient: 'quotient', inverse: 'inverse', definition: 'definition', regles: 'regles' };
const times = (a, k) => Array(k).fill(a).join(' \\times ');

// —— the machines: DATA only (`grandZoom/rules.js` computes and refuses) ——
export const WINCH = {
  quotient: [
    { a: 10, m: 3, n: 5 },
    { a: 10, m: 4, n: 1 },
    { a: 3, m: 2, n: 4 },
  ],
  inverse: [
    { a: 2, m: 2, n: 5 },
    { a: 10, m: 0, n: 2 },
    { a: 5, m: 0, n: 3 },
  ],
  definition: [
    { a: 10, m: 2, n: 4, prod: true },
    { a: 2, m: 1, n: 4, prod: true },
    { a: 3, m: 4, n: 2, prod: true },
  ],
};
export const COUNTER = [
  { a: 10, m: 12, n: -9, op: 'prod' },
  { a: 7, m: 5, n: 8, op: 'quot' },
  { a: 2, m: 3, n: 4, op: 'pow' },
  { a: 10, m: -4, n: -3, op: 'prod' },
];

// —— the written answers ——
export const W1 = { a: 7, m: 2, n: 5 }; // 7 × 7 over 7 × 7 × 7 × 7 × 7
export const W2 = { a: 5, n: 2 }; // 5⁻²
export const W3 = { a: 10, m: 2, n: 5 }; // 10² × 10⁻⁵
export const W4 = { a: 10, m: 3, k: 4, n: -5 }; // (10³)⁴ × 10⁻⁵
const W1_LEFT = W1.n - W1.m;
const W4_E = W4.m * W4.k + W4.n;

export const WRITTEN = {
  quotient: {
    intro: 'Sans roues ni cabine, comme sur ta copie : simplifie et dis ce qui reste.',
    prompt: `Simplifie $\\dfrac{${times(W1.a, W1.m)}}{${times(W1.a, W1.n)}}$.<br>Combien de facteurs restent au dénominateur, et que vaut leur produit ?`,
    template: [{ a: W1_LEFT }, ' facteurs en bas : 1 / ', { a: W1.a ** W1_LEFT }],
    help: `${W1.m} paires se simplifient. Compte les facteurs ${W1.a} qui restent en bas, puis multiplie-les.`,
    bravo: `$\\dfrac{1}{${times(W1.a, W1_LEFT)}} = \\dfrac{1}{${W1.a ** W1_LEFT}}$ : ${W1_LEFT} facteurs au dénominateur.`,
    lineText: 'un quotient de facteurs égaux',
    evidence: numbersOf(K.quotient, [W1_LEFT, W1.a ** W1_LEFT]),
  },
  inverse: {
    intro: 'Un exposant négatif s’écrit d’abord comme une fraction.',
    prompt: `Écris $${W2.a}^{-${W2.n}}$ sous la forme d’une fraction de numérateur $1$.`,
    template: ['1 / ', { a: W2.a ** W2.n }],
    help: `$${W2.a}^{-${W2.n}}$ est l’inverse de $${W2.a}^{${W2.n}}$ : calcule cette puissance.`,
    bravo: `$${W2.a}^{-${W2.n}} = \\dfrac{1}{${W2.a ** W2.n}}$ : un nombre positif, plus petit que $1$.`,
    lineText: `$${W2.a}^{-${W2.n}}$`,
    evidence: numbersOf(K.inverse, [W2.a ** W2.n]),
  },
  definition: {
    intro: 'Déplie dans ta tête : des facteurs en haut, des facteurs en bas.',
    prompt: `Écris $${W3.a}^{${W3.m}} \\times ${W3.a}^{-${W3.n}}$ sous la forme d’une seule puissance de $${W3.a}$.`,
    template: [`${W3.a} exposant −`, { a: W3.n - W3.m }],
    help: `${W3.m} facteurs en haut, ${W3.n} en bas : combien en reste-t-il, et de quel côté ?`,
    bravo: `$${W3.a}^{${W3.m}} \\times ${W3.a}^{-${W3.n}} = ${W3.a}^{${W3.m - W3.n}}$ : il reste ${W3.n - W3.m} facteurs en bas.`,
    lineText: `$${W3.a}^{${W3.m}} \\times ${W3.a}^{-${W3.n}}$`,
    evidence: numbersOf(K.definition, [W3.n - W3.m]),
  },
  regles: {
    intro: 'Trop de facteurs pour les écrire : compte les exposants.',
    prompt: `Écris $(${W4.a}^{${W4.m}})^{${W4.k}} \\times ${W4.a}^{${W4.n}}$ sous la forme d’une seule puissance de $${W4.a}$.`,
    template: [`${W4.a} exposant `, { a: W4_E }],
    help: `D’abord les paquets : $${W4.m} \\times ${W4.k}$. Puis le produit : on ajoute $${W4.n}$.`,
    bravo: `$${W4.m} \\times ${W4.k} = ${W4.m * W4.k}$, puis $${W4.m * W4.k} + (${W4.n}) = ${W4_E}$ : $${W4.a}^{${W4_E}}$.`,
    lineText: `$(${W4.a}^{${W4.m}})^{${W4.k}} \\times ${W4.a}^{${W4.n}}$`,
    evidence: numbersOf(K.regles, [W4_E]),
  },
};

// —— the exam sheet: a microscope's zoom ——
export const MICRO = { up: 3, down: 5, base: 2, m: 3, n: 5, big: 6, small: -4 };
const MICRO_E = MICRO.down - MICRO.up;
export const BREVET = {
  title: 'Le zoom du microscope',
  statement: `Un microscope a des lentilles qui agrandissent $10$ fois et des lentilles qui réduisent $10$ fois. On note par une puissance de $10$ ce que devient une longueur de $1$ mm vue à travers elles.`,
  parts: [
    {
      key: K.quotient,
      q: `Avec ${MICRO.up} lentilles qui agrandissent et ${MICRO.down} qui réduisent, la longueur est multipliée par $\\dfrac{${times(10, MICRO.up)}}{${times(10, MICRO.down)}}$. Combien de facteurs $10$ restent au dénominateur ?`,
      template: [{ a: MICRO_E }, ' facteurs'],
      help: `${MICRO.up} paires se simplifient.`,
      ok: `$\\dfrac{1}{${times(10, MICRO_E)}}$ : il reste ${MICRO_E} facteurs en bas.`,
      evidence: numbersOf(K.quotient, [MICRO_E]),
    },
    {
      key: K.inverse,
      q: `Écris ce nombre, $10^{-${MICRO_E}}$, sous la forme d’une fraction.`,
      template: ['1 / ', { a: 10 ** MICRO_E }],
      help: `$10^{-${MICRO_E}}$ est l’inverse de $10^{${MICRO_E}}$.`,
      ok: `$10^{-${MICRO_E}} = \\dfrac{1}{${10 ** MICRO_E}}$, soit $0{,}${'0'.repeat(MICRO_E - 1)}1$.`,
      evidence: numbersOf(K.inverse, [10 ** MICRO_E]),
    },
    {
      key: K.definition,
      q: `Un autre réglage multiplie par $${MICRO.base}^{${MICRO.m}} \\times ${MICRO.base}^{-${MICRO.n}}$. Écris ce nombre sous la forme d’une fraction.`,
      template: ['1 / ', { a: MICRO.base ** (MICRO.n - MICRO.m) }],
      help: `${MICRO.m} facteurs en haut, ${MICRO.n} en bas : déplie, simplifie, puis calcule.`,
      ok: `$${MICRO.base}^{${MICRO.m - MICRO.n}} = \\dfrac{1}{${MICRO.base ** (MICRO.n - MICRO.m)}}$.`,
      evidence: numbersOf(K.definition, [MICRO.base ** (MICRO.n - MICRO.m)]),
    },
    {
      key: K.regles,
      q: `Le plus fort réglage multiplie par $10^{${MICRO.big}} \\times 10^{${MICRO.small}}$. Par combien la longueur est-elle multipliée ?`,
      template: ['par ', { a: 10 ** (MICRO.big + MICRO.small) }],
      help: `Un produit de puissances : $${MICRO.big} + (${MICRO.small})$.`,
      ok: `$10^{${MICRO.big + MICRO.small}} = ${10 ** (MICRO.big + MICRO.small)}$.`,
      evidence: numbersOf(K.regles, [10 ** (MICRO.big + MICRO.small)]),
    },
  ],
};

// —— the warm-up ——
export const SKILLS = {
  puissance: {
    name: 'Une puissance est un produit de facteurs égaux',
    recall: 'L’exposant compte combien de fois le même facteur est écrit.',
    ex: '$2^{4} = 2 \\times 2 \\times 2 \\times 2 = 16$.',
    more: [
      { q: '$3^{2}$', o: ['$9$', '$6$', '$5$'], a: 0, why: '$3 \\times 3$.' },
      { q: '$2^{3}$', o: ['$8$', '$6$', '$9$'], a: 0, why: '$2 \\times 2 \\times 2$.' },
      { q: '$10^{2}$', o: ['$100$', '$20$', '$12$'], a: 0, why: '$10 \\times 10$.' },
    ],
    lesson: { title: 'Puissances (4e)', path: '/courses/college/4e/nombres_calculs/puissances-4e' },
  },
  simplifier: {
    name: 'Simplifier une fraction',
    recall: 'Un même facteur au numérateur et au dénominateur se simplifie : il vaut $1$.',
    ex: '$\\dfrac{5 \\times 3}{5} = 3$.',
    more: [
      { q: '$\\dfrac{7 \\times 2}{7}$', o: ['$2$', '$7$', '$14$'], a: 0, why: '$\\dfrac{7}{7} = 1$.' },
      { q: '$\\dfrac{3}{3 \\times 4}$', o: ['$\\dfrac{1}{4}$', '$4$', '$0$'], a: 0, why: 'Il reste $1$ en haut.' },
      { q: '$\\dfrac{6}{6}$', o: ['$1$', '$0$', '$6$'], a: 0, why: 'Un nombre divisé par lui-même.' },
    ],
    lesson: { title: 'Nombres rationnels (4e)', path: '/courses/college/4e/nombres_calculs/nombres-rationnels-4e' },
  },
  dixieme: {
    name: 'Dixièmes et centièmes',
    recall: 'Diviser par $10$ décale la virgule d’un rang vers la gauche.',
    ex: '$\\dfrac{1}{10} = 0{,}1$ ; $\\dfrac{1}{100} = 0{,}01$.',
    more: [
      { q: '$\\dfrac{1}{10}$', o: ['$0{,}1$', '$0{,}01$', '$10$'], a: 0, why: 'Un dixième.' },
      { q: '$\\dfrac{1}{1\\,000}$', o: ['$0{,}001$', '$0{,}01$', '$0{,}000\\,1$'], a: 0, why: 'Trois rangs.' },
      { q: '$1 \\div 100$', o: ['$0{,}01$', '$0{,}1$', '$100$'], a: 0, why: 'Un centième.' },
    ],
    lesson: { title: 'Puissances (4e)', path: '/courses/college/4e/nombres_calculs/puissances-4e' },
  },
};
const QUESTIONS = [
  { skill: 'puissance', q: '$10^{2}$, c’est…', o: ['$100$', '$20$', '$12$'], a: 0, why: '$10^{2} = 10 \\times 10$.' },
  {
    skill: 'puissance',
    q: '$2^{4}$, c’est…',
    o: ['$16$', '$8$', '$6$'],
    a: 0,
    why: '$2 \\times 2 \\times 2 \\times 2 = 16$.',
  },
  {
    skill: 'simplifier',
    q: '$\\dfrac{5 \\times 3}{5}$, c’est…',
    o: ['$3$', '$15$', '$5$'],
    a: 0,
    why: 'Le facteur $5$ se simplifie : $\\dfrac{5}{5} = 1$.',
  },
  {
    skill: 'dixieme',
    q: '$\\dfrac{1}{100}$ s’écrit aussi…',
    o: ['$0{,}01$', '$0{,}1$', '$100$'],
    a: 0,
    why: 'Un centième : deux rangs après la virgule.',
  },
];
// after a wrong portal the world says what is wrong with HIS choice, one sentence per answer (`null`: the right
// one) — never the right answer (owner, 2026-12-02)
const NO = [
  [
    null,
    '$20$, c’est $10 \\times 2$ : l’exposant compte les facteurs, il ne multiplie pas.',
    '$12$, c’est $10 + 2$ : une puissance est un produit de facteurs égaux.',
  ],
  [
    null,
    '$8$, c’est $2 \\times 4$ : l’exposant compte les facteurs, il ne multiplie pas.',
    '$6$, c’est $2 + 4$ : une puissance est un produit de facteurs égaux.',
  ],
  [
    null,
    '$15$, c’est le numérateur seul : il reste à diviser par $5$.',
    'Le facteur $5$ est en haut et en bas : c’est lui qui se simplifie.',
  ],
  [
    null,
    '$0{,}1$, c’est un dixième : un centième est dix fois plus petit.',
    '$100$ est plus grand que $1$ : une part d’un partage en cent est plus petite que $1$.',
  ],
];
export const QUIZ = QUESTIONS.map((it, k) => ({ ...it, no: NO[k] }));

const W = winchOf(WINCH.quotient[0]);
const R = ruleOf(COUNTER[0]);

export const YARD = {
  title: 'Les puissances d’exposant négatif',
  tagline: 'sous 1, jamais sous 0',
  world: 'Le Grand Zoom',
  hello:
    'Réacteurs allumés ! Tiens *↑* pour monter, *←* *→* pour te diriger. Chaque cran de la règle, c’est *dix fois plus grand*.',
  // after a machine, on the way up: lanterns that carry the answers of a quick question (the runs' own waves)
  volley: {
    gen: runOf(GENERATORS, [
      ['quotient', { key: K.quotient }],
      ['inverse', { key: K.inverse }],
      ['produit', { key: K.definition }],
      ['decimal', { key: K.inverse }],
    ]),
  },
  method:
    'La méthode : déplier en facteurs, simplifier par paires, compter ce qui reste — en bas, l’exposant est négatif.',
  next: {
    title: 'Très grand, très petit : la notation scientifique',
    path: '/courses/college/3e/nombres_calculs/notation-scientifique-en-probleme',
  },
  goals: [
    'simplifier un quotient de facteurs égaux',
    'lire un exposant négatif comme un inverse',
    'écrire un produit ou un quotient de puissances comme une seule puissance',
  ],
  steps: [
    {
      id: 'warm',
      name: 'Le décollage',
      icon: '⚡',
      module: 0,
      text: 'Quatre questions rapides sur ce que tu sais déjà : une puissance, une fraction qui se simplifie, un centième.',
      bravo: 'Les outils sont là. Plus haut, un treuil t’attend.',
      quiz: {
        intro:
          'Quatre questions sur ta route. Monte avec *↑*, dirige-toi avec *←* *→*, et passe *sous le portique de la bonne réponse*.',
        items: QUIZ,
        skills: SKILLS,
      },
    },
    {
      id: 'k1',
      name: 'Le treuil',
      icon: '🗝',
      module: 1,
      key: { id: K.quotient, name: 'la clé des paires', rule: 'un facteur en haut, le même en bas :\nla paire vaut 1' },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Dans un quotient de puissances d’un même nombre, un facteur du haut et le même facteur du bas forment une paire qui vaut $1$ : on simplifie par paires, puis on compte les facteurs qui restent.',
          ],
        ],
        example:
          '$\\dfrac{2^{5}}{2^{3}} = 2 \\times 2 = 2^{2}$ : trois paires simplifiées, il reste deux facteurs en haut.',
      },
      bravo:
        'Tu as simplifié par paires, puis compté les roues qui restent : en haut, la cabine monte ; en bas, elle descend.',
      machine: {
        kind: 'winch',
        name: 'Le treuil',
        levels: WINCH.quotient,
        intro: `Le treuil du jetpack : ${W.m} roues qui montent, ${W.n} qui redescendent. *Fais disparaître les paires*, puis dis où la cabine s’arrête.`,
      },
    },
    {
      id: 'k2',
      name: 'Sous l’étage 1',
      icon: '🗝',
      module: 2,
      key: { id: K.inverse, name: 'la clé de l’inverse', rule: 'a⁻ⁿ est l’inverse de aⁿ\nun nombre positif, sous 1' },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Définition',
            'Pour un nombre $a$ non nul, $a^{-n}$ est l’inverse de $a^{n}$ : $a^{-n} = \\dfrac{1}{a^{n}}$.',
          ],
          [
            'Attention',
            'Un exposant négatif ne donne pas un nombre négatif : $2^{-2}$ est un nombre positif, plus petit que $1$.',
          ],
        ],
        example: '$\\dfrac{2^{3}}{2^{5}} = \\dfrac{1}{2^{2}} = 2^{-2} = 0{,}25$.',
      },
      bravo:
        'Quand il ne reste que des roues qui descendent, la cabine passe sous $1$ : c’est cela, un exposant négatif.',
      machine: {
        kind: 'winch',
        name: 'Sous l’étage 1',
        levels: WINCH.inverse,
        intro: 'Le même treuil, un autre nombre sur les roues. Regarde bien *de quel côté* de $1$ la cabine s’arrête.',
      },
    },
    {
      id: 'k3',
      name: 'Les puissances dépliées',
      icon: '🗝',
      module: 3,
      key: {
        id: K.definition,
        name: 'la clé de la définition',
        rule: 'je déplie en facteurs\nje simplifie, je compte',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Pour calculer avec des puissances, on peut toujours revenir à la définition : on déplie chaque puissance en facteurs, on simplifie, puis on compte.',
          ],
        ],
        example: '$2^{3} \\times 2^{2} = (2 \\times 2 \\times 2) \\times (2 \\times 2) = 2^{5}$.',
      },
      bravo: 'Une puissance d’exposant positif : des roues qui montent. D’exposant négatif : des roues qui descendent.',
      machine: {
        kind: 'winch',
        name: 'Les puissances dépliées',
        levels: WINCH.definition,
        intro: 'Cette fois la commande est écrite avec des puissances. *Déplie-les* pour voir les roues.',
      },
    },
    {
      id: 'k4',
      name: 'Le compteur',
      icon: '🗝',
      module: 4,
      key: {
        id: K.regles,
        name: 'la clé du compteur',
        rule: 'produit : j’ajoute les exposants\nquotient : je soustrais ; paquets : je multiplie',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Propriété',
            'Pour un même nombre $a$ non nul : $a^{m} \\times a^{n} = a^{m+n}$, $\\dfrac{a^{m}}{a^{n}} = a^{m-n}$ et $(a^{m})^{n} = a^{m \\times n}$.',
          ],
          ['Attention', 'Ces règles ne valent que pour des puissances du *même* nombre.'],
        ],
        example: '$10^{3} \\times 10^{-5} = 10^{-2}$ ; $\\dfrac{2^{3}}{2^{5}} = 2^{-2}$ ; $(10^{2})^{3} = 10^{6}$.',
      },
      bravo: 'Tu n’as plus besoin de dessiner les roues : tu les comptes.',
      machine: {
        kind: 'counter',
        name: 'Le compteur',
        items: COUNTER,
        intro: `$${R.tex}$ : ${R.m + Math.abs(R.n)} roues, impossible de les dessiner. *Compte* celles qui montent et celles qui descendent.`,
      },
    },
    {
      id: 'carnet',
      name: 'Le carnet de bord',
      icon: '✍️',
      text: 'Ce que le treuil ne demande pas — une fraction, une seule puissance — s’écrit.',
      bravo: 'Avec les roues ou sur ta copie, c’est la même idée : compter les facteurs qui restent.',
      rounds: [
        () => written(WRITTEN.quotient),
        () => written(WRITTEN.inverse),
        () => written(WRITTEN.definition),
        () => written(WRITTEN.regles),
      ],
    },
    {
      id: 'brevet',
      name: 'La station météo : défi brevet',
      icon: '🎓',
      module: 6,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Simplifier, lire l’exposant négatif, déplier, compter : les quatre clés.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'Le refuge : la fiche',
      icon: '📄',
      module: 5,
      text: 'Ta page de révision : les règles, un exemple, les pièges.',
      bravo: 'Tout est dans le refuge : la fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche({
            rules: [
              {
                rule: 'une paire haut-bas vaut 1',
                name: 'simplifier',
                ex: `$${W.first} = \\dfrac{1}{${times(W.a, -W.e)}}$`,
              },
              {
                rule: '$a^{-n} = \\dfrac{1}{a^{n}}$',
                name: 'l’exposant négatif',
                ex: `$${W2.a}^{-${W2.n}} = \\dfrac{1}{${W2.a ** W2.n}}$`,
              },
              {
                rule: 'déplier, simplifier, compter',
                name: 'une seule puissance',
                ex: `$${W3.a}^{${W3.m}} \\times ${W3.a}^{-${W3.n}} = ${W3.a}^{${W3.m - W3.n}}$`,
              },
              { rule: 'produit : on ajoute les exposants', name: 'le compteur', ex: `$${R.tex} = ${R.a}^{${R.e}}$` },
            ],
            example: [
              `$${MICRO.base}^{${MICRO.m}} \\times ${MICRO.base}^{-${MICRO.n}}$`,
              `$\\dfrac{${times(MICRO.base, MICRO.m)}}{${times(MICRO.base, MICRO.n)}}$`,
              `$\\dfrac{1}{${times(MICRO.base, MICRO.n - MICRO.m)}}$`,
              `$${MICRO.base}^{${MICRO.m - MICRO.n}} = \\dfrac{1}{${MICRO.base ** (MICRO.n - MICRO.m)}}$`,
            ],
            traps: [
              'Croire qu’un exposant négatif donne un nombre négatif.',
              'Écrire 0 quand tous les facteurs du haut se simplifient : il reste 1.',
              'Multiplier les exposants d’un produit de puissances.',
            ],
            words: [
              ['puissance', 'un produit de facteurs égaux'],
              ['exposant', 'le nombre de facteurs'],
              ['inverse', 'l’inverse de a est 1 / a'],
              ['facteur', 'un des nombres d’un produit'],
            ],
          }),
      ],
    },
  ],
};
