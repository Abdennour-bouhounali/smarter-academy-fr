/**
 * « Les coulisses de l’aquarium » — the STORY of `notation-scientifique-en-probleme` in its flat world
 * `aquarium-backstage` (kit2d): everything the engine plays, nothing it draws. Design:
 * docs/reports/DESIGN_2D_NOTATION_SCIENTIFIQUE_EN_PROBLEME.md.
 * Romane and Gabin do their « stage d’observation » of 3e behind the scenes of the town's aquarium, and Zéro comes with
 * them; Mme Delaunay (the head keeper) and Nadia (the pump technician) show them round; Enzo's mistakes are discussed.
 * Everything there is either enormous (litres of sea water, visitors) or tiny (larvae, plankton). One key a place
 * (`yard.js › K`):
 *   1 « Les panneaux »   (P1, ecrire)   the comma clip slid along a new panel's digits until ONE digit stands before it;
 *   2 « La cuisine »     (P2, calculer) magnet labels sorted into two trays, the results typed, a tile split on the slate;
 *   3 « Les pompes »     (P3, ordre)    two cards in the frame « combien de fois ? », the small laid along the big, the
 *                                        spare pump run for his minutes; the size of the answer.
 * The opening question — how long the spare pump (400 L a minute) takes to filter the big tank (2 400 000 L) once — is
 * proved at the end as a brevet copy (6 × 10³ min = 100 h, about 4 days). Every number is computed again by
 * `story.test.js` with its own oracle. Rules: a wrong answer is told by HIS value, never followed by the right one; no
 * clock; choices dealt anew. French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** The three keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { ecrire: 'ecrire', calculer: 'calculer', ordre: 'ordre' };

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
const deep = (v) =>
  typeof v === 'string'
    ? frPunct(v)
    : typeof v === 'function'
      ? (...a) => deep(v(...a))
      : Array.isArray(v)
        ? v.map(deep)
        : v && typeof v === 'object'
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)]))
          : v;

const r = (text) => ({ text, right: true });
const w = (text, why, family) => ({ text, why, ...(family ? { family } : {}) });

// ── the numbers of the story, re-computed by `story.test.js` (a decimal as it is written, an exponent) ──
// place 1: the panels (a decimal each), the predictions, the reverse (front, exponent), the otter, Enzo, the copy
export const PANNEAUX_SET = {
  big: ['2400000', '380000', '72000'],
  small: ['0,0035', '0,00025', '0,00004'],
  predict: ['85000', '0,0015', '1800000', '0,0008'],
  reverse: [
    ['6,2', 4],
    ['3,2', -5],
  ],
  otter: '1,1',
  enzo: { v: '380000', n: 4 },
  copy: ['450000', '0,00022'],
};
// place 2: each case a × 10ᵐ (op) b × 10ⁿ
export const CUISINE_SET = {
  prod: [
    { id: 'bacA', a: '3', m: 4, b: '2', n: 2, op: '×' },
    { id: 'bacB', a: '5', m: 5, b: '4', n: 2, op: '×' },
    { id: 'artemias', a: '2,5', m: -5, b: '8', n: 6, op: '×' },
  ],
  quot: [
    { id: 'share30', a: '9', m: 6, b: '3', n: 1, op: '÷' },
    { id: 'share70', a: '2,8', m: 6, b: '7', n: 1, op: '÷' },
  ],
  predict: [
    { id: 'meduses', a: '8,5', m: 4, b: '4', n: 3, op: '×' },
    { id: 'pellets', a: '7', m: -5, b: '5', n: 6, op: '×' },
    { id: 'doses', a: '9', m: 7, b: '1,5', n: 3, op: '÷' },
    { id: 'drops', a: '2', m: -3, b: '8', n: -6, op: '÷' },
  ],
  // the missing label: □ × (3 × 10⁵) = 1,2 × 10⁸
  reverse: { b: '3', bn: 5, total: '120000000', a: '4', n: 2 },
  trap: { id: 'granules', a: '3', m: -1, b: '6', n: -4, op: '÷' },
  enzo: { id: 'enzo', a: '5', m: 5, b: '4', n: 2, op: '×' },
  copy: { vol: ['2,5', 2], per: ['6', 5], day: ['3', 7] },
};
// place 3: each card { a, n, unit, name }; a case divides the big by the small
const card = (a, n, unit, name) => ({ a, n, unit, name });
export const POMPES_SET = {
  shark: { big: card('2,4', 0, 'm', 'le requin-zèbre'), small: card('1,2', -3, 'm', 'un copépode') },
  pump: { big: card('4,8', 5, 'L', 'le bassin des raies'), small: card('1,6', 2, 'L/min', 'la pompe de secours') },
  predict: [
    { id: 'reef', big: card('1,8', 6, 'L', 'le bassin du récif'), small: card('9', 2, 'L/min', 'sa pompe') },
    { id: 'phyto', big: card('1,2', -3, 'm', 'un copépode'), small: card('4', -5, 'm', 'une algue') },
  ],
  rotifers: { big: card('2,4', 0, 'm', 'le requin-zèbre'), small: card('2,5', -4, 'm', 'un rotifère') },
  reverse: { big: card('8,5', 4, 'L', 'le bassin des méduses'), time: '500', rate: '170' },
  product: { big: card('6', 3, 'larves', 'les larves'), small: card('1,5', 2, 'rotifères', 'chaque jour, par larve') },
  copy: { width: '1,5', rotifer: ['2,5', -4] },
};

const STORY0 = {
  title: 'Les coulisses de l’aquarium',
  subtitle: 'Une semaine de stage derrière les bassins',
  lead: '🐠 Les coulisses de l’aquarium',
  hello:
    'Romane et Gabin font leur stage de 3e dans les coulisses de l’aquarium. Zéro les accompagne : ici, tout est énorme ou minuscule.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Le grand bassin contient $2\\,400\\,000$ L d’eau de mer. Sa grande pompe est en panne ; la pompe de secours filtre $400$ L par minute. Combien de temps faut-il pour que toute l’eau passe une fois dans le filtre ?',
    answers: [
      ['heures', 'Environ 2 heures'],
      ['jours', 'Environ 4 jours'],
      ['mois', 'Environ 8 mois'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin du stage. En route pour les coulisses !',
    right: 'jours',
    key: K.ordre,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved:
      '$\\dfrac{2{,}4 \\times 10^{6}}{4 \\times 10^{2}} = 6 \\times 10^{3}$ minutes : $100$ heures, environ 4 jours',
    closeSay: 'Dernière étape : le grand bassin et sa pompe de secours, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'Le grand bassin contient $2\\,400\\,000$ L d’eau de mer. La pompe de secours filtre $400$ L par minute. 1) Écrire le volume du bassin en notation scientifique. 2) Calculer la durée d’une filtration complète, en minutes, en notation scientifique. 3) La convertir en heures et conclure.',
      lines: [
        '$2\\,400\\,000 =$ [[2,4]] $\\times 10^{n}$ L, avec $n =$ [[6]]',
        'Durée : le volume divisé par le débit, soit [[6]] $\\times 10^{m}$ minutes, avec $m =$ [[3]].',
        'Cela fait [[100]] heures : la filtration dure [[environ 4 jours|environ 2 heures|environ 8 mois]]',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. « Les puissances de 10 » and
  //    « La notation scientifique (4e) » are not built: their names alone ──
  check: {
    title: 'Le check-up',
    intro: 'Avant les coulisses, un check-up : des puissances de 10, des calculs déjà vus.',
    topics: {
      dix: { name: 'Les puissances de 10' },
      negatif: {
        name: 'Les puissances d’exposant négatif',
        path: '/courses/college/3e/nombres_calculs/puissances-d-exposant-negatif',
      },
      notation: { name: 'La notation scientifique (4e)' },
    },
    questions: [
      {
        topic: 'dix',
        q: '$10^{3}$ vaut…',
        right: '$1\\,000$',
        wrong: [
          ['$30$', '$30$, c’est $10 \\times 3$.'],
          ['$10\\,000$', '$10\\,000$ a quatre zéros : c’est $10^{4}$.'],
        ],
      },
      {
        topic: 'notation',
        q: '$4{,}5 \\times 100$ vaut…',
        right: '$450$',
        wrong: [
          ['$45$', '$45$, c’est $4{,}5 \\times 10$.'],
          ['$4\\,500$', '$4\\,500$, c’est $4{,}5 \\times 1\\,000$.'],
        ],
      },
      {
        topic: 'negatif',
        q: '$10^{-2}$ vaut…',
        right: '$0{,}01$',
        wrong: [
          ['$-100$', 'Une puissance de 10 n’est jamais négative.'],
          ['$0{,}001$', '$0{,}001$, c’est $10^{-3}$.'],
        ],
      },
      {
        topic: 'dix',
        q: '$10^{4} \\times 10^{3}$ vaut…',
        right: '$10^{7}$',
        wrong: [
          ['$10^{12}$', 'Quatre facteurs 10, puis trois : mis bout à bout, ils ne font pas douze.'],
          ['$10^{1}$', '$10^{1}$, c’est $10^{4} \\div 10^{3}$.'],
        ],
      },
      {
        topic: 'dix',
        q: '$\\dfrac{10^{5}}{10^{2}}$ vaut…',
        right: '$10^{3}$',
        wrong: [
          ['$10^{7}$', '$10^{7}$, c’est $10^{5} \\times 10^{2}$.'],
          ['$10^{-3}$', 'Le haut est plus grand que le bas : le quotient est plus grand que 1.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'panneaux',
      name: 'Les panneaux',
      icon: '🪧',
      key: K.ecrire,
      module: 1,
      set: {
        big: [
          { v: PANNEAUX_SET.big[0], title: 'Volume du grand bassin', unit: 'L', unitWord: 'litres' },
          {
            v: PANNEAUX_SET.big[1],
            title: 'Visiteurs par an',
            unit: '',
            unitWord: 'visiteurs',
            say: 'Le panneau suivant : les visiteurs de l’année.',
          },
          {
            v: PANNEAUX_SET.big[2],
            title: 'Eau de mer changée chaque semaine',
            unit: 'L',
            unitWord: 'litres',
            say: 'Et l’eau de mer changée chaque semaine.',
          },
        ],
        small: [
          {
            v: PANNEAUX_SET.small[0],
            title: 'Larve de poisson-clown',
            unit: 'm',
            animal: 'larve',
            say: 'Sous la loupe : une larve de poisson-clown.',
          },
          {
            v: PANNEAUX_SET.small[1],
            title: 'Rotifère',
            unit: 'm',
            animal: 'rotifere',
            say: 'Un rotifère, le repas des larves.',
          },
          {
            v: PANNEAUX_SET.small[2],
            title: 'Phytoplancton',
            unit: 'm',
            animal: 'phyto',
            say: 'Une algue du phytoplancton, encore plus petite.',
          },
        ],
        dire1: [
          r('Son nombre est plus petit que 1 : la virgule a avancé vers la droite'),
          w('Parce qu’il y a des zéros', '$2\\,400\\,000$ a aussi des zéros, et son exposant est positif.', 'sens'),
          w(
            'Parce qu’on mesure en mètres',
            'Le requin-zèbre se mesure aussi en mètres, et son exposant n’est pas négatif.',
            'sens',
          ),
        ],
        dire2: [
          r('On compte les rangs après le premier chiffre'),
          w(
            'On compte les zéros',
            '$2\\,000\\,000$ a plus de zéros que $2\\,400\\,000$, et la même virgule : les zéros ne comptent pas.',
            'zeros',
          ),
          w('On compte tous les chiffres', 'Avec tous les chiffres, la virgule passerait aussi devant le 2.', 'zeros'),
        ],
        predict: [
          {
            v: PANNEAUX_SET.predict[0],
            title: 'Bassin des méduses',
            unit: 'L',
            estimate: 'Le bassin des méduses : plus ou moins de $10^{5}$ L ?',
            choices: [
              ['plus', 'plus'],
              ['moins', 'moins'],
            ],
          },
          {
            v: PANNEAUX_SET.predict[1],
            title: 'Bébé méduse (éphyre)',
            unit: 'm',
            animal: 'ephyre',
            estimate: 'Un bébé méduse : plus ou moins de $10^{-2}$ m ?',
            choices: [
              ['plus', 'plus'],
              ['moins', 'moins'],
            ],
          },
          {
            v: PANNEAUX_SET.predict[2],
            title: 'Bassin du récif',
            unit: 'L',
            estimate: 'Le bassin du récif : plus ou moins de $10^{6}$ L ?',
            choices: [
              ['plus', 'plus'],
              ['moins', 'moins'],
            ],
          },
          {
            v: PANNEAUX_SET.predict[3],
            title: 'Grain de nourriture',
            unit: 'm',
            animal: 'grain',
            estimate: 'Un grain de nourriture : plus ou moins de $10^{-3}$ m ?',
            choices: [
              ['plus', 'plus'],
              ['moins', 'moins'],
            ],
          },
        ],
        reverse: [
          {
            a: PANNEAUX_SET.reverse[0][0],
            n: PANNEAUX_SET.reverse[0][1],
            title: 'Visiteurs cet été',
            unit: '',
            unitWord: 'visiteurs',
          },
          {
            a: PANNEAUX_SET.reverse[1][0],
            n: PANNEAUX_SET.reverse[1][1],
            title: 'Diatomée',
            unit: 'm',
            animal: 'diatomee',
          },
        ],
        otter: { v: PANNEAUX_SET.otter, title: 'Loutre de mer', unit: 'm', animal: 'loutre' },
        enzo: {
          v: PANNEAUX_SET.enzo.v,
          n: PANNEAUX_SET.enzo.n,
          title: 'Visiteurs par an',
          unit: '',
          claim: 'Enzo : $380\\,000 = 3{,}8 \\times 10^{4}$',
        },
        enzoList: [
          r('Il a compté les zéros, pas les rangs'),
          w('Il fallait $38 \\times 10^{4}$', '$38$ a deux chiffres avant la virgule.', 'zeros'),
          w('C’est juste', '$3{,}8 \\times 10^{4}$ vaut $38\\,000$ : dix fois moins de visiteurs.', 'zeros'),
        ],
        copy: {
          ask: 'L’aquarium prépare deux panneaux. Le bassin des tortues contient $450\\,000$ L d’eau. Un œuf d’artémie mesure $0{,}000\\,22$ m. 1) Écrire chaque nombre en notation scientifique. 2) Lequel a un exposant négatif ? Justifier.',
          lines: [
            '$450\\,000 =$ [[4,5]] $\\times 10^{n}$, avec $n =$ [[5]]',
            '$0{,}000\\,22 = 2{,}2 \\times 10^{m}$, avec $m =$ [[−4]]',
            'L’exposant est négatif pour [[l’œuf|le bassin]], car ce nombre est [[plus petit que 1|plus grand que 1]]',
          ],
        },
      },
    },
    {
      id: 'cuisine',
      name: 'La cuisine',
      icon: '🦐',
      key: K.calculer,
      module: 2,
      set: {
        prod: [
          {
            ...CUISINE_SET.prod[0],
            aT: '3 \\times 10^{4}',
            bT: '2 \\times 10^{2}',
            label: 'bac A',
            say: 'Le bac A : $2 \\times 10^{2}$ L d’eau, avec $3 \\times 10^{4}$ rotifères par litre. Combien de rotifères ?',
            ok: 'Mme Delaunay vérifie sur l’ardoise : le compte est bon.',
          },
          {
            ...CUISINE_SET.prod[1],
            aT: '5 \\times 10^{5}',
            bT: '4 \\times 10^{2}',
            label: 'bac B',
            say: 'Le bac B : $4 \\times 10^{2}$ L, avec $5 \\times 10^{5}$ rotifères par litre.',
            ok: 'Un seul chiffre avant la virgule : l’ardoise est d’accord.',
          },
          {
            ...CUISINE_SET.prod[2],
            aT: '2{,}5 \\times 10^{-5}',
            bT: '8 \\times 10^{6}',
            label: 'artémies',
            say: 'Une artémie pèse $2{,}5 \\times 10^{-5}$ g. Mme Delaunay en verse $8 \\times 10^{6}$. Quelle masse ?',
            ok: 'Deux cents grammes : la balance est d’accord.',
          },
        ],
        quot: [
          {
            ...CUISINE_SET.quot[0],
            aT: '9 \\times 10^{6}',
            bT: '3 \\times 10^{1}',
            label: 'artémies ÷ bacs',
            say: '$9 \\times 10^{6}$ artémies à partager entre $3 \\times 10^{1}$ bacs.',
            ok: 'Chaque bac a sa part : l’ardoise est d’accord.',
          },
          {
            ...CUISINE_SET.quot[1],
            aT: '2{,}8 \\times 10^{6}',
            bT: '7 \\times 10^{1}',
            label: 'rotifères ÷ bacs',
            say: '$2{,}8 \\times 10^{6}$ rotifères à partager entre $7 \\times 10^{1}$ bacs.',
            ok: 'Un chiffre non nul avant la virgule : l’ardoise est d’accord.',
          },
        ],
        dire1: [
          r('On les additionne'),
          w(
            'On les multiplie',
            'Cinq facteurs 10, puis deux : mis bout à bout, ils ne font pas dix facteurs.',
            'exposants-fois',
          ),
          w('On garde le plus grand', 'Les deux facteurs 10 du bac auraient disparu.', 'exposants-fois'),
        ],
        dire2: [
          r('Pour n’avoir qu’un chiffre avant la virgule : le 10 rejoint la puissance'),
          w('Parce que 20 est pair', '$30$ se casse aussi : $3 \\times 10$.', 'pas-fini'),
          w(
            'Pour rendre le résultat plus petit',
            '$20 \\times 10^{7}$ et l’écriture cassée sont le même nombre.',
            'pas-fini',
          ),
        ],
        predict: [
          {
            ...CUISINE_SET.predict[0],
            aT: '8{,}5 \\times 10^{4}',
            bT: '4 \\times 10^{3}',
            label: 'méduses',
            say: 'Le bassin des méduses : $8{,}5 \\times 10^{4}$ L, avec $4 \\times 10^{3}$ artémies par litre.',
            estimateQ: 'Plus ou moins d’un milliard d’artémies, $10^{9}$ ?',
            estimate: [
              ['plus', 'plus'],
              ['moins', 'moins'],
            ],
          },
          {
            ...CUISINE_SET.predict[1],
            aT: '7 \\times 10^{-5}',
            bT: '5 \\times 10^{6}',
            label: 'granulés',
            say: 'Un granulé pèse $7 \\times 10^{-5}$ g ; on en verse $5 \\times 10^{6}$.',
            estimateQ: 'Plus ou moins d’un kilogramme, $10^{3}$ g ?',
            estimate: [
              ['plus', 'plus'],
              ['moins', 'moins'],
            ],
          },
          {
            ...CUISINE_SET.predict[2],
            aT: '9 \\times 10^{7}',
            bT: '1{,}5 \\times 10^{3}',
            label: 'doses',
            say: '$9 \\times 10^{7}$ rotifères, en doses de $1{,}5 \\times 10^{3}$.',
            estimateQ: 'Plus ou moins de $10^{5}$ doses ?',
            estimate: [
              ['plus', 'plus'],
              ['moins', 'moins'],
            ],
          },
          {
            ...CUISINE_SET.predict[3],
            aT: '2 \\times 10^{-3}',
            bT: '8 \\times 10^{-6}',
            label: 'gouttes',
            say: '$2 \\times 10^{-3}$ L de concentré, en gouttes de $8 \\times 10^{-6}$ L.',
            estimateQ: 'Plus ou moins de $10^{3}$ gouttes ?',
            estimate: [
              ['plus', 'plus'],
              ['moins', 'moins'],
            ],
          },
        ],
        reverse: {
          ...CUISINE_SET.reverse,
          aT: '4 \\times 10^{2}',
          bT: '3 \\times 10^{5}',
          totalT: '1{,}2 \\times 10^{8}',
        },
        trap: {
          ...CUISINE_SET.trap,
          aT: '3 \\times 10^{-1}',
          bT: '6 \\times 10^{-4}',
          label: 'granulés',
          ok: 'Des centaines de granulés : la balance est d’accord.',
        },
        enzo: { ...CUISINE_SET.enzo, aT: '5 \\times 10^{5}', bT: '4 \\times 10^{2}', label: 'bac B' },
        enzoList: [
          r('Le calcul est juste, mais $20$ a deux chiffres avant la virgule'),
          w(
            'Il fallait $20 \\times 10^{10}$',
            'Cinq facteurs 10, puis deux : on les met bout à bout.',
            'exposants-fois',
          ),
          w('Il fallait $9 \\times 10^{7}$', '$5 + 4 = 9$ : on multiplie les nombres de devant.', 'devant-plus'),
        ],
        copy: {
          ask: 'Un bac d’élevage contient $2{,}5 \\times 10^{2}$ L d’eau, avec $6 \\times 10^{5}$ rotifères par litre. 1) Calculer le nombre de rotifères du bac ; le donner en notation scientifique. 2) Les larves mangent $3 \\times 10^{7}$ rotifères par jour. Combien de jours le bac les nourrit-il ?',
          lines: [
            '$2{,}5 \\times 6 =$ [[15]] et $10^{2} \\times 10^{5} = 10^{n}$, avec $n =$ [[7]]',
            'Le bac contient [[1,5]] $\\times 10^{m}$ rotifères, avec $m =$ [[8]].',
            'On divise par $3 \\times 10^{7}$ : le bac nourrit les larves pendant [[5]] jours.',
          ],
        },
      },
    },
    {
      id: 'pompes',
      name: 'Les pompes',
      icon: '🦈',
      key: K.ordre,
      module: 3,
      set: {
        shark: {
          id: 'shark',
          kind: 'strip',
          ...POMPES_SET.shark,
          bigName: 'le requin',
          smallName: 'copépodes',
          stripLabel: 'sous le requin-zèbre',
          who: 'Gabin',
          q: 'Combien de copépodes, bout à bout, font la longueur du requin ?',
          ok: 'Deux paquets de mille : ils s’arrêtent juste au bout de la queue.',
        },
        pump: {
          id: 'pump',
          kind: 'pump',
          ...POMPES_SET.pump,
          tank: 'le bassin des raies',
          plate: 'débit : 160 L/min',
          q: 'Combien de minutes pour tout filtrer une fois ?',
          ok: 'Le bassin est filtré une fois : 50 heures, deux jours et deux heures.',
        },
        size: [
          r('Des milliers de minutes'),
          w(
            'Des centaines de minutes',
            'Des centaines, c’est $10^{2}$ : ta pompe a tourné plus longtemps.',
            'ordre-exposant',
          ),
          w(
            'Des dizaines de milliers',
            'Des dizaines de milliers, c’est $10^{4}$ : la pompe aurait filtré dix fois.',
            'ordre-exposant',
          ),
        ],
        dire1: [
          r('On divise le grand par le petit'),
          w(
            'On soustrait le petit du grand',
            'Une différence donne une longueur, pas un nombre de copépodes.',
            'soustraire',
          ),
          w('On divise le petit par le grand', 'Le résultat serait plus petit que 1 : moins d’un copépode.', 'inverse'),
        ],
        dire2: [
          r('Que ce sont des milliers de minutes : environ deux jours'),
          w(
            'Que la pompe tourne 3 minutes',
            '$3$ est le nombre de devant ; la puissance de 10 dit la taille.',
            'ordre-exposant',
          ),
          w(
            'Que cela dure environ 3 heures',
            '3 heures font 180 minutes : des centaines, pas des milliers.',
            'ordre-exposant',
          ),
        ],
        predict: [
          {
            ...POMPES_SET.predict[0],
            kind: 'pump',
            tank: 'le bassin du récif',
            plate: 'débit : 900 L/min',
            say: 'Le bassin du récif et sa pompe. Annonce les minutes AVANT de la démarrer.',
            estimateQ: 'Plus ou moins de $10^{4}$ minutes ?',
            estimate: [
              ['plus', 'plus'],
              ['moins', 'moins'],
            ],
            ok: 'Le bassin est filtré une fois.',
          },
          {
            ...POMPES_SET.predict[1],
            kind: 'strip',
            shark: false,
            bigName: 'le copépode',
            smallName: 'algues',
            stripLabel: 'le long d’un copépode',
            say: 'Des algues du phytoplancton, bout à bout le long d’un copépode.',
            estimateQ: 'Plus ou moins de $10^{2}$ algues ?',
            estimate: [
              ['plus', 'plus'],
              ['moins', 'moins'],
            ],
            ok: 'Les algues couvrent tout le copépode.',
          },
        ],
        rotifers: {
          id: 'rotifers',
          kind: 'strip',
          ...POMPES_SET.rotifers,
          bigName: 'le requin',
          smallName: 'rotifères',
          stripLabel: 'sous le requin-zèbre',
          who: 'Romane',
          say: 'Romane : « Et en rotifères, le requin mesure combien ? »',
          q: 'Combien de rotifères, bout à bout, font la longueur du requin ?',
          ok: 'Les rotifères couvrent tout le requin.',
        },
        about: [
          r('Environ dix mille'),
          w(
            'Environ mille',
            'Le nombre de devant est presque 10 : on est bien plus près de la puissance suivante.',
            'ordre-exposant',
          ),
          w('Environ cent mille', 'Cent mille, c’est dix fois plus que ce que montre le ruban.', 'ordre-exposant'),
        ],
        reverse: {
          id: 'rate',
          kind: 'pump',
          big: POMPES_SET.reverse.big,
          small: card('1', 0, 'L/min', 'la pompe'),
          tank: 'le bassin des méduses',
          plate: 'débit : ? L/min',
          time: POMPES_SET.reverse.time,
          rate: POMPES_SET.reverse.rate,
          rateTex: '1{,}7 \\times 10^{2}',
          timeTex: '5 \\times 10^{2}',
        },
        product: { id: 'larvae', ...POMPES_SET.product },
        productList: [
          r('On multiplie : chaque larve en mange autant'),
          w(
            'On divise',
            'Cela ferait 40 rotifères pour toutes les larves : chaque larve n’en aurait même pas un.',
            'inverse',
          ),
          w('On soustrait', 'Une différence de larves et de rotifères ne compte rien.', 'soustraire'),
        ],
        enzoTex: '5 \\times 10^{-4}',
        enzoList: [
          r('Il a divisé le petit par le grand : moins d’un copépode, c’est impossible'),
          w(
            'Il a mal calculé $1{,}2 \\div 2{,}4$',
            '$1{,}2 \\div 2{,}4 = 0{,}5$ : son calcul est juste, c’est l’ordre qui ne va pas.',
            'inverse',
          ),
          w('Il fallait soustraire', 'Une différence donne une longueur, pas un nombre de fois.', 'soustraire'),
        ],
        copy: {
          ask: 'Une raie mesure $1{,}5$ m de large. Un rotifère mesure $2{,}5 \\times 10^{-4}$ m. 1) Combien de rotifères faut-il aligner pour faire la largeur de la raie ? Donner le résultat en notation scientifique. 2) Donner son ordre de grandeur.',
          lines: [
            'La largeur de la raie et la taille d’un rotifère : on calcule [[un quotient|un produit|une différence]]',
            'On trouve $0{,}6 \\times 10^{4}$, soit [[6]] $\\times 10^{m}$ rotifères, avec $m =$ [[3]].',
            'Il en faut environ $10^{p}$, avec $p =$ [[4]] : [[dix mille|mille|cent mille]]',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.ecrire]: {
      icon: '🪧',
      title: 'La notation scientifique',
      idea: 'Un nombre s’écrit $a \\times 10^{n}$ : $a$ a UN seul chiffre, non nul, avant la virgule, et $n$ est un nombre entier.',
      formula: '2\\,400\\,000 = 2{,}4 \\times 10^{6} \\qquad 0{,}003\\,5 = 3{,}5 \\times 10^{-3}',
      method: [
        'Je place la virgule après le premier chiffre non nul.',
        'Je compte les rangs dont elle a bougé.',
        'Vers la gauche, l’exposant est positif ; vers la droite, négatif.',
      ],
      trap: 'Compter les zéros : $380\\,000$ ne s’écrit pas $3{,}8 \\times 10^{4}$, qui vaut $38\\,000$. On compte les rangs.',
      exam: {
        ask: 'Écrire $93\\,000$ et $0{,}000\\,61$ en notation scientifique.',
        answer: ['$93\\,000 = 9{,}3 \\times 10^{4}$', '$0{,}000\\,61 = 6{,}1 \\times 10^{-4}$'],
      },
      short: 'un chiffre avant la virgule, puis les rangs',
      lab: { kind: 'ecrire', first: 2400000 },
    },
    [K.calculer]: {
      icon: '🦐',
      title: 'Produit et quotient',
      idea: 'Les nombres de devant ensemble, les puissances de 10 ensemble, puis on revient à un seul chiffre avant la virgule.',
      formula: '(5 \\times 10^{5}) \\times (4 \\times 10^{2}) = 20 \\times 10^{7} = 2 \\times 10^{8}',
      method: [
        'Je multiplie (ou je divise) les nombres de devant.',
        'J’additionne (ou je soustrais) les exposants.',
        'Deux chiffres, ou un zéro, avant la virgule : je casse et le 10 rejoint la puissance.',
      ],
      trap: 'S’arrêter à $20 \\times 10^{7}$, ou multiplier les exposants : $10^{5} \\times 10^{2}$ n’est pas $10^{10}$.',
      exam: {
        ask: 'Calculer $(8 \\times 10^{4}) \\times (5 \\times 10^{-7})$ en notation scientifique.',
        answer: [
          '$8 \\times 5 = 40$ et $4 + (-7) = -3$ : $40 \\times 10^{-3}$',
          '$40 \\times 10^{-3} = 4 \\times 10^{-2}$',
        ],
      },
      short: 'devant ensemble, puissances ensemble',
      lab: { kind: 'calculer', first: [5, 5, 4, 2, '×'] },
    },
    [K.ordre]: {
      icon: '🦈',
      title: 'L’ordre de grandeur',
      idea: '« Combien de fois » est un quotient : le grand divisé par le petit. Son ordre de grandeur est la puissance de 10 la plus proche.',
      formula: '\\dfrac{2{,}4}{1{,}2 \\times 10^{-3}} = 2 \\times 10^{3}',
      method: [
        'Je divise le grand par le petit.',
        'J’écris le résultat en notation scientifique.',
        'Je lis sa puissance de 10 ; si le nombre de devant dépasse 6, la suivante est plus proche.',
      ],
      trap: 'Diviser le petit par le grand ; ou lire $9{,}6 \\times 10^{3}$ comme « des milliers » : c’est environ $10^{4}$.',
      exam: {
        ask: 'Une graine de pavot mesure $9 \\times 10^{-4}$ m. Combien de graines, bout à bout, sur une règle de $0{,}27$ m ?',
        answer: [
          '$\\dfrac{0{,}27}{9 \\times 10^{-4}} = 0{,}03 \\times 10^{4}$',
          '$0{,}03 \\times 10^{4} = 3 \\times 10^{2}$ graines',
        ],
      },
      short: 'le grand sur le petit, puis la puissance',
      lab: { kind: 'ordre', first: [2.4, 0.0012] },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    zeros: { name: 'Compter les zéros au lieu des rangs' },
    sens: { name: 'Le signe de l’exposant à l’envers' },
    'pas-fini': { name: 'S’arrêter avant un seul chiffre avant la virgule' },
    'exposants-fois': { name: 'Multiplier les exposants' },
    'devant-plus': { name: 'Additionner les nombres de devant' },
    'signe-quotient': { name: 'Soustraire un exposant négatif sans changer son signe' },
    soustraire: { name: 'Soustraire au lieu de diviser' },
    inverse: { name: 'Diviser le petit par le grand' },
    'ordre-exposant': { name: 'Lire l’ordre de grandeur sans regarder le nombre de devant' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre carnets à trier, puis le grand bassin.',
    questions: [
      {
        key: K.ecrire,
        q: '$56\\,000$ en notation scientifique…',
        right: '$5{,}6 \\times 10^{4}$',
        wrong: [
          ['$56 \\times 10^{3}$', '$56$ a deux chiffres avant la virgule.'],
          ['$5{,}6 \\times 10^{3}$', '$5{,}6 \\times 10^{3}$ vaut $5\\,600$.'],
        ],
      },
      {
        key: K.ecrire,
        q: '$0{,}007$ en notation scientifique…',
        right: '$7 \\times 10^{-3}$',
        wrong: [
          ['$7 \\times 10^{3}$', '$7 \\times 10^{3}$ vaut $7\\,000$ : plus grand que 1.'],
          ['$7 \\times 10^{-2}$', '$7 \\times 10^{-2}$ vaut $0{,}07$.'],
        ],
      },
      {
        key: K.calculer,
        q: '$(5 \\times 10^{3}) \\times (6 \\times 10^{2})$ vaut…',
        right: '$3 \\times 10^{6}$',
        wrong: [
          [
            '$30 \\times 10^{5}$',
            'Le bon nombre, mais pas une notation scientifique : deux chiffres avant la virgule.',
          ],
          ['$3 \\times 10^{5}$', 'En cassant $30$, le 10 rejoint la puissance.'],
        ],
      },
      {
        key: K.calculer,
        q: '$\\dfrac{6 \\times 10^{5}}{3 \\times 10^{-2}}$ vaut…',
        right: '$2 \\times 10^{7}$',
        wrong: [
          ['$2 \\times 10^{3}$', 'Soustraire $-2$, ce n’est pas soustraire 2.'],
          ['$3 \\times 10^{7}$', '$6 \\div 3$ ne fait pas 3.'],
        ],
      },
      {
        key: K.ordre,
        q: 'Combien de fois $4 \\times 10^{-3}$ m dans $1{,}2$ m ?',
        right: '$3 \\times 10^{2}$',
        wrong: [
          ['$3 \\times 10^{-4}$', 'Plus petit que 1 : diviser par $10^{-3}$, c’est retirer $-3$ à l’exposant.'],
          ['$4{,}8 \\times 10^{-3}$', 'Ça, c’est le produit des deux longueurs.'],
        ],
      },
    ],
    // four notebooks: multiply or divide — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.calculer,
        text: '📓 Un litre contient $4 \\times 10^{5}$ rotifères : combien dans $3 \\times 10^{2}$ L ?',
        choices: [
          r('on multiplie'),
          w('on divise', 'Chaque litre en apporte autant : plus de litres, plus de rotifères.', 'inverse'),
        ],
      },
      {
        key: K.ordre,
        text: '📓 Combien de copépodes de $1{,}5 \\times 10^{-3}$ m, bout à bout, dans 3 m ?',
        choices: [
          r('on divise'),
          w('on multiplie', 'Le produit donnerait des mètres carrés, pas un nombre de copépodes.', 'inverse'),
        ],
      },
      {
        key: K.calculer,
        text: '📓 Une larve mange $2 \\times 10^{3}$ rotifères par jour : combien en $1{,}5 \\times 10^{1}$ jours ?',
        choices: [
          r('on multiplie'),
          w('on divise', 'Chaque jour en ajoute autant : plus de jours, plus de rotifères.', 'inverse'),
        ],
      },
      {
        key: K.ordre,
        text: '📓 Combien de minutes pour filtrer $9 \\times 10^{5}$ L à $3 \\times 10^{2}$ L par minute ?',
        choices: [
          r('on divise'),
          w('on multiplie', 'Le produit donnerait des litres fois des litres par minute.', 'inverse'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    panneaux: {
      hello: 'Le couloir du public, le long du grand bassin. L’aquarium change ses panneaux.',
      tooMany: 'Mme Delaunay : « Sept chiffres, personne ne lit ça. Un seul chiffre avant la virgule ! »',
      goalBig: 'Trop de zéros',
      goalSmall: 'La nurserie',
      bigQ: 'Glisse la virgule jusqu’à ce qu’un seul chiffre reste devant, puis affiche.',
      smallQ: 'Glisse la virgule vers la droite, puis affiche.',
      clipHow: 'Glisse la pince de la virgule, ou utilise les flèches du clavier.',
      bigOk: 'Le même nombre, lisible d’un coup d’œil : le niveau tient en quelques graduations.',
      nextOk: 'Panneau affiché !',
      nursery: 'Romane : « Et les tout-petits ? » La nurserie a sa grande loupe et sa règle.',
      smallOk: 'Un seul chiffre avant la virgule : la règle se lit d’un coup d’œil.',
      dire1Q: 'Pourquoi l’exposant de la larve est-il négatif ?',
      named1: 'Oui : un nombre plus petit que 1 a un exposant négatif.',
      dire2Q: 'Sans faire glisser la virgule, comment trouver l’exposant de $2\\,400\\,000$ ?',
      named2: 'Oui : on compte les rangs. Cette écriture s’appelle la notation scientifique.',
      predict: 'De nouveaux panneaux. Annonce l’écriture AVANT de déplacer la virgule.',
      predictQ: (title, x) => `${title} : ${x}. Son écriture scientifique ?`,
      predictSmall: 'tape le nombre de devant, puis l’exposant',
      predNo: (his, val, unit) =>
        `Ton écriture ${his} vaut ${val}${unit ? ` ${unit}` : ''} : ce n’est pas le panneau. Regarde la jauge, puis un autre panneau arrive.`,
      predNotSci: (his) =>
        `${his} est bien le même nombre, mais pas avec un seul chiffre non nul avant la virgule. Un autre panneau arrive.`,
      predOk: 'La pince s’arrête où tu l’as dit : bien vu !',
      reverse: 'Gabin a des panneaux déjà imprimés : il manque les nombres en entier.',
      reverseQ: 'Ramène la virgule pour écrire le nombre en entier, puis affiche.',
      reverseNo: (his) => `${his} : il reste une puissance de 10 à faire disparaître.`,
      reverseOk: (x) => `Voilà le nombre en entier : ${x}.`,
      otter: 'Le panneau de la loutre de mer : $1{,}1$ m.',
      otterQ: 'Quel exposant pour $1{,}1$ ?',
      otterSmall: 'tape l’exposant',
      otterNo: (his) => `${his} : la virgule ne serait plus après le 1.`,
      otterOk: 'Rien à déplacer : $1{,}1 = 1{,}1 \\times 10^{0}$. Un nombre entre 1 et 10 a pour exposant 0.',
      enzo: 'Enzo a préparé un panneau : « $380\\,000 = 3{,}8 \\times 10^{4}$ : il y a quatre zéros. »',
      enzoQ: 'Qu’en dis-tu ?',
      enzoOk: 'Oui : il a compté les zéros, pas les rangs.',
      enzoMoveQ: 'Déplace la pince d’Enzo, puis affiche.',
      enzoFixed: 'Le panneau d’Enzo est juste, maintenant.',
      copy: 'Dernière étape du couloir : deux panneaux, comme au brevet.',
    },
    cuisine: {
      hello: 'La cuisine des soigneurs. Chaque bocal porte un nombre et une puissance de 10.',
      goalCount: 'Combien de rotifères ?',
      goalShare: 'Le partage',
      sortQ: 'Range les quatre morceaux dans les deux plateaux.',
      sortHow: 'Glisse un morceau dans son plateau, ou clique dessus.',
      trayPow: (p) => `${p} est une puissance de 10 : elle va dans l’autre plateau.`,
      trayNum: (x) => `${x} est un nombre de devant : il va dans l’autre plateau.`,
      twoQ: 'Que donnent les deux plateaux ?',
      twoQuotQ: 'Que donnent les deux plateaux, le haut divisé par le bas ?',
      twoSmall: 'tape le nombre, puis l’exposant',
      frontPlus: (v) => `$${v}$, c’est la somme des deux nombres de devant.`,
      frontNo: (v, a, b, times) => `$${a} ${times ? '\\times' : '\\div'} ${b}$ ne fait pas $${v}$.`,
      expTimes: (v, m, n) =>
        `$10^{${v}}$ : tu as multiplié les exposants. $10^{${m}}$, puis $10^{${n}}$, mis bout à bout ne font pas $10^{${v}}$.`,
      expNo: (v, m, n) => `$10^{${v}}$ n’est pas ce que donnent $10^{${m}}$ et $10^{${n}}$ ensemble.`,
      expQuotPlus: (v, n) => `$10^{${v}}$ : tu as ajouté l’exposant du bas ; diviser par $10^{${n}}$ ne multiplie pas.`,
      expQuotNo: (v) => `$10^{${v}}$ n’est pas le quotient des deux puissances de 10.`,
      bounceTwo: (x) => `Le carreau ${x} rebondit : deux chiffres ne tiennent pas avant la virgule.`,
      bounceZero: (x) => `Le carreau ${x} rebondit : il y a un zéro avant la virgule.`,
      splitQ: 'Touche le carreau pour le casser en deux.',
      splitHow: 'Un clic sur le carreau.',
      tenQ: 'Porte le morceau « × 10 » dans le plateau des puissances.',
      tenHow: 'Glisse-le, ou clique dessus.',
      tenNo: 'Une puissance de 10 va dans le plateau des puissances.',
      share: 'Mme Delaunay : « Maintenant, on partage les repas entre les bacs. »',
      dire1Q: 'Pour $10^{5} \\times 10^{2}$, que fait-on des exposants ?',
      named1: 'Oui : on additionne les exposants.',
      dire2Q: 'Pourquoi casser $20$ en $2 \\times 10$ ?',
      named2: 'Oui : un seul chiffre avant la virgule, et le 10 rejoint la puissance.',
      predict: 'D’autres bacs. Annonce l’écriture du résultat AVANT de vider les plateaux.',
      predictQ: 'Le résultat en notation scientifique ?',
      predictSmall: 'tape le nombre de devant, puis l’exposant',
      predNo: (his, val) =>
        `L’ardoise déplie ton écriture ${his} : ${val}. Ce n’est pas le résultat ; un autre bac arrive.`,
      predNotSci: (his) => `${his} est le bon nombre, mais pas encore en notation scientifique.`,
      predOk: 'L’ardoise est d’accord : bien vu !',
      reverse: 'Il faut $1{,}2 \\times 10^{8}$ rotifères ; chaque litre en contient $3 \\times 10^{5}$.',
      reverseQ: 'Combien de litres ? L’étiquette vide, en notation scientifique.',
      reverseSmall: 'tape le nombre de devant, puis l’exposant',
      reverseNo: (his, back) => `Avec ${his} L, l’ardoise trouve ${back} rotifères.`,
      reverseOk: 'L’étiquette remultipliée tombe juste : le bac est prêt.',
      trap: 'On partage $3 \\times 10^{-1}$ g de nourriture en granulés de $6 \\times 10^{-4}$ g.',
      enzo: 'Enzo a écrit sur l’ardoise : « $(5 \\times 10^{5}) \\times (4 \\times 10^{2}) = 20 \\times 10^{7}$. Terminé. »',
      enzoQ: 'Qu’en dis-tu ?',
      enzoOk: 'Oui : le calcul est juste, mais il n’est pas fini.',
      enzoFixed: 'Le résultat d’Enzo est en notation scientifique, maintenant.',
      copy: 'Dernière étape de la cuisine : un bac d’élevage, comme au brevet.',
    },
    pompes: {
      hello: 'Le tunnel de verre, sous le grand bassin. Au-dessus, le requin-zèbre glisse lentement.',
      goalShark: 'Un requin en copépodes',
      goalPump: 'La pompe de secours',
      shark: 'Gabin prépare un panneau pour les enfants : combien de copépodes font la longueur du requin ?',
      frameQ: 'Pose les deux cartes dans le cadre « combien de fois ? ».',
      frameHow: 'Glisse une carte dans une case, ou clique dessus.',
      upsideStrip: (small, big) => `En haut, ${small}… : le résultat serait plus petit que 1, moins d’un sous ${big}.`,
      upsidePump: 'En haut, le débit : le résultat serait plus petit que 1, moins d’une minute.',
      turnQ: 'Retourne le cadre.',
      turnHow: 'Un clic sur le cadre.',
      sciSmall: 'tape le nombre de devant, puis l’exposant',
      stripHis: (his, small, len, big) => `Tes ${his} ${small} couvrent ${len} : regarde ${big}.`,
      pumpShort: (his) => `En ${his} minutes, le bassin n’est pas filtré en entier.`,
      pumpOver: (his) => `En ${his} minutes, le bassin passe plusieurs fois dans le filtre.`,
      notSci: (his) => `${his} est le bon nombre, mais pas encore en notation scientifique.`,
      pump: 'Nadia, la technicienne : « La pompe de secours doit filtrer tout le bassin des raies. »',
      sizeQ: 'Environ combien de temps, alors ?',
      sizeOk: 'Oui : des milliers de minutes. La puissance de 10 donne l’ordre de grandeur.',
      dire1Q: '« Combien de fois le petit tient dans le grand » : quelle opération ?',
      named1: 'Oui : le grand divisé par le petit.',
      dire2Q: 'La pompe tourne $3 \\times 10^{3}$ minutes. Que dit l’exposant ?',
      named2: 'Oui : des milliers de minutes. C’est l’ordre de grandeur.',
      predict: 'D’autres « combien de fois ». Annonce le résultat AVANT qu’il se déroule.',
      predictQ: 'Combien de fois ? En notation scientifique.',
      predOk: 'Le ruban tombe juste : bien vu !',
      aboutQ: 'Environ combien de rotifères ?',
      aboutOk: 'Oui : le nombre de devant est presque 10, l’ordre de grandeur est dix mille.',
      reverse: 'Nadia : « Le bassin des méduses doit être filtré en 500 minutes. Règle le débit. »',
      reverseQ: 'Quel débit, en notation scientifique ?',
      reverseSmall: 'tape le nombre de devant, puis l’exposant',
      rateShort: (his) => `À ${his} L par minute, la pompe n’a pas tout filtré en 500 minutes.`,
      rateOver: (his) => `À ${his} L par minute, le bassin passe plus d’une fois dans le filtre.`,
      reverseOk: 'En 500 minutes, le bassin est filtré une fois.',
      product:
        'Mme Delaunay : « Chaque larve mange $1{,}5 \\times 10^{2}$ rotifères par jour. Il y a $6 \\times 10^{3}$ larves. »',
      productQ: 'Combien de rotifères par jour : quelle opération ?',
      productSciQ: 'Combien de rotifères par jour, en notation scientifique ?',
      productNo: (his) => `${his} : ce n’est pas le produit des deux cartes.`,
      productOk: 'Voilà le repas de toutes les larves, chaque jour.',
      enzo: 'Enzo a fait son panneau : « $\\dfrac{1{,}2 \\times 10^{-3}}{2{,}4}$ copépodes sous le requin. »',
      enzoQ: 'Qu’a-t-il fait ?',
      enzoOk: 'Oui : il a mis le petit en haut.',
      enzoFixed: 'Le cadre est à l’endroit : les copépodes couvrent tout le requin.',
      copy: 'Dernière étape du tunnel : une raie et des rotifères, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
