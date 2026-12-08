/**
 * Lesson 2 of « Vitesses, débits et volumes » (3e) — « Vitesse, débit, masse volumique », played in « Le monde
 * réglable » (`tunable-world`) as the chapter's story, « Le centre aquatique » (`world/places.js`): the day before the
 * pool opens — the round of measures, the opening day, the board of units. This file is the lesson's YARD: what the
 * platform reads of any lesson (its keys and their rules, the warm-up questions, the written answers, the brevet
 * challenge, the fiche). Every number the student reads or must find is COMPUTED here from its data. No money.
 * Learning points: P1 a speed, a flow, a mass per volume and its compound unit (🗝 composee); P2 a distance, a
 * duration or a volume found from a compound quantity (🗝 mesure); P3 a result checked by its units (🗝 unites).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { composee: 'composee', mesure: 'mesure', unites: 'unites' };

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
/** A whole number in a formula, its thousands set apart. */
const t = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');

// —— the measures of the story: DATA only ——
/** The buoy of the first lesson window: metres drifted, minutes. */
export const BOUEE = { d: 90, t: 3 };
/** The pump of the second lesson window: its flow (L/min) and the paddling pool it fills (L). */
export const POMPE = { D: 30, V: 360 };
/** The calculation of the third lesson window: litres divided by litres per minute. */
export const CALCUL = { V: 240, D: 30 };

// —— the written answers ——
/** P1: a swimmer (metres, minutes) and a pump (litres, minutes). */
export const W1 = { d: 400, t: 8, V: 1200, T: 15 };
const w1 = [W1.d / W1.t, W1.V / W1.T];
/** P2: a tap (L/min): the volume of a duration, the duration of a volume. */
export const W2 = { D: 12, t: 25, V: 180 };
const w2 = [W2.D * W2.t, W2.V / W2.D];
/** P3: three calculations; the code of each result's unit — 1 metres, 2 seconds, 3 metres per second. */
export const W3 = [
  { x: 150, ux: 'm', op: '÷', y: 30, uy: 's', code: 3 },
  { x: 4, ux: 'm/s', op: '×', y: 20, uy: 's', code: 1 },
  { x: 90, ux: 'm', op: '÷', y: 3, uy: 'm/s', code: 2 },
];
const calc = (c) => `$${c.x}$ ${c.ux} $${c.op === '÷' ? '\\div' : '\\times'}$ $${c.y}$ ${c.uy}`;

export const WRITTEN = typeset({
  composee: {
    intro: 'Sans le bassin, comme sur ta copie : deux grandeurs composées à calculer.',
    prompt: `Une nageuse parcourt $${W1.d}$ m en $${W1.t}$ min. Une pompe verse $${t(W1.V)}$ L en $${W1.T}$ min. Calcule la vitesse moyenne de la nageuse, puis le débit de la pompe.`,
    template: ['vitesse : ', { a: w1[0] }, ' m/min ; débit : ', { a: w1[1] }, ' L/min'],
    help: 'Une vitesse : la distance divisée par la durée. Un débit : le volume divisé par la durée.',
    bravo: `Vitesse : $${W1.d} \\div ${W1.t} = ${w1[0]}$ m/min. Débit : $${t(W1.V)} \\div ${W1.T} = ${w1[1]}$ L/min.`,
    lineText: 'la vitesse et le débit',
    evidence: numbersOf(K.composee, w1),
  },
  mesure: {
    intro: 'Un débit connu : un volume, puis une durée.',
    prompt: `Un robinet a un débit de $${W2.D}$ L/min. Quel volume d’eau verse-t-il en $${W2.t}$ min ? Combien de temps lui faut-il pour remplir un bac de $${W2.V}$ L ?`,
    template: ['volume : ', { a: w2[0] }, ' L ; durée : ', { a: w2[1] }, ' min'],
    help: 'À chaque minute, le robinet verse le même volume. Pour un volume, multiplie par la durée ; pour une durée, divise le volume par le débit.',
    bravo: `Volume : $${W2.D} \\times ${W2.t} = ${w2[0]}$ L. Durée : $${W2.V} \\div ${W2.D} = ${w2[1]}$ min.`,
    lineText: 'le volume et la durée',
    evidence: numbersOf(K.mesure, w2),
  },
  unites: {
    intro: 'Trois calculs : seule l’unité de leur résultat est demandée.',
    prompt: `Pour chaque calcul, écris le code de l’unité de son résultat : $1$ pour des mètres, $2$ pour des secondes, $3$ pour des mètres par seconde. A : ${calc(W3[0])}. B : ${calc(W3[1])}. C : ${calc(W3[2])}.`,
    template: ['A : ', { a: W3[0].code }, ' ; B : ', { a: W3[1].code }, ' ; C : ', { a: W3[2].code }],
    help: 'Écris les unités comme des fractions et simplifie-les comme des nombres. Diviser par une fraction, c’est multiplier par son inverse.',
    bravo:
      'A : des mètres divisés par des secondes, des m/s. B : les secondes se simplifient, il reste des mètres. C : les mètres se simplifient, il reste des secondes.',
    lineText: 'les unités des trois calculs',
    evidence: numbersOf(
      K.unites,
      W3.map((c) => c.code),
    ),
  },
});

// —— the exam sheet: the great pool is filled ——
export const BASSIN = { L: 25, l: 10, h: 2 };
export const COMPTEUR = { V: 60, t: 3 };
/** How long the pump has run when the lifeguard comes back (hours). */
export const TOURNE = 8;
const debit = COMPTEUR.V / COMPTEUR.t;
const volume = BASSIN.L * BASSIN.l * BASSIN.h;
const duree = volume / debit;
export const BREVET = typeset({
  title: 'Le remplissage du grand bassin',
  statement: `Avant l’ouverture, on remplit le grand bassin. C’est un pavé droit long de $${BASSIN.L}$ m, large de $${BASSIN.l}$ m et profond de $${BASSIN.h}$ m. La pompe a un compteur : en $${COMPTEUR.t}$ h, il a avancé de $${COMPTEUR.V}$ m³.`,
  parts: [
    {
      key: K.composee,
      q: 'Calcule le débit de la pompe.',
      template: ['débit : ', { a: debit }, ' m³/h'],
      help: 'Le débit est le volume versé divisé par la durée.',
      ok: `$${COMPTEUR.V} \\div ${COMPTEUR.t} = ${debit}$ : la pompe verse $${debit}$ m³ à chaque heure.`,
      evidence: numbersOf(K.composee, [debit]),
    },
    {
      key: K.mesure,
      q: 'Calcule le volume du bassin, puis la durée de son remplissage.',
      template: ['volume : ', { a: volume }, ' m³ ; durée : ', { a: duree }, ' h'],
      help: 'Le volume d’un pavé droit : longueur × largeur × hauteur. La durée : le volume divisé par le débit.',
      ok: `Volume : $${BASSIN.L} \\times ${BASSIN.l} \\times ${BASSIN.h} = ${volume}$ m³. Durée : $${volume} \\div ${debit} = ${duree}$ h.`,
      evidence: numbersOf(K.mesure, [volume, duree]),
    },
    {
      key: K.unites,
      q: `Lou a écrit : $${volume} \\times ${debit} = ${t(volume * debit)}$. Quelle est l’unité de ce calcul ? Écris $1$ pour « h », $2$ pour « m³/h », $3$ pour « m³ × m³/h ». Ce nombre peut-il être la durée du remplissage ? Écris $1$ pour oui, $2$ pour non.`,
      template: ['unité : ', { a: 3 }, ' ; une durée : ', { a: 2 }],
      help: 'Écris les unités des deux nombres que Lou a multipliés. Rien ne se simplifie-t-il ?',
      ok: 'Des m³ multipliés par des m³/h : rien ne se simplifie, ce n’est pas une durée. Il fallait diviser le volume par le débit.',
      evidence: numbersOf(K.unites, [3, 2]),
    },
    {
      key: K.mesure,
      q: `Un mètre cube d’eau a une masse d’une tonne : la masse volumique de l’eau est de $1$ t/m³. Quelle est la masse de l’eau du bassin plein ? Quel volume la pompe verse-t-elle en $${TOURNE}$ h ?`,
      template: ['masse : ', { a: volume }, ' t ; volume : ', { a: debit * TOURNE }, ' m³'],
      help: 'La masse : la masse volumique multipliée par le volume. Le volume versé : le débit multiplié par la durée.',
      ok: `Masse : $1 \\times ${volume} = ${volume}$ t. Volume versé : $${debit} \\times ${TOURNE} = ${debit * TOURNE}$ m³.`,
      evidence: numbersOf(K.mesure, [volume, debit * TOURNE]),
    },
  ],
});

// —— the warm-up road ——
const PROP4 = {
  title: 'Proportionnalité (4e)',
  path: '/courses/college/4e/proportionnalite_fonctions/proportionnalite-4e',
};
const COMP4 = {
  title: 'Grandeurs composées (4e)',
  path: '/courses/college/4e/proportionnalite_fonctions/grandeurs-composees-4e',
};
export const SKILLS = typeset({
  prop: {
    name: 'Utiliser un coefficient de proportionnalité',
    recall:
      'Deux grandeurs sont proportionnelles quand on passe de l’une à l’autre en multipliant toujours par le même nombre : le coefficient de proportionnalité.',
    ex: '$3$ kg de pommes pour $2$ tartes : pour $6$ tartes, $3 \\times 3 = 9$ kg.',
    lesson: PROP4,
    more: [
      {
        q: '$4$ cahiers pèsent $600$ g. Un cahier pèse',
        o: ['$150$ g', '$2\\,400$ g', '$596$ g'],
        a: 0,
        why: '$600 \\div 4 = 150$.',
      },
      {
        q: 'Une imprimante sort $20$ pages par minute. En $6$ min, elle sort',
        o: ['$120$ pages', '$26$ pages', '$14$ pages'],
        a: 0,
        why: '$20 \\times 6 = 120$.',
      },
    ],
  },
  duree: {
    name: 'Convertir une durée',
    recall: 'Une heure compte $60$ minutes, une minute compte $60$ secondes. Une demi-heure : $30$ minutes.',
    ex: '$2$ h $= 2 \\times 60 = 120$ min ; $1{,}5$ h $= 90$ min.',
    more: [
      { q: '$3$ min, c’est', o: ['$180$ s', '$30$ s', '$63$ s'], a: 0, why: '$3 \\times 60 = 180$.' },
      { q: '$240$ min, c’est', o: ['$4$ h', '$24$ h', '$2{,}4$ h'], a: 0, why: '$240 \\div 60 = 4$.' },
    ],
  },
  lire: {
    name: 'Lire une grandeur composée',
    recall:
      'Une vitesse de $50$ km/h signifie $50$ kilomètres parcourus en une heure. Un débit de $8$ L/min : $8$ litres écoulés en une minute.',
    ex: 'À $50$ km/h, en $2$ h, on parcourt $100$ km.',
    lesson: COMP4,
    more: [
      {
        q: 'Un débit de $5$ L/min signifie',
        o: ['$5$ litres à chaque minute', '$5$ minutes pour un litre', '$5$ litres en tout'],
        a: 0,
        why: 'L/min se lit « litres par minute ».',
      },
      {
        q: 'À $90$ km/h, en une heure, on parcourt',
        o: ['$90$ km', '$1$ km', '$5\\,400$ km'],
        a: 0,
        why: 'Des kilomètres par heure : $90$ km à chaque heure.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'prop',
    q: '$5$ litres de peinture couvrent $40$ m². Un litre couvre…',
    o: ['$8$ m²', '$200$ m²', '$35$ m²'],
    a: 0,
    why: '$40 \\div 5 = 8$.',
  },
  {
    skill: 'prop',
    q: 'Un escalier roulant monte $3$ marches par seconde. En $20$ s, il monte…',
    o: ['$60$ marches', '$23$ marches', '$17$ marches'],
    a: 0,
    why: '$3 \\times 20 = 60$.',
  },
  { skill: 'duree', q: '$2$ h, c’est…', o: ['$120$ min', '$200$ min', '$62$ min'], a: 0, why: '$2 \\times 60 = 120$.' },
  {
    skill: 'duree',
    q: '$90$ min, c’est…',
    o: ['$1{,}5$ h', '$9$ h', '$1{,}3$ h'],
    a: 0,
    why: '$90 \\div 60 = 1{,}5$.',
  },
  {
    skill: 'lire',
    q: 'Une vitesse de $6$ m/s signifie…',
    o: ['$6$ mètres à chaque seconde', '$6$ secondes pour un mètre', '$6$ mètres en tout'],
    a: 0,
    why: 'm/s se lit « mètres par seconde ».',
  },
  {
    skill: 'lire',
    q: 'À $4$ L/min, en $10$ min, il s’écoule…',
    o: ['$40$ L', '$14$ L', '$2{,}5$ L'],
    a: 0,
    why: '$4$ litres à chaque minute : $4 \\times 10 = 40$.',
  },
];
const NO = [
  [
    null,
    'Les deux nombres ont été multipliés : un seul litre couvre moins que cinq.',
    'Les deux nombres ont été retranchés.',
  ],
  [null, 'Les deux nombres ont été ajoutés.', 'Les deux nombres ont été retranchés.'],
  [
    null,
    'Une heure ne compte pas $100$ minutes.',
    'Les deux nombres ont été ajoutés : chaque heure compte $60$ minutes.',
  ],
  [
    null,
    'Une heure ne compte pas $10$ minutes.',
    'Une heure et $30$ minutes ne s’écrit pas $1{,}3$ h : $30$ min est une demi-heure.',
  ],
  [
    null,
    'Cette phrase décrit des secondes par mètre.',
    'Une vitesse ne dit pas la distance totale : elle dit la distance pour chaque seconde.',
  ],
  [
    null,
    'Les deux nombres ont été ajoutés.',
    'Le débit a été divisé par la durée : en dix minutes, il s’écoule plus qu’en une.',
  ],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

const vBouee = BOUEE.d / BOUEE.t;
const tPompe = POMPE.V / POMPE.D;
export const YARD = typeset({
  title: 'Vitesse, débit, masse volumique',
  tagline: 'des grandeurs composées, et leurs unités',
  world: 'Le centre aquatique',
  hello:
    'Demain, le centre aquatique ouvre. Il reste à mesurer le courant de la rivière, le débit des pompes, la matière des flotteurs : trois grandeurs composées.',
  method:
    'La méthode : une vitesse, un débit, une masse volumique sont des quotients, et leur unité se lit « par » ; pour une distance ou un volume, je multiplie par la durée, pour une durée, je divise ; les unités se calculent comme des nombres et vérifient le résultat.',
  goals: [
    'calculer une vitesse, un débit ou une masse volumique, avec son unité',
    'calculer une distance, une durée ou un volume à partir d’une grandeur composée',
    'vérifier la cohérence d’un résultat en contrôlant ses unités',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : la proportionnalité, les durées, lire une vitesse ou un débit.',
      bravo: 'Tout est prêt. La tournée des mesures commence.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'La tournée des mesures',
      icon: '🗝',
      module: 1,
      key: {
        id: K.composee,
        name: 'la clé du quotient',
        rule: 'vitesse, débit, masse volumique :\nune mesure divisée par une autre',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'La *vitesse moyenne* est le quotient de la distance parcourue par la durée du parcours : $v = \\dfrac{d}{t}$.',
          ],
          [
            'Définition',
            'Le *débit* est le quotient du volume écoulé par la durée : $D = \\dfrac{V}{t}$. La *masse volumique* est le quotient de la masse par le volume : $\\rho = \\dfrac{m}{V}$.',
          ],
          [
            'Vocabulaire',
            'Ce sont des *grandeurs composées*. Leur unité se construit comme le calcul : des mètres divisés par des minutes donnent des mètres par minute, notés m/min.',
          ],
        ],
        example: `Une bouée parcourt $${BOUEE.d}$ m en $${BOUEE.t}$ min : $v = \\dfrac{${BOUEE.d}}{${BOUEE.t}} = ${vBouee}$ m/min.`,
      },
      bravo: 'Une grandeur composée : une mesure divisée par une autre, avec son unité.',
    },
    {
      id: 'k2',
      name: 'Le jour d’ouverture',
      icon: '🗝',
      module: 2,
      key: {
        id: K.mesure,
        name: 'la clé de la mesure retrouvée',
        rule: 'distance, volume : je multiplie\ndurée : je divise',
      },
      lesson: {
        blocks: [
          ['Propriété', 'Si $v = \\dfrac{d}{t}$, alors $d = v \\times t$ et $t = \\dfrac{d}{v}$.'],
          [
            'Méthode',
            'Pour une distance, un volume écoulé ou une masse, je *multiplie* la grandeur composée par la mesure connue. Pour une durée, je *divise* la distance par la vitesse, ou le volume par le débit.',
          ],
          ['Remarque', 'Les unités doivent s’accorder : avec un débit en L/min, la durée se compte en minutes.'],
        ],
        example: `Une pompe de $${POMPE.D}$ L/min remplit une pataugeoire de $${POMPE.V}$ L en $${POMPE.V} \\div ${POMPE.D} = ${tPompe}$ min.`,
      },
      bravo: 'Pour une distance ou un volume, je multiplie ; pour une durée, je divise.',
    },
    {
      id: 'k3',
      name: 'Le tableau des unités',
      icon: '🗝',
      module: 3,
      key: {
        id: K.unites,
        name: 'la clé des unités',
        rule: 'les unités se calculent comme des nombres :\ncelle du résultat vérifie le calcul',
      },
      lesson: {
        blocks: [
          [
            'Propriété',
            'Les unités se calculent comme des nombres : elles se multiplient, se divisent et se *simplifient*.',
          ],
          [
            'Méthode',
            'J’écris chaque unité comme une fraction. Diviser par une fraction, c’est multiplier par son inverse. Je simplifie : l’unité qui reste est celle du résultat.',
          ],
          [
            'Remarque',
            'Si cette unité n’est pas celle de la grandeur cherchée, le résultat est *incohérent* : l’opération est à revoir.',
          ],
        ],
        example: `$${CALCUL.V}$ L $\\div$ $${CALCUL.D}$ L/min : $\\text{L} \\times \\dfrac{\\text{min}}{\\text{L}} = \\text{min}$. Le résultat, $${CALCUL.V / CALCUL.D}$, est bien une durée en minutes.`,
      },
      bravo: 'L’unité du résultat doit être celle de la grandeur cherchée.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Au bassin ou sur ta copie : un quotient et son unité, une mesure retrouvée, des unités contrôlées.',
      rounds: [() => written(WRITTEN.composee), () => written(WRITTEN.mesure), () => written(WRITTEN.unites)],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Un débit calculé, une durée trouvée, un calcul contrôlé par ses unités : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : le quotient et son unité, la mesure retrouvée, les unités qui vérifient.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'vitesse, débit, masse volumique : une mesure divisée par une autre',
                  name: 'le quotient',
                  ex: `$${BOUEE.d}$ m en $${BOUEE.t}$ min : $${vBouee}$ m/min`,
                },
                {
                  rule: 'distance ou volume : je multiplie ; durée : je divise',
                  name: 'la mesure',
                  ex: `$${POMPE.V} \\div ${POMPE.D} = ${tPompe}$ min`,
                },
                {
                  rule: 'les unités se calculent comme des nombres',
                  name: 'les unités',
                  ex: '$\\text{L} \\div \\dfrac{\\text{L}}{\\text{min}} = \\text{min}$',
                },
              ],
              example: [
                `le grand bassin : $${volume}$ m³, une pompe de $${debit}$ m³/h`,
                `durée : $${volume} \\div ${debit} = ${duree}$ h`,
                'unités : $\\text{m}^3 \\div \\dfrac{\\text{m}^3}{\\text{h}} = \\text{h}$',
              ],
              traps: [
                'Diviser dans le mauvais sens : des min/L au lieu de L/min.',
                'Multiplier quand il faut diviser.',
                'Mêler des minutes et des heures dans le même calcul.',
                'Donner un résultat sans regarder son unité.',
              ],
              words: [
                ['grandeur composée', 'une grandeur obtenue en divisant ou en multipliant deux mesures'],
                ['débit', 'le volume écoulé pour chaque unité de durée'],
                ['masse volumique', 'la masse de chaque unité de volume d’une matière'],
              ],
            }),
          ),
      ],
    },
  ],
});
