/**
 * « La recyclerie du quartier » — the STORY of `mettre-un-probleme-en-equation` in its flat world `reuse-workshop`
 * (kit2d): everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_METTRE_UN_PROBLEME_EN_EQUATION.md.
 * The town lends an old warehouse to the quarter: « la recyclerie », where volunteers repair bikes, furniture and toys
 * and lend them again. Saturday is its fitting-out day, with Yanis, the coordinator; the delivery notes are lost or wet,
 * so every length, height and count is found from what the people say. Zéro walks in through three places, always
 * forward (one per key of the yard, `yard.js › K`):
 *   1 « La grande allée »        (P1, traduire) a letter on what nobody knows; pieces laid end to end along two walls,
 *                                 the writing follows; the two rows end together: an equation;
 *   2 « L’étagère en parpaings » (P2, resoudre) a shelf on two supports: the same height taken off (or slid under) both,
 *                                 a cordeau that splits both stacks into equal piles; bundles opened (brackets);
 *   3 « Le mur à vélos »         (P3, verifier) two wall racks filled two ways: a count tested in both members, the
 *                                 answer to the question asked, a solution with no meaning.
 * The opening question — when will Sami be twice Lou's age? — is proved at the end as a brevet copy: 16 + x = 2(3 + x),
 * x = 10. Every number is computed again by `story.test.js` with its own oracle. Rules: a wrong answer is told by HIS
 * value, never followed by the right one; no clock; choices dealt anew. « équation » is born in place 1, « membre » in
 * place 2 (window 1 says « les deux côtés de l’égalité »), « solution » and « vérifier » in place 3. French typography
 * is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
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
const s = (k) => (k >= 2 ? 's' : '');
/** HIS number as a sentence writes it back (« 3,5 »). */
const his = (v) => String(v).replace('.', ',');
/** a·x + b as a pupil writes it. */
const lin = (a, b, v = 'x') => {
  const ax = a === 0 ? '' : a === 1 ? v : `${his(a)}${v}`;
  if (!ax) return his(b);
  return b === 0 ? ax : b > 0 ? `${ax} + ${his(b)}` : `${ax} - ${his(-b)}`;
};

/** The keys of the yard (`yard.js › K`): one per place, in the order of the story. */
export const K = { traduire: 'traduire', resoudre: 'resoudre', verifier: 'verifier' };

/** The numbers of the story, re-computed by `story.test.js`. */
// the opening question: Sami 16, Lou 3 → x = 10
export const HOOK = { sami: 16, lou: 3 };
// place 1 — the pieces are `field.js › PIECES` (rayonnage x = 5 m, établi 2, caisse 1, table 3, comptoir 12)
export const ALLEE = {
  north: ['ray', 'ray', 'ray', 'eta'],
  south: ['ray', 'cpt'],
  motif: ['ray', 'cai'],
  times: 3,
  // PRÉVOIR: what the plan says, the pieces the world lays, the reduced writing
  predict: [
    { say: 'quatre rayonnages, puis une caisse', pieces: ['ray', 'ray', 'ray', 'ray', 'cai'], ab: [4, 1] },
    { say: 'deux fois (un rayonnage et un établi)', pieces: ['ray', 'eta', 'ray', 'eta'], ab: [2, 4] },
    {
      say: 'un rayonnage, puis deux fois (un rayonnage et une table)',
      pieces: ['ray', 'ray', 'tab', 'ray', 'tab'],
      ab: [3, 6],
    },
    { say: 'deux rayonnages, puis une table', pieces: ['ray', 'ray', 'tab'], ab: [2, 3] },
  ],
  reverse: { motif: ['ray', 'tab'], times: 2 },
  enzo: { motif: ['ray', 'eta'], times: 3, his: ['ray', 'ray', 'ray', 'eta'] },
};
// place 2 — heights in cm (latte 10, cale 5); the block's height is x
export const SHELF = {
  first: { l: ['P', 'P', 'P', 'L'], r: ['P', 'L', 'L', 'L', 'L', 'L'], x: 20 },
  drain: { l: ['P', 'P', 'P', 'P'], r: ['P', 'P', 'L', 'L', 'L'], sink: 10, x: 20 },
  // PRÉVOIR: bricks, a·x + b = c·x + d, their height, and the stacks the world builds (C a cale of 5 cm)
  predict: [
    { eq: [5, 15, 2, 60], x: 15, l: ['B', 'B', 'B', 'B', 'B', 'L', 'C'], r: ['B', 'B', 'L', 'L', 'L', 'L', 'L', 'L'] },
    { eq: [4, 5, 1, 80], x: 25, l: ['B', 'B', 'B', 'B', 'C'], r: ['B', 'L', 'L', 'L', 'L', 'L', 'L', 'L', 'L'] },
    { eq: [6, -10, 2, 30], x: 10, l: ['B', 'B', 'B', 'B', 'B', 'B'], sink: 10, r: ['B', 'B', 'L', 'L', 'L'] },
    {
      eq: [7, 10, 2, 75],
      x: 13,
      l: ['B', 'B', 'B', 'B', 'B', 'B', 'B', 'L'],
      r: ['B', 'B', 'L', 'L', 'L', 'L', 'L', 'L', 'L', 'C'],
    },
  ],
  bundles: { l: ['K', 'K', 'K'], r: ['P', 'L', 'L', 'L', 'L', 'L', 'L', 'L', 'L', 'L', 'L'], x: 20 },
  reverse: { l: ['B', 'B', 'B', 'B', 'B', 'L', 'L'], r: ['B', 'B', 'L', 'L', 'L', 'L', 'L'], x: 10, take: 2 },
  trap: { l: ['P', 'P', 'P', 'L'], r: ['P', 'P', 'P', 'L', 'L', 'L'], x: 20 },
};
// place 3 — a member is per·n + rest (rest < 0: hooks left empty)
export const RACK = {
  hooks: 8,
  eq: { a: 6, b: 5, c: 8, d: -7 },
  nora: 5,
  sami: 6,
  // PRÉVOIR: helmets on patères (5 places each), the candidate a person found
  predict: [
    { eq: { a: 4, b: 3, c: 5, d: -2 }, who: 'Enzo', n: 6 },
    { eq: { a: 3, b: 7, c: 5, d: -9 }, who: 'Nora', n: 8 },
    { eq: { a: 6, b: 2, c: 7, d: -5 }, who: 'Sami', n: 7 },
    { eq: { a: 2, b: 9, c: 4, d: -3 }, who: 'Enzo', n: 5 },
  ],
  pegs: 5,
  reverse: { hooks: 10, per: 9, rest: 2, total: 47 },
  trap: { a: 3, b: 5, c: 1, d: 12 },
  enzo: 7,
};

const STORY0 = {
  title: 'La recyclerie du quartier',
  subtitle: 'Un samedi d’aménagement avec les bénévoles',
  lead: '♻️ La recyclerie du quartier',
  hello:
    'Samedi, la recyclerie du quartier s’aménage ! Les meubles arrivent en kit, et les bons de livraison sont perdus.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `Lou veut réparer des vélos avec son frère Sami. Sami : « J’ai ${HOOK.sami} ans, tu en as ${HOOK.lou}. Un jour, j’aurai juste le double de ton âge. » Dans combien d’années Sami aura-t-il le double de l’âge de Lou ?`,
    answers: [
      ['dix', 'Dans 10 ans'],
      ['cinq', 'Dans 5 ans'],
      ['jamais', 'Jamais : l’écart reste de 13 ans'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de la journée. En route pour la recyclerie !',
    right: 'dix',
    key: K.resoudre,
    proved: '$16 + 10 = 2 \\times (3 + 10)$',
    people: { sami: HOOK.sami, lou: HOOK.lou },
    closeSay: 'Dernière étape, comme au brevet : tu as tout pour conclure.',
    problem: {
      ask: `Sami a ${HOOK.sami} ans, Lou ${HOOK.lou} ans. Dans combien d’années $x$ Sami aura-t-il le double de l’âge de Lou ? 1) Exprime chaque âge dans $x$ années. 2) Écris et résous l’équation. 3) Vérifie et conclus.`,
      lines: [
        'Dans $x$ années : Sami $16 + x$ ans ; le double de l’âge de Lou : [[$2(3 + x)$|$2 \\times 3 + x$|$3 + 2x$]].',
        'On développe : $16 + x =$ [[6]] $+ 2x$.',
        'On résout : $x =$ [[10]].',
        'Vérification : Sami aura [[26]] ans et Lou [[13]] ans : c’est bien le double.',
        'Sami aura le double de l’âge de Lou dans [[10]] ans.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro: 'D’abord un check-up : résoudre, calculer, développer, réduire.',
    topics: {
      resoudre: { name: 'Résoudre une équation du premier degré' },
      inconnue: { name: 'Choisir une inconnue' },
      developper: { name: 'Développer un produit', path: 'double-distributivite' },
      oppose: { name: 'L’opposé d’une expression', path: 'oppose-d-une-expression' },
    },
    questions: [
      {
        topic: 'resoudre',
        q: '$x + 7 = 15$ : que vaut $x$ ?',
        right: '$8$',
        wrong: [
          ['$22$', 'Avec 22 : $22 + 7 = 29$, pas 15.'],
          ['$7$', 'Avec 7 : $7 + 7 = 14$, pas 15.'],
        ],
      },
      {
        topic: 'inconnue',
        q: '$4 \\times 3 + 5$ vaut…',
        right: '$17$',
        wrong: [
          ['$32$', 'On multiplie d’abord : $4 \\times 3$, puis on ajoute 5.'],
          ['$12$', 'Le $+ 5$ compte aussi.'],
        ],
      },
      {
        topic: 'developper',
        q: '$2(x + 5)$ s’écrit aussi…',
        right: '$2x + 10$',
        wrong: [
          ['$2x + 5$', 'Le 2 multiplie aussi le 5.'],
          ['$2x + 7$', 'Le 2 multiplie le 5 : on ne l’ajoute pas.'],
        ],
      },
      {
        topic: 'resoudre',
        q: '$5x - 2x =$',
        right: '$3x$',
        wrong: [
          ['$3$', 'Cinq $x$ moins deux $x$ : il reste des $x$.'],
          ['$7x$', 'On retire $2x$ : on ne l’ajoute pas.'],
        ],
      },
      {
        topic: 'oppose',
        q: '$-(x - 6) =$',
        right: '$-x + 6$',
        wrong: [
          ['$-x - 6$', 'Le signe moins change aussi le signe de 6.'],
          ['$x + 6$', 'Le signe moins change aussi le signe de $x$.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'allee',
      name: 'La grande allée',
      icon: '🗄️',
      key: K.traduire,
      module: 1,
      set: {
        ...ALLEE,
        motifWriting: [
          r('$3(x + 1)$'),
          w('$3x + 1$', 'Avec $3x + 1$, une seule caisse est comptée.', 'parentheses'),
          w('$x + 3$', 'Avec $x + 3$, un seul rayonnage est compté.'),
        ],
        why1: [
          r('Sa longueur est ce qu’on ne connaît pas'),
          w('C’est la plus grande pièce', 'Le comptoir de 12 m est plus long, et il s’écrit 12.'),
          w('On met $x$ sur toutes les pièces', 'L’établi est connu : il s’écrit 2.'),
        ],
        why5x: [
          r('$3x$ et $2$ ne s’ajoutent pas : l’un est inconnu'),
          w('Parce que l’établi est plus court', 'Même plus long, il s’écrirait sans $x$.'),
          w('$5x$ marche aussi', 'Si le rayonnage faisait 3 m : $5x$ ferait 15 m, la ligne $9 + 2 = 11$ m.', 'melange'),
        ],
        enzoWhy: [
          r('Il manque les parenthèses : chaque motif a ses 2 m, $3(x + 2)$'),
          w('Il fallait écrire $x + 6$', 'Les trois rayonnages comptent : $3x$.'),
          w('C’est juste', 'Enzo n’a compté qu’un établi ; Yanis en veut un après chaque rayonnage.', 'parentheses'),
        ],
        copy: {
          ask: 'Dans la recyclerie, le mur nord est garni de quatre rayonnages identiques et d’une table de 3 m. Le mur sud est garni de deux rayonnages et d’un comptoir de 11 m. Les deux murs sont garnis sur la même longueur. On note $x$ la longueur d’un rayonnage, en mètres. 1) Exprime la longueur garnie de chaque mur en fonction de $x$. 2) Écris l’équation qui traduit l’énoncé.',
          lines: [
            'Mur nord : [[4]] $x\\;+$ [[3]]',
            'Mur sud : [[2]] $x\\;+$ [[11]]',
            'L’énoncé se traduit par [[$4x + 3 = 2x + 11$|$4x + 3 + 2x + 11$|$6x = 14$]].',
          ],
        },
      },
    },
    {
      id: 'etagere',
      name: 'L’étagère en parpaings',
      icon: '🧱',
      key: K.resoudre,
      module: 2,
      set: {
        ...SHELF,
        whyLevel: [
          r('On a retiré la même hauteur des deux supports'),
          w(
            'On a retiré une pièce de chaque côté',
            'Un parpaing à gauche, une latte à droite : l’étagère a penché.',
            'un-cote',
          ),
          w(
            'Les deux supports ont autant de pièces',
            'Au départ, 4 pièces à gauche, 6 à droite, et l’étagère était droite.',
          ),
        ],
        whyDivide: [
          r('On partage les deux côtés en 2 parts égales'),
          w('On retire 2 des deux côtés', 'Il resterait deux parpaings moins 2 cm, pas un parpaing seul.', 'division'),
          w('On double les deux côtés', 'Quatre parpaings feraient 80 cm : on s’éloigne d’un parpaing seul.'),
        ],
        trapPick: [
          r('Aucune solution'),
          w('$x = 0$', 'Avec $x = 0$ : 10 cm contre 30 cm.'),
          w('$x = 20$', 'Avec $x = 20$ : 70 cm contre 90 cm.'),
        ],
        enzoWhy: [
          r('Il a retiré 10 à gauche mais ajouté 10 à droite'),
          w('Il devait écrire $3x = x + 50$', 'Là, il n’aurait retiré qu’à gauche : l’étagère penche.', 'un-cote'),
          w('C’est juste', 'Avec 20 cm : $3 \\times 20 = 60$ à gauche, $20 + 60 = 80$ à droite.', 'un-cote'),
        ],
        copy: {
          ask: 'Une étagère repose sur deux supports. Le premier : 5 briques identiques sur 6 cm de cales. Le second : 2 briques sur 54 cm de lattes. L’étagère est horizontale. On note $x$ la hauteur d’une brique, en cm. 1) Écris l’équation. 2) Résous-la.',
          lines: [
            'L’équation : [[$5x + 6 = 2x + 54$|$5x + 2x = 6 + 54$|$5x \\times 6 = 2x \\times 54$]]',
            'On retire $2x$ aux deux membres : $3x + 6 =$ [[54]].',
            'On retire 6 aux deux membres : $3x =$ [[48]].',
            'On divise les deux membres par 3 : une brique mesure [[16]] cm.',
          ],
        },
      },
    },
    {
      id: 'velos',
      name: 'Le mur à vélos',
      icon: '🚲',
      key: K.verifier,
      module: 3,
      set: {
        ...RACK,
        unit: [
          r('vélos'),
          w('rangées', 'Le mur n’a que 6 rangées : Yanis demande combien de vélos.', 'inconnue-rendue'),
        ],
        whyCheck: [
          r('Avec 6, les deux membres valent le même nombre'),
          w(
            'On l’a trouvé en résolvant',
            'Une erreur de calcul arrive : seul le test des deux membres le prouve.',
            'un-membre',
          ),
          w('Le premier membre donne un nombre entier', 'Avec 5 aussi, et le second donne 33.', 'un-membre'),
        ],
        whyAnswer: [
          r('La recyclerie a 41 vélos'),
          w('La recyclerie a 6 vélos', '6 compte les rangées.', 'inconnue-rendue'),
          w('Il faut 6 rangées', 'Yanis demande combien de vélos.', 'inconnue-rendue'),
        ],
        trapPick: [
          r('La solution n’a pas de sens ici'),
          w('La recyclerie a 3,5 rangées', 'Le mur ne se règle que rangée par rangée.', 'sens'),
          w('Le mur a 3 rangées', 'Avec 3 rangées : 14 et 15, les deux membres ne sont pas égaux.'),
        ],
        enzoWhy: [
          r('Il n’a calculé qu’un membre : le second donne $8 \\times 7 - 7 = 49$'),
          w('Il fallait calculer $6 \\times 7$ seulement', 'Les 5 vélos par terre comptent.'),
          w('C’est juste', 'Accrochés 8 par rangée, ce ne sont pas les mêmes vélos.', 'un-membre'),
        ],
        copy: {
          ask: 'Trottinettes : à 5 par support, il en reste 2 ; à 6 par support, il en manque 3. 1) On note $n$ le nombre de supports. Vérifie que $n = 5$ est solution de $5n + 2 = 6n - 3$. 2) Combien la recyclerie a-t-elle de trottinettes ?',
          lines: [
            'Premier membre : $5 \\times 5 + 2 =$ [[27]]',
            'Second membre : $6 \\times 5 - 3 =$ [[27]]',
            'Donc 5 [[est|n’est pas]] solution de l’équation.',
            'La recyclerie a [[27]] [[trottinettes|supports]].',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.traduire]: {
      icon: '🏷️',
      title: 'Traduire un énoncé par une équation',
      idea: 'On choisit une lettre pour ce que l’on ne connaît pas. On écrit chaque côté de l’égalité avec cette lettre, puis on relie les deux côtés par le signe $=$.',
      formula: '3x + 2 = x + 12',
      method: [
        'Je choisis l’inconnue : $x$ est la longueur d’un rayonnage.',
        'J’écris chaque côté de l’égalité avec $x$.',
        'Je relie les deux côtés par le signe $=$.',
      ],
      trap: '« Le triple de la somme de $x$ et 2 » s’écrit $3(x + 2)$, et non $3x + 2$.',
      exam: {
        ask: 'Cinq cartons identiques et 7 kg pèsent autant que deux cartons et 19 kg. Écris l’équation.',
        answer: ['$x$ est la masse d’un carton, en kg.', '$5x + 7 = 2x + 19$'],
      },
      short: 'une lettre pour l’inconnue, puis les deux côtés',
      lab: { kind: 'allee' },
    },
    [K.resoudre]: {
      icon: '🧱',
      title: 'Résoudre : la même opération sur les deux membres',
      idea: 'Une égalité reste vraie si l’on fait la même opération sur ses deux membres : ajouter ou retirer le même nombre, diviser par le même nombre non nul. S’il y a des parenthèses, on développe d’abord.',
      formula: '3x + 10 = x + 50',
      method: [
        'Je développe s’il y a des parenthèses.',
        'Je retire $x$ et 10 aux deux membres : $2x = 40$.',
        'Je divise les deux membres par 2 : $x = 20$.',
      ],
      trap: 'Changer un seul membre : de $3x + 10 = x + 50$, on n’obtient pas $3x = x + 60$.',
      exam: {
        ask: 'Résous $4(x + 3) = x + 27$.',
        answer: ['$4x + 12 = x + 27$', '$3x = 15$, donc $x = 5$.'],
      },
      short: 'la même opération sur les deux membres',
      lab: { kind: 'etagere' },
    },
    [K.verifier]: {
      icon: '✅',
      title: 'Vérifier, puis répondre à la question',
      idea: 'On choisit la lettre : $n$ pour un nombre de rangées. Une valeur est solution quand les deux membres donnent le même nombre. On répond ensuite à la question posée, avec son unité.',
      formula: '6 \\times 6 + 5 = 41 \\quad 8 \\times 6 - 7 = 41',
      method: [
        'Je calcule le premier membre avec la valeur.',
        'Je calcule le second membre : est-ce le même nombre ?',
        'Je réponds à la question posée, avec son unité.',
      ],
      trap: 'Répondre $n = 6$ quand on demande les vélos, ou garder 3,5 rangées : une solution qui n’a pas de sens.',
      exam: {
        ask: 'Vérifie que 4 est solution de $7n - 3 = 3n + 13$.',
        answer: ['$7 \\times 4 - 3 = 25$ et $3 \\times 4 + 13 = 25$.', 'Les deux membres valent 25 : 4 est solution.'],
      },
      short: 'les deux membres, puis la réponse avec son unité',
      lab: { kind: 'velos' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    melange: { name: 'Des $x$ et des nombres ajoutés ensemble : $3x + 2$ pris pour $5x$' },
    parentheses: { name: 'Une parenthèse oubliée : $3x + 2$ écrit pour $3(x + 2)$' },
    'un-cote': { name: 'Une opération faite sur un seul membre' },
    division: { name: 'Une soustraction à la place d’une division' },
    'un-membre': { name: 'Un seul membre calculé pour vérifier' },
    'inconnue-rendue': { name: 'La valeur de l’inconnue donnée quand on demande autre chose' },
    sens: { name: 'Une solution gardée alors qu’elle n’a pas de sens' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre carnets à trier, puis l’âge de Sami et de Lou.',
    questions: [
      {
        key: K.traduire,
        q: '« Le double de $x$, augmenté de 7 » s’écrit…',
        right: '$2x + 7$',
        wrong: [
          ['$2(x + 7)$', 'Là, le 7 est aussi doublé.'],
          ['$9x$', 'Le 7 n’est pas un nombre de $x$.'],
        ],
      },
      {
        key: K.resoudre,
        q: 'La solution de $5x + 3 = 2x + 21$ est…',
        right: '$6$',
        wrong: [
          ['$18$', '$3x = 18$ : il reste à diviser par 3.'],
          ['$8$', 'Avec 8 : $43$ contre $37$.'],
        ],
      },
      {
        key: K.resoudre,
        q: 'La solution de $2(x + 6) = x + 20$ est…',
        right: '$8$',
        wrong: [
          ['$14$', 'Le 2 multiplie aussi le 6.'],
          ['$26$', 'Avec 26 : $64$ contre $46$.'],
        ],
      },
      {
        key: K.verifier,
        q: '$x = 3$ est-il solution de $4x - 1 = 2x + 5$ ?',
        right: 'Oui : 11 et 11',
        wrong: [
          ['Non : 11 et 5', 'Le second membre vaut $2 \\times 3 + 5$.'],
          ['On ne peut pas savoir sans résoudre', 'On calcule les deux membres avec 3.'],
        ],
      },
      {
        key: K.verifier,
        q: '6 patères, 8 casques par patère et 3 de plus : combien de casques ?',
        right: '$51$',
        wrong: [
          ['$6$', '6, c’est le nombre de patères.'],
          ['$48$', 'Les 3 casques de plus comptent aussi.'],
        ],
      },
    ],
    // four notebooks: does the answer have a meaning?
    sort: [
      {
        key: K.verifier,
        text: '📓 Un car pour la sortie : $n = 7{,}5$ élèves.',
        choices: [
          r('la réponse n’a pas de sens'),
          w('la réponse a un sens', 'Un nombre d’élèves est un nombre entier.', 'sens'),
        ],
      },
      {
        key: K.verifier,
        text: '📓 La hauteur d’une cale : $x = 12{,}5$ cm.',
        choices: [
          r('la réponse a un sens'),
          w('la réponse n’a pas de sens', 'Une hauteur peut être un nombre décimal.'),
        ],
      },
      {
        key: K.verifier,
        text: '📓 Des vélos réparés : $n = -4$.',
        choices: [
          r('la réponse n’a pas de sens'),
          w('la réponse a un sens', 'On ne répare pas un nombre négatif de vélos.', 'sens'),
        ],
      },
      {
        key: K.verifier,
        text: '📓 Un mur de rangées : $n = 9$ rangées.',
        choices: [
          r('la réponse a un sens'),
          w('la réponse n’a pas de sens', 'Neuf rangées, cela se règle sur un mur.'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    allee: {
      hello:
        'Voici la grande allée de la recyclerie. Les rayonnages arrivent en kit, et le bon de livraison est mouillé.',
      goalName: 'Nommer ce qu’on ne connaît pas',
      goalLay: 'Poser ce qu’on dit',
      goalMotif: 'Le même motif trois fois',
      yanis: 'Yanis : « Personne ne connaît la longueur d’un rayonnage. »',
      tagQ: 'Pose l’étiquette $x$ sur la pièce dont on ne connaît pas la longueur.',
      tagHow: 'Glisse l’étiquette sur une pièce de la réserve, ou clique dessus.',
      tagEta: 'L’établi, on le connaît : 2 m.',
      tagCai: 'La caisse, on la connaît : 1 m.',
      tagTab: 'La table, on la connaît : 3 m.',
      tagged: 'Tous les rayonnages sont identiques : chacun mesure $x$ mètres.',
      nora: 'Nora lit le plan : « Mur nord : trois rayonnages à la suite, puis un établi de 2 m. »',
      layQ: 'Pose les pièces du mur nord, bout à bout.',
      layHow: 'Glisse une pièce de la réserve sur la bande. Pour en rendre une, glisse-la vers la réserve.',
      doneBtn: 'C’est fini ✓',
      wall: 'Le mur s’arrête là.',
      // HIS row, told by what it holds (never the row asked)
      rowOff: (want, n, name, fem) =>
        n === 0
          ? `Nora a dit ${want} : ta ligne n’a aucun${fem ? 'e' : ''} ${name}.`
          : `Nora a dit ${want} : ta ligne en a ${n}.`,
      rowExtra: (name) => `Nora n’a pas parlé ${name} : rends cette pièce à la réserve.`,
      reduceQ: 'Écris la longueur du mur nord en plus court.',
      reduceSmall: 'tape le nombre de $x$, puis les mètres connus',
      melange: '$3x$ et $2$ ne s’ajoutent pas : le rayonnage est inconnu, l’établi fait 2 m.',
      reduceOff: (a, b) => `$${lin(a, b)}$ : compte les $x$ de ta ligne, puis ses mètres connus.`,
      reduced: 'Oui : le mur nord mesure $3x + 2$ mètres.',
      south: 'Mur sud : « Un rayonnage, puis le comptoir de 12 m. »',
      laySouthQ: 'Pose les pièces du mur sud.',
      aligned: 'Nora : « Les deux murs sont garnis sur la même longueur. »',
      eqQ: 'Glisse le signe $=$ entre les deux écritures.',
      eqHow: 'Le signe est dans la réserve : glisse-le entre les deux bandes, ou clique dessus.',
      equation: 'C’est une équation : une égalité où $x$ est inconnu.',
      motif: 'Pour le fond de l’allée : trois fois de suite le même motif, un rayonnage suivi d’une caisse de 1 m.',
      motifQ: 'Pose les trois motifs sur le mur nord.',
      motifOne: 'Nora veut une caisse après chaque rayonnage : ta ligne s’écrit $3x + 1$.',
      writeQ: 'Quelle écriture dit « trois fois le motif » ?',
      reduce3Q: 'Développe : écris-la en plus court.',
      reduce3Off: (a, b) => `$${lin(a, b)}$ : compte les rayonnages de ta ligne, puis ses caisses.`,
      reduced3: 'Oui : $3(x + 1) = 3x + 3$. Trois rayonnages, trois caisses.',
      dire: 'Regarde la réserve : une étiquette $x$, et des pièces qui portent leur longueur.',
      dire1Q: 'Pourquoi met-on $x$ sur le rayonnage ?',
      named1: 'Oui. $x$ désigne la longueur qu’on ne connaît pas : c’est l’inconnue.',
      dire2Q: 'Trois rayonnages et un établi de 2 m : pourquoi pas $5x$ ?',
      named2: 'Oui ! On garde les $x$ d’un côté, les mètres connus de l’autre.',
      predict: 'D’autres murs à garnir. Écris la longueur de la ligne AVANT de poser les pièces.',
      estQ: 'Mur est : quatre rayonnages, puis une caisse. Plus longue ou plus courte que la ligne du fond ?',
      predictQ: (say) => `La ligne : ${say}. Écris sa longueur.`,
      predictSmall: 'tape le nombre de $x$, puis les mètres connus',
      predNo: (a, b) => `Ta ligne $${lin(a, b)}$ et les pièces posées ne s’écrivent pas pareil. Un autre mur arrive.`,
      predOk: 'Les pièces posées s’écrivent comme ta ligne : bien vu !',
      reverse: 'Le plan du mur sud dit seulement : $2(x + 3)$.',
      reverseQ: 'Pose sur le mur sud une ligne qui mesure $2(x + 3)$.',
      reverseOff: (a, b) => `Ta ligne s’écrit $${lin(a, b)}$ : ce n’est pas deux fois un rayonnage et une table.`,
      reverse2Q: 'Sur le mur nord, pose les mêmes pièces dans un autre ordre.',
      reverseSame: 'Ces pièces sont dans le même ordre que sur le mur sud.',
      reverseOk: 'Les deux lignes finissent ensemble : le même nombre de mètres, deux écritures.',
      trap: 'Le présentoir mesure 3 m de plus qu’un rayonnage. Une étiquette $y$ est sur la réserve.',
      trapQ: 'Pose sur le mur nord une ligne aussi longue que le présentoir.',
      trapHow: 'Avec les pièces de la réserve. Et l’étiquette $y$, où va-t-elle ?',
      trapY: 'Le présentoir se dit avec le rayonnage : pas besoin d’une autre lettre.',
      trapOk: 'Un rayonnage et une table : le présentoir mesure $x + 3$ mètres. Une seule lettre suffit.',
      trapOff: (a, b) => `Ta ligne s’écrit $${lin(a, b)}$ : elle ne finit pas avec le présentoir.`,
      enzo: 'Yanis veut trois fois de suite un rayonnage et un établi. Enzo écrit $3x + 2$.',
      enzoQ: 'Qu’en dis-tu ?',
      enzoOk: 'Regarde : la ligne d’Enzo et celle de Yanis ne finissent pas au même endroit.',
      copy: 'Dernière étape de l’allée : les deux murs, comme au brevet.',
    },
    etagere: {
      hello: 'Voici le coin atelier. Sami et Nora ont monté une étagère sur deux supports.',
      goalLevel: 'L’étagère reste droite',
      goalDrain: 'Le caniveau',
      yanis: 'Yanis : « Il me faut la hauteur d’un parpaing pour en commander d’autres. »',
      offQ: 'Retire des pièces des supports sans laisser pencher l’étagère.',
      offHow: 'Glisse une pièce vers la reprise, ou clique dessus. Une pièce reposée sur un support va en haut.',
      tilt: 'Sami : « Elle penche ! »',
      level: 'L’étagère est de nouveau droite.',
      unCote: 'À gauche tu as retiré un parpaing, à droite une latte : on ne sait pas si un parpaing fait 10 cm.',
      unCoteOf: (l, rt) => `À gauche tu as retiré ${l}, à droite ${rt} : ce n’est pas la même hauteur.`,
      cordeau: 'Le cordeau partage les deux supports en parts égales.',
      cordeauHow: 'Descends le cordeau sur les deux supports.',
      oneSide: 'Le cordeau partage les deux supports à la fois.',
      partsQ: 'En combien de parts égales ?',
      partsSmall: 'tape le nombre',
      stillBoth: 'Sami : « Il reste des parpaings des deux côtés : on ne lit pas encore un parpaing seul. »',
      notOne: (k, share) => `En ${k} parts, chaque pile garde ${share} parpaing : pas un parpaing seul.`,
      found: 'Un parpaing mesure 20 cm : $x = 20$.',
      drain: 'Une autre étagère : son support de gauche est dans le caniveau, 10 cm plus bas.',
      underQ: 'Glisse des lattes sous les supports pour remettre l’étagère droite.',
      underHow: 'Glisse une latte du stock sur un support : elle se glisse dessous.',
      filled: 'La latte remplit le caniveau : le support de gauche mesure $4x$.',
      drainLevel: 'Droite ! Ajouter la même hauteur des deux côtés marche aussi.',
      drainGo: 'Maintenant, retire des pièces jusqu’à lire un parpaing seul.',
      found2: 'Encore 20 cm : ajouter, comme retirer, garde l’étagère droite.',
      dire: 'Regarde ce que tu as fait : chaque geste, sur les deux supports.',
      dire1Q: 'Pourquoi l’étagère est-elle restée droite ?',
      named1: 'Oui. Chaque support est un membre de l’équation : on fait la même opération sur les deux membres.',
      dire2Q: 'Deux parpaings font 40 cm. Que fait-on ?',
      named2: 'Oui ! On divise les deux membres par le même nombre.',
      predict: 'Des briques arrivent : annonce leur hauteur AVANT de toucher aux supports.',
      estQ: 'Une brique : plus ou moins haute que deux lattes ?',
      predictQ: (eq) => `$${eq}$ : quelle est la hauteur d’une brique ?`,
      predictSmall: 'tape la hauteur en cm',
      predNo: (v) =>
        `Avec des briques de ${his(v)} cm, l’étagère penche. Regarde le calcul, puis une autre étagère arrive.`,
      predOk: 'Tes briques gardent l’étagère droite : bien vu !',
      bundles: 'Les parpaings arrivent en paquets cerclés : un parpaing et deux lattes par paquet.',
      strapped: 'Le paquet est cerclé : coupe d’abord le feuillard.',
      cutQ: 'Coupe les trois feuillards avec la cisaille.',
      cutHow: 'Glisse la cisaille sur un paquet, ou clique dessus.',
      developed: 'Les pièces sont libres : $3(x + 20) = 3x + 60$. On a développé.',
      found3: 'Un parpaing : 20 cm, encore. Les parenthèses d’abord, puis les mêmes gestes.',
      reverse: 'Le carnet de Sami montre deux lignes : $5x + 20 = 2x + 50$, puis $3x + 20 = 50$.',
      reverseQ: 'Fais sur les supports le geste qui passe de la première ligne à la seconde.',
      reverseOk: 'Oui : deux briques de chaque côté. Sami a retiré $2x$ aux deux membres.',
      trap: 'Nora a monté trois parpaings et une latte d’un côté, trois parpaings et trois lattes de l’autre.',
      trapQ: 'Retire les trois parpaings des deux côtés.',
      trapWritten: 'Il reste $10 = 30$, et l’étagère penche toujours.',
      trapNone: 'Aucune hauteur de parpaing ne la rend droite : l’équation n’a pas de solution.',
      trapPickQ: 'Que dis-tu de cette équation ?',
      enzo: 'Enzo écrit : « $3x + 10 = x + 50$, donc $3x = x + 60$. »',
      enzoQ: 'Qu’a fait Enzo ?',
      enzoOk: 'Oui. Retirer 10 à gauche, c’est retirer 10 à droite aussi : $3x = x + 40$.',
      copy: 'Dernière étape de l’atelier : une étagère en briques, comme au brevet.',
    },
    velos: {
      hello: 'Voici le mur du fond. Yanis a deux façons d’accrocher les vélos de la recyclerie.',
      goalTest: 'Tester un nombre de rangées',
      goalAnswer: 'Répondre à Yanis',
      yanis: 'Yanis : « À 6 par rangée, 5 vélos restent par terre ; à 8, 7 crochets vides. Combien de vélos ? »',
      sami: 'Sami écrit $6n + 5 = 8n - 7$ pour $n$ rangées. Nora dit 5, Sami dit 6.',
      rowsQ: (n) => `Règle les deux murs sur ${n} rangées.`,
      rowsHow: 'Glisse la poignée, ou tape le nombre de rangées.',
      rowsNo: (n) => `Il faut régler ${n} rangées : la poignée en montre une autre.`,
      m1Q: 'Calcule le premier membre AVANT de remplir.',
      m2Q: 'Calcule le second membre.',
      memberSmall: 'tape le nombre de vélos',
      hung30: 'Tu as compté les vélos accrochés ; les 5 vélos par terre comptent aussi.',
      all40: '40, ce sont tous les crochets ; 7 restent vides.',
      m1Off: 'Avec 5 rangées, compte les vélos accrochés, puis ceux par terre.',
      m2Off: 'Avec 5 rangées, compte tous les crochets, puis retire ceux qui restent vides.',
      fill: 'Les deux murs se remplissent, chacun à sa façon.',
      notSol: 'Ce ne sont pas les mêmes vélos : 5 n’est pas la solution.',
      six: 'Sami a trouvé 6. Règle les murs sur 6 rangées.',
      sol: 'Les deux membres valent 41 : 6 est la solution.',
      shout: 'Sami crie : « 6 ! » Yanis : « 6 quoi ? »',
      answerQ: 'Réponds à Yanis : combien de vélos ?',
      answerSmall: 'tape le nombre',
      answer6: '6, c’est le nombre de rangées. Yanis demande des vélos.',
      answerOff: 'Compte les vélos d’un mur : ceux accrochés, et ceux par terre.',
      unitQ: '41 quoi ?',
      answered: 'La recyclerie a 41 vélos.',
      dire: 'Regarde les deux murs : le même tas de vélos, rangé deux façons.',
      dire1Q: 'Comment sait-on que 6 est la solution ?',
      named1: 'Oui. Vérifier, c’est calculer les deux membres avec la valeur.',
      dire2Q: 'La solution est 6. Que répond-on à Yanis ?',
      named2: 'Oui ! On répond à la question posée, avec son unité.',
      predict: 'À l’entrée, des casques sur des patères : une seule poignée règle les deux tableaux.',
      helmets: (k) =>
        [
          '4 casques par patère : il en reste 3. 5 par patère : il en manque 2 pour finir. $4n + 3 = 5n - 2$.',
          '3 casques par patère : il en reste 7. 5 par patère : il en manque 9. $3n + 7 = 5n - 9$.',
          '6 casques par patère : il en reste 2. 7 par patère : il en manque 5. $6n + 2 = 7n - 5$.',
          '2 casques par patère : il en reste 9. 4 par patère : il en manque 3. $2n + 9 = 4n - 3$.',
        ][k],
      estQ: (who, n) => `${who} a trouvé ${n} patères. Juste ou pas ?`,
      pm1Q: (n) => `Premier membre pour ${n} patères :`,
      pm2Q: (n) => `Second membre pour ${n} patères :`,
      pmSmall: 'tape le nombre de casques',
      pmOff: (v) => `${his(v)} casques ? Calcule le membre avec le nombre de patères.`,
      pmNotSol: (n) => `Avec ${n} patères, les casques ne sont pas les mêmes : ${n} ne marche pas.`,
      pmSol: (n, t) => `Avec ${n} patères : ${t} casques des deux façons. ${n} est la solution.`,
      pmTrue: (n, t) => `La poignée essaie ${n} patères : ${t} casques des deux façons.`,
      predOk: 'Ton avis était le bon : bien vu !',
      predNext: 'Ton avis n’était pas le bon. Une autre entrée arrive.',
      reverse: 'L’autre mur a des rangées de 10 crochets : 47 vélos, accrochés 9 par rangée, il en reste 2 par terre.',
      reverseQ: 'Règle le mur sur le nombre de rangées qui convient.',
      reverseNo: (n) => `Avec ${n} rangée${s(n)}, il ne reste pas 2 vélos par terre.`,
      reverseOk: '$9 \\times 5 + 2 = 47$ : 5 rangées, et 2 vélos restent par terre.',
      trap: 'Nora a noté : « 3 trottinettes par rangée, il en reste 5 ; 1 par rangée, il en reste 12. »',
      trapQ: 'Résous $3n + 5 = n + 12$.',
      trapSmall: 'tape la valeur de $n$',
      trapOff: (v) => `Avec ${his(v)}, les deux membres ne sont pas égaux.`,
      trapRack: 'Le mur ne se règle que rangée par rangée : 3,5 rangées, ça n’existe pas. Nora a mal noté.',
      trapPickQ: 'Que réponds-tu à Nora ?',
      enzo: 'Enzo teste 7 rangées : $6 \\times 7 + 5 = 47$. Il conclut : la recyclerie a 47 vélos.',
      enzoQ: 'Qu’en dis-tu ?',
      enzoOk: 'Oui. Avec 7, les deux membres ne sont pas égaux : 7 n’est pas la solution.',
      copy: 'Dernière étape du mur : les trottinettes, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
