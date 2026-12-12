/**
 * « Une journée sur l’île » — the STORY of `calculer-avec-des-fractions` in its flat world `island-day` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_CALCULER_AVEC_DES_FRACTIONS.md. The
 * class of 3e spends one day on a small island; Zéro lives it on foot, through three places, always forward (one per
 * key, `yard.js › K`):
 *   1 « La planche à pain » (P1, K.operation) the port's baker cuts the picnic's bread: four TOOLS dragged onto the
 *                            bread — la pince (+), le couteau (−), le peigne à parts (×), le gabarit à sandwich (÷);
 *                            the words of an order choose the tool, the tool shows its sign only once it has played;
 *   2 « Le pont-garage »     (P2, K.reste) the boat's car deck seen from above, cut by two chalk-line reels: a fraction
 *                            of the deck, then a fraction of WHAT IS LEFT, and the part of the WHOLE it is;
 *   3 « La chaussée »        (P3, K.priorites) the tide card's tiles fused in an order he chooses; the sea follows on the
 *                            tide gauge: a product is a rise, an addition moves the sea; the result irreducible.
 * The opening question — what is left of Chloé's battery after 1/5, then 1/4 of what is left — is proved at the end as
 * a brevet copy (3/5 > 1/2: the phone lasts the way back). Every number is computed again by `story.test.js` with its
 * own oracle. Rules: a wrong answer is told by HIS value, never followed by the right one; no clock; choices dealt anew.
 * French typography (a narrow no-break space before ? ! ;, a no-break space before : and inside « ») is set by `deep()`.
 */
import { voiceOf } from './voice';

const BASE = '/courses/college';

/** French punctuation outside the formulas. PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, '\u202f$1')
            .replace(/ :/g, '\u00a0:')
            .replace(/(\d) (m²|m|h)(?=[\s,.;:!?)»]|$)/g, '$1\u00a0$2')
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
/** A fraction [n, d] in a sentence's KaTeX: `\tfrac{n}{d}`, its sign in front; a whole number alone. PURE. */
export const tf = ([n, d]) => (d === 1 ? String(n) : `${n < 0 ? '-' : ''}\\tfrac{${Math.abs(n)}}{${d}}`);

/** The three keys of the lesson (`yard.js › K`): the ids its save, its sheets and its board read. */
export const K = { operation: 'operation', reste: 'reste', priorites: 'priorites' };

// ────────────────────────── the numbers of the story, re-computed by `story.test.js` ──────────────────────────
/** The opening question: the video takes 1/5 of the battery, the GPS 1/4 of what is left; the way back needs 1/2. */
export const HOOK = { video: [1, 5], gps: [1, 4], back: [1, 2] };

/**
 * Place 1, « La planche à pain »: an order is two pieces of bread A and B (B may be the fraction OF a piece, drawn as a
 * piece) and the kind of tool its words call: 'pince' A + B, 'couteau' A − B, 'peigne' B × A (the parts of A),
 * 'gabarit' A ÷ B (how many times B goes in A).
 */
export const BREAD = {
  orders: [
    { kind: 'pince', a: [5, 6], b: [2, 3] },
    { kind: 'couteau', a: [5, 3], b: [3, 4] },
    { kind: 'peigne', a: [6, 5], b: [5, 6] },
    { kind: 'gabarit', a: [5, 2], b: [5, 8] },
  ],
  // PRÉVOIR's first case, then the cases dealt after it; VIVRE goal 2 takes one of the three last ones
  predict: [
    { kind: 'peigne', a: [9, 8], b: [2, 3] },
    { kind: 'pince', a: [3, 8], b: [3, 4] },
    { kind: 'couteau', a: [11, 6], b: [1, 4] },
    { kind: 'gabarit', a: [9, 4], b: [3, 8] },
  ],
  reverse: { a: [9, 4], parts: 6 },
  trap: { part: [2, 3], is: [1, 3] },
  theo: { a: [4, 5], b: [3, 4], wrote: [31, 20] },
  copy: { left: [19, 6], crew: [1, 4], sandwich: [5, 12] },
};
/** Place 2, « Le pont-garage »: [cars, campers of what is left]; the areas in m². */
export const DECK = {
  first: [
    [1, 3],
    [2, 5],
  ],
  area: { total: 560, first: [1, 4], then: [2, 5] },
  predict: [
    [
      [1, 4],
      [1, 6],
    ],
    [
      [1, 2],
      [3, 4],
    ],
    [
      [3, 8],
      [1, 5],
    ],
    [
      [1, 6],
      [3, 5],
    ],
  ],
  trap: [
    [1, 2],
    [1, 2],
  ],
  theo: [
    [1, 5],
    [3, 4],
  ],
  copy: { total: 640, first: [3, 5], then: [3, 8] },
};
/**
 * Place 3, « La chaussée »: the tide cards. A card is a list of tokens: a fraction [n, d], a sign '+', '−', '×', '÷',
 * a bracket '(' or ')'. The sea's height is in metres, 0 at the causeway's road.
 */
export const TIDE = {
  first: [[-5, 4], '+', [2, 3], '×', [3, 2]],
  range: [[-5, 6], '+', '(', [7, 6], '−', [-5, 6], ')', '×', [1, 4]],
  hour: [[-1, 2], '+', [7, 8], '÷', [7, 6]],
  predict: [
    [[-5, 3], '+', [3, 4], '×', [4, 3]],
    [[-7, 6], '+', [3, 4], '×', [4, 9]],
    [[-5, 8], '+', [3, 8], '÷', [3, 4]],
    [[-1, 6], '+', [5, 6], '×', [3, 5]],
  ],
  brackets: { card: [[-5, 6], '+', [7, 6], '+', [5, 6], '×', [1, 4]], goal: [-1, 3] },
  trap: ['(', [-1, 2], '+', [3, 4], ')', '×', [2, 3]],
  theo: { card: [[-2, 3], '+', [5, 6], '×', [2, 5]], wrote: [1, 15] },
  copy: { at: [-7, 4], rise: [5, 6], hours: [3, 2] },
};

const STORY0 = {
  title: 'Une journée sur l’île',
  subtitle: 'La classe de 3e en sortie',
  lead: '🏝️ Une journée sur l’île',
  hello: 'Aujourd’hui, la classe de 3e part une journée sur une petite île : le bateau, le pique-nique, et le phare.',
  // ── what the two boxes of a typed fraction say (islandDay/places/common.js › askFrac) ──
  typing: {
    top: 'Tape d’abord le numérateur, dans la case du haut.',
    empty: 'Tape un nombre entier dans chaque case.',
    comma: 'Une fraction s’écrit avec deux nombres entiers : pas de virgule.',
    sign: 'Le signe moins se tape en haut, devant le numérateur.',
    zero: 'Le dénominateur ne peut pas être 0.',
    simpler: 'C’est la bonne valeur. Plus simple ?',
  },
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `Chloé part, batterie pleine. La vidéo de l’aller prend $${tf(HOOK.video)}$ de la batterie, puis le GPS $${tf(HOOK.gps)}$ de ce qui reste. Que lui reste-t-il pour le retour ?`,
    answers: [
      ['no', '$\\tfrac{11}{20}$'],
      ['yes', '$\\tfrac{3}{5}$'],
      ['unsure', '$\\tfrac{9}{20}$'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de la journée. En route pour le port !',
    right: 'yes',
    key: K.reste,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair)
    proved: '$1 - \\tfrac{1}{5} - \\tfrac{1}{5} = \\tfrac{3}{5}$',
    closeSay: 'Dernière étape : la batterie de Chloé, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: `Chloé part avec son téléphone chargé à fond. La vidéo de l’aller prend $${tf(HOOK.video)}$ de la batterie, puis le GPS de l’île $${tf(HOOK.gps)}$ de ce qui reste. Le retour demande la moitié de la batterie. 1) Quelle fraction de la batterie le GPS prend-il ? 2) Écrire en un seul calcul la fraction qui reste, puis la calculer. 3) Le téléphone tiendra-t-il pendant le retour ?`,
      lines: [
        'Après la vidéo, il reste $1 - \\tfrac{1}{5} =$ [[4]] / [[5]] de la batterie.',
        'Le GPS en prend $\\tfrac{1}{4}$, soit [[1]] / [[5]] de la batterie.',
        'Il reste $1 - \\tfrac{1}{5} - \\tfrac{1}{4} \\times (1 - \\tfrac{1}{5})$ : on calcule d’abord [[la parenthèse|le produit|de gauche à droite]].',
        'Il reste [[3]] / [[5]] de la batterie.',
        'C’est [[plus|moins]] que $\\tfrac{1}{2}$ : le téléphone [[tiendra|ne tiendra pas]] pendant le retour.',
      ],
    },
  },
  // ── the check-up: knowledge only, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro: 'Avant le bateau, un tour rapide : les fractions, puis les priorités de calcul.',
    topics: {
      operations: { name: 'Les quatre opérations sur les fractions' },
      irreductible: {
        name: 'Rendre une fraction irréductible',
        path: `${BASE}/3e/nombres_calculs/fraction-irreductible`,
      },
      priorites: { name: 'Les priorités de calcul' },
    },
    questions: [
      {
        topic: 'operations',
        q: '$\\tfrac{1}{2} + \\tfrac{1}{4}$ vaut…',
        right: '$\\tfrac{3}{4}$',
        wrong: [
          ['$\\tfrac{2}{6}$', 'On n’ajoute pas les dénominateurs : on met d’abord en quarts.'],
          ['$\\tfrac{1}{8}$', '$\\tfrac{1}{8}$ est plus petit que $\\tfrac{1}{2}$ : une somme ne rapetisse pas.'],
        ],
      },
      {
        topic: 'operations',
        q: '$\\tfrac{2}{3} \\times \\tfrac{3}{5}$ vaut…',
        right: '$\\tfrac{2}{5}$',
        wrong: [
          ['$\\tfrac{5}{8}$', 'Ici, on a ajouté les numérateurs et les dénominateurs.'],
          ['$\\tfrac{10}{9}$', 'Ici, on a multiplié en croix : c’est le calcul d’un quotient.'],
        ],
      },
      {
        topic: 'irreductible',
        q: '$\\tfrac{18}{24}$ sous forme irréductible, c’est…',
        right: '$\\tfrac{3}{4}$',
        wrong: [
          ['$\\tfrac{9}{12}$', '9 et 12 se divisent encore par 3.'],
          ['$\\tfrac{6}{8}$', '6 et 8 se divisent encore par 2.'],
        ],
      },
      {
        topic: 'priorites',
        q: '$3 + 4 \\times 5$ vaut…',
        right: '23',
        wrong: [
          ['35', 'Ici, l’addition a été faite avant le produit.'],
          ['60', '$3 \\times 4 \\times 5$ fait 60 : il n’y a qu’un seul produit.'],
        ],
      },
      {
        topic: 'operations',
        q: '$\\tfrac{3}{4} \\div \\tfrac{1}{2}$ vaut…',
        right: '$\\tfrac{3}{2}$',
        wrong: [
          ['$\\tfrac{3}{8}$', 'Ici, on a multiplié au lieu de diviser.'],
          ['$\\tfrac{2}{3}$', 'Ici, on a pris l’inverse du résultat.'],
        ],
      },
      {
        topic: 'priorites',
        q: '$-\\tfrac{1}{3} + \\tfrac{1}{2}$ vaut…',
        right: '$\\tfrac{1}{6}$',
        wrong: [
          ['$-\\tfrac{5}{6}$', 'Le signe moins ne porte que sur $\\tfrac{1}{3}$.'],
          ['0', '$\\tfrac{1}{3}$ et $\\tfrac{1}{2}$ ne sont pas égaux.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'planche',
      name: 'La planche',
      icon: '🥖',
      key: K.operation,
      module: 1,
      set: {
        ...BREAD,
        dire1: [
          r('Un produit : on prend une partie du morceau.'),
          w(
            'Une somme : on ajoute $\\tfrac{5}{6}$.',
            'Avec une somme, la partie garnie dépasserait le morceau.',
            'somme',
          ),
          w('Une différence : on enlève $\\tfrac{5}{6}$.', 'On n’enlève rien : on garnit une partie.', 'somme'),
        ],
        dire2: [
          r('Une division : combien de fois $\\tfrac{5}{8}$ tient dans $\\tfrac{5}{2}$.'),
          w(
            'Une multiplication.',
            '$\\tfrac{5}{2} \\times \\tfrac{5}{8}$ est une longueur de pain, pas un nombre de sandwichs.',
            'produit',
          ),
          w('Une soustraction.', 'On ne fait pas qu’un seul sandwich.'),
        ],
        trapSays: [
          r('$\\tfrac{1}{3} \\div \\tfrac{2}{3}$'),
          w(
            '$\\tfrac{2}{3} \\times \\tfrac{1}{3}$',
            'Les $\\tfrac{2}{3}$ de $\\tfrac{1}{3}$ font $\\tfrac{2}{9}$ : ce n’est pas $\\tfrac{1}{3}$.',
            'produit',
          ),
          w(
            '$\\tfrac{1}{3} - \\tfrac{2}{3}$',
            'On ne peut pas retirer $\\tfrac{2}{3}$ de baguette d’un morceau de $\\tfrac{1}{3}$.',
          ),
        ],
        theoSays: [
          r('Une partie ne peut pas être plus longue que le morceau : c’est $\\tfrac{3}{4} \\times \\tfrac{4}{5}$.'),
          w('Il fallait soustraire.', 'On ne retire rien du morceau.', 'somme'),
          w('C’est juste.', '$\\tfrac{31}{20}$ baguette est plus long que le morceau.', 'somme'),
        ],
        copy: {
          ask: 'Pour le pique-nique, il reste $\\tfrac{19}{6}$ baguettes. 1) L’équipage du bateau en prend $\\tfrac{1}{4}$ de baguette. Quelle longueur de pain reste-t-il ? 2) Avec ce qui reste, combien de sandwichs de $\\tfrac{5}{12}$ de baguette peut-on faire ? Justifier l’opération choisie.',
          lines: [
            '« Il reste » : on [[soustrait|additionne|multiplie]].',
            'Il reste [[35]] / 12 de baguette.',
            'Combien de fois $\\tfrac{5}{12}$ tient : on [[divise|multiplie|soustrait]].',
            'On peut faire [[7]] sandwichs.',
          ],
        },
      },
    },
    {
      id: 'pont',
      name: 'Le pont-garage',
      icon: '⛴️',
      key: K.reste,
      module: 2,
      set: {
        ...DECK,
        dire1: [
          r('Des $\\tfrac{2}{3}$ du pont restés libres.'),
          w('Du pont entier.', 'Sur tout le pont, les camping-cars rouleraient sur la voie des voitures.', 'tout'),
          w('De la voie des voitures.', 'Les voitures sont garées : on ne les déplace pas.', 'tout'),
        ],
        dire2: [
          r('$\\tfrac{2}{5} \\times \\tfrac{2}{3}$'),
          w(
            '$\\tfrac{1}{3} + \\tfrac{2}{5}$',
            '$\\tfrac{11}{15}$ : 11 cases, plus que les deux chargements ensemble.',
            'ajout',
          ),
          w('$\\tfrac{2}{5} - \\tfrac{1}{3}$', 'On ne retire pas les voitures des camping-cars.', 'ajout'),
        ],
        theoSays: [
          r('Les $\\tfrac{3}{4}$ portent sur les $\\tfrac{4}{5}$ qui restent.'),
          w('Il fallait multiplier $\\tfrac{1}{5} \\times \\tfrac{3}{4}$.', 'Ce serait une part des voitures.', 'tout'),
          w(
            'Rien.',
            'Ses $\\tfrac{3}{4}$ sont pris sur tout le pont : ses rangées de camping-cars passent sur la voie des voitures.',
            'tout',
          ),
        ],
        copy: {
          ask: 'Le pont-garage d’un autre bateau mesure 640 m². Les voitures en occupent les $\\tfrac{3}{5}$, puis les camping-cars les $\\tfrac{3}{8}$ de ce qui reste. 1) Quelle aire occupent les voitures ? 2) Quelle fraction du pont occupent les camping-cars ? 3) Quelle aire reste libre ?',
          lines: [
            'Voitures : $640 \\times \\tfrac{3}{5} =$ [[384]] m².',
            'Il reste $1 - \\tfrac{3}{5} =$ [[2]] / 5 du pont.',
            'Camping-cars : $\\tfrac{3}{8}$ de ce reste, soit [[3]] / [[20]] du pont.',
            'Il reste [[160]] m² libres.',
          ],
        },
      },
    },
    {
      id: 'chaussee',
      name: 'La chaussée',
      icon: '🌊',
      key: K.priorites,
      module: 3,
      set: {
        ...TIDE,
        dire1: [
          r('Le produit : c’est la montée de la mer pendant $\\tfrac{3}{2}$ h.'),
          w(
            'L’addition : on lit de gauche à droite.',
            'Dans cet ordre, la mer redescendrait pendant qu’elle monte.',
            'gauche-droite',
          ),
          w('Peu importe l’ordre.', 'Les deux ordres n’ont pas mis la mer à la même hauteur.', 'gauche-droite'),
        ],
        dire2: [
          r('Le marnage : de combien la mer monte de la basse à la haute mer.'),
          w('La hauteur de la mer à midi.', 'Ce nombre est la longueur de la barre, pas un niveau.'),
          w(
            'Rien : deux hauteurs ne se soustraient pas.',
            'La barre entre les deux hauteurs mesure ce nombre.',
            'signe',
          ),
        ],
        theoSays: [
          r('Il a additionné avant de multiplier.'),
          w('Il s’est trompé de signe.', '$-\\tfrac{2}{3} + \\tfrac{5}{6}$ fait bien $\\tfrac{1}{6}$.'),
          w('Rien.', 'Le produit passe avant l’addition.', 'gauche-droite'),
        ],
        copy: {
          ask: 'À 14 h, la mer est à $-\\tfrac{7}{4}$ m par rapport à la route de la chaussée. Elle monte de $\\tfrac{5}{6}$ m par heure. On veut savoir si l’on peut encore passer à 15 h 30. 1) Écrire le calcul de la hauteur de la mer à 15 h 30. 2) Le calculer, sous forme irréductible. 3) Conclure.',
          lines: [
            'Durée : 1 h 30 min, soit [[3]] / 2 h.',
            'On calcule d’abord [[le produit|la somme]] : la montée en 1 h 30 vaut [[5]] / 4 m.',
            'Hauteur : $-\\tfrac{7}{4}$ plus cette montée, soit [[-2]] / 4, sous forme irréductible [[-1]] / [[2]] m.',
            'La mer est [[sous|sur]] la route : on [[peut|ne peut pas]] encore passer.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.operation]: {
      icon: '🥖',
      title: 'Quelle opération ?',
      idea: 'Les mots d’un énoncé disent l’opération : « en tout » une somme, « il reste » une différence, « les … de » un produit, « combien de fois » un quotient.',
      formula: '\\tfrac{5}{6} \\times \\tfrac{6}{5} = 1',
      method: [
        'Je lis les mots de l’énoncé.',
        'J’écris l’opération qu’ils appellent.',
        'Je vérifie : une partie est plus courte que le tout.',
      ],
      trap: '« Les $\\tfrac{2}{3}$ du morceau mesurent $\\tfrac{1}{3}$ » : le morceau est l’inconnue, c’est une division, $\\tfrac{1}{3} \\div \\tfrac{2}{3}$.',
      exam: {
        ask: 'Un sac contient $\\tfrac{7}{4}$ kg de farine. On en utilise les $\\tfrac{2}{7}$. Quelle masse utilise-t-on ?',
        answer: [
          '« Les … de » : un produit.',
          '$\\tfrac{2}{7} \\times \\tfrac{7}{4} = \\tfrac{1}{2}$ : on utilise $\\tfrac{1}{2}$ kg.',
        ],
      },
      short: 'les mots disent l’opération',
      lab: { kind: 'planche', a: [5, 6], b: [2, 3] },
    },
    [K.reste]: {
      icon: '⛴️',
      title: 'Une fraction de ce qui reste',
      idea: 'Une fraction de ce qui reste se calcule sur ce qui reste, pas sur le tout : on la multiplie par la part qui reste.',
      formula: '\\tfrac{c}{d} \\times \\left(1 - \\tfrac{a}{b}\\right)',
      method: [
        'Je calcule ce qui reste : $1 - \\tfrac{a}{b}$.',
        'Je prends la fraction de ce reste : un produit.',
        'J’ajoute les parts pour savoir ce qui est pris.',
      ],
      trap: 'La moitié, puis la moitié de ce qui reste : le pont n’est pas plein, un quart reste libre.',
      exam: {
        ask: 'Une salle de 420 m² : la scène occupe $\\tfrac{1}{4}$, puis les chaises $\\tfrac{2}{3}$ de ce qui reste. Quelle fraction occupent les chaises ?',
        answer: [
          'Il reste $1 - \\tfrac{1}{4} = \\tfrac{3}{4}$ de la salle.',
          '$\\tfrac{2}{3} \\times \\tfrac{3}{4} = \\tfrac{1}{2}$ : les chaises occupent la moitié.',
        ],
      },
      short: 'une fraction du reste : un produit',
      lab: { kind: 'pont', first: [1, 3], then: [2, 5] },
    },
    [K.priorites]: {
      icon: '🌊',
      title: 'Les priorités, puis simplifier',
      idea: 'On calcule d’abord les parenthèses, puis les produits et les quotients, puis les sommes et les différences. Le résultat s’écrit irréductible.',
      formula: '-\\tfrac{5}{4} + \\tfrac{2}{3} \\times \\tfrac{3}{2} = -\\tfrac{1}{4}',
      method: [
        'Je calcule ce qui est entre parenthèses.',
        'Je fais les produits et les quotients.',
        'Puis les sommes, et je simplifie le résultat.',
      ],
      trap: 'Dans $(-\\tfrac{1}{2} + \\tfrac{3}{4}) \\times \\tfrac{2}{3}$, la parenthèse passe avant le produit.',
      exam: {
        ask: 'Calcule $-\\tfrac{3}{4} + \\tfrac{5}{6} \\div \\tfrac{2}{3}$ et donne le résultat irréductible.',
        answer: [
          'Le quotient d’abord : $\\tfrac{5}{6} \\div \\tfrac{2}{3} = \\tfrac{5}{4}$.',
          'Puis $-\\tfrac{3}{4} + \\tfrac{5}{4} = \\tfrac{1}{2}$.',
        ],
      },
      short: 'parenthèses, puis × et ÷, puis + et −',
      lab: { kind: 'chaussee', card: [[-5, 4], '+', [2, 3], '×', [3, 2]] },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    somme: { name: 'Une somme là où les mots prennent une partie' },
    produit: { name: 'Un produit là où les mots comptent « combien de fois »' },
    tout: { name: 'La seconde fraction prise sur le tout' },
    ajout: { name: 'Les deux fractions d’une suite ajoutées' },
    'gauche-droite': { name: 'Un calcul mené de gauche à droite' },
    parentheses: { name: 'Une parenthèse oubliée' },
    signe: { name: 'Un signe moins perdu' },
    irreductible: { name: 'Un résultat juste, pas encore irréductible' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre cahiers à trier, puis la batterie de Chloé.',
    questions: [
      {
        key: K.operation,
        q: 'Il reste $\\tfrac{3}{4}$ de baguette, on en mange $\\tfrac{1}{3}$ de baguette : il reste…',
        right: '$\\tfrac{5}{12}$',
        wrong: [
          ['$\\tfrac{1}{4}$', 'Ici, on a mangé le tiers du pain, pas $\\tfrac{1}{3}$ de baguette.'],
          ['$\\tfrac{13}{12}$', 'Il en reste plus qu’au début : on a ajouté.'],
        ],
      },
      {
        key: K.operation,
        q: 'Les $\\tfrac{3}{4}$ de $\\tfrac{4}{9}$ de baguette mesurent…',
        right: '$\\tfrac{1}{3}$',
        wrong: [
          ['$\\tfrac{43}{36}$', 'Une partie plus longue que le morceau : on a ajouté.'],
          ['$\\tfrac{27}{16}$', 'Ici, on a divisé au lieu de prendre une partie.'],
        ],
      },
      {
        key: K.reste,
        q: '$\\tfrac{1}{4}$ du pont, puis $\\tfrac{2}{3}$ de ce qui reste : il reste libre…',
        right: '$\\tfrac{1}{4}$',
        wrong: [
          ['$\\tfrac{1}{12}$', 'Ici, $\\tfrac{2}{3}$ a été pris sur tout le pont.'],
          ['$\\tfrac{1}{2}$', 'C’est la part des camping-cars, pas ce qui reste libre.'],
        ],
      },
      {
        key: K.priorites,
        q: '$-\\tfrac{1}{3} + \\tfrac{3}{4} \\times \\tfrac{2}{3}$ vaut…',
        right: '$\\tfrac{1}{6}$',
        wrong: [
          ['$\\tfrac{5}{18}$', 'Ici, l’addition a été faite avant le produit.'],
          ['$-\\tfrac{5}{6}$', 'Le produit $\\tfrac{3}{4} \\times \\tfrac{2}{3}$ est positif.'],
        ],
      },
      {
        key: K.operation,
        q: 'Combien de sandwichs de $\\tfrac{3}{8}$ de baguette dans 3 baguettes ?',
        right: '8',
        wrong: [
          ['$\\tfrac{9}{8}$', 'C’est une longueur de pain, pas un nombre de sandwichs.'],
          ['$\\tfrac{1}{8}$', 'Ici, on a divisé dans l’autre sens.'],
        ],
      },
    ],
    // four notebooks, four trays: which operation the words call
    sort: [
      {
        key: K.operation,
        text: '📓 Deux sacs de pain de $\\tfrac{3}{4}$ kg et $\\tfrac{1}{2}$ kg : combien en tout ?',
        choices: [
          r('Une somme'),
          w('Une différence', '« En tout » : rien n’est retiré, une différence donnerait $\\tfrac{1}{4}$ kg.', 'somme'),
          w('Un produit', 'Un produit prend une partie : ici, on réunit les deux sacs.', 'somme'),
        ],
      },
      {
        key: K.reste,
        text: '📓 Les $\\tfrac{2}{5}$ des $\\tfrac{3}{4}$ du pont : quelle part du pont ?',
        choices: [
          r('Un produit'),
          w('Une somme', 'Une somme donnerait plus que les $\\tfrac{3}{4}$ du pont.', 'ajout'),
          w('Un quotient', 'Un quotient compte combien de fois : ici, on prend une partie.', 'produit'),
        ],
      },
      {
        key: K.operation,
        text: '📓 Combien de verres de $\\tfrac{1}{6}$ L dans $\\tfrac{3}{2}$ L ?',
        choices: [
          r('Un quotient'),
          w('Un produit', 'Un produit donne une quantité d’eau, pas un nombre de verres.', 'produit'),
          w('Une différence', 'On ne remplit pas qu’un seul verre.'),
        ],
      },
      {
        key: K.operation,
        text: '📓 La traversée dure $\\tfrac{5}{4}$ h, on en a fait $\\tfrac{1}{3}$ h : combien de temps reste-t-il ?',
        choices: [
          r('Une différence'),
          w('Une somme', 'Une somme donnerait plus que toute la traversée.'),
          w('Un produit', 'On a fait $\\tfrac{1}{3}$ h, pas le tiers de la traversée.', 'somme'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    planche: {
      hello: 'Voici la boulangerie du port. M. Kerbrat coupe le pain du pique-nique sur sa grande planche.',
      goalOrders: 'Les commandes',
      goalOne: 'Un seul essai',
      first: 'Malo lit les commandes. Pour chacune, glisse un outil du mur sur le pain : il coupe pour toi.',
      toolQ: 'Quel outil pour cette commande ?',
      toolHow: 'Glisse un outil du mur sur le pain, ou clique dessus.',
      orderPince: 'Malo : « Malo a $\\tfrac{5}{6}$ de baguette, Chloé $\\tfrac{2}{3}$. Combien en tout ? »',
      orderCouteau:
        'Malo : « Il reste $\\tfrac{5}{3}$ de baguette. L’équipage en prend $\\tfrac{3}{4}$ de baguette. Combien en reste-t-il ? »',
      orderPeigne:
        'Malo : « On garnit les $\\tfrac{5}{6}$ d’un morceau de $\\tfrac{6}{5}$ de baguette. Quelle longueur est garnie ? »',
      orderGabarit: 'Malo : « Dans $\\tfrac{5}{2}$ baguettes, combien de sandwichs de $\\tfrac{5}{8}$ de baguette ? »',
      okPince: 'En tout ! La pince a mis les deux morceaux bout à bout.',
      okCouteau: 'Il en reste ! Le couteau a enlevé la longueur prise.',
      okPeigne: 'Garni ! Le peigne a coupé le morceau en parts égales et en a gardé une partie.',
      okGabarit: 'Les sandwichs sont comptés ! Le gabarit a avancé le long du pain.',
      w1Couteau: 'Tu as retiré le pain de Chloé : il ne lui reste rien.',
      w1Peigne: 'Tu as pris une partie du pain de Malo : c’est moins que son morceau seul.',
      w1Gabarit: 'Tu as compté combien de fois le pain de Chloé tient dans celui de Malo.',
      w2Pince: 'Ton pain a grandi alors que l’équipage en a pris.',
      w2Peigne:
        'Tu as pris les $\\tfrac{3}{4}$ du pain : l’équipage prend $\\tfrac{3}{4}$ DE BAGUETTE, pas les $\\tfrac{3}{4}$ de ce pain.',
      w2Gabarit: 'Tu as compté des parts, la commande demande une longueur.',
      w3Pince: 'La partie garnie dépasse le morceau.',
      w3Couteau: 'Tu as coupé $\\tfrac{5}{6}$ de baguette : la commande parle des $\\tfrac{5}{6}$ DU morceau.',
      w3Gabarit: 'Tu as compté combien de fois $\\tfrac{5}{6}$ tient dans le morceau.',
      wCount: 'C’est une longueur de pain : la commande demande un NOMBRE de sandwichs.',
      gSumCouteau: 'Tu as retiré un morceau de l’autre : la commande demande les deux ensemble.',
      gSumPeigne: 'Tu as pris une partie d’un morceau : la commande demande les deux ensemble.',
      gSumGabarit: 'Tu as compté combien de fois un morceau tient dans l’autre : la commande demande une longueur.',
      gLeftPince: 'Ton pain a grandi alors qu’on en a pris.',
      gLeftPeigne: 'Tu as pris une partie du pain : on enlève une longueur de baguette.',
      gPartCouteau: 'Tu as coupé une longueur de baguette : la commande parle d’une partie DU morceau.',
      gPartGabarit: 'Tu as compté combien de fois une longueur tient dans le morceau.',
      served: 'Malo : « Merci, le panier est prêt ! »',
      one: 'Une dernière commande. Cette fois, un seul essai compte.',
      orderPince2: 'Malo : « Malo a $\\tfrac{3}{8}$ de baguette, Chloé $\\tfrac{3}{4}$. Combien en tout ? »',
      orderCouteau2:
        'Malo : « Il reste $\\tfrac{11}{6}$ de baguette. L’équipage en prend $\\tfrac{1}{4}$ de baguette. Combien en reste-t-il ? »',
      orderGabarit2:
        'Malo : « Dans $\\tfrac{9}{4}$ de baguette, combien de sandwichs de $\\tfrac{3}{8}$ de baguette ? »',
      orderPeigne2: 'M. Kerbrat garnit les $\\tfrac{2}{3}$ d’un morceau de $\\tfrac{9}{8}$ de baguette.',
      dire: 'Regarde les quatre outils et ce qu’ils ont fait du pain.',
      dire1Q: 'Les $\\tfrac{5}{6}$ DE ce morceau : quelle opération ?',
      named1: 'Oui ! « Les … de » appelle un produit : le peigne prend une partie du morceau.',
      dire2Q: 'Combien de sandwichs de $\\tfrac{5}{8}$ dans $\\tfrac{5}{2}$ : quelle opération ?',
      named2: 'Oui ! « Combien de fois » appelle une division : le gabarit compte les sandwichs.',
      predict: 'Cette fois, annonce le résultat AVANT que l’outil coupe.',
      estQ: 'Plus ou moins long que le morceau ?',
      predToolQ: 'Choisis l’outil de cette commande.',
      predQ: 'Annonce le résultat avant que l’outil coupe.',
      predSmall: 'tape la fraction',
      predShort: 'Ton trait est avant la fin du pain coupé.',
      predLong: 'Ton trait dépasse la fin du pain coupé.',
      countShort: 'Avec ton nombre, il reste du pain pour d’autres sandwichs.',
      countLong: 'Ton nombre de sandwichs demande plus de pain qu’il n’y en a.',
      simpler: 'C’est la bonne longueur. Plus simple ?',
      nextBtn: 'Une autre commande →',
      predOk: 'L’outil coupe juste à ton trait : bien vu !',
      reverse: 'M. Kerbrat partage $\\tfrac{9}{4}$ de baguette en 6 sandwichs égaux. Quelle longueur a chacun ?',
      revPince: 'La pince met deux morceaux bout à bout : ici, on partage un seul morceau.',
      revCouteau: 'Le couteau enlève une longueur : ici, on partage le pain en parts égales.',
      revGabarit: 'Le gabarit compte des sandwichs de longueur connue : ici, c’est elle qu’on cherche.',
      revQ: 'Quelle longueur a chaque sandwich ?',
      revNo: 'Six sandwichs de ta longueur ne font pas les $\\tfrac{9}{4}$ de baguette.',
      revOk: 'Oui : diviser par 6, c’est prendre $\\tfrac{1}{6}$ du pain.',
      trap: 'Malo : « Les $\\tfrac{2}{3}$ de mon morceau mesurent $\\tfrac{1}{3}$ de baguette. » Quelle longueur a son morceau ?',
      trapQ: 'Quel calcul donne la longueur de son morceau ?',
      trapSlices: 'Son $\\tfrac{1}{3}$ de baguette, ce sont 2 tranches égales : chacune est un tiers de son morceau.',
      trapSliceQ: 'Glisse la troisième tranche à côté des deux autres.',
      trapWhole: 'Voici le morceau entier. Lis sa longueur sur la règle.',
      trapLenQ: 'Quelle longueur a le morceau de Malo ?',
      trapNo: 'Les $\\tfrac{2}{3}$ de ta longueur ne font pas $\\tfrac{1}{3}$.',
      trapOk: 'Oui : les $\\tfrac{2}{3}$ de $\\tfrac{1}{2}$ font bien $\\tfrac{1}{3}$.',
      theo: 'Théo : « Les $\\tfrac{3}{4}$ d’un morceau de $\\tfrac{4}{5}$ : $\\tfrac{3}{4} + \\tfrac{4}{5} = \\tfrac{31}{20}$. »',
      theoQ: 'Qu’en dis-tu ?',
      theoTool: 'Pose toi-même le peigne sur le morceau de Théo.',
      theoOk: 'Les $\\tfrac{3}{4}$ du morceau : $\\tfrac{3}{5}$ de baguette, plus court que lui.',
      copy: 'Dernière étape de la planche : le pain du bateau, comme au brevet.',
    },
    pont: {
      hello: 'Zéro monte la rampe du bateau. Mme Morvan, la capitaine, charge le pont-garage.',
      goalLoad: 'Charger le pont',
      goalArea: 'Avec les m²',
      first: 'Les voitures prennent $\\tfrac{1}{3}$ du pont, puis les camping-cars $\\tfrac{2}{5}$ de ce qui reste.',
      lanesQ: 'Coupe le pont en voies, puis clique sur la voie des voitures.',
      lanesHow: 'Tire le cordeau de gauche, ou tape le nombre de voies.',
      lanesLabel: 'voies',
      lanesNo: 'Une voie de ce pont n’est pas $\\tfrac{1}{3}$ du pont : regarde combien il y en a.',
      edge: 'Les voitures se garent sur une voie du bord.',
      carsIn: 'Les voitures sont garées sur $\\tfrac{1}{3}$ du pont.',
      restQ: 'Coupe CE QUI RESTE en rangées, puis clique sur les rangées des camping-cars.',
      restHow: 'Tire le cordeau du haut ; ses traits se tirent par leur bout.',
      restLabel: 'rangées',
      loadBtn: 'Faire entrer les camping-cars',
      onCars: 'Tes camping-cars prennent $\\tfrac{2}{5}$ de TOUT le pont : ils roulent sur la voie des voitures.',
      campersNo: 'Tes rangées ne font pas $\\tfrac{2}{5}$ de ce qui reste.',
      fit: 'Les camping-cars rentrent, pare-chocs contre pare-chocs !',
      proofQ: 'Prolonge les traits sur la voie des voitures, puis donne la part de TOUT le pont.',
      proofHow: 'Tire le bout des traits jusqu’au bord du pont.',
      partQ: 'Quelle part de TOUT le pont ont les camping-cars ?',
      fracSmall: 'tape la fraction',
      eleven: 'Tes 11 cases : c’est plus que les voitures et les camping-cars ensemble.',
      cellsNo: 'Tes cases ne sont pas celles des camping-cars : compte-les.',
      freeQ: 'Et quelle part du pont reste libre ?',
      freeNo: 'Ta part ne compte pas les cases encore libres.',
      simpler: 'Mme Morvan : « C’est juste. Plus simple ? »',
      slide: 'Les 6 cases libres se rangent : 2 rangées entières sur 5.',
      loaded: 'Le pont est chargé : le bateau quitte le port !',
      area: 'Un autre pont mesure 560 m². Les voitures en prennent $\\tfrac{1}{4}$, les camping-cars $\\tfrac{2}{5}$ de ce qui reste.',
      areaLanesQ: 'Coupe ce pont pour les voitures : $\\tfrac{1}{4}$ du pont.',
      carsQ: 'Quelle aire ont les voitures ?',
      leftQ: 'Quelle aire reste-t-il ?',
      campQ: 'Quelle aire ont les camping-cars ?',
      stillQ: 'Quelle aire reste libre ?',
      areaSmall: 'tape l’aire en m²',
      areaLanesNo: 'Une voie de ce pont n’est pas $\\tfrac{1}{4}$ du pont.',
      a224: '224 m² : c’est $\\tfrac{2}{5}$ de tout le pont.',
      areaNo: 'Ton aire n’est pas celle de cette partie : compte ses cases.',
      areaRest: 'Coupe ce qui reste pour les camping-cars : $\\tfrac{2}{5}$ de ce qui reste.',
      shareQ: 'Quelle fraction de TOUT le pont ont les camping-cars ?',
      shareOk: 'Oui : 6 cases sur 20.',
      dire: 'Regarde le premier pont : ses voitures, ses camping-cars, ses cases libres.',
      dire1Q: '$\\tfrac{2}{5}$ de ce qui reste : de quoi prend-on les $\\tfrac{2}{5}$ ?',
      named1: 'Oui ! Les $\\tfrac{2}{5}$ portent sur ce qui reste, les $\\tfrac{2}{3}$ du pont.',
      dire2Q: 'Quel calcul donne la part du pont des camping-cars ?',
      named2: 'Oui ! Une fraction de ce qui reste, c’est un produit : $\\tfrac{2}{5} \\times \\tfrac{2}{3}$.',
      predict: 'D’autres bateaux arrivent. Annonce la part libre AVANT que le pont se charge.',
      estQ: 'Plus ou moins de la moitié du pont ?',
      predQ: 'Quelle part du pont restera libre ?',
      predMore: 'Ton trait laisse plus de place libre que le pont chargé.',
      predLess: 'Ton trait laisse moins de place libre que le pont chargé.',
      nextBtn: 'Un autre bateau →',
      predOk: 'Le pont se charge jusqu’à ton trait : bien vu !',
      reverse: 'Revoici le pont de 560 m², chargé. Les camping-cars ont pris quelle fraction de CE QUI RESTAIT ?',
      revTapQ: 'Clique sur ce qui restait après les voitures.',
      revTapNo: 'Ce n’est pas ce qui restait après les voitures.',
      revQ: 'Quelle fraction de ce qui restait ont pris les camping-cars ?',
      revNo: 'Ta fraction de 420 m² ne fait pas 168 m².',
      revOk: 'Oui : 168 m² sur 420 m², c’est $\\tfrac{2}{5}$.',
      trap: 'La moitié du pont pour les voitures, puis la moitié de ce qui reste pour les camping-cars.',
      trapQ: 'Le pont est-il plein ?',
      trapCut: 'Coupe et charge ce pont toi-même.',
      trapFull: 'Une moitié de la moitié, ce n’est pas une moitié : une case sur quatre est vide.',
      trapOk: 'Le pont n’est pas plein : un quart reste libre.',
      theo: 'Théo : « Les voitures $\\tfrac{1}{5}$, puis les camping-cars $\\tfrac{3}{4}$ du reste : $\\tfrac{19}{20}$ du pont. »',
      theoQ: 'Qu’a-t-il oublié ?',
      theoCut: 'Coupe et charge le pont de Théo.',
      theoOk: 'Voitures $\\tfrac{1}{5}$, camping-cars $\\tfrac{3}{5}$ : une voie sur cinq reste libre.',
      copy: 'Dernière étape du pont : le pont d’un autre bateau, comme au brevet.',
    },
    chaussee: {
      hello: 'Le bateau accoste. Zéro traverse l’île jusqu’à la chaussée qui mène au phare.',
      goalFirst: 'La première marée',
      goalRange: 'Le marnage',
      goalHour: 'Une heure de marée',
      rules: 'Mme Le Bihan : « On passe à pied tant que la mer est SOUS la route. Voici l’échelle de marée. »',
      first:
        'À 15 h, la mer est à $-\\tfrac{5}{4}$ m. Elle monte de $\\tfrac{2}{3}$ m par heure. Où sera-t-elle dans $\\tfrac{3}{2}$ h ?',
      fuseQ: 'Soude deux nombres : glisse l’un sur son voisin, ou clique sur leur signe.',
      fuseHow: 'L’opération soudée se fait tout de suite.',
      valueQ: 'Que vaut la nouvelle tuile ?',
      riseShort: 'Ta montée est plus courte que la montée de ce temps.',
      riseLong: 'Ta montée est plus longue que la montée de ce temps.',
      riseDown: 'Ta montée descend, alors que la mer monte.',
      levelDown: 'Ton niveau est plus bas que la mer de départ alors qu’elle monte.',
      levelHigh: 'Ta mer est montée plus haut que sa montée.',
      levelLow: 'Ta mer n’est pas montée de toute sa montée.',
      barShort: 'Ta barre ne va pas de la basse mer à la haute mer : elle est trop courte.',
      barLong: 'Ta barre dépasse la haute mer.',
      numberNo: 'Ce n’est pas la valeur de ces deux tuiles soudées.',
      simpler: 'Mme Le Bihan : « C’est juste. Plus simple ? »',
      orderDown: 'Ta mer redescend alors qu’elle monte : tu as multiplié la hauteur, pas la montée.',
      again: 'Mme Le Bihan repose la fiche. Tes marques restent sur l’échelle.',
      cross: 'La mer est sous la route : la classe traverse jusqu’au phare !',
      wait: 'La mer recouvre la route : on attendra la marée descendante.',
      range: 'Ce matin, la basse mer était à $-\\tfrac{5}{6}$ m, la haute mer sera à $\\tfrac{7}{6}$ m.',
      twelfths:
        'Les deux premières heures, la mer monte de $\\tfrac{1}{12}$ puis $\\tfrac{2}{12}$ de son marnage : $\\tfrac{1}{4}$ en tout.',
      bracketFirst: 'La parenthèse est un seul nombre : le marnage. Calcule-le d’abord.',
      minusMinus: 'Enlever un nombre négatif, c’est ajouter : la barre va de la basse à la haute mer.',
      rangeOk: 'Un quart du marnage : la mer monte de $\\tfrac{1}{2}$ m. On peut encore passer.',
      hour: 'La mer monte de $\\tfrac{7}{8}$ m en $\\tfrac{7}{6}$ h. Une heure après la basse mer, à $-\\tfrac{1}{2}$ m, où est-elle ?',
      switchSay: 'Passe l’échelle de « fin » à « gros » : relis ta marque.',
      switched: 'Les huitièmes s’effacent, les quarts restent : ta marque se lit plus simplement.',
      divLevel: 'Tu as divisé la hauteur de la mer par un temps : ce n’est plus une hauteur.',
      dire: 'Regarde l’échelle : la montée, puis le niveau de la mer.',
      dire1Q: 'Dans $-\\tfrac{5}{4} + \\tfrac{2}{3} \\times \\tfrac{3}{2}$, que calcule-t-on d’abord ?',
      named1: 'Oui ! Les produits et les quotients passent avant les sommes : ce sont les priorités.',
      dire2Q: 'Que mesure $\\tfrac{7}{6} - (-\\tfrac{5}{6})$ ?',
      named2: 'Oui ! Et une parenthèse se calcule avant tout le reste.',
      predict: 'D’autres fiches de marée. Annonce le niveau AVANT que la mer bouge.',
      estQ: 'Glisse la mer à l’endroit où elle va s’arrêter.',
      estHow: 'Tire la surface de la mer le long de l’échelle.',
      predQ: 'À quelle hauteur la mer va-t-elle s’arrêter ?',
      predSmall: 'tape la hauteur en m',
      predHigh: 'La mer s’arrête plus bas que ta marque.',
      predLow: 'La mer s’arrête plus haut que ta marque.',
      nextBtn: 'Une autre fiche →',
      predOk: 'La mer s’arrête à ta marque : bien vu !',
      brackets: 'Mme Le Bihan a perdu les parenthèses de sa fiche. La mer doit finir à $-\\tfrac{1}{3}$ m.',
      bracketsQ: 'Place les parenthèses, puis lance la marée.',
      bracketsHow: 'Clique sur la première tuile de la parenthèse, puis sur la dernière.',
      noneBtn: 'Sans parenthèses',
      runBtn: 'Lancer la marée',
      bracketsNo: 'Avec tes parenthèses, la mer ne finit pas à $-\\tfrac{1}{3}$ m.',
      bracketsOk: 'Le même marnage qu’au matin : $\\tfrac{7}{6} + \\tfrac{5}{6} = 2$.',
      trap: 'Une fiche de l’après-midi : regarde bien ses parenthèses.',
      trapRefused: 'La parenthèse passe avant le produit.',
      trapOk: 'La parenthèse d’abord : la mer recouvre la route, on attend.',
      theo: 'Théo : « $-\\tfrac{2}{3} + \\tfrac{5}{6} \\times \\tfrac{2}{5}$, c’est $\\tfrac{1}{6} \\times \\tfrac{2}{5}$ : $\\tfrac{1}{15}$. »',
      theoQ: 'Qu’a fait Théo ?',
      theoFuse: 'Soude toi-même la fiche de Théo, dans le bon ordre.',
      theoOk: 'Dans le bon ordre, la mer est à $-\\tfrac{1}{3}$ m.',
      copy: 'Dernière étape de la chaussée : l’heure du retour, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
