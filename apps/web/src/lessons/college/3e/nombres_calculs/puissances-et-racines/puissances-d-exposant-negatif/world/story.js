/**
 * « Le moulin à papier » — the STORY of `puissances-d-exposant-negatif` in its flat world `paper-mill` (kit2d): everything
 * the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_PUISSANCES_D_EXPOSANT_NEGATIF.md.
 * The collège's newspaper club spends a day at the old paper mill of the valley: the paper is made here, then folded,
 * cut, laid out in formats and shipped. Zéro walks from room to room with Mme Garnier (the papermaker), Maëlle and Sami
 * (Hugo's mistakes are discussed), always forward, one key a room (`yard.js › K`):
 *   1 « La table de pliage »   (P1, quotient) a fold writes a factor under the bar, an unfold one on top; the pairs go
 *                               (a fold and its unfold: the sheet comes back), what remains is counted, and where;
 *   2 « Le coupe-bande »       (P2, inverse) a strip of 1 m cut in ten three times: a confetti of 10⁻³ m, a fraction
 *                               and a decimal writing, always a positive length;
 *   3 « La salle des formats » (P3, definition) An is 2⁻ⁿ m²: sheets paved on the A0, a power card pulled open into its
 *                               factors (on top for a positive exponent, under the bar for a negative one), counted;
 *   4 « L’expédition »         (P4, regles — beyond the programme) packs in packs, a roll of 10⁴ m cut in labels: too
 *                               many factors to lay, the exponents are counted.
 * The opening question — how many sheets for a pile of 10 m, when 250 sheets are 2,5 cm thick — is proved at the end as
 * a brevet copy (10⁻⁴ m a sheet, 10⁵ sheets). A powers lesson writes 10ᵏ: never « 100 » nor « 10 000 » in digits (the
 * bank's). Every number is computed again by `story.test.js` with its own oracle. Rules: a wrong answer is told by HIS
 * value, never followed by the right one; never « faux »; no clock; choices dealt anew.
 */
import { voiceOf } from './voice';

/** The four keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { quotient: 'quotient', inverse: 'inverse', definition: 'definition', regles: 'regles' };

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
            .replace(/(\d) (m²|m|cm|mm|km)(?=[\s,.;:!?)»]|$)/g, '$1 $2')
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
/** HIS number as a sentence writes it back (a comma, a minus sign « − »). */
export const his = (v) => {
  const t = Math.round(v * 1e8) / 1e8;
  return `${t < 0 ? '−' : ''}${String(Math.abs(t)).replace('.', ',')}`;
};
const s = (n) => (Math.abs(n) >= 2 ? 's' : '');

// ── the numbers of the story, re-computed by `story.test.js` ──
// the opening question: 250 sheets make 2,5 cm; a pile as high as the mill, 10 m
export const OPENING = { sheets: 250, pack: 0.025, pile: 10 };
// room 1: Sami's fiche, Maëlle's pocket map (it starts folded 3 times), the predictions, the reverse, the trap, Hugo's,
// the copy. 'P' a fold (÷ a), 'D' an unfold (× a); `start`: folds already made; `a`: the fold's base
export const PLIAGE_SET = {
  sami: ['P', 'P', 'D', 'P', 'P', 'D', 'P'],
  maelle: { start: 3, moves: ['D', 'D', 'P', 'D', 'D', 'P'] },
  predict: [
    { a: 3, start: 0, moves: ['P', 'P', 'D', 'P', 'P'] },
    { a: 2, start: 5, moves: ['D', 'D', 'P', 'D', 'D', 'D', 'P'] },
    { a: 5, start: 0, moves: ['P', 'P', 'D', 'P', 'D', 'P', 'D', 'P'] },
    { a: 2, start: 0, moves: ['P', 'D', 'P', 'D', 'P', 'D'] },
  ],
  reverse: { unfolds: 3, smaller: 4 },
  trap: { up: 3, down: 2 },
  hugo: 3,
  copy: { folds: 6, unfolds: 2 },
};
// room 2: three cuts in ten (bookmark, label, confetti), three in two, the predictions, Sami's 0,25 m, Hugo's two
// slices of 10 cm, Hugo's 3⁻², the copy (five cuts in ten)
export const COUPE_SET = {
  ten: { a: 10, cuts: 3 },
  two: { a: 2, cuts: 3 },
  predict: [
    { a: 10, n: 4 },
    { a: 2, n: 4 },
    { a: 5, n: 2 },
    { a: 10, n: 1 },
  ],
  reverse: { len: 0.25, a: 2 },
  trap: { slice: 0.1, times: 2 },
  hugo: { a: 3, n: 2, wrong: -6 },
  copy: { a: 10, n: 5 },
};
// room 3: 2³ pages A4; A6 cards in an A2; the predictions (a^x op a^y); the reverse; the sum; Hugo's; the copy
export const FORMATS_SET = {
  pages: { m: 3, n: 4 },
  cards: { big: 2, small: 6 },
  predict: [
    { a: 2, x: 5, y: -5, op: '×', sheets: 5 },
    { a: 2, x: 2, y: -5, op: '×', sheets: 5 },
    { a: 2, x: -1, y: -4, op: '÷' },
    { a: 10, x: 2, y: -3, op: '×' },
    { a: 3, x: 4, y: -1, op: '×' },
  ],
  reverse: { small: 5, big: 1 },
  trap: { n: 4 },
  hugo: { a: 10, x: 2, y: -4, wrong: -8 },
  copy: { m: 7, n: 5 },
};
// room 4: packs of 10² in three levels; a roll of 10⁴ m in labels of 10⁻² m; the predictions; the reverse; the trap;
// Hugo's; the copy
export const EXPEDITION_SET = {
  pallet: { m: 2, n: 3 },
  roll: { len: 4, label: -2 },
  predict: [
    { a: 10, x: 6, y: -2, op: '÷', hangar: { rolls: 2, len: 4 } },
    { a: 10, x: -3, y: -7, op: '÷' },
    { a: 5, x: 6, y: -8, op: '×' },
    { a: 10, x: -2, y: 3, op: '^' },
  ],
  reverse: { total: 15, levels: 5 },
  trap: { x: -2, y: -3, wrong: 5 },
  hugo: { a: 2, m: 3, n: 4, wrong: 7 },
  copy: { len: 4, confetti: -3, bag: 2, carton: 2 },
};

const STORY0 = {
  title: 'Le moulin à papier',
  subtitle: 'Une journée du club journal au moulin',
  lead: '📰 Le moulin à papier',
  hello:
    'Aujourd’hui, le club journal du collège passe la journée au vieux moulin à papier. On y plie, on y coupe, on y range le papier.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `Un paquet de ${OPENING.sheets} feuilles est épais de 2,5 cm. Combien de feuilles faut-il empiler pour une pile de ${OPENING.pile} m, aussi haute que le moulin ?`,
    answers: [
      ['dix', 'dix mille'],
      ['cent', 'cent mille'],
      ['million', 'un million'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de la journée. En route pour le moulin !',
    right: 'cent',
    key: K.regles,
    proved: 'une feuille : $10^{-4}$ m ; $\\dfrac{10^{1}}{10^{-4}} = 10^{5}$ feuilles',
    closeSay: 'Dernière étape : la pile de papier aussi haute que le moulin, comme au brevet.',
    problem: {
      ask: 'Un paquet de 250 feuilles est épais de 2,5 cm. 1) Écris 2,5 cm en mètres avec une puissance de 10, et 250 avec une puissance de 10. 2) Calcule l’épaisseur d’une feuille, en mètres, avec une seule puissance de 10. 3) Combien de feuilles pour une pile de 10 m ? Conclus par une phrase.',
      lines: [
        '2,5 cm $= 2{,}5 \\times 10^{a}$ m avec $a =$ [[−2]], et $250 = 2{,}5 \\times 10^{b}$ avec $b =$ [[2]].',
        'Les 2,5 se simplifient : une feuille est épaisse de $10^{c}$ m, avec $c =$ [[−4]].',
        '10 m $= 10^{d}$ m avec $d =$ [[1]] ; on divise par l’épaisseur : $10^{e}$ feuilles, avec $e =$ [[5]].',
        'Il faut [[cent mille|dix mille|un million]] feuilles pour une pile aussi haute que le moulin.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on (4e), easy first, never evidence. The 4e lessons are not built: their
  //    names alone ──
  check: {
    title: 'Le check-up',
    intro: 'Avant le moulin, un check-up : des puissances, une fraction, une écriture décimale.',
    topics: {
      puissance: { name: 'Écrire un produit répété avec une puissance' },
      dix: { name: 'Puissances de 10 et préfixes' },
      fraction: { name: 'Simplifier une fraction' },
    },
    questions: [
      {
        topic: 'puissance',
        q: '$3^{2}$ vaut…',
        right: '$9$',
        wrong: [
          ['$6$', '$6$, c’est $3 \\times 2$.'],
          ['$5$', '$5$, c’est $3 + 2$.'],
        ],
      },
      {
        topic: 'puissance',
        q: '$2^{4}$ vaut…',
        right: '$16$',
        wrong: [
          ['$8$', '$8$, c’est $2 \\times 4$.'],
          ['$6$', '$6$, c’est $2 + 4$.'],
        ],
      },
      {
        topic: 'fraction',
        q: '$\\dfrac{5 \\times 3}{5}$ vaut…',
        right: '$3$',
        wrong: [
          ['$5$', 'Le 5 du haut et celui du bas se simplifient.'],
          ['$15$', '$15$, c’est le numérateur seul : il reste à diviser par 5.'],
        ],
      },
      {
        topic: 'dix',
        q: '$\\dfrac{1}{1\\,000}$ s’écrit…',
        right: '$0{,}001$',
        wrong: [
          ['$0{,}01$', '$0{,}01$, c’est un centième.'],
          ['$1\\,000$', 'Diviser 1 par mille donne moins que 1.'],
        ],
      },
      {
        topic: 'dix',
        q: '$10^{3}$ vaut…',
        right: '$1\\,000$',
        wrong: [
          ['$30$', '$30$, c’est $10 \\times 3$.'],
          ['$103$', 'Ce n’est pas 10 suivi de 3 : c’est $10 \\times 10 \\times 10$.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'pliage',
      name: 'La table de pliage',
      icon: '🗞️',
      key: K.quotient,
      module: 1,
      set: {
        ...PLIAGE_SET,
        dire1: [
          r('1 : la feuille revient comme avant'),
          w('0 : la paire disparaît', 'La feuille est toujours sur la table : elle ne vaut pas rien.', 'zero'),
          w('2 : la feuille double', 'Le dépli a seulement défait le pli.'),
        ],
        dire2: [
          r('divisée par 8'),
          w('multipliée par 8', 'La feuille de Sami est plus petite que son contour.', 'cote'),
          w('diminuée de 8 m²', 'Elle ne faisait qu’1 m² : il ne resterait rien.'),
        ],
        hugoList: [
          r('Chaque paire vaut 1 : il reste 1'),
          w('Il fallait écrire 2', 'Toutes les paires sont parties : aucun 2 ne reste.', 'zero'),
          w('C’est juste', 'La feuille est revenue à 1 m², elle est toujours là.', 'zero'),
        ],
        copy: {
          ask: 'Une feuille de 1 m² est pliée en deux 6 fois, puis dépliée 2 fois. 1) Écris le quotient par lequel sa surface est multipliée et simplifie-le. 2) Quelle est sa surface ?',
          lines: [
            '$\\dfrac{2 \\times 2}{2 \\times 2 \\times 2 \\times 2 \\times 2 \\times 2}$ : [[2]] paires se simplifient.',
            'Il reste [[4]] facteurs 2 au [[dénominateur|numérateur]].',
            'La surface est $\\dfrac{1}{n}$ m² avec $n =$ [[16]], soit [[0,0625]] m² : une feuille A4.',
          ],
        },
      },
    },
    {
      id: 'coupe',
      name: 'Le coupe-bande',
      icon: '✂️',
      key: K.inverse,
      module: 2,
      set: {
        ...COUPE_SET,
        dire1: [
          r('un millième de mètre : $\\dfrac{1}{10^{3}}$ m'),
          w('$-1\\,000$ m', 'Ta bande coupée n’est pas sous zéro : elle est sur la règle.', 'negatif'),
          w('$-30$ m', 'Trois coupes en dix ne font pas une soustraction de 30.', 'negatif'),
        ],
        dire2: [
          r('Qu’on a divisé : les facteurs 10 sont au dénominateur'),
          w('Que la longueur est négative', 'Ton confetti mesure 1 mm : c’est positif.', 'negatif'),
          w('Qu’on a retiré 10 cm', 'Retirer 10 cm deux fois laisserait presque toute la bande.', 'soustrait'),
        ],
        trapList: [r('Non'), w('Oui', 'Pose sa bande sur la règle : elle couvre presque toute la règle.', 'soustrait')],
        hugoList: [
          r('Il a multiplié 3 par −2 : $3^{-2}$ est l’inverse de $3^{2}$'),
          w('Il fallait $-9$', 'Un exposant négatif ne rend pas le nombre négatif.', 'negatif'),
          w('C’est juste', 'Une bande coupée en trois deux fois n’est pas sous zéro.', 'negatif'),
        ],
        copy: {
          ask: 'Une bande de 1 m est coupée en dix parts égales ; une part est encore coupée en dix, et ainsi de suite, 5 fois en tout. 1) Écris la longueur d’une part avec une puissance de 10. 2) Donne son écriture décimale.',
          lines: [
            'Une part mesure $\\dfrac{1}{10^{n}}$ m avec $n =$ [[5]], soit $10^{k}$ m avec $k =$ [[−5]].',
            'En écriture décimale : [[0,00001]] m.',
            'C’est [[un centième de millimètre|un dixième de millimètre]].',
          ],
        },
      },
    },
    {
      id: 'formats',
      name: 'La salle des formats',
      icon: '📐',
      key: K.definition,
      module: 3,
      set: {
        ...FORMATS_SET,
        dire1: [
          r('En bas : quatre facteurs 2 au dénominateur'),
          w('En haut, avec les autres', 'Huit feuilles A4 ne couvrent pas plusieurs mètres carrés.', 'cote'),
          w(
            'Nulle part : un exposant négatif vaut 0',
            'Chaque feuille A4 que tu as posée couvre du papier.',
            'negatif',
          ),
        ],
        dire2: [
          r('Les facteurs qui restent après les paires, avec − s’ils sont en bas'),
          w('Le nombre de feuilles posées', 'Tu as posé huit feuilles ; l’exposant n’est pas un nombre de feuilles.'),
          w(
            'Les deux exposants ajoutés sans leur signe',
            'Des paires se sont simplifiées : tous les facteurs ne restent pas.',
            'cote',
          ),
        ],
        hugoList: [
          r('Il a multiplié les exposants au lieu de compter les facteurs'),
          w('Il a oublié le signe', 'Le signe est là ; c’est le nombre de facteurs qui ne va pas.', 'multiplie'),
          w('C’est juste', 'Deux facteurs en haut, quatre en bas : huit ne restent pas.', 'multiplie'),
        ],
        copy: {
          ask: 'Le club imprime $2^{7}$ pages au format A5 ; une feuille A5 a une aire de $2^{-5}$ m². 1) Écris l’aire totale avec une seule puissance de 2, en revenant à la définition. 2) Combien de feuilles A0 faut-il ?',
          lines: [
            '$2^{7} \\times 2^{-5}$ : [[5]] paires se simplifient.',
            'Il reste [[2]] facteurs 2 en [[haut|bas]], donc l’aire est $2^{k}$ m² avec $k =$ [[2]].',
            'Une feuille A0 fait 1 m² : il faut [[4]] feuilles A0.',
          ],
        },
      },
    },
    {
      id: 'expedition',
      name: 'L’expédition',
      icon: '📦',
      key: K.regles,
      module: 4,
      set: {
        ...EXPEDITION_SET,
        dire1: [
          r('3 niveaux de 2 facteurs : $2 \\times 3 = 6$'),
          w('$2 + 3 = 5$', 'La palette a 3 niveaux, chacun de 2 facteurs 10.', 'paquets-ajoutes'),
          w('$2^{3} = 8$', 'L’exposant 3 compte les niveaux.', 'paquets-ajoutes'),
        ],
        dire2: [
          r('soustrait les exposants : $4 - (-2) = 6$'),
          w(
            'soustrait $4 - 2 = 2$',
            'Diviser par $10^{-2}$, c’est multiplier par $10^{2}$ : le nombre grandit.',
            'cote',
          ),
          w('ajoute $4 + (-2) = 2$', 'C’est la règle d’un produit ; ici on divise.', 'cote'),
        ],
        trapList: [r('Non'), w('Oui', 'Deux coupes de suite : le morceau rétrécit encore.', 'signes')],
        hugoList: [
          r('4 paquets de 3 facteurs : 12'),
          w(
            'Il fallait $2^{81}$, car $3^{4} = 81$',
            'L’exposant 4 compte les paquets : il ne s’applique pas au 3.',
            'paquets-ajoutes',
          ),
          w('C’est juste', '4 paquets de 3 facteurs ne font pas 7 facteurs.', 'paquets-ajoutes'),
        ],
        copy: {
          ask: 'Une bobine de $10^{4}$ m est coupée en confettis de $10^{-3}$ m. Les confettis partent en sachets de $10^{2}$, rangés par $10^{2}$ dans des cartons. 1) Combien de confettis ? 2) Combien de confettis par carton ? 3) Combien de cartons ? Justifie chaque réponse par une seule puissance de 10.',
          lines: [
            '$\\dfrac{10^{4}}{10^{-3}} = 10^{k}$ confettis, avec $k =$ [[7]].',
            'Un carton : $(10^{2})^{2} = 10^{j}$ confettis, avec $j =$ [[4]].',
            'Il faut $10^{i}$ cartons avec $i =$ [[3]], soit [[1 000]] cartons.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.quotient]: {
      icon: '🗞️',
      title: 'Simplifier par paires',
      idea: 'Un même facteur en haut et en bas se simplifie : la paire vaut 1. On compte les facteurs qui restent, et de quel côté.',
      formula:
        '\\dfrac{10 \\times 10 \\times 10}{10 \\times 10 \\times 10 \\times 10 \\times 10} = \\dfrac{1}{10 \\times 10}',
      method: [
        'Je barre un facteur du haut avec un du bas.',
        'Je compte ce qui reste.',
        'En haut, il multiplie ; en bas, il divise ; s’il ne reste rien, il reste 1.',
      ],
      trap: 'Tout se simplifie : il reste 1, jamais 0. Et seul un même facteur fait une paire : un 3 ne se simplifie pas avec un 2.',
      exam: {
        ask: 'Une feuille de 1 m² est pliée en deux 6 fois, puis dépliée 2 fois. Quelle est sa surface ?',
        answer: [
          '$\\dfrac{2 \\times 2}{2^{6}}$ : 2 paires se simplifient, il reste 4 facteurs 2 en bas.',
          'La surface est $\\dfrac{1}{16}$ m², soit 0,0625 m².',
        ],
      },
      short: 'une paire vaut 1',
      lab: { kind: 'quotient', first: [2, 5, 2] },
    },
    [K.inverse]: {
      icon: '✂️',
      title: 'L’exposant négatif',
      idea: '$a^{-n}$ est l’inverse de $a^{n}$ : $a^{-n} = \\dfrac{1}{a^{n}}$. C’est un nombre positif, plus petit que 1 quand $a$ est plus grand que 1.',
      formula: '10^{-2} = \\dfrac{1}{10^{2}} = 0{,}01',
      method: [
        'J’écris la fraction $\\dfrac{1}{a^{n}}$.',
        'Je calcule $a^{n}$.',
        'Pour 10, j’écris le 1 au $n$-ième rang après la virgule.',
      ],
      trap: '$2^{-3}$ n’est ni $-8$ ni $-6$ : c’est $\\dfrac{1}{8}$, un nombre positif.',
      exam: {
        ask: 'Une bande de 1 m est coupée en dix, 5 fois de suite. Longueur d’une part ?',
        answer: ['$\\dfrac{1}{10^{5}}$ m, soit $10^{-5}$ m.', 'En écriture décimale : 0,00001 m.'],
      },
      short: '$a^{-n} = \\dfrac{1}{a^{n}}$',
      lab: { kind: 'inverse', first: [10, 1] },
    },
    [K.definition]: {
      icon: '📐',
      title: 'Une seule puissance',
      idea: 'On revient à la définition : on déplie chaque puissance en facteurs, en haut si l’exposant est positif, en bas s’il est négatif ; on simplifie par paires et on compte.',
      formula: '2^{3} \\times 2^{-4} = \\dfrac{2 \\times 2 \\times 2}{2 \\times 2 \\times 2 \\times 2} = 2^{-1}',
      method: [
        'Je déplie chaque puissance en facteurs.',
        'Je simplifie par paires.',
        'Je compte ce qui reste : en bas, l’exposant est négatif ; rien, c’est $a^{0} = 1$.',
      ],
      trap: 'Multiplier les exposants : $10^{2} \\times 10^{-4}$ n’est pas $10^{-8}$. Et une somme n’est pas un produit : $2^{-4} + 2^{-4} = 2^{-3}$.',
      exam: {
        ask: '$2^{7}$ pages A5, de $2^{-5}$ m² chacune : quelle aire ?',
        answer: [
          '$2^{7} \\times 2^{-5}$ : 5 paires se simplifient.',
          'Il reste 2 facteurs 2 en haut : $2^{2}$ m², 4 m².',
        ],
      },
      short: 'déplier, simplifier, compter',
      lab: { kind: 'definition', first: [4, 3] },
    },
    [K.regles]: {
      icon: '📦',
      title: 'Compter sans tout écrire',
      idea: 'Quand les facteurs sont trop nombreux, on les compte : produit, on ajoute les exposants ; quotient, on soustrait ; paquets de paquets, on multiplie. Au-delà du programme : la définition suffit toujours.',
      formula: '\\dfrac{10^{4}}{10^{-2}} = 10^{4-(-2)} = 10^{6}',
      method: [
        'Je nomme l’opération.',
        'J’applique sa règle aux exposants, avec leurs signes.',
        'Je vérifie le sens : au-dessus ou au-dessous de 1 ?',
      ],
      trap: '$(10^{2})^{3}$ n’est pas $10^{5}$ : 3 paquets de 2 facteurs, $10^{6}$. Et $10^{-2} \\times 10^{-3}$ n’est pas $10^{5}$ : c’est $10^{-5}$.',
      exam: {
        ask: 'Une bobine de $10^{4}$ m est coupée en confettis de $10^{-3}$ m. Combien de confettis ?',
        answer: ['$\\dfrac{10^{4}}{10^{-3}} = 10^{4-(-3)}$.', 'Soit $10^{7}$ confettis.'],
      },
      short: 'ajouter, soustraire, multiplier',
      lab: { kind: 'regles', first: [2, 3, 4, -2] },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    zero: { name: 'Une paire, ou tout simplifié, écrit 0' },
    cote: { name: 'Ce qui reste mis du mauvais côté, ou son signe perdu' },
    bases: { name: 'Deux facteurs différents mis en paire' },
    negatif: { name: '$a^{-n}$ lu comme un nombre négatif' },
    soustrait: { name: 'Une division par 10 prise pour une soustraction' },
    multiplie: { name: 'Les exposants d’un produit multipliés' },
    somme: { name: 'Une somme de puissances prise pour un produit' },
    'paquets-ajoutes': { name: 'Les exposants de $(a^{m})^{n}$ ajoutés' },
    signes: { name: 'Deux exposants négatifs qui donneraient un positif' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre fiches à trier, puis la pile de papier.',
    questions: [
      {
        key: K.quotient,
        q: '$\\dfrac{7 \\times 7}{7 \\times 7 \\times 7}$ vaut…',
        right: '$\\dfrac{1}{7}$',
        wrong: [
          ['$0$', 'Deux paires se simplifient : chacune vaut 1, pas 0.'],
          ['$7$', 'Le facteur 7 qui reste est en bas.'],
        ],
      },
      {
        key: K.inverse,
        q: '$10^{-3}$ vaut…',
        right: '$0{,}001$',
        wrong: [
          ['$-1\\,000$', 'Un exposant négatif ne rend pas le nombre négatif.'],
          ['$0{,}0001$', '$0{,}0001$, c’est $10^{-4}$.'],
        ],
      },
      {
        key: K.inverse,
        q: '$3^{-2}$ vaut…',
        right: '$\\dfrac{1}{9}$',
        wrong: [
          ['$-9$', '$3^{-2}$ est l’inverse de $3^{2}$ : il est positif.'],
          ['$-6$', '$-6$, c’est $3 \\times (-2)$.'],
        ],
      },
      {
        key: K.definition,
        q: '$2^{4} \\times 2^{-7}$ vaut…',
        right: '$2^{-3}$',
        wrong: [
          ['$2^{-28}$', 'Les exposants d’un produit ne se multiplient pas.'],
          ['$2^{11}$', 'Quatre facteurs en haut, sept en bas : des paires se simplifient.'],
        ],
      },
      {
        key: K.regles,
        q: '$(3^{2})^{4}$ vaut…',
        right: '$3^{8}$',
        wrong: [
          ['$3^{6}$', '4 paquets de 2 facteurs : on multiplie 2 par 4.'],
          ['$3^{16}$', '$16$, c’est $2^{4}$ : l’exposant 4 compte les paquets.'],
        ],
      },
    ],
    // four slips, two trays: greater than 1, between 0 and 1 — no tray « négatif »: none of them is under 0
    sort: [
      {
        key: K.inverse,
        text: '🧾 Une bande de 1 m coupée en dix trois fois : sa longueur, en m, est…',
        choices: [
          r('entre 0 et 1'),
          w('plus grande que 1', 'Chaque coupe donne un morceau plus court que la bande.', 'negatif'),
        ],
      },
      {
        key: K.definition,
        text: '🧾 L’aire de $2^{6}$ feuilles A4, en m², est…',
        choices: [
          r('plus grande que 1'),
          w('entre 0 et 1', 'Six facteurs en haut, quatre en bas : il en reste en haut.', 'cote'),
        ],
      },
      {
        key: K.regles,
        text: '🧾 $\\dfrac{10^{-3}}{10^{-5}}$ est…',
        choices: [
          r('plus grand que 1'),
          w('entre 0 et 1', 'Diviser par $10^{-5}$, c’est multiplier par $10^{5}$.', 'cote'),
        ],
      },
      {
        key: K.regles,
        text: '🧾 $(2^{-1})^{3}$ est…',
        choices: [
          r('entre 0 et 1'),
          w('plus grand que 1', 'Trois fois la moitié : on divise par 2 trois fois.', 'signes'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    pliage: {
      hello: 'Voici la table de pliage. Une feuille A0 de 1 m² est posée sur son contour.',
      goalFiche: 'La fiche de Sami',
      goalPairs: 'Barrer les paires',
      goalMap: 'La carte de Maëlle',
      fiche: 'Sami doit plier la feuille selon sa fiche : plier, plier, déplier, plier, plier, déplier, plier.',
      foldQ: 'Suis la fiche de Sami.',
      foldHow: 'Tire le bord fléché : vers le milieu pour plier, vers l’extérieur pour déplier.',
      folded: 'Un pli : la surface est divisée par 2. Un facteur 2 va en bas.',
      unfolded: 'Un dépli : la surface est multipliée par 2. Un facteur 2 va en haut.',
      notFiche: 'Sami : « Ce n’est pas ma fiche : à toi de décider si tu continues. »',
      restartBtn: 'Recommencer la fiche',
      ficheDone: 'La fiche est suivie. La feuille est petite dans son grand contour.',
      pairs: 'Un pli et un dépli, la feuille revient. Barre les paires.',
      pairQ: 'Glisse un facteur du haut sur un facteur du bas.',
      pairHow: 'Une paire : un facteur en haut, un en bas.',
      pairOk: 'Un pli, un dépli : la paire vaut 1.',
      pairSame: 'Une paire, c’est un facteur en haut et un en bas.',
      countQ: 'Il reste combien de facteurs 2, et de quel côté ?',
      countSmall: 'tape le nombre, puis choisis le côté',
      countNo: (n, side) =>
        side === 'haut'
          ? `En haut, la feuille serait plus grande qu’au départ ; celle de Sami est plus petite.`
          : n < 3
            ? `Avec ${his(n)} facteur${s(n)} 2 en bas, ta feuille dépasse celle de Sami.`
            : `Avec ${his(n)} facteurs 2 en bas, ta feuille est plus petite que celle de Sami.`,
      samiOk: 'Il reste 3 facteurs 2 en bas : la feuille fait $\\dfrac{1}{2 \\times 2 \\times 2}$ m², 0,125 m².',
      garnierA3: 'Mme Garnier : « C’est la taille d’une feuille A3. »',
      maelle:
        'Maëlle sort sa carte de poche, pliée petite. Sa fiche : déplier, déplier, plier, déplier, déplier, plier.',
      mapNo: (n, side) =>
        side === 'bas'
          ? `En bas, la carte serait plus petite que pliée dans la poche ; celle de Maëlle est plus grande.`
          : `Avec ${his(n)} facteur${s(n)} 2 en haut, ta carte n’a pas la taille de celle de Maëlle.`,
      maelleOk: 'Il reste 2 facteurs 2 en haut : la carte est 4 fois plus grande que dans la poche.',
      dire1Q: 'Un pli puis un dépli : que vaut la paire ?',
      named1: 'Oui : une paire vaut 1. La feuille revient comme avant.',
      dire2Q: 'Il reste trois facteurs 2 en bas. La surface est…',
      named2: 'Oui : trois facteurs 2 en bas, la surface est divisée par 8.',
      predict: 'Mme Garnier apporte un dépliant en trois : plier, plier, déplier, plier, plier.',
      case2: 'Une carte routière pliée en 32 : déplier, déplier, plier, déplier, déplier, déplier, plier.',
      case3:
        'Maëlle apporte un dépliant en accordéon, en cinq : plier, plier, déplier, plier, déplier, plier, déplier, plier.',
      case4: 'Hugo plie et déplie une feuille trois fois chacun : plier, déplier, plier, déplier, plier, déplier.',
      estimateQ: 'À vue d’œil, à la fin, le papier sera…',
      estimate: [
        ['petit', 'plus petit qu’au départ'],
        ['grand', 'plus grand qu’au départ'],
      ],
      predictQ: 'Il restera combien de facteurs, et de quel côté ?',
      predictSmall: 'tape le nombre (0 si rien ne reste), puis le côté',
      predNo: (n, side) =>
        `Tu as annoncé ${his(n)}${side ? ` en ${side}` : ''}. Regarde le pliage, puis un autre arrive.`,
      predOk: 'Bien vu : le pliage tombe comme tu l’as annoncé.',
      nothing: 'Toutes les paires sont parties : il reste 1, la feuille est revenue.',
      reverse: 'Hugo veut une feuille 4 fois plus petite qu’au départ. Sa fiche a déjà 3 déplis.',
      reverseQ: 'Combien de plis faut-il ?',
      reverseSmall: 'tape le nombre de plis',
      reverseNo: (v) =>
        v - 3 < 2
          ? `Avec ${his(v)} pli${s(v)} et 3 déplis, ta feuille dépasse le quart en pointillés.`
          : `Avec ${his(v)} plis et 3 déplis, ta feuille est plus petite que le quart en pointillés.`,
      reverseOk: '5 plis et 3 déplis : 3 paires, il reste 2 facteurs 2 en bas. Le quart !',
      trap: 'Maëlle déplie un dépliant en trois, puis le plie en deux. Hugo veut barrer le 3 avec le 2.',
      trapQ: 'Essaie : glisse le 3 sur le 2.',
      trapHow: 'Glisse la tuile du haut sur celle du bas.',
      trapNo: 'Seul un même facteur fait une paire.',
      trapShow: 'Le dépliant ne revient pas à sa taille : il est une fois et demie plus grand.',
      hugo: 'Hugo écrit : « Trois plis, trois déplis : $\\dfrac{2 \\times 2 \\times 2}{2 \\times 2 \\times 2} = 0$. »',
      hugoQ: 'Qu’en dis-tu ?',
      hugoOk: 'Oui : chaque paire vaut 1, il reste 1.',
      hugoValQ: 'Que vaut $\\dfrac{2 \\times 2 \\times 2}{2 \\times 2 \\times 2}$ ?',
      hugoValSmall: 'tape le nombre',
      hugoValNo: (v) => `${his(v)} ? La feuille est revenue sur son contour : elle fait 1 m², comme au départ.`,
      copy: 'Dernière étape de la table de pliage : une feuille A4, comme au brevet.',
    },
    coupe: {
      hello: 'Voici la salle des étiquettes. Une bande de papier de 1 m est posée sur la règle.',
      goalTen: 'Marque-pages, étiquettes, confettis',
      goalTwo: 'En deux, trois fois',
      ten: 'Mme Garnier : « Coupe la bande en dix : ce seront des marque-pages. »',
      combQ: 'Règle le peigne sur 10 parts, puis appuie sur ✂.',
      combHow: 'Glisse la poignée du peigne : plus elle est près du bord, plus il y a de parts.',
      combOther: (n) => `En ${n} ? Mme Garnier : « Mes étiquettes se coupent en dix. »`,
      combOtherTwo: (n) => `En ${n} ? Sami coupe toujours en deux.`,
      undoBtn: '↩ Recoller la bande',
      carryQ: 'Porte un morceau sous la loupe.',
      carryHow: 'Glisse un morceau jusqu’à la loupe, ou clique dessus.',
      bookmark: 'Un marque-page de 10 cm : $1 \\div 10 = \\dfrac{1}{10}$ m.',
      labels: 'Un marque-page en dix : des étiquettes.',
      label: 'Une étiquette de 1 cm. Mme Garnier : « Les papetiers l’écrivent $10^{-2}$ m. »',
      confettis: 'Une étiquette en dix : des confettis pour le journal.',
      confetti: 'Un confetti de 1 mm : $\\dfrac{1}{10 \\times 10 \\times 10}$ m.',
      lenQ: 'Combien mesure ton confetti ?',
      lenSmall: 'deux nombres : chacun est vérifié seul',
      decNo: (v) =>
        v <= 0
          ? 'Un confetti posé sur la règle a une longueur au-dessus de 0.'
          : v > 0.001
            ? `${his(v)} m, c’est plus long que le confetti que tu tiens.`
            : `${his(v)} m, c’est plus court que le confetti que tu tiens.`,
      denNo: (v) =>
        v <= 0
          ? 'Un confetti posé sur la règle a une longueur au-dessus de 0.'
          : `$\\dfrac{1}{${his(v)}}$ m n’est pas la longueur de ton confetti : compte les coupes en dix.`,
      tenOk: 'Oui : un confetti mesure 0,001 m, un millième de mètre.',
      two: 'Sami coupe une autre bande de 1 m en deux, puis une moitié en deux, puis encore.',
      twoQ: 'Règle le peigne sur 2 parts, puis appuie sur ✂.',
      twoNamed: 'Trois coupes en deux : on l’écrit $2^{-3}$ m.',
      twoLenQ: 'Combien mesure la part de Sami ?',
      twoDecNo: (v) =>
        v <= 0
          ? 'Un morceau posé sur la règle a une longueur au-dessus de 0.'
          : `${his(v)} m n’est pas la longueur de la part de Sami : regarde la règle.`,
      twoDenNo: (v) => `$\\dfrac{1}{${his(v)}}$ m n’est pas la part de Sami : compte les coupes en deux.`,
      twoOk: 'Oui : $\\dfrac{1}{8}$ m, soit 0,125 m.',
      dire1Q: '$10^{-3}$ m, c’est…',
      named1: 'Oui : $10^{-3}$ m est un millième de mètre.',
      dire2Q: 'Que dit le signe − de l’exposant ?',
      named2: 'Oui : on a divisé. Les facteurs 10 sont au dénominateur.',
      predict: 'Mme Garnier : « Je coupe en dix quatre fois. »',
      case2: 'Sami : « Et en deux, quatre fois ? »',
      case3: 'Maëlle : « En cinq, deux fois ? »',
      case4: 'Hugo : « En dix, une seule fois ? »',
      estimateQ: 'À vue d’œil, le morceau mesurera…',
      estimate: [
        ['plus', 'plus d’un millimètre'],
        ['moins', 'moins d’un millimètre'],
      ],
      predictQ: 'Quelle longueur, en écriture décimale ?',
      predictSmall: 'tape le nombre, en m',
      predNo: (v) => `Tu as annoncé ${his(v)} m. Regarde la loupe, puis une autre coupe arrive.`,
      predOk: 'La loupe tombe sur ta longueur : bien vu !',
      reverse: 'Sami tient une bande de 0,25 m, coupée en deux plusieurs fois.',
      reverseQ: 'Écris sa longueur : $2^{k}$ m. Que vaut $k$ ?',
      reverseSmall: 'tape l’exposant',
      reverseNo: (v) =>
        v >= 0
          ? `$2^{${v}}$ m, c’est ${his(2 ** v)} m : pas plus court que la bande entière.`
          : v < -2
            ? `Ta part est plus courte que celle de Sami : tu as coupé ${v === -3 ? 'une fois' : `${his(-2 - v)} fois`} de trop.`
            : `Ta part est plus longue que celle de Sami.`,
      reverseOk: 'Oui : deux coupes en deux, $2^{-2}$ m, soit 0,25 m.',
      trap: 'Hugo coupe 10 cm de sa bande, puis encore 10 cm : « Ma bande mesure $10^{-2}$ m ? »',
      trapQ: 'Hugo a-t-il raison ?',
      trapShow: 'Sa bande mesure 0,8 m. On a soustrait, pas divisé : ce n’est pas une puissance de 10.',
      hugo: 'Hugo écrit : « $3^{-2} = -6$ ».',
      hugoQ: 'Qu’a-t-il fait ?',
      hugoOk: 'Oui : $3^{-2}$ est l’inverse de $3^{2}$, un nombre positif.',
      hugoValQ: '$3^{-2} = \\dfrac{1}{n}$ : que vaut $n$ ?',
      hugoValSmall: 'tape le nombre',
      hugoValNo: (v) => `$\\dfrac{1}{${his(v)}}$ n’est pas l’inverse de $3 \\times 3$.`,
      copy: 'Dernière étape du coupe-bande : des confettis encore plus petits, comme au brevet.',
    },
    formats: {
      hello: 'Voici la salle des formats. La grande table a la taille d’une feuille A0 : 1 m², par définition.',
      formats: 'Chaque format est le précédent plié en deux : une feuille A4, c’est $2^{-4}$ m².',
      goalPages: 'Les huit pages',
      goalCards: 'Les cartes d’abonnement',
      pages: 'Le journal a $2^{3}$ pages au format A4. Quelle surface de papier ?',
      paveQ: 'Pose huit feuilles A4 sur la table.',
      paveHow: 'Glisse une feuille de la pile A4 sur la table, ou clique sur la pile.',
      paveWrong: 'Ce format n’a pas sa place dans ces cases.',
      paved: 'Huit feuilles A4 : la surface est $2^{3} \\times 2^{-4}$ m².',
      openQ: 'Tire chaque carte pour la déplier en facteurs.',
      openHow: 'Glisse une carte vers le bas, ou clique dessus.',
      opened: 'Dépliées : les paires se simplifient.',
      expQ: 'La surface s’écrit $2^{k}$ m². Que vaut $k$ ?',
      expSmall: 'tape l’exposant',
      expNo: (v) =>
        v === -12
          ? '$2^{-12}$ m², c’est ce petit carré : tes huit feuilles couvrent bien plus.'
          : v === -7
            ? '$2^{-7}$ m², ce serait une feuille A7 : tu en as posé huit A4.'
            : v === 1
              ? '$2^{1}$ m², deux mètres carrés : la table n’en fait qu’un.'
              : `$2^{${v}}$ m² n’est pas la surface de tes huit feuilles.`,
      pagesOk: '$2^{-1}$ m², la moitié d’un mètre carré : c’est une A1.',
      cards: 'Sami découpe des cartes A6 dans une feuille A2. Combien ?',
      cardsQ: 'Pave la feuille A2 avec des cartes A6.',
      cardsHow: 'Glisse une carte de la pile A6, ou clique sur la pile.',
      cardsPaved: 'La feuille A2 est pleine : $\\dfrac{2^{-2}}{2^{-6}}$.',
      cardsOpen: 'Une puissance sous la barre retourne ses facteurs. Tire les cartes.',
      cardsExpQ: '$\\dfrac{2^{-2}}{2^{-6}} = 2^{k}$ : que vaut $k$ ?',
      cardsExpNo: (v) => `$2^{${v}}$ cartes, ce n’est pas ce que tu as posé sur la A2.`,
      cardsCountQ: 'Combien de cartes A6 dans la feuille A2 ?',
      cardsCountNo: (v) => `${his(v)} cartes ? Compte celles que tu as posées.`,
      cardsOk: 'Oui : $2^{4} = 16$ cartes.',
      dire1Q: 'Dans $2^{3} \\times 2^{-4}$, où vont les facteurs de $2^{-4}$ ?',
      named1: 'Oui : en bas, quatre facteurs 2 au dénominateur.',
      dire2Q: 'Que compte l’exposant de la réponse ?',
      named2: 'Oui : les facteurs qui restent, avec un signe moins s’ils sont en bas.',
      predict: 'Le club veut d’autres pages. Annonce l’exposant avant de paver.',
      case1: '$2^{5}$ pages A5 : quelle surface ?',
      case2: 'Quatre pages A5 : $2^{2} \\times 2^{-5}$.',
      case3: 'Combien de feuilles A4 dans une A1 ? $\\dfrac{2^{-1}}{2^{-4}}$.',
      case4: 'Des confettis de 1 mm mis bout à bout : $10^{2} \\times 10^{-3}$ m.',
      case5: 'Écrit seulement : $3^{4} \\times 3^{-1}$.',
      estimateQ: 'À vue d’œil, le résultat sera…',
      estimate: [
        ['moins', 'plus petit que 1'],
        ['un', 'égal à 1'],
        ['plus', 'plus grand que 1'],
      ],
      predictQ: (t, a) => `$${t} = ${a}^{k}$ : que vaut $k$ ?`,
      predictSmall: 'tape l’exposant',
      predNo: (v) => `Tu as annoncé l’exposant ${his(v)}. Regarde la table, puis un autre cas arrive.`,
      predOk: 'Bien vu : la table tombe juste.',
      zero: 'Tout s’est simplifié : il reste 1. $2^{0} = 1$ m², la table entière.',
      reverse: 'Combien de feuilles A5 couvrent une feuille A1 ?',
      reverseQ: '$2^{k} \\times 2^{-5} = 2^{-1}$ : que vaut $k$ ?',
      reverseSmall: 'tape l’exposant',
      reverseNo: (v) =>
        v < 4 ? `$2^{${v}}$ feuilles A5 ne couvrent pas toute la A1.` : `$2^{${v}}$ feuilles A5 dépassent la A1.`,
      reverseOk: 'Oui : $2^{4}$ feuilles A5, seize, couvrent la A1.',
      trap: 'Deux feuilles A4 côte à côte : $2^{-4} + 2^{-4}$. Hugo écrit $2^{-8}$.',
      trapLayQ: 'Pose deux feuilles A4 côte à côte sur la table.',
      trapShow: 'Deux A4 font une A3. Une somme ne met pas les facteurs côte à côte.',
      trapQ: '$2^{-4} + 2^{-4} = 2^{k}$ : que vaut $k$ ?',
      trapNo: (v) => `$2^{${v}}$ m² n’est pas l’aire des deux feuilles que tu as posées.`,
      trapOk: 'Oui : deux A4 font une A3, $2^{-3}$ m².',
      hugo: 'Hugo écrit : « $10^{2} \\times 10^{-4} = 10^{-8}$ ».',
      hugoQ: 'Qu’a-t-il fait ?',
      hugoOk: 'Oui : il a multiplié les exposants au lieu de compter les facteurs.',
      hugoValQ: '$10^{2} \\times 10^{-4} = 10^{k}$ : que vaut $k$ ?',
      hugoValNo: (v) => `$10^{${v}}$ ? Deux facteurs 10 en haut, quatre en bas : compte ceux qui restent.`,
      copy: 'Dernière étape de la salle des formats : l’impression du journal, comme au brevet.',
    },
    expedition: {
      hello: 'Voici la salle d’expédition. Une bobine de 10 km, soit $10^{4}$ m de papier, attend près de la porte.',
      goalPallet: 'Des paquets dans des paquets',
      goalRoll: 'La bobine suffit-elle ?',
      packs: 'Un paquet contient $10^{2}$ étiquettes. Une boîte, $10^{2}$ paquets. La palette porte $10^{2}$ boîtes.',
      lidQ: 'Ferme le couvercle sur le bloc.',
      lidHow: 'Glisse le couvercle sur le bloc, ou clique dessus.',
      pack: 'Un paquet : $10^{2}$ étiquettes.',
      box: 'Une boîte : $10^{2} \\times 10^{2}$ étiquettes.',
      pallet: 'La palette : $10^{2} \\times 10^{2} \\times 10^{2}$, soit $(10^{2})^{3}$ étiquettes.',
      wall: 'Mme Garnier : « Trop de facteurs pour les poser sur la table : on compte. »',
      palletQ: 'La palette porte $10^{k}$ étiquettes : que vaut $k$ ?',
      palletSmall: 'tape l’exposant',
      palletNo: (v) =>
        v === 5
          ? '2 + 3 : tu as ajouté le nombre de niveaux. Chaque niveau apporte 2 facteurs 10.'
          : v === 8
            ? 'L’exposant 3 compte les niveaux ; il ne s’applique pas au 2.'
            : `$10^{${v}}$ n’est pas ce que porte la palette : compte les facteurs 10 de chaque niveau.`,
      palletOk: 'Oui : 3 niveaux de 2 facteurs 10, $10^{6}$ étiquettes.',
      roll: 'Une étiquette est longue de $10^{-2}$ m. Combien d’étiquettes dans la bobine ?',
      unrollQ: 'Déroule la bobine jusqu’au bout du hall.',
      unrollHow: 'Tire le bout du papier vers la droite.',
      unrolled: 'La bobine est déroulée : $\\dfrac{10^{4}}{10^{-2}}$ étiquettes.',
      rollQ: '$\\dfrac{10^{4}}{10^{-2}} = 10^{k}$ : que vaut $k$ ?',
      rollNo: (v) =>
        v === 2
          ? '$10^{2}$ étiquettes de 1 cm, ce ne serait que 1 m de bobine.'
          : Math.abs(v) === 8
            ? 'Une division ne multiplie pas les exposants.'
            : `$10^{${v}}$ étiquettes ne font pas les $10^{4}$ m de la bobine.`,
      rollOk: 'Une bobine, une palette : $10^{6}$ étiquettes.',
      dire1Q: '$(10^{2})^{3}$ : combien de facteurs 10 ?',
      named1: 'Oui : 3 niveaux de 2 facteurs, 6 facteurs 10.',
      dire2Q: 'Pour $\\dfrac{10^{4}}{10^{-2}}$, on…',
      named2: 'Oui : on soustrait les exposants, $4 - (-2) = 6$.',
      predict:
        'Le hangar garde $10^{2}$ bobines de $10^{4}$ m, soit $10^{6}$ m de papier, à couper en étiquettes de $10^{-2}$ m.',
      case2: 'Sur l’ardoise de la table d’emballage : $\\dfrac{10^{-3}}{10^{-7}}$.',
      case3: 'Sur l’ardoise : $5^{6} \\times 5^{-8}$.',
      case4: 'Sur l’ardoise : $(10^{-2})^{3}$.',
      estimateQ: 'À vue d’œil, le résultat sera…',
      estimate: [
        ['plus', 'plus d’un million'],
        ['moins', 'au plus un million'],
      ],
      predictQ: (t, a) => `$${t} = ${a}^{k}$ : que vaut $k$ ?`,
      predictSmall: 'tape l’exposant',
      predNo: (v) => `Tu as annoncé l’exposant ${his(v)}. Regarde le compteur, puis un autre cas arrive.`,
      predOk: 'Bien vu : le compteur s’arrête sur ton exposant.',
      reverse: 'Le transporteur veut $10^{15}$ étiquettes sur 5 niveaux identiques.',
      reverseQ: 'Combien par paquet : $10^{k}$, que vaut $k$ ?',
      reverseSmall: 'tape l’exposant',
      reverseNo: (v) => `Cinq niveaux de $10^{${v}}$ : $10^{${5 * v}}$ étiquettes, pas $10^{15}$.`,
      reverseOk: 'Oui : $(10^{3})^{5} = 10^{15}$.',
      trap: 'Une étiquette de $10^{-2}$ m coupée en mille : $10^{-2} \\times 10^{-3}$. Hugo : « Moins par moins : $10^{5}$. »',
      trapQ: 'Hugo a-t-il raison ?',
      trapShow: 'Deux divisions de suite : on descend encore. Le morceau mesure $10^{-5}$ m.',
      hugo: 'Hugo écrit : « $(2^{3})^{4} = 2^{7}$ ».',
      hugoQ: 'Qu’en dis-tu ?',
      hugoOk: 'Oui : 4 paquets de 3 facteurs, 12 facteurs.',
      hugoValQ: '$(2^{3})^{4} = 2^{k}$ : que vaut $k$ ?',
      hugoValNo: (v) => `$2^{${v}}$ ? Quatre paquets de 3 facteurs 2 : compte-les.`,
      copy: 'Dernière étape de l’expédition : les confettis du journal, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
