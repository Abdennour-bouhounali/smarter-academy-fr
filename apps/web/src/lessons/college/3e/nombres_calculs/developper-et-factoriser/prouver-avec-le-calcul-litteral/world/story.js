/**
 * « La soirée des talents » — the STORY of `prouver-avec-le-calcul-litteral` in its flat world `talent-show` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_PROUVER_AVEC_LE_CALCUL_LITTERAL.md.
 * Friday evening, the collège's talent show: Inès performs number tricks and Zéro is her stage assistant. A spectator's
 * secret number sealed in an ENVELOPE is the letter x (a number nobody on stage knows); a loose CARD is worth 1. The
 * opening question — Inès's trick « ajoute 4, multiplie par le nombre choisi, retire son carré, divise par 4 » finds
 * the number every time? (yes) — is proved at the end as a brevet copy.
 * FOUR places, four learning points:
 *   A « Les coulisses »   (P1) a programme followed with the pieces: cards put on a tray, the WHOLE tray copied (the
 *                          bracket), cards taken away, one of two equal trays given — each step written;
 *   B « La répétition »   (P2) two programmes agree on two numbers, which proves nothing; ropes tied from each term of
 *                          (x + 2) to each term of (x + 3), the product cards gathered: x² + 5x + 6, programme B;
 *   C « Le défi de Léa »  (P3) Léa's two machines agree on 2 and 5; ONE number where they differ refutes her;
 *   D « Le grand final »  (P4) three neighbouring seats n, n + 1, n + 2: the cards shared into three equal piles,
 *                          3(n + 1); named from the middle seat, 3n; two neighbours, 2n + 1.
 * Every number is computed again by `story.test.js`. Rules: a wrong answer is told by HIS value, never followed by the
 * right one; no clock; choices dealt anew. French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « » and before :). PURE. */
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

/** A number he typed, written back with a true minus. PURE. */
const num = (v) => String(v).replace('-', '−');
const r = (text) => ({ text, right: true });
const w = (text, why, family) => ({ text, why, ...(family ? { family } : {}) });

const BASE = '/courses/college';

/** The numbers of the story, re-computed by `story.test.js`. */
// place A: Inès's first trick — add, times, take, split; the number the spectator wrote
export const TRICK = { add: 5, times: 2, take: 10, split: 2, secret: 7 };
// place A: the programme Tom tries with a number
export const TRY = { add: 3, times: 4, at: 2 };
// place B: programme A is (x + p)(x + q), programme B is x² + (p + q)x + pq
export const PAIR = { p: 2, q: 3 };
// place C: Léa's machines x² + 10 and 7x agree on 2 and 5 only; Tom's 2x and x + 7 agree on 7 only
export const LEA = { a: { a2: 1, a1: 0, a0: 10 }, b: { a2: 0, a1: 7, a0: 0 }, shown: [2, 5] };
export const TOM = { a: { a2: 0, a1: 2, a0: 0 }, b: { a2: 0, a1: 1, a0: 7 } };
// place D: the three seats' cards (n, n + 1, n + 2), then the seats named from the middle (n − 1, n, n + 1)
export const SEATED = { cards: [0, 1, 2], middle: [-1, 0, 1] };

const STORY0 = {
  title: 'La soirée des talents',
  subtitle: 'Un vendredi au théâtre du collège',
  lead: '🎩 La soirée des talents',
  hello:
    'Vendredi soir, c’est la soirée des talents du collège. Inès, en troisième, présente des tours de magie avec des nombres, et je suis son assistant. On répète au théâtre avant le spectacle.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Inès annonce : « Choisis un nombre. Ajoute 4. Multiplie le résultat par le nombre choisi. Retire le carré du nombre choisi. Divise par 4. Je trouve ton nombre. » Son tour marche-t-il à tous les coups ?',
    answers: [
      ['yes', 'Oui, avec tous les nombres'],
      ['no', 'Non, pas toujours'],
      ['unsure', 'Je ne sais pas encore'],
    ],
    after: 'Réponse notée. On la vérifiera ensemble à la fin. En route pour le théâtre !',
    right: 'yes',
    key: 'preuve',
    closeSay: 'Dernière étape : le tour d’Inès, comme au brevet. Tu as maintenant tout pour conclure.',
    problem: {
      ask: 'Programme d’Inès : choisir un nombre ; lui ajouter 4 ; multiplier le résultat par le nombre choisi ; retirer le carré du nombre choisi ; diviser par 4. 1) Quel résultat obtient-on en choisissant 5 ? 2) On note $x$ le nombre choisi : écrire le résultat avant la division en fonction de $x$, puis développer et réduire. 3) Inès a-t-elle raison ?',
      lines: [
        'Avec 5 : $(5 + 4) \\times 5 =$ [[45]], puis $45 - 25 =$ [[20]] et $20 \\div 4 =$ [[5]].',
        'Avec $x$ : $(x + 4) \\times x - x^2 = x^2 +$ [[4]]$x - x^2$, soit [[4]]$x$.',
        'Divisé par 4, le résultat est [[le nombre choisi|le carré du nombre choisi|4 fois le nombre choisi]].',
        'Inès [[a raison|se trompe]] : son tour marche [[pour tout nombre|pour quelques nombres]].',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro:
      'Avant d’entrer au théâtre, on vérifie ce que tu sais déjà : suivre un programme, réduire, développer. On commence doucement.',
    topics: {
      reduire: { name: 'Réduire une expression', path: `${BASE}/5e/nombres_calculs/calcul-litteral-5e` },
      distrib: { name: 'Développer avec la distributivité', path: `${BASE}/4e/nombres_calculs/calcul-litteral-4e` },
      double: {
        name: 'Développer un produit de deux sommes',
        path: `${BASE}/3e/nombres_calculs/developper-et-factoriser/double-distributivite`,
      },
    },
    questions: [
      {
        topic: 'reduire',
        q: 'Je choisis 3, j’ajoute 5, puis je multiplie le résultat par 2. J’obtiens :',
        right: '$16$',
        wrong: [
          ['$13$', '13 : tu as multiplié le 5 seul. Le programme multiplie le résultat de l’addition.'],
          ['$11$', '11 : tu as multiplié 3 avant d’ajouter 5. L’ordre du programme compte.'],
        ],
      },
      {
        topic: 'reduire',
        q: '$3x + 2x =$',
        right: '$5x$',
        wrong: [
          ['$5x^2$', 'On ajoute des x : on n’obtient pas des carrés.'],
          ['$6x$', '6, c’est $3 \\times 2$ : ici on ajoute.'],
        ],
      },
      {
        topic: 'reduire',
        q: '$2x + 7 - 2x =$',
        right: '$7$',
        wrong: [
          ['$4x + 7$', 'Le second $2x$ est retiré : il ne s’ajoute pas.'],
          ['$7 - 4x$', 'Le premier $2x$ est ajouté : il n’est pas retiré.'],
        ],
      },
      {
        topic: 'distrib',
        q: '$2(x + 5) =$',
        right: '$2x + 10$',
        wrong: [
          ['$2x + 5$', 'Le 2 multiplie toute la parenthèse : le 5 aussi.'],
          ['$x + 10$', 'Le 2 multiplie aussi le x.'],
        ],
      },
      {
        topic: 'distrib',
        q: '$x(x + 4) =$',
        right: '$x^2 + 4x$',
        wrong: [
          ['$x^2 + 4$', 'Le x multiplie aussi le 4.'],
          ['$2x + 4x$', 'x fois x est un carré.'],
        ],
      },
      {
        topic: 'double',
        q: '$(x + 1)(x + 2) =$',
        right: '$x^2 + 3x + 2$',
        wrong: [
          ['$x^2 + 2$', 'Il manque les deux produits en x.'],
          ['$x^2 + 3x + 3$', '1 et 2 se multiplient dans le dernier produit.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'coulisses',
      name: 'Les coulisses',
      icon: '🎩',
      key: 'machine',
      module: 1,
      set: {
        trick: TRICK,
        steps: [
          [
            r('$x + 5$'),
            w(
              '$5x$',
              'Les 5 cartes sont posées à côté de l’enveloppe : elles s’ajoutent, elles ne multiplient pas.',
              'order',
            ),
            w('$x$', 'Les 5 cartes sont sur le plateau : elles comptent.', 'sign'),
          ],
          [
            r('$2(x + 5)$, soit $2x + 10$'),
            w('$2x + 5$', 'Les 5 cartes ont été copiées aussi : il y en a deux fois 5.', 'bracket'),
            w('$x + 10$', 'L’enveloppe a été copiée aussi : il y en a deux.', 'bracket'),
          ],
          [
            r('$2x$'),
            w(
              '$2x - 10$',
              'Les 10 cartes sont reparties dans le paquet : il n’en reste aucune, et rien n’est dû.',
              'sign',
            ),
            w('$x$', 'Les deux enveloppes sont encore sur la table.', 'bracket'),
          ],
          [
            r('$x$ : le nombre choisi'),
            w('$2x$', 'Un plateau est dans le chapeau : il ne reste qu’une enveloppe.', 'order'),
            w('$\\frac{x}{2}$', 'L’enveloppe n’est pas coupée : on a gardé un plateau entier sur deux.', 'order'),
          ],
        ],
        dire: [
          r('j’applique chaque étape à tout le résultat précédent, entre parenthèses s’il le faut'),
          w(
            'j’écris les nombres dans l’ordre, sans parenthèses',
            'Sans parenthèse, $x + 5 \\times 2$ ne multiplie que le 5.',
            'bracket',
          ),
          w(
            'je remplace x par un nombre et je calcule',
            'Un nombre donne UN résultat, pas l’expression de tous les résultats.',
            'example',
          ),
        ],
        // other tricks, read only: each one's expression chosen
        predict: [
          {
            ask: 'Choisir un nombre ; le multiplier par 3 ; ajouter 4.',
            list: [
              r('$3x + 4$'),
              w('$3(x + 4)$', 'Ici on multiplie d’abord : le 4 est ajouté après, il n’est pas multiplié.', 'bracket'),
              w('$x + 12$', 'Le nombre choisi est multiplié par 3.', 'order'),
            ],
          },
          {
            ask: 'Choisir un nombre ; lui retirer 2 ; multiplier le résultat par 5.',
            list: [
              r('$5(x - 2)$'),
              w('$5x - 2$', 'Le programme multiplie le résultat : le 2 retiré est multiplié aussi.', 'bracket'),
              w('$x - 10$', 'Le nombre choisi est multiplié aussi.', 'bracket'),
            ],
          },
          {
            ask: 'Choisir un nombre ; l’élever au carré ; ajouter le nombre choisi.',
            list: [
              r('$x^2 + x$'),
              w('$2x^2$', '$x^2$ et $x$ ne sont pas de la même famille : ils ne se regroupent pas.', 'order'),
              w('$(x + x)^2$', 'Le carré est pris avant l’addition.', 'order'),
            ],
          },
        ],
        tryIt: TRY,
        copy: {
          ask: 'Programme : choisir un nombre ; lui ajouter 3 ; multiplier le résultat par 2 ; retirer 6. 1) Quel résultat obtient-on en choisissant 4 ? 2) On note $x$ le nombre choisi : écrire le résultat en fonction de $x$ et le réduire. 3) Que remarque-t-on ?',
          lines: [
            'Avec 4 : $(4 + 3) \\times 2 - 6 =$ [[8]].',
            'Avec $x$ : $2(x + 3) - 6 = 2x +$ [[6]] $- 6 = 2x$.',
            'Le résultat est toujours le [[double|carré|triple]] du nombre choisi.',
          ],
        },
      },
    },
    {
      id: 'repetition',
      name: 'La répétition',
      icon: '🪢',
      key: 'preuve',
      module: 2,
      set: {
        pair: PAIR,
        dire: [
          r('je développe et je réduis chaque expression : si j’obtiens la même, c’est vrai pour tout nombre'),
          w(
            'j’essaie deux ou trois nombres : s’ils donnent le même résultat, c’est prouvé',
            'Des essais ne couvrent pas tous les nombres que le public peut choisir.',
            'example',
          ),
          w(
            'je compare seulement les premiers termes',
            'Deux expressions égales ont TOUS leurs termes égaux.',
            'distrib',
          ),
        ],
        // other versions (x + p)(x + q): the number of x typed before the ropes fall (a new one after a miss)
        predict: [
          { p: -1, q: 4 },
          { p: 5, q: -2 },
          { p: -3, q: -2 },
          { p: 6, q: 1 },
        ],
        tom: [
          r('Il se trompe : il oublie deux cordes, celles des x'),
          w('Il a raison : 2 fois 3 font 6', 'Compte les cordes : il y en a quatre, pas deux.', 'distrib'),
          w('Il se trompe : c’est $x^2 + 5$', 'La corde qui relie 2 et 3 donne un produit, pas une somme.', 'distrib'),
        ],
        copy: {
          ask: 'Programme A : choisir un nombre ; lui ajouter 1 ; multiplier le résultat par le nombre choisi augmenté de 5. Programme B : choisir un nombre ; l’élever au carré ; ajouter 6 fois le nombre choisi ; ajouter 5. 1) Écrire les deux résultats en fonction de $x$. 2) Développer et réduire le résultat de A. 3) Les deux programmes donnent-ils toujours le même résultat ?',
          lines: [
            'A : $(x + 1)(x +$ [[5]]$)$ et B : $x^2 +$ [[6]]$x + 5$.',
            'A $= x^2 + 5x + x +$ [[5]] $= x^2 +$ [[6]]$x + 5$.',
            'Les deux expressions sont [[égales|différentes]] : les programmes donnent [[toujours|parfois]] le même résultat.',
          ],
        },
      },
    },
    {
      id: 'defi',
      name: 'Le défi de Léa',
      icon: '🎟️',
      key: 'contre-exemple',
      module: 3,
      set: {
        lea: LEA,
        tom: TOM,
        dire: [
          r('un seul nombre où les résultats diffèrent suffit : c’est un contre-exemple'),
          w(
            'il faut que tous les nombres donnent des résultats différents',
            'Une affirmation « pour tout nombre » tombe dès qu’un seul nombre la contredit.',
            'example',
          ),
          w(
            'il faut développer les deux expressions',
            'Développer sert à prouver une égalité. Pour la réfuter, un nombre suffit.',
            'example',
          ),
        ],
        proof: [
          r('Non : deux exemples ne couvrent pas tous les nombres'),
          w('Oui : deux essais suffisent', 'Le public peut choisir un autre nombre que 2 ou 5.', 'example'),
          w(
            'Oui, puisque 2 et 5 sont différents',
            'Deux nombres, même différents, ne sont pas tous les nombres.',
            'example',
          ),
        ],
        nina: [
          r('développe : une preuve vaut pour tous les nombres'),
          w(
            'essaie tous les nombres un par un',
            'Les nombres ne finissent jamais : les essayer tous est impossible.',
            'example',
          ),
          w(
            'conclut qu’elle se trompe',
            'Aucune carte ne sépare ses machines : rien ne montre qu’elle se trompe.',
            'example',
          ),
        ],
        copy: {
          ask: 'Tom affirme : « Pour tout nombre $x$, $x^2 + 6$ et $5x$ donnent le même résultat. » 1) Calculer les deux expressions pour $x = 2$, puis pour $x = 3$. 2) Les calculer pour $x = 0$. 3) Tom a-t-il raison ?',
          lines: [
            'Pour $x = 2$ : [[10]] et [[10]]. Pour $x = 3$ : [[15]] et [[15]].',
            'Pour $x = 0$ : $x^2 + 6 =$ [[6]] et $5x =$ [[0]].',
            'Tom [[se trompe|a raison]] : $x = 0$ est un [[contre-exemple|exemple]].',
          ],
        },
      },
    },
    {
      id: 'final',
      name: 'Le grand final',
      icon: '🎭',
      key: 'entiers',
      module: 4,
      set: {
        seated: SEATED,
        dire: [
          r('j’écris les entiers avec une lettre, je réduis, puis j’écris la forme qui montre la propriété'),
          w(
            'j’additionne trois exemples de sièges',
            'Trois exemples ne couvrent pas toutes les rangées du théâtre.',
            'example',
          ),
          w(
            'j’écris les trois entiers $n$, $m$ et $p$',
            'Trois lettres différentes ne disent pas que les sièges se suivent.',
            'letter',
          ),
        ],
        // other rows: the first seat; the sum typed before Inès says it (a new row after a miss)
        predict: [{ a: 14 }, { a: 27 }, { a: 8 }, { a: 40 }],
        middleSum: [
          r('$3n$'),
          w('$3n + 1$', 'Regarde le siège de gauche : il lui manque une carte.', 'sign'),
          w('$3n - 1$', 'Regarde le siège de droite : il a une carte en plus.', 'sign'),
        ],
        pair: [
          r('impaire : $2n + 1$, un nombre pair plus 1'),
          w('paire', 'Compte les cartes : une seule s’ajoute aux deux enveloppes.', 'sign'),
          w('paire ou impaire selon le siège', 'Avec la lettre, le calcul vaut pour tous les sièges.', 'example'),
        ],
        copy: {
          ask: 'On additionne trois entiers consécutifs. 1) Calculer la somme de 10, 11 et 12. 2) On note $n$ le plus petit des trois : écrire la somme en fonction de $n$ et la réduire. 3) Montrer que cette somme est toujours un multiple de 3.',
          lines: [
            '$10 + 11 + 12 =$ [[33]], et $33 = 3 \\times$ [[11]].',
            '$n + (n + 1) + (n + 2) =$ [[3]]$n + 3$.',
            '$3n + 3 = 3(n +$ [[1]]$)$ : la somme est [[toujours|parfois]] un multiple de 3.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the pack's coach ──
  windows: {
    machine: {
      icon: '🎩',
      title: 'Traduire un programme de calcul',
      idea: 'On note $x$ le nombre choisi. Chaque étape agit sur TOUT le résultat de l’étape d’avant : quand elle le multiplie, on met ce résultat entre parenthèses.',
      formula: 'x \\to x + 5 \\to 2(x + 5) \\to 2(x + 5) - 10 = 2x',
      method: [
        'J’écris le nombre choisi : $x$.',
        'J’applique chaque étape à tout le résultat précédent.',
        'Je mets des parenthèses quand une étape multiplie un résultat qui est une somme.',
      ],
      trap: 'Oublier la parenthèse : « ajouter 5, puis multiplier le résultat par 2 » donne $2(x + 5)$, pas $2x + 5$.',
      exam: {
        ask: 'Écris en fonction de $x$ le programme « choisir un nombre, lui retirer 3, multiplier le résultat par 4 ».',
        answer: ['On retire 3 : $x - 3$.', 'On multiplie tout le résultat par 4 : $4(x - 3) = 4x - 12$.'],
      },
      short: 'chaque étape sur tout le résultat',
      lab: { kind: 'machine' },
    },
    preuve: {
      icon: '🪢',
      title: 'Prouver que deux programmes sont égaux',
      idea: 'Des essais ne prouvent rien : le nombre choisi peut être n’importe lequel. Pour prouver que deux programmes donnent toujours le même résultat, on écrit leurs expressions, on développe et on réduit : on doit obtenir la même.',
      formula: '(x + 2)(x + 3) = x^2 + 3x + 2x + 6 = x^2 + 5x + 6',
      method: [
        'J’écris le résultat de chaque programme en fonction de $x$.',
        'Je développe : chaque terme d’une parenthèse multiplie chaque terme de l’autre.',
        'Je réduis, puis je compare les deux expressions.',
      ],
      trap: 'Conclure après quelques essais : deux nombres qui donnent le même résultat ne prouvent pas que tous le donnent.',
      exam: {
        ask: 'Prouve que $(x + 4)(x + 1)$ et $x^2 + 5x + 4$ sont égaux pour tout nombre $x$.',
        answer: [
          '$(x + 4)(x + 1) = x^2 + x + 4x + 4$.',
          '$= x^2 + 5x + 4$ : les deux expressions sont égales pour tout nombre $x$.',
        ],
      },
      short: 'développer, réduire, comparer',
      lab: { kind: 'preuve' },
    },
    'contre-exemple': {
      icon: '🎟️',
      title: 'Réfuter avec un contre-exemple',
      idea: 'Une affirmation « pour tout nombre » n’est pas vraie dès qu’un seul nombre la contredit : ce nombre est un contre-exemple. Des exemples qui marchent ne prouvent rien.',
      formula: 'x = 0 : \\quad 0^2 + 10 = 10 \\quad \\text{mais} \\quad 7 \\times 0 = 0',
      method: [
        'Je choisis un nombre simple.',
        'Je calcule les deux expressions avec ce nombre.',
        'Si les résultats diffèrent, j’ai un contre-exemple : l’affirmation n’est pas vraie.',
      ],
      trap: 'Croire qu’un exemple qui marche prouve l’affirmation : avec 2, $x^2 + 10$ et $7x$ donnent 14 tous les deux.',
      exam: {
        ask: 'Montre que l’affirmation « pour tout nombre $x$, $3x = x + 4$ » n’est pas vraie.',
        answer: [
          'Pour $x = 0$ : $3x = 0$ et $x + 4 = 4$.',
          'Les résultats diffèrent : $x = 0$ est un contre-exemple, l’affirmation n’est pas vraie.',
        ],
      },
      short: 'un nombre qui contredit suffit',
      lab: { kind: 'contre-exemple' },
    },
    entiers: {
      icon: '🎭',
      title: 'Prouver une propriété des entiers',
      idea: 'Pour prouver une propriété de TOUS les entiers, on les écrit avec une lettre : trois entiers consécutifs sont $n$, $n + 1$ et $n + 2$. On réduit, puis on écrit le résultat sous une forme qui montre la propriété.',
      formula: 'n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)',
      method: [
        'J’écris les entiers avec une seule lettre.',
        'Je réduis l’expression.',
        'Je l’écris sous une forme qui montre la propriété : $3 \\times$ un entier pour un multiple de 3, $2n + 1$ pour un nombre impair.',
      ],
      trap: 'Écrire trois entiers consécutifs avec trois lettres $n$, $m$, $p$ : rien ne dit alors qu’ils se suivent.',
      exam: {
        ask: 'Montre que la somme de deux entiers consécutifs est impaire.',
        answer: [
          'Les deux entiers sont $n$ et $n + 1$.',
          '$n + (n + 1) = 2n + 1$ : un nombre pair plus 1, donc impair.',
        ],
      },
      short: 'une seule lettre pour tous les entiers',
      lab: { kind: 'entiers' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    bracket: { name: 'La parenthèse oubliée' },
    order: { name: 'L’ordre des étapes' },
    distrib: { name: 'Un produit oublié en développant' },
    example: { name: 'Un exemple pris pour une preuve' },
    sign: { name: 'Une carte ou un signe perdu' },
    letter: { name: 'Des lettres différentes pour des entiers liés' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, puis le tri des calculs, puis le tour d’Inès du début.',
    questions: [
      {
        key: 'machine',
        q: 'Choisir $x$, ajouter 4, multiplier le résultat par 3 :',
        right: '$3(x + 4)$',
        wrong: [
          ['$3x + 4$', 'Le 4 est ajouté avant : il est multiplié aussi.'],
          ['$x + 12$', 'Le nombre choisi est multiplié aussi.'],
        ],
      },
      {
        key: 'preuve',
        q: '$(x + 1)(x + 6) =$',
        right: '$x^2 + 7x + 6$',
        wrong: [
          ['$x^2 + 6$', 'Il manque les deux produits en x.'],
          ['$x^2 + 7x + 7$', '1 et 6 se multiplient dans le dernier produit.'],
        ],
      },
      {
        key: 'preuve',
        q: 'Deux programmes donnent tous les deux 20 avec 2, et 35 avec 3. Alors…',
        right: 'on ne sait pas encore : il faut développer',
        wrong: [
          ['ils sont toujours égaux', 'Deux essais ne couvrent pas tous les nombres.'],
          ['ils sont toujours différents', 'Rien ne le montre : ils ont donné les mêmes résultats.'],
        ],
      },
      {
        key: 'contre-exemple',
        q: 'Pour réfuter « $x^2 = 2x$ pour tout nombre $x$ », on peut prendre…',
        right: '$x = 1$',
        wrong: [
          ['$x = 2$', 'Avec 2, les deux donnent 4 : ce n’est pas un contre-exemple.'],
          ['$x = 0$', 'Avec 0, les deux donnent 0 : ce n’est pas un contre-exemple.'],
        ],
      },
      {
        key: 'entiers',
        q: 'La somme de $n$, $n + 1$ et $n + 2$ s’écrit…',
        right: '$3(n + 1)$',
        wrong: [
          ['$3n + 2$', 'Les cartes en plus sont 1 et 2 : compte-les toutes.'],
          ['$3n$', 'Les deux sièges suivants ont des cartes en plus.'],
        ],
      },
    ],
    // four calculations: a line, its verdict — each choice a reason (never a bare verdict)
    sort: [
      {
        key: 'machine',
        text: '🎩 Sam traduit « ajouter 2, puis multiplier le résultat par 5 » par $5x + 2$. Il…',
        choices: [
          r('se trompe : le 2 ajouté avant est multiplié aussi'),
          w('a raison', 'Le programme multiplie le résultat de l’addition, pas le nombre seul.', 'bracket'),
        ],
      },
      {
        key: 'preuve',
        text: '🪢 Nina essaie 1, 2 et 3 : ses deux programmes donnent les mêmes résultats. Elle dit que c’est prouvé. Elle…',
        choices: [
          r('se trompe : trois essais ne prouvent rien'),
          w('a raison', 'Trois nombres ne sont pas tous les nombres.', 'example'),
        ],
      },
      {
        key: 'contre-exemple',
        text: '🎟️ Tom affirme « $x^2 > x$ pour tout nombre ». Hugo répond : « Non : regarde $x = 1$. » Hugo…',
        choices: [
          r('a raison : un seul contre-exemple suffit'),
          w('se trompe : il en faut plusieurs', 'Un seul nombre qui contredit suffit à réfuter.', 'example'),
        ],
      },
      {
        key: 'entiers',
        text: '🎭 Inès écrit trois entiers consécutifs $n$, $m$ et $p$. Elle…',
        choices: [
          r('se trompe : avec une seule lettre, ils se suivent'),
          w('a raison', 'Avec trois lettres, rien ne dit que les entiers se suivent.', 'letter'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice) ──
  talk: {
    coulisses: {
      hello:
        'Nous voici dans les coulisses. Une spectatrice a écrit un nombre secret et l’a glissé dans cette enveloppe. Personne ne le connaît : on l’appelle x.',
      goalAdd: 'Suivre le programme',
      goalRead: 'Écrire chaque étape',
      trick:
        'Le premier tour d’Inès : choisis un nombre, ajoute 5, multiplie le résultat par 2, enlève 10, divise par 2.',
      add: 'Ajoute 5 : pose cinq cartes sur le plateau.',
      addQ: 'Pose 5 cartes sur le plateau, puis « C’est fait ».',
      addHow: 'Glisse une carte du paquet sur le plateau.',
      doneBtn: 'C’est fait ✓',
      addNo: (n) => `Ton plateau porte ${n} carte${n > 1 ? 's' : ''}. Le programme dit d’en ajouter 5.`,
      exprQ: 'Que montre la table ?',
      times: 'Multiplie le résultat par 2. Le résultat, c’est tout ce qui est sur le plateau.',
      timesQ: 'Copie ce qu’il faut sur la place libre.',
      timesHow: 'Glisse le plateau par sa poignée, ou seulement l’enveloppe.',
      timesEnv:
        'Tu as copié l’enveloppe seule : ta table montre $2x + 5$. Le programme multiplie LE RÉSULTAT, les 5 cartes comprises.',
      take: 'Enlève 10 : remets dix cartes dans le paquet.',
      takeQ: 'Remets les cartes dans le paquet.',
      takeHow: 'Glisse un éventail de cartes sur le paquet.',
      split: 'Divise par 2 : la table forme deux parts égales. Inès en garde une dans son chapeau.',
      splitQ: 'Donne une des deux parts à Inès.',
      splitHow: 'Glisse un plateau dans le chapeau.',
      open: 'Inès ouvre l’enveloppe : 7. Avec 7, on obtient 12, puis 24, puis 14, puis 7. Elle retrouve le nombre, quel qu’il soit.',
      stepOk: 'Oui, c’est bien ça.',
      dire: 'Alors, comment traduit-on un programme de calcul ?',
      direQ: 'Pour traduire un programme…',
      named: 'Oui ! Chaque étape agit sur tout le résultat : une parenthèse le garde ensemble.',
      predict: 'Inès a d’autres tours. Choisis l’expression de chacun.',
      predOk: 'Oui, bien traduit.',
      tryIt: 'Tom essaie un tour avec le nombre 2.',
      tryQ: 'Choisir un nombre ; lui ajouter 3 ; multiplier le résultat par 4. Avec 2, quel résultat ?',
      trySmall: 'tape le nombre',
      tryNo: (v) => `${num(v)} ? Le programme multiplie tout le résultat de l’addition.`,
      tryOk: 'Oui : $(2 + 3) \\times 4 = 20$. Avec $x$ : $4(x + 3)$.',
      copy: 'Dernière étape des coulisses : un programme, comme au brevet.',
    },
    repetition: {
      hello:
        'Sur scène, Inès répète. Deux amis ont écrit deux versions de son tour. Programme A : ajoute 2, puis multiplie le résultat par le nombre choisi augmenté de 3. Programme B : élève le nombre au carré, ajoute 5 fois le nombre, puis ajoute 6.',
      goalTry: 'Essayer deux nombres',
      goalTie: 'Nouer les cordes',
      goalSort: 'Ranger les cartes',
      try: 'Essaie d’abord : choisis un nombre, les deux tableaux le calculent.',
      tryQ: 'Tape un nombre entier entre −9 et 9.',
      trySmall: 'les deux programmes le calculent',
      tryNo: (v) => `${num(v)} ? Choisis un nombre entier entre −9 et 9.`,
      tryOther: 'Les deux tableaux affichent le même résultat. Essaie un autre nombre.',
      trySame: (v) => `Tu as déjà essayé ${num(v)}. Choisis un autre nombre.`,
      enough:
        'Encore le même résultat. Inès : « Deux essais ne prouvent rien : le public peut choisir n’importe quel nombre. Mes cordes, elles, prouvent pour tous. »',
      tie: 'Noue une corde de chaque terme de la première parenthèse à chaque terme de la seconde.',
      tieQ: 'Noue les quatre cordes.',
      tieHow: 'Glisse le nœud bleu d’un terme de gauche sur un terme de droite.',
      tieTwice: 'Cette corde est déjà nouée : choisis l’autre terme de droite.',
      tieOk: 'Les quatre cordes sont nouées : chacune a fait tomber son produit.',
      sort: 'Range chaque carte dans sa pile : les x carrés, les x, les nombres.',
      sortQ: 'Range les quatre cartes.',
      sortHow: 'Glisse une carte dans un panier.',
      sortNo: 'Cette carte n’est pas de la famille de ce panier.',
      sumQ: '$3x$ et $2x$ sont dans la même pile. Combien de x en tout ? Tape le nombre.',
      sumSmall: 'réduis la pile des x',
      sumNo: (v) => `${num(v)}x ? On ajoute les x de la pile, on ne les multiplie pas.`,
      proved:
        'Oui : $(x + 2)(x + 3) = x^2 + 5x + 6$, exactement le programme B. Les deux programmes sont égaux pour tous les nombres.',
      dire: 'Alors, comment prouve-t-on que deux programmes donnent toujours le même résultat ?',
      direQ: 'Pour le prouver…',
      named: 'Oui ! On développe, on réduit, on compare : la preuve vaut pour tous les nombres.',
      predict: 'D’autres versions arrivent. Annonce le nombre de x AVANT que les cordes ne tombent.',
      predictQ: (a, b) => `Programme A : $(${a})(${b})$. Combien de x après la réduction ?`,
      predictSmall: 'tape le nombre, avec son signe',
      predOk: (v) => `Les cordes tombent : ${num(v)}x. Bien vu !`,
      predMiss: (v) => `${num(v)}x ? Ce n’est pas ce que donnent les deux cordes des x. Une autre version arrive.`,
      tom: 'Tom, l’éclairagiste, regarde le tableau : « $(x + 2)(x + 3) = x^2 + 6$, c’est plus court ! »',
      tomQ: 'Qu’en penses-tu ?',
      tomOk: 'Oui. Il oublie deux cordes : celles qui donnent $3x$ et $2x$.',
      copy: 'Dernière étape de la répétition : prouver, comme au brevet.',
    },
    defi: {
      hello:
        'Le public arrive. Léa lance un défi à Inès : « Mon tour aussi marche toujours. Pour tout nombre x, $x^2 + 10$ et $7x$ donnent le même résultat. »',
      goalShow: 'Essayer les nombres de Léa',
      goalFind: 'Trouver un contre-exemple',
      show: 'Léa te tend la carte 2. Mets-la dans la trémie.',
      showQ: 'Glisse la carte 2 dans la trémie.',
      showHow: 'Les deux machines calculent avec le même nombre.',
      five: 'Les deux machines donnent 14. Léa : « Tu vois ! Et avec 5 ? »',
      fiveQ: 'Glisse la carte 5 dans la trémie.',
      find: 'Les deux donnent 35. Léa : « Encore ! » Trouve UN nombre où les machines ne sont pas d’accord.',
      findQ: 'Glisse une carte dans la trémie.',
      findHow: 'Cherche un nombre qui sépare les deux machines.',
      agree: (v, res) =>
        `Avec ${v}, les deux machines donnent ${res} : cela ne prouve rien. Cherche un nombre qui les sépare.`,
      found: 'Un seul nombre suffit : c’est un contre-exemple. Le tour de Léa ne marche pas toujours.',
      dire: 'Alors, que faut-il pour réfuter une affirmation « pour tout nombre » ?',
      direQ: 'Pour la réfuter…',
      named: 'Oui ! Un contre-exemple suffit. Des exemples qui marchent ne prouvent rien.',
      proofQ: 'Léa avait trouvé 2 et 5. Avait-elle prouvé son tour ?',
      proofOk: 'Oui : deux exemples ne couvrent pas tous les nombres.',
      tom: 'Tom monte sur scène : « Moi, je dis que $2x$ et $x + 7$, c’est pareil. »',
      tomQ: 'Réfute Tom avec une carte.',
      tomHow: 'Glisse une carte dans la trémie.',
      tomOk: 'Réfuté : un nombre a suffi.',
      nina: 'Nina affirme : « Pour tout nombre x, $2(x + 3)$ et $2x + 6$ donnent le même résultat. » Aucune carte ne sépare ses machines.',
      ninaQ: 'Pour être sûr qu’elle a raison, on…',
      ninaOk: 'Oui : $2(x + 3) = 2x + 6$ en développant. Une preuve, pas un essai.',
      copy: 'Dernière étape du défi : réfuter, comme au brevet.',
    },
    final: {
      hello:
        'Le grand final ! Dans une rangée, les sièges sont numérotés à la suite. Trois spectateurs voisins additionnent leurs numéros, et Inès annonce aussitôt un multiple de 3, et le siège du milieu.',
      goalShare: 'Faire trois piles identiques',
      goalRead: 'Lire la somme',
      share:
        'Le premier siège porte le numéro $n$ : une enveloppe. Le suivant, $n + 1$ : une enveloppe et une carte. Puis $n + 2$. Fais trois piles identiques.',
      shareQ: 'Déplace des cartes pour que les trois sièges portent la même chose.',
      shareHow: 'Glisse une carte d’un siège sur un autre.',
      shareOk: 'Trois piles identiques : une enveloppe et une carte sur chaque siège.',
      timesQ: 'La somme, c’est combien de fois $n + 1$ ? Tape le nombre.',
      timesSmall: 'compte les piles',
      timesNo: (v) => `${num(v)} fois ? Compte les sièges qui portent $n + 1$.`,
      read: 'Oui : $3(n + 1)$. Toujours un multiple de 3. Divisée par 3, la somme donne $n + 1$ : le siège du milieu.',
      dire: 'Alors, comment prouve-t-on une propriété de tous les entiers ?',
      direQ: 'Pour la prouver…',
      named: 'Oui ! Une seule lettre, une expression réduite, une forme qui montre la propriété.',
      predict: 'D’autres spectateurs se lèvent. Annonce leur somme AVANT Inès.',
      predictQ: (a) => `Les sièges ${a}, ${a + 1} et ${a + 2} : quelle somme ?`,
      predictSmall: 'tape le nombre',
      predOk: (v) => `Inès confirme : ${num(v)}. Bien vu !`,
      predMiss: (v) => `${num(v)} ? Ce n’est pas trois fois le siège du milieu. D’autres spectateurs se lèvent.`,
      middle: 'Inès a une autre idée : appeler $n$ le siège du MILIEU. Ses voisins sont $n - 1$ et $n + 1$.',
      middleQ: 'Annule la carte en moins avec la carte en plus.',
      middleHow: 'Glisse la carte +1 sur la carte rouge −1.',
      middleSumQ: 'Que vaut maintenant la somme ?',
      middleOk:
        'Oui : la carte en plus et la carte en moins s’annulent, il reste $3n$. Bien choisir la lettre raccourcit la preuve.',
      pair: 'Deux voisins seulement, $n$ et $n + 1$ : deux enveloppes et une carte.',
      pairQ: 'Leur somme est toujours…',
      pairOk: 'Oui : $2n + 1$, un nombre pair plus 1. La somme est toujours impaire.',
      copy: 'Dernière étape du final : prouver avec une lettre, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
