/**
 * « La récolte du rucher » — the STORY of `decomposer-en-facteurs-premiers` in its flat world `honey-harvest` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_DECOMPOSER_EN_FACTEURS_PREMIERS.md.
 * The collège's beehive club packs its harvest for Saturday's honey fair: a lot of pots is shared into identical
 * cartons with a SEPARATOR of 2, 3, 5, 7, 11 or 13 compartments. Zéro walks with the club through four places, always
 * forward (one per key, `keys.js › K`):
 *   1 « L’atelier »      (P1, K.ladder) a separator carried onto the lot: equal parts, or pots left over — in the
 *                         order of the shelf, again while it works, down to one pot;
 *   2 « L’étiqueteuse »  (P2, K.powers) equal labels piled: the exponent counts them; a carton opened box by box; two
 *                         identical trays build a square (196 = 14 × 14; 72 cannot);
 *   3 « L’étal »         (P1, K.stop) n pots in full rows: a handle sets the rows; past « la ligne du carré » every
 *                         rectangle is one already tried, lying down;
 *   4 « Le bureau »      (P3, K.tool) a spreadsheet of remainders: the first 0 of the column, then again on the quotient.
 * The opening question — Le Moulin (3 150) or La Colline (3 136) for a full square of pots — is proved at the end as a
 * brevet copy (3 136 = 2⁶ × 7² = 56²). Every number is computed again by `story.test.js` with its own oracle. Rules: a
 * wrong answer is told by HIS value, never followed by the right one; no clock; choices dealt anew. The words « facteur
 * premier » and « décomposé » are born in the atelier's DIRE, « exposant » in the étiqueteuse's (the window states them
 * after the place's copy). French typography is set by `deep()` below.
 */
import { fr } from '../../../../../../common/gameworld/kit2d/num';
import { K } from './keys';
import { voiceOf } from './voice';

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, '\u202f$1')
            .replace(/ :/g, '\u00a0:')
            .replace(/« /g, '«\u00a0')
            .replace(/ »/g, '\u00a0»'),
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
/** A number of four digits or more as a sentence writes it: a narrow no-break space between the thousands. */
const n = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const s = (k) => (k >= 2 ? 's' : '');
/** HIS number as a sentence writes it back: a comma, a space between the thousands (« 2,5 », « 12 000 »). */
const his = (v) => fr(v, 6);

/** The numbers of the story, re-computed by `story.test.js`. */
// the opening question: the two apiaries
export const COLLINE = 3136;
export const MOULIN = 3150;
// place 1: the lot shared in any order, the lot shared in the shelf's order, the big lot (cartons); the predictions
export const LOTS = { free: 60, order: 84, big: 495 };
export const ATELIER_PREDICT = [91, 85, 143, 329];
export const INES = [5, 3, 2, 2];
// place 2: the labels piled; the carton; the predictions [p, e]; the big lot; the trays
export const PILE = [2, 2, 2, 3, 3];
export const CARTON = [
  { p: 2, e: 2 },
  { p: 3, e: 2 },
  { p: 5, e: 1 },
];
export const POWERS_PREDICT = [
  [2, 3],
  [3, 2],
  [2, 4],
  [5, 2],
];
export const BIG_LABELS = [2, 2, 2, 5, 5, 7];
export const TRAYS = { square: [2, 2, 7, 7], odd: [2, 2, 2, 3, 3] };
// place 3: the display's lots; the predictions; Sacha's lot
export const ETAL = { first: 91, prime: 97, sacha: 221 };
export const ETAL_PREDICT = [137, 101, 173, 53];
// place 4: the spreadsheet's lot, the predictions, the program, Sacha's sheet (read to line 47)
export const SHEET_N = 2431;
export const SHEET_PREDICT = [3553, 5083, 2093];
export const PROGRAM_N = 4641;
export const SACHA_SHEET = { n: 3127, read: 47 };

const STORY0 = {
  title: 'La récolte du rucher',
  subtitle: 'Une journée avec le club apiculture du collège',
  lead: '🍯 La récolte du rucher',
  hello: 'Samedi, c’est la fête du miel ! Aujourd’hui, le club du collège prépare les pots de la récolte.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `Samedi, la fête du miel veut un grand carré de pots sur la place : autant de rangées que de pots par rangée, sans pot en trop. Le rucher du Moulin a ${n(MOULIN)} pots, celui de la Colline ${n(COLLINE)}. Lequel peut former le carré ?`,
    answers: [
      ['moulin', `Le Moulin (${n(MOULIN)})`],
      ['colline', `La Colline (${n(COLLINE)})`],
      ['aucun', 'Aucun des deux'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de la journée. En route pour la miellerie !',
    right: 'colline',
    key: K.powers,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: '$3\\,136 = 56 \\times 56$',
    // what the question's picture draws (the world's `art.hook`): the two apiaries' lots, nothing of the answer
    lots: [
      { name: 'Le Moulin', pots: MOULIN },
      { name: 'La Colline', pots: COLLINE },
    ],
    closeSay: 'Dernière étape : le grand carré de la fête du miel, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: `La fête du miel veut un carré plein de pots. Le rucher de la Colline a ${n(COLLINE)} pots, celui du Moulin $3\\,150 = 2 \\times 3^2 \\times 5^2 \\times 7$. 1) Décompose ${n(COLLINE)} avec des puissances. 2) Quel rucher peut former le carré ? Justifie.`,
      lines: [
        // three rows, each on ONE line of the page: taller, Zéro's card would cover « Vérifier ma copie »
        'Dans $3\\,136$, le facteur 2 revient [[6]] fois et le facteur 7 [[2]] fois.',
        'Deux paquets identiques : chacun vaut $2 \\times 2 \\times 2 \\times 7 =$ [[56]], donc $3\\,136 = 56 \\times$ [[56]].',
        'Dans $3\\,150$, les facteurs 2 et 7 sont [[seuls|en double]] : le carré est pour [[la Colline|le Moulin]].',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. No topic has a built lesson
  //    to send him to (5e and 4e are not built): a topic without `path` shows its name alone ──
  check: {
    title: 'Le check-up',
    intro: 'Avant la miellerie, un check-up : diviseurs, nombres premiers, critères de divisibilité.',
    topics: {
      diviseurs: { name: 'Diviseurs et multiples' },
      premiers: { name: 'Nombres premiers' },
      criteres: { name: 'Critères de divisibilité' },
    },
    questions: [
      {
        topic: 'diviseurs',
        q: '5 divise-t-il 35 ?',
        right: 'Oui',
        wrong: [
          ['Non', 'Récite la table de 5, puis regarde si 35 y est.'],
          ['On ne peut pas savoir', 'Il suffit de diviser 35 par 5 et de regarder le reste.'],
        ],
      },
      {
        topic: 'premiers',
        q: 'Lequel est un nombre premier ?',
        right: '23',
        wrong: [
          ['21', '21 se divise par 3 et par 7.'],
          ['27', '27 se divise par 3.'],
        ],
      },
      {
        topic: 'criteres',
        q: '51 est-il divisible par 3 ?',
        right: 'Oui',
        wrong: [
          ['Non : 51 est impair', 'Être impair n’empêche pas d’être divisible par 3.'],
          ['Non : 51 ne finit pas par 3', 'Pour 3, on regarde la somme des chiffres.'],
        ],
      },
      {
        topic: 'premiers',
        q: 'Combien de diviseurs a un nombre premier ?',
        right: '2',
        wrong: [
          ['1', 'Le nombre 1 n’a qu’un diviseur, et il n’est pas premier.'],
          ['3', 'Cherche les diviseurs de 5 ou de 7, et compte-les.'],
        ],
      },
      {
        topic: 'criteres',
        q: 'Lequel divise 132 ?',
        right: '11',
        wrong: [
          ['5', '132 ne finit ni par 0 ni par 5.'],
          ['9', 'La somme des chiffres de 132 est 6, qui n’est pas un multiple de 9.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'atelier',
      name: 'L’atelier',
      icon: '📦',
      key: K.ladder,
      module: 1,
      set: {
        lots: LOTS,
        predict: ATELIER_PREDICT,
        ines: INES,
        why4: [
          r('Partager en 4, c’est partager en 2, puis encore en 2'),
          w('4 est trop grand pour un lot', '5 et 7 sont plus grands, et ils sont sur l’étagère.'),
          w('4 ne divise jamais un nombre', '4 divise 60 : $60 = 4 \\times 15$.', 'compose'),
        ],
        when: [
          r('Quand il reste 1 pot : toutes les étiquettes sont des nombres premiers'),
          w('Dès qu’un partage ne tombe pas juste', 'On passe alors au séparateur suivant.'),
          w('Quand on a utilisé 2, 3, 5 et 7', 'Certains lots demandent 11 ou 13, d’autres seulement 2.'),
        ],
        sacha: [
          r('4 et 15 ne sont pas premiers : il faut continuer'),
          w('Il a mal calculé : $4 \\times 15$ ne fait pas 60', '$4 \\times 15 = 60$ : le calcul est bon.', 'produit'),
          w(
            'Rien : un produit suffit',
            'Une décomposition en facteurs premiers ne garde que des nombres premiers.',
            'compose',
          ),
        ],
        copy: {
          ask: 'Un apiculteur conditionne 780 pots. 1) Décompose 780 en produit de facteurs premiers. 2) Peut-il faire 13 cartons identiques ? Justifie. 3) Combien de pots par carton ?',
          lines: [
            // the chain is cut in two rows of the page: a formula never breaks
            '$780 = 2 \\times$ [[390]] $= 2 \\times 2 \\times$ [[195]]',
            '$= 2 \\times 2 \\times 3 \\times$ [[65]] $= 2 \\times 2 \\times 3 \\times 5 \\times$ [[13]]',
            '13 est un [[facteur|multiple]] de la décomposition : le partage en 13 cartons tombe [[juste|à côté]].',
            'Chaque carton contient $780 \\div 13 =$ [[60]] pots.',
          ],
        },
      },
    },
    {
      id: 'etiquettes',
      name: 'L’étiqueteuse',
      icon: '🏷️',
      key: K.powers,
      module: 2,
      set: {
        pile: PILE,
        carton: CARTON,
        predict: POWERS_PREDICT,
        big: BIG_LABELS,
        trays: TRAYS,
        exponent: [
          r('Le nombre de fois où le facteur revient'),
          w(
            'Le nombre par lequel on multiplie le facteur',
            '$10^2 = 10 \\times 10$, soit 100, alors que $10 \\times 2 = 20$.',
            'exposant-fois',
          ),
          w('Le nombre de facteurs différents', '72 a deux facteurs différents, 2 et 3, et l’exposant de 2 est 3.'),
        ],
        sacha: [
          r('Il a compté $3^3$ comme $3 \\times 3$ : il manque un 3'),
          w('Il a oublié de multiplier par 2', '$2 \\times 9 = 18$ : le 2 est bien compté.', 'produit'),
          w('Rien : $2 \\times 3^3 = 18$', 'Calcule d’abord $3^3$, puis multiplie par 2.', 'exposant-fois'),
        ],
        copy: {
          ask: 'La coopérative étiquette ses palettes avec des puissances. 1) Écris $1\\,400 = 2 \\times 2 \\times 2 \\times 5 \\times 5 \\times 7$ avec des puissances. 2) Une palette porte l’étiquette $2^4 \\times 3 \\times 5^2$. Combien de pots ? 3) Laquelle des deux palettes est la plus grosse ?',
          lines: [
            'Dans $1\\,400$, le facteur 2 revient [[3]] fois, le facteur 5 [[2]] fois et le facteur 7 [[1]] fois.',
            '$2^4 =$ [[16]] et $5^2 =$ [[25]] : la palette compte $16 \\times 3 \\times 25 =$ [[1200]] pots.',
            'La palette de $1\\,400$ pots est la plus [[grosse|petite]].',
          ],
        },
      },
    },
    {
      id: 'etal',
      name: 'L’étal',
      icon: '🧺',
      key: K.stop,
      module: 3,
      set: {
        lots: ETAL,
        predict: ETAL_PREDICT,
        why97: [
          r('Avec 11 rangées il y aurait moins de 11 colonnes : ce rectangle, couché, est déjà essayé'),
          w('Parce que 7 est le dernier nombre premier', '11, 13 et 17 sont premiers aussi.'),
          w(
            'Parce qu’on a fait quatre essais',
            'Le nombre d’essais dépend du lot : pour 23 pots, deux essais suffisent, 2 et 3.',
            'arret-tot',
          ),
        ],
        sacha: [
          r('$11 \\times 11 = 121$ et $13 \\times 13 = 169$ ne dépassent pas 221 : il fallait essayer 11 et 13'),
          w(
            'Rien : après 7, on peut conclure',
            'Cela suffisait pour 97. Mais 221 est plus grand : jusqu’à quel carré faut-il aller ?',
            'arret-tot',
          ),
          w('Il fallait essayer 4, 6, 8 et 9', 'Si 2 et 3 ne divisent pas, 4, 6, 8 et 9 non plus.', 'compose'),
        ],
        copy: {
          ask: 'Sur l’étal, Malo veut ranger 143 pots en rangées pleines, Inès 149. 1) 143 est-il premier ? 2) Pour 149, jusqu’à quel nombre premier faut-il essayer ? Justifie. 3) Conclus pour 149.',
          lines: [
            '$143 = 11 \\times$ [[13]] : 143 [[n’est pas|est]] premier.',
            'Pour 149, j’essaie 2, 3, 5, 7 et [[11]] : $13 \\times 13 =$ [[169]] dépasse 149.',
            'Aucune division ne tombe juste : 149 [[est|n’est pas]] premier.',
          ],
        },
      },
    },
    {
      id: 'bureau',
      name: 'Le bureau',
      icon: '📊',
      key: K.tool,
      module: 4,
      set: {
        n: SHEET_N,
        predict: SHEET_PREDICT,
        program: PROGRAM_N,
        sachaSheet: SACHA_SHEET,
        zero: [
          r('Le diviseur de cette ligne divise le nombre'),
          w('Le nombre est premier', 'Un nombre premier n’a un reste 0 qu’avec lui-même.'),
          w('Le quotient vaut 0', 'Le reste et le quotient sont deux nombres différents.', 'reste-quotient'),
        ],
        sacha: [
          r(`$53 \\times 53 = 2\\,809$ ne dépasse pas ${n(3127)} : il fallait lire jusqu’à la ligne du 53`),
          w(
            'Rien : 47 lignes suffisent toujours',
            'Tout dépend du nombre : on lit tant que le carré du diviseur ne le dépasse pas.',
            'arret-tot',
          ),
          w(
            'Un tableur ne trouve pas ces diviseurs',
            'Il calcule chaque reste sans erreur : il faut lire assez de lignes.',
          ),
        ],
        copy: {
          ask: `Un tableur donne les restes de ${n(6409)}. 1) Lis le premier diviseur premier de ${n(6409)}. 2) Le tableur recommence avec le quotient 493 : son premier reste nul est sous le diviseur 17. Termine. 3) Écris la décomposition.`,
          table: {
            head: ['Diviseur', '2', '3', '5', '7', '11', '13', '17'],
            rows: [['Reste', '1', '1', '4', '4', '7', '0', '0']],
          },
          lines: [
            'Le premier reste nul est sous le diviseur [[13]] : $6\\,409 = 13 \\times$ [[493]].',
            '$493 = 17 \\times$ [[29]], et 29 est [[premier|composé]].',
            '$6\\,409 = 13 \\times 17 \\times 29$ : la décomposition a [[3]] facteurs premiers.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.ladder]: {
      icon: '🪜',
      title: 'Décomposer en facteurs premiers',
      idea: 'Un nombre premier n’a que deux diviseurs : 1 et lui-même. Décomposer un nombre, c’est l’écrire comme un produit de facteurs premiers.',
      formula: '60 = 2 \\times 2 \\times 3 \\times 5',
      method: [
        'J’essaie 2, puis 3, 5, 7… dans l’ordre.',
        'Je reprends le même tant qu’il divise.',
        'Je m’arrête au quotient 1.',
      ],
      trap: '$60 = 4 \\times 15$ : c’est un produit, pas une décomposition, car 4 et 15 ne sont pas premiers.',
      exam: {
        ask: 'Décompose 126 en produit de facteurs premiers.',
        answer: [
          '$126 = 2 \\times 63$, puis $63 = 3 \\times 21$ et $21 = 3 \\times 7$.',
          '$126 = 2 \\times 3 \\times 3 \\times 7$',
        ],
      },
      short: 'diviser par 2, 3, 5, 7… dans l’ordre',
      lab: { kind: 'decompose', first: 60 },
    },
    [K.powers]: {
      icon: '🔢',
      title: 'Écrire avec des puissances',
      idea: 'Un facteur premier qui revient s’écrit une seule fois, avec un exposant : le nombre de fois où il revient.',
      formula: '72 = 2^3 \\times 3^2',
      method: [
        'Je regroupe les facteurs égaux.',
        'J’écris chaque facteur avec son exposant, du plus petit au plus grand.',
        'Un facteur seul n’a pas d’exposant écrit.',
      ],
      trap: '$2^3$ vaut 8, car $2 \\times 2 \\times 2 = 8$. Ce n’est pas $2 \\times 3$.',
      exam: {
        ask: 'Écris 360 avec des puissances.',
        answer: ['$360 = 2 \\times 2 \\times 2 \\times 3 \\times 3 \\times 5$', '$360 = 2^3 \\times 3^2 \\times 5$'],
      },
      short: 'un facteur qui revient prend un exposant',
      lab: { kind: 'powers', first: 72 },
    },
    [K.stop]: {
      icon: '🛑',
      title: 'Savoir où s’arrêter',
      idea: 'Pour savoir si un nombre est premier, j’essaie les nombres premiers tant que leur carré ne dépasse pas ce nombre. Si aucun ne le divise, il est premier.',
      formula: '11 \\times 11 = 121 > 97',
      method: [
        'J’essaie 2, 3, 5, 7… dans l’ordre.',
        'Je m’arrête quand le carré du diviseur dépasse le nombre.',
        'Aucune division juste : le nombre est premier.',
      ],
      trap: 'S’arrêter après 7 pour 221 : $13 \\times 13 = 169$, et 169 ne dépasse pas 221.',
      exam: {
        ask: '139 est-il premier ?',
        answer: [
          '2, 3, 5, 7 et 11 ne divisent pas 139.',
          '$13 \\times 13 = 169$, et 169 dépasse 139 : 139 est premier.',
        ],
      },
      short: 'essayer tant que le carré ne dépasse pas',
      lab: { kind: 'stop', first: 97 },
    },
    [K.tool]: {
      icon: '📊',
      title: 'Un outil pour les grands nombres',
      idea: 'Un tableur calcule les restes de la division par chaque nombre premier. La première ligne où le reste est 0 donne un diviseur : on divise, puis on recommence.',
      formula: '2\\,431 = 11 \\times 13 \\times 17',
      method: [
        'Je lis la première ligne où le reste est 0.',
        'Je divise, puis je recommence avec le quotient.',
        'Je lis tant que le carré du diviseur ne dépasse pas le nombre.',
      ],
      trap: `Lire le reste comme un quotient, ou s’arrêter trop tôt : pour ${n(3127)}, il faut aller jusqu’à 53.`,
      exam: {
        ask: `Le tableur donne pour ${n(1147)} les restes 1, 1, 2, 6, 3, 3, 8, 7, 20, 16 et 0, de 2 à 31. Conclus.`,
        answer: [
          'Reste 0 à la ligne du 31 : $1\\,147 = 31 \\times 37$.',
          '37 est premier : la décomposition est finie.',
        ],
      },
      short: 'le premier reste 0, puis recommencer',
      lab: { kind: 'sheet', first: SHEET_N },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    ordre: { name: 'Un séparateur plus grand pris alors qu’un plus petit divise encore' },
    compose: { name: 'Un facteur qui n’est pas premier gardé, ou essayé' },
    'exposant-fois': { name: 'Un exposant lu comme un produit : $2^3$ pris pour $2 \\times 3$' },
    'arret-tot': { name: 'Un nombre dit premier avant d’avoir essayé jusqu’au carré' },
    'reste-quotient': { name: 'Le reste pris pour le quotient' },
    produit: { name: 'Un produit qui ne redonne pas le nombre' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre carnets à trier, puis le grand carré de la fête.',
    questions: [
      {
        key: K.ladder,
        q: 'Le plus petit nombre premier qui divise 301 est…',
        right: '7',
        wrong: [
          ['43', '43 divise 301, mais un nombre premier plus petit le divise aussi.'],
          ['3', 'La somme des chiffres de 301 est 4 : 3 ne le divise pas.'],
        ],
      },
      {
        key: K.powers,
        q: '$2^3$ vaut…',
        right: '$8$',
        wrong: [
          ['$6$', '$6$, c’est $2 \\times 3$.'],
          ['$9$', '$9$, c’est $3^2$.'],
        ],
      },
      {
        key: K.powers,
        q: '$2^2 \\times 3 \\times 5$ vaut…',
        right: '$60$',
        wrong: [
          ['$30$', '$30$, c’est $2 \\times 3 \\times 5$ : il y manque un 2.'],
          ['$120$', '$120$ compte trois facteurs 2.'],
        ],
      },
      {
        key: K.stop,
        q: 'Pour savoir si 101 est premier, le dernier nombre premier à essayer est…',
        right: '7',
        wrong: [
          ['11', '$11 \\times 11 = 121$, et 121 dépasse 101.'],
          ['101', 'On s’arrête bien avant : dès que le carré dépasse 101.'],
        ],
      },
      {
        key: K.tool,
        q: 'Dans un tableur, un reste 0 à la ligne du 13 veut dire que…',
        right: '13 divise le nombre',
        wrong: [
          [
            'le nombre est premier',
            'Un nombre premier garde un reste à la ligne de chaque nombre premier plus petit que lui.',
          ],
          ['le quotient est 13', 'Le reste et le quotient sont deux nombres différents.'],
        ],
      },
    ],
    // four notebooks: a line, its verdict — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.powers,
        text: '📓 $84 = 2^2 \\times 3 \\times 7$. Cette décomposition est…',
        choices: [
          r('terminée'),
          w('à continuer', 'Continuer ? Cherche d’abord un facteur qui se divise encore.', 'compose'),
          w('le produit ne redonne pas le nombre', '$4 \\times 3 \\times 7$ redonne bien 84.', 'produit'),
        ],
      },
      {
        key: K.ladder,
        text: '📓 $148 = 2 \\times 74$. Cette décomposition est…',
        choices: [
          r('à continuer'),
          w('terminée', 'Terminée ? Regarde chaque facteur : sont-ils tous premiers ?', 'compose'),
          w('le produit ne redonne pas le nombre', '$2 \\times 74$ redonne bien 148.', 'produit'),
        ],
      },
      {
        key: K.powers,
        text: '📓 $56 = 2^3 \\times 9$. Cette décomposition est…',
        choices: [
          r('le produit ne redonne pas le nombre'),
          w('terminée', 'Calcule d’abord $2^3 \\times 9$.', 'produit'),
          w('à continuer', 'Avant de continuer, calcule $2^3 \\times 9$.', 'produit'),
        ],
      },
      {
        key: K.powers,
        text: '📓 $50 = 2 \\times 5^2$. Cette décomposition est…',
        choices: [
          r('terminée'),
          w('à continuer', 'Avant de continuer, cherche lequel de ses facteurs se divise encore.', 'compose'),
          w('le produit ne redonne pas le nombre', '$2 \\times 25$ redonne bien 50.', 'produit'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    atelier: {
      hello: 'Voici la miellerie. Mme Castel partage chaque lot de pots en cartons identiques.',
      goalShare: 'Partager le lot',
      goalOrder: 'Dans l’ordre de l’étagère',
      rule: 'L’étagère des séparateurs',
      first: 'Pose un séparateur sur le lot : il le partage en parts égales.',
      shareQ: (k) => `Un lot de ${k} pots. Pose un séparateur sur le lot.`,
      shareHow: 'Glisse un séparateur sur le lot, ou clique dessus.',
      left: (rest, p) => `Il reste ${rest} pot${s(rest)} : le partage en ${p} ne tombe pas juste.`,
      works: (p, k) => `Le partage en ${p} tombe juste : ${p} parts de ${k} pot${s(k)}. Une part devient le lot.`,
      one: 'Il ne reste qu’un pot par part : le lot est entièrement partagé !',
      castel: 'Mme Castel : « Suis l’ordre de l’étagère. Reprends le même séparateur tant qu’il marche. »',
      // HIS separator is named, never the one that works
      order: (p) => `Pas encore le ${p} : un séparateur plus petit marche sur ce lot.`,
      ordered: 'Dans l’ordre de l’étagère, rien n’est oublié !',
      dire: 'Regarde l’étagère : 2, 3, 5, 7, 11 et 13. Pas de 4, pas de 6.',
      dire1Q: 'Pourquoi n’y a-t-il pas de séparateur à 4 sur l’étagère ?',
      named1: 'Oui. Partager en 4, c’est partager deux fois en 2 : l’étagère n’a pas besoin du 4.',
      dire2Q: 'Quand a-t-on fini ?',
      named2: 'Oui ! Toutes les étiquettes sont premières : le lot est décomposé en facteurs premiers.',
      predict: 'Un nouveau lot arrive. Annonce le premier séparateur qui marche AVANT de le poser.',
      predictQ: (k) => `Quel est le premier séparateur qui marche pour ${k} pots ?`,
      predictSmall: 'tape le nombre',
      predNot: (v, k) =>
        `Le partage de ${k} en ${v} ne tombe pas juste. Regarde l’étagère essayer, puis un autre lot arrive.`,
      predLate: (v) =>
        `${v} marche, mais un séparateur plus petit marche avant lui. Regarde, puis un autre lot arrive.`,
      predShelf: (v) => `${his(v)} n’est pas sur l’étagère. Regarde l’étagère essayer, puis un autre lot arrive.`,
      predOk: 'L’étagère essaie dans l’ordre : bien vu !',
      big: 'Un gros lot : 495 pots, en carton. Même méthode, dans l’ordre de l’étagère.',
      bigOk: 'Le 2 laisse un pot : le lot de 495 commence par 3.',
      ines: 'Inès aussi a partagé 60 pots. Elle a commencé par 5.',
      inesSmall: 'Dans l’ordre',
      inesQ: 'Range les étiquettes d’Inès sous les mêmes, dans l’ordre.',
      inesHow: 'Glisse chaque étiquette sous la même, ou clique dessus.',
      inesNo: 'Cette place attend une autre étiquette.',
      inesOk: 'Les mêmes quatre étiquettes ! L’ordre des partages ne change pas le résultat.',
      sacha: 'Sacha écrit : « $60 = 4 \\times 15$ : c’est décomposé. »',
      sachaQ: 'Qu’a fait Sacha ?',
      sachaOk: 'Oui. 4 et 15 se partagent encore : il faut continuer jusqu’au bout.',
      copy: 'Dernière étape de l’atelier : un apiculteur et ses cartons, comme au brevet.',
    },
    etiquettes: {
      hello: 'Voici l’étiqueteuse. Inès colle sur chaque carton les étiquettes de ses partages.',
      goalPile: 'Empiler les étiquettes',
      goalOpen: 'Ouvrir un carton',
      first: 'Les étiquettes de 72 sont en vrac : empile les étiquettes égales.',
      pileQ: 'Pose une étiquette sur une autre qui porte le même nombre.',
      pileHow: 'Glisse une pile sur une autre, ou clique dessus.',
      pileNo: 'Une pile ne garde que des étiquettes égales.',
      pileFull: 'Cette pile n’a plus de jumelle sur l’établi.',
      piled: 'Deux piles : trois étiquettes 2, deux étiquettes 3. Le petit nombre les compte.',
      carton: 'Un carton fermé arrive, avec son étiquette en piles.',
      openQ: 'Tire chaque pile hors de l’étiquette pour la déplier.',
      openHow: 'Glisse une pile vers l’établi, ou clique dessus.',
      opened: 'Toutes les piles sont dépliées sur l’établi.',
      potsQ: 'Combien de pots dans ce carton ?',
      potsSmall: 'tape le nombre',
      potsForgot: (v) => `Avec ${his(v)}, une étiquette dépliée n’est pas comptée.`,
      potsTimes: (v) =>
        `Avec ${his(v)}, les deux étiquettes 3 compteraient pour 6. Regarde-les sur l’établi : on multiplie par 3, puis encore par 3.`,
      potsNo: (v) => `Le produit des étiquettes dépliées ne donne pas ${his(v)}.`,
      potsOk: 'Oui : 180 pots. Chaque étiquette dépliée est un partage du carton.',
      dire: 'Le petit nombre en haut d’une pile s’appelle un exposant.',
      direQ: 'Que compte l’exposant ?',
      named: 'Oui ! L’exposant compte combien de fois le facteur revient.',
      predict: 'Des cartons fermés : annonce le nombre de pots AVANT de les ouvrir.',
      predictQ: (t) => `Combien de pots dans un carton étiqueté ${t} ?`,
      predictSmall: 'tape le nombre',
      predTimes: (v) => `${his(v)} pot${s(v)} ? Le carton s’ouvre : compte ses boîtes. Un autre carton arrive.`,
      predNo: (v) => `${his(v)} pot${s(v)} ? Le carton s’ouvre : compte. Un autre carton arrive.`,
      predOk: 'Le carton s’ouvre : bien vu !',
      big: `Le lot de ${n(1400)} pots a six étiquettes : 2, 2, 2, 5, 5 et 7. Empile-les.`,
      expQ: (p) => `Quel exposant porte le facteur ${p} ?`,
      expSmall: 'tape le nombre',
      expNo: (v, p) => `La pile du facteur ${p} ne compte pas ${his(v)} étiquette${s(v)} : recompte-les.`,
      seven: 'Le 7 est seul : on n’écrit pas d’exposant.',
      sacha: 'Sacha lit « $2 \\times 3^3$ » et annonce 18 pots.',
      sachaQ: 'Qu’a fait Sacha ?',
      sachaOk: 'Oui. $3^3$, c’est $3 \\times 3 \\times 3$, soit 27. Et $2 \\times 27 = 54$ pots.',
      trays: 'Mme Castel veut deux plateaux identiques pour la fête.',
      traysQ: 'Partage les étiquettes de 196 en deux plateaux qui portent les mêmes.',
      traysHow: 'Glisse chaque étiquette sur un plateau, ou clique dessus.',
      traysNo: 'Les deux plateaux ne portent pas les mêmes étiquettes. Compare-les, puis déplace une étiquette.',
      traysOk: 'Chaque plateau porte 2 et 7 : $196 = 14 \\times 14$, un carré plein !',
      odd: 'Et 72 ? Ses étiquettes : 2, 2, 2, 3 et 3.',
      oddQ: 'Partage les étiquettes de 72 en deux plateaux qui portent les mêmes.',
      oddNo: 'Un 2 reste sans partenaire : 72 ne forme pas un carré plein.',
      copy: 'Dernière étape de l’étiqueteuse : les palettes de la coopérative, comme au brevet.',
    },
    etal: {
      hello: 'Voici l’étal de la fête. Malo range les pots en rangées pleines : autant de pots dans chaque rangée.',
      goalFull: 'Des rangées pleines',
      goalHow: 'Jusqu’où essayer ?',
      first: 'Règle le nombre de rangées avec la poignée : 91 pots doivent remplir chaque rangée.',
      rowsQ: (k) => `Range ${k} pots en rangées pleines.`,
      rowsHow: 'Glisse la poignée, ou clique sur un nombre de rangées.',
      rest: (rows, rest) => `Avec ${rows} rangées, il reste ${rest} pot${s(rest)}.`,
      full: (rows, c) => `${rows} rangées de ${c} pots : c’est plein !`,
      prime: 'Inès apporte 97 pots. Essaie les nombres de rangées dans l’ordre.',
      nextQ: '2, 3, 5 et 7 rangées laissent des pots : essaie le nombre de rangées suivant.',
      notYet: 'Essaie d’abord les rangées plus petites.',
      crossed: 'Ce rectangle, couché, a moins de 11 rangées : tu l’as déjà essayé.',
      prime97: '97 ne se range qu’en une seule file : 97 est premier.',
      dire: 'Regarde la ligne du carré : avec 11 rangées, le rectangle la dépasse.',
      direQ: 'Pourquoi peut-on s’arrêter après 7 pour 97 ?',
      named: 'Oui ! Au-delà de la ligne du carré, chaque rectangle est un rectangle déjà essayé, couché.',
      predict: 'D’autres lots arrivent. Annonce jusqu’où essayer AVANT de ranger.',
      predictQ: (k) => `Pour ${k} pots, jusqu’à quel séparateur faut-il essayer ?`,
      predictSmall: 'tape le nombre',
      predFar: (v, k) => `${v} rangées dépassent la ligne du carré pour ${k} pots. Regarde, puis un autre lot arrive.`,
      predShort: (v, k) =>
        `Après ${v}, un séparateur dont le carré ne dépasse pas ${k} reste à essayer. Regarde, puis un autre lot arrive.`,
      predShelf: (v) => `${his(v)} n’est pas dans la liste des rangées. Regarde, puis un autre lot arrive.`,
      predOk: 'Tout est essayé jusqu’à la ligne du carré : bien vu !',
      sacha: 'Sacha, avec 221 pots : « J’ai essayé 2, 3, 5 et 7 : 221 est premier. »',
      sachaQ: 'Qu’en penses-tu ?',
      sachaOk: 'Oui. Le carré de 11 et celui de 13 restent sous 221 : il faut les essayer.',
      set13Q: 'Essaie 11 rangées, puis 13 rangées pour les 221 pots.',
      full221: 'Pleines ! $221 = 13 \\times 17$ : Sacha s’était arrêté trop tôt.',
      copy: 'Dernière étape de l’étal : Malo et Inès, comme au brevet.',
    },
    bureau: {
      hello: 'Voici le bureau de la coopérative. Ici, les très grands lots se partagent avec un tableur.',
      goalFill: 'Remplir la colonne',
      goalRead: 'Lire le premier 0',
      first: 'La formule de B3 calcule le reste de la division du nombre par le diviseur de sa ligne.',
      b1Q: `Tape ${n(SHEET_N)} dans la cellule B1.`,
      b1Small: 'tape le nombre',
      b1No: 'Ce n’est pas le nombre du lot de Mme Castel.',
      fillQ: 'Tire la poignée de recopie vers le bas.',
      fillHow: 'Glisse le petit carré bleu, ou clique sur une case vide de la colonne B.',
      pickQ: 'Clique sur la première ligne dont le reste est 0.',
      pickHow: 'Clique sur une ligne remplie.',
      pickNot: (d, rest) => `À la ligne du ${d}, le reste est ${rest} : le partage ne tombe pas juste.`,
      pickLater: (d) => `${d} divise, mais une ligne plus haute a déjà un reste 0.`,
      pickEmpty: 'Cette ligne n’est pas encore calculée : tire la poignée jusque-là.',
      divided: (d, q) =>
        `Reste 0 à la ligne du ${d} : le tableur divise. ${his(q)} va dans B1, et la colonne se recalcule.`,
      primeQ: 'Plus aucun reste 0 jusqu’au carré : que dis-tu de 17 ?',
      primeBtn: '17 est premier',
      primeOk: 'Oui ! 17 est premier : le lot est entièrement partagé.',
      dire: 'Regarde les 0 de la colonne B.',
      direQ: 'Que dit un reste 0 ?',
      named: 'Oui ! Un reste 0 : le diviseur de cette ligne divise le nombre.',
      predict: 'D’autres grands lots. Annonce la ligne du premier 0 AVANT de remplir.',
      predictQ: (k) => `Pour ${k}, à quelle ligne le reste sera-t-il 0 en premier ?`,
      predictSmall: 'tape le diviseur de la ligne',
      predNot: (v) => `À la ligne du ${v}, le reste n’est pas 0. Regarde, puis un autre lot arrive.`,
      predLate: (v) => `${v} divise, mais une ligne plus haute donne 0 avant. Regarde, puis un autre lot arrive.`,
      predNoLine: (v) => `${his(v)} n’est pas dans la colonne A. Regarde, puis un autre lot arrive.`,
      predOk: 'La colonne se remplit : bien vu !',
      program: `Le même travail, écrit comme un programme. Suis-le avec ${n(PROGRAM_N)}.`,
      programQ: 'Lance le programme et regarde d, N et la liste.',
      stepBtn: 'Pas à pas ▶',
      runBtn: 'Jusqu’au bout ▶▶',
      programOk: 'Facteurs : 3, 7, 13 et 17. Le programme essaie 4, 6 et 8 pour rien : 2 et 3 sont déjà passés.',
      sacha: `Sacha lit le tableur de ${n(3127)} jusqu’à la ligne du 47, ne voit aucun 0, et dit : « premier ».`,
      sachaQ: 'Qu’a fait Sacha ?',
      sachaOk: `Oui. $53 \\times 53 = 2\\,809$, et ${n(2809)} ne dépasse pas ${n(3127)} : il faut lire la ligne du 53.`,
      fill53Q: 'Remplis la colonne jusqu’à la ligne du 53.',
      found53: 'Reste 0 à la ligne du 53 : $3\\,127 = 53 \\times 59$. Il n’est pas premier.',
      copy: 'Dernière étape du bureau : un tableur, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
