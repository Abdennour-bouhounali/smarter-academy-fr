/**
 * « Le tournoi de judo » — the STORY of `difference-de-deux-carres` in its flat world `judo-tournament` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_DIFFERENCE_DE_DEUX_CARRES.md.
 * Saturday, the collège's judo club hosts a tournament: Zéro helps Mme Marchand, the coach, lay the tatamis. A tatami
 * is made of MATS of 1 m by 1 m, so an area in m² is a number of mats, and a strip of mats is moved by hand; a side
 * measures x metres (the club has not chosen the size yet). The opening question — the square tatami of side x
 * becomes a rectangle 3 m longer and 3 m narrower; Hugo says it takes as many mats: is he right? (no: 9 fewer) — is
 * proved at the end as a brevet copy.
 * THREE places, four learning points:
 *   A « Le tatami »        (P1) the strip of 3 changes side: it sticks out by a square of 9 — (x + 3)(x − 3) = x² − 9;
 *   B « L’échauffement »   (P2, P3) a zone known by its area x² − 16: the corner square's side found by dragging its
 *                           corner, the mats laid again as one rectangle — x² − 16 = (x + 4)(x − 4); then 4x² − 49;
 *   C « La finale »        (P4, beyond the programme) the square grown by 3: two strips and a corner; shrunk by 3: two
 *                           films that overlap on a corner.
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
// place A: the strip of b metres that changes side
export const SWAP = { b: 3 };
// place B: the warm-up zone x² − c², its first-aid post of side c; the post's side when he arrives
export const ZONE = { c: 4, start: 2 };
// place B: the big zone (kx)² − c²
export const BIG = { k: 2, c: 7 };
// place C: the final's tatami grows by b, the children's shrinks by b
export const GROW = { b: 3 };

const STORY0 = {
  title: 'Le tournoi de judo',
  subtitle: 'Un samedi au gymnase',
  lead: '🥋 Le tournoi de judo',
  hello:
    'Samedi, le club de judo du collège reçoit un tournoi. J’aide Mme Marchand, l’entraîneuse, à poser les tatamis. Chaque tapis mesure 1 mètre sur 1 mètre, et un côté de tatami mesure x mètres : le club n’a pas encore choisi x.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Le tatami carré, de côté $x$ mètres, gêne le jury. Mme Marchand le remplace par un rectangle plus long de 3 mètres et moins large de 3 mètres. Hugo dit : « Il faut autant de tapis. » A-t-il raison ?',
    answers: [
      ['yes', 'Oui, autant de tapis'],
      ['no', 'Non, pas autant'],
      ['unsure', 'Je ne sais pas encore'],
    ],
    after: 'Réponse notée. On la vérifiera ensemble à la fin. En route pour le gymnase !',
    right: 'no',
    key: 'somme-difference',
    closeSay: 'Dernière étape : les tapis de Hugo, comme au brevet. Tu as maintenant tout pour conclure.',
    problem: {
      ask: 'Un tatami carré de côté $x$ m est remplacé par un rectangle de $x + 3$ m sur $x - 3$ m. Chaque tapis mesure 1 m². 1) Développer et réduire l’aire $(x + 3)(x - 3)$. 2) Calculer les deux aires pour $x = 8$. 3) Hugo dit qu’il faut autant de tapis : a-t-il raison ?',
      lines: [
        '$(x + 3)(x - 3) = x^2$ [[− 3x|+ 3x]] $+ 3x$ [[− 9|+ 9]]',
        'Les termes en $x$ [[s’annulent|s’ajoutent]] : l’aire du rectangle est $x^2 -$ [[9]].',
        'Pour $x = 8$ : le carré mesure [[64]] m² et le rectangle [[55]] m².',
        'Hugo [[se trompe|a raison]] : le rectangle demande [[9]] tapis de moins.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro:
      'Avant d’entrer au gymnase, on vérifie ce que tu sais déjà : les carrés, réduire, développer. On commence doucement.',
    topics: {
      carres: {
        name: 'Les carrés et les racines carrées',
        path: `${BASE}/3e/nombres_calculs/puissances-et-racines/racine-carree-en-probleme`,
      },
      reduire: { name: 'Réduire une expression', path: `${BASE}/5e/nombres_calculs/calcul-litteral-5e` },
      relatifs: { name: 'Calculer avec les nombres relatifs', path: `${BASE}/4e/nombres_calculs/nombres-relatifs-4e` },
      double: {
        name: 'Développer un produit de deux sommes',
        path: `${BASE}/3e/nombres_calculs/developper-et-factoriser/double-distributivite`,
      },
    },
    questions: [
      {
        topic: 'carres',
        q: '$7^2 =$',
        right: '$49$',
        wrong: [
          ['$14$', '14, c’est $7 \\times 2$ : un carré multiplie le nombre par lui-même.'],
          ['$9$', '9, c’est $7 + 2$ : un carré multiplie le nombre par lui-même.'],
        ],
      },
      {
        topic: 'reduire',
        q: '$-3x + 3x =$',
        right: '$0$',
        wrong: [
          ['$6x$', 'Les deux termes ont des signes contraires : ils ne s’ajoutent pas.'],
          ['$-6x$', 'Un seul des deux termes est négatif.'],
        ],
      },
      {
        topic: 'relatifs',
        q: '$3 \\times (-3) =$',
        right: '$-9$',
        wrong: [
          ['$9$', 'Un positif fois un négatif : le produit est négatif.'],
          ['$0$', '0, c’est $3 + (-3)$ : ici on multiplie.'],
        ],
      },
      {
        topic: 'carres',
        q: 'Quel nombre positif a pour carré 36 ?',
        right: '$6$',
        wrong: [
          ['$18$', '18, c’est la moitié de 36 : son carré est bien plus grand.'],
          ['$9$', 'Le carré de 9 dépasse 36.'],
        ],
      },
      {
        topic: 'carres',
        q: '$(2x)^2 =$',
        right: '$4x^2$',
        wrong: [
          ['$2x^2$', 'Le 2 est dans la parenthèse : il est multiplié par lui-même, lui aussi.'],
          ['$4x$', 'x fois x ne donne pas x, sauf pour quelques valeurs.'],
        ],
      },
      {
        topic: 'double',
        q: '$(x + 2)(x + 5) =$',
        right: '$x^2 + 7x + 10$',
        wrong: [
          ['$x^2 + 10$', 'Il manque les deux produits en x.'],
          ['$x^2 + 7x + 7$', '2 et 5 se multiplient dans le dernier produit.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module(s) it completes ──
  places: [
    {
      id: 'tatami',
      name: 'Le tatami',
      icon: '🥋',
      key: 'somme-difference',
      module: 1,
      set: {
        swap: SWAP,
        area: [
          r('$x^2 - 9$'),
          w('$x^2 - 6$', 'Le carré parti sur le chariot mesure 3 sur 3 : il ne compte pas 6 tapis.', 'double'),
          w('$x^2 + 9$', 'Le carré est parti sur le chariot : il ne s’ajoute pas au tatami.', 'sign'),
        ],
        dire: [
          r('$a^2 - b^2$ : le carré du premier moins le carré du second'),
          w('$a^2 + b^2$', 'Le petit carré quitte le tatami : il ne peut pas s’ajouter.', 'sign'),
          w('$a^2 - 2ab - b^2$', 'La bande change seulement de côté : ce qu’un côté perd, l’autre le gagne.', 'middle'),
        ],
        // other strips: the mats that go back typed before the strip moves (a new strip after a miss)
        predict: [{ b: 5 }, { b: 4 }, { b: 6 }, { b: 2 }],
        // the big tatami of side 2x: the strip of 3 again
        big: { k: 2, b: 3 },
        hugoWhy: [
          r('Il se trompe : ce qui part est un carré de 3 sur 3'),
          w('Il a raison : 3 et 3 font 6', 'Regarde ce qui est parti sur le chariot : c’est une aire.', 'double'),
          w(
            'Il se trompe : on trouve $x^2 + 9$',
            'Le carré de tapis est parti : le tatami ne peut pas en avoir plus.',
            'sign',
          ),
        ],
        copy: {
          ask: 'Pour les benjamins, un tatami carré de côté $x$ m devient un rectangle de $x + 4$ m sur $x - 4$ m. On note $A$ son aire. 1) Développer et réduire $A = (x + 4)(x - 4)$. 2) Calculer $A$ pour $x = 10$. 3) Combien de tapis de 1 m² repartent au local ?',
          lines: [
            '$A = x^2 - 4x +$ [[4]]$x -$ [[16]]',
            'Les termes en $x$ [[s’annulent|s’ajoutent]] : $A$ est une [[différence|somme]] de deux carrés.',
            'Pour $x = 10$ : $A =$ [[84]] m².',
            'Le carré avait 100 tapis : [[16]] tapis repartent au local.',
          ],
        },
      },
    },
    {
      id: 'echauffement',
      name: 'L’échauffement',
      icon: '⛑️',
      key: 'factoriser',
      module: 2,
      set: {
        zone: ZONE,
        sides: [
          r('$x + 4$ sur $x - 4$'),
          w('$x + 16$ sur $x - 16$', '16 est l’aire du poste : son côté est bien plus court.', 'root'),
          w('$x - 4$ sur $x - 4$', 'Regarde le rectangle : ses deux côtés ne sont pas égaux.', 'sign'),
        ],
        dire: [
          r('$(a + b)(a - b)$'),
          w('$(a - b)(a - b)$', 'Ce produit est un carré : il garde un terme en $ab$.', 'sign'),
          w('$(a^2 + b^2)(a^2 - b^2)$', 'Les côtés sont $a$ et $b$, pas leurs carrés.', 'root'),
        ],
        // other zones x² − n: the post's side typed (a new zone after a miss)
        predict: [{ c: 7 }, { c: 5 }, { c: 9 }, { c: 6 }],
        big: BIG,
        trap: [
          r('Non : c’est une somme, aucun carré n’est retiré'),
          w('Oui : $(x + 4)(x + 4)$', 'Ce produit est un carré : il contient aussi des termes en x.', 'middle'),
          w('Oui : $(x + 4)(x - 4)$', 'Ce produit donne une différence : le poste serait retiré.', 'sign'),
        ],
        hugoWhy: [
          r('Il se trompe : un côté gagne 4, l’autre perd 4'),
          w('Il a raison', 'Regarde le rectangle de tapis : ses deux côtés ne sont pas égaux.', 'sign'),
          w(
            'Il se trompe : c’est $(x + 16)(x - 16)$',
            '16 est une aire : le côté du poste est le nombre dont le carré vaut 16.',
            'root',
          ),
        ],
        copy: {
          ask: 'Une zone d’échauffement est un carré de côté $x$ m dont on retire un poste de secours carré de 25 m². On note $A$ son aire. 1) Exprimer $A$ en fonction de $x$. 2) Factoriser $A$. 3) Calculer $A$ pour $x = 15$ avec la forme factorisée.',
          lines: [
            'On retire le poste du carré : $A = x^2 -$ [[25]].',
            'Le côté du poste mesure [[5]] m : $A$ est une [[différence|somme]] de deux carrés.',
            '$A = (x +$ [[5]]$)(x -$ [[5]]$)$',
            'Pour $x = 15$ : $A = 20 \\times$ [[10]] $=$ [[200]]. La zone mesure [[200]] m².',
          ],
        },
      },
    },
    {
      id: 'finale',
      name: 'La finale',
      icon: '🏆',
      key: 'carres',
      module: 3,
      set: {
        grow: GROW,
        dire: [
          r('$a^2 + 2ab + b^2$'),
          w('$a^2 + b^2$', 'Il manque les deux bandes : le tatami ne serait pas bordé.', 'middle'),
          w('$a^2 + ab + b^2$', 'Le tatami a deux bandes, une le long de chaque côté.', 'middle'),
        ],
        hugoWhy: [
          r('Il oublie les deux bandes de 5 sur x'),
          w(
            'Il a raison : le carré de x, puis le carré de 5',
            'Regarde le tatami agrandi : deux côtés du carré sont bordés.',
            'middle',
          ),
          w('Il oublie seulement le nombre 10', 'Ce qui borde les côtés, ce sont des bandes en x.', 'middle'),
        ],
        twice: [
          r('le remettre une fois : $+ 9$'),
          w('le retirer encore : $- 9$', 'Le coin est déjà retiré une fois de trop.', 'sign'),
          w('ne rien changer', 'Alors le coin resterait retiré deux fois : il ne mesure que 9 tapis.', 'sign'),
        ],
        // other squares: the number of x typed, with its sign (a new square after a miss)
        predict: [{ b: 4 }, { b: -5 }, { b: 7 }, { b: -2 }],
        copy: {
          ask: 'Pour la finale, un tatami carré de côté $x$ m est agrandi de 2 m sur deux côtés. On note $A$ sa nouvelle aire. 1) Justifier que $A = (x + 2)^2$. 2) Développer $A$. 3) Calculer $A$ pour $x = 8$, puis le nombre de tapis ajoutés.',
          lines: [
            'Le nouveau tatami est un carré : son aire est le [[carré|double]] de son côté, $A = (x + 2)^2$.',
            '$A = x^2 +$ [[4]]$x +$ [[4]]',
            'Pour $x = 8$ : $A =$ [[100]] m².',
            'Le tatami avait 64 tapis : on en ajoute [[36]].',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the pack's coach ──
  windows: {
    'somme-difference': {
      icon: '🥋',
      title: 'Le produit d’une somme par une différence',
      idea: 'Le produit de la somme de deux nombres par leur différence est égal à la différence de leurs carrés : $(a + b)(a - b) = a^2 - b^2$. Les deux termes en $ab$ s’annulent.',
      formula: '(x + 3)(x - 3) = x^2 - 3x + 3x - 9 = x^2 - 9',
      method: [
        'Je repère les deux mêmes termes, ajoutés dans une parenthèse et soustraits dans l’autre.',
        'J’écris le carré du premier terme.',
        'Je soustrais le carré du second terme.',
      ],
      trap: 'Prendre le double pour le carré : $(x + 3)(x - 3)$ n’est pas $x^2 - 6$.',
      exam: {
        ask: 'Développe $(3x + 2)(3x - 2)$.',
        answer: ['Le carré de $3x$ est $9x^2$ ; le carré de 2 est 4.', '$(3x + 2)(3x - 2) = 9x^2 - 4$.'],
      },
      short: 'le carré du premier moins le carré du second',
      lab: { kind: 'somme-difference' },
    },
    factoriser: {
      icon: '⛑️',
      title: 'Factoriser une différence de deux carrés',
      idea: 'Une différence de deux carrés se factorise : $a^2 - b^2 = (a + b)(a - b)$. On écrit d’abord chaque terme comme un carré.',
      formula: 'x^2 - 16 = x^2 - 4^2 = (x + 4)(x - 4)',
      method: [
        'Je vérifie que l’expression est une différence de deux termes.',
        'J’écris chaque terme comme un carré.',
        'J’écris le produit de la somme par la différence.',
      ],
      trap: 'Factoriser une somme : $x^2 + 16$ n’est pas une différence de deux carrés.',
      exam: {
        ask: 'Factorise $4x^2 - 49$.',
        answer: ['$4x^2 = (2x)^2$ et $49 = 7^2$.', '$4x^2 - 49 = (2x + 7)(2x - 7)$.'],
      },
      short: 'deux carrés séparés par un moins',
      lab: { kind: 'factoriser' },
    },
    carres: {
      icon: '🏆',
      title: 'Le carré d’une somme, d’une différence',
      idea: 'Pour aller plus loin : $(a + b)^2 = a^2 + 2ab + b^2$ et $(a - b)^2 = a^2 - 2ab + b^2$. Entre les deux carrés, il y a le double produit.',
      formula: '(x + 3)^2 = x^2 + 6x + 9 \\qquad (x - 3)^2 = x^2 - 6x + 9',
      method: [
        'J’écris le carré du premier terme.',
        'J’ajoute ou je soustrais le double produit des deux termes.',
        'J’ajoute le carré du second terme.',
      ],
      trap: 'Oublier le double produit : $(x + 3)^2$ n’est pas $x^2 + 9$.',
      exam: {
        ask: 'Développe $(x - 5)^2$.',
        answer: ['Le double produit est $2 \\times x \\times 5 = 10x$.', '$(x - 5)^2 = x^2 - 10x + 25$.'],
      },
      short: 'deux carrés et un double produit',
      lab: { kind: 'carres' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    double: { name: 'Le double pris pour le carré' },
    sign: { name: 'Un signe perdu : une somme à la place d’une différence' },
    root: { name: 'Un carré pris pour son côté' },
    middle: { name: 'Les termes du milieu oubliés ou gardés à tort' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, puis le tri des calculs, puis les tapis de Hugo du début.',
    questions: [
      {
        key: 'somme-difference',
        q: '$(x + 6)(x - 6) =$',
        right: '$x^2 - 36$',
        wrong: [
          ['$x^2 - 12$', '12, c’est le double de 6 : ce qui part est un carré.'],
          ['$x^2 + 36$', '$6 \\times (-6)$ est négatif.'],
        ],
      },
      {
        key: 'factoriser',
        q: '$x^2 - 81 =$',
        right: '$(x + 9)(x - 9)$',
        wrong: [
          ['$(x - 9)(x - 9)$', 'Ce produit est un carré : il garde un terme en x.'],
          ['$(x + 81)(x - 81)$', '81 est un carré : il faut le nombre dont le carré vaut 81.'],
        ],
      },
      {
        key: 'factoriser',
        q: '$9x^2 - 4 =$',
        right: '$(3x + 2)(3x - 2)$',
        wrong: [
          ['$(9x + 2)(9x - 2)$', 'Le carré de $9x$ est $81x^2$.'],
          ['$(3x + 4)(3x - 4)$', 'Le carré de 4 est 16.'],
        ],
      },
      {
        key: 'carres',
        q: '$(x + 4)^2 =$',
        right: '$x^2 + 8x + 16$',
        wrong: [
          ['$x^2 + 16$', 'Il manque les deux bandes de 4 sur x.'],
          ['$x^2 + 4x + 16$', 'Le carré a deux bandes, une le long de chaque côté.'],
        ],
      },
      {
        key: 'carres',
        q: '$(x - 2)^2 =$',
        right: '$x^2 - 4x + 4$',
        wrong: [
          ['$x^2 - 4$', '$x^2 - 4$, c’est le produit de $x + 2$ par $x - 2$.'],
          ['$x^2 - 4x - 4$', 'Le coin est retiré deux fois : il faut le remettre.'],
        ],
      },
    ],
    // four calculations: a line, its verdict — each choice a reason (never a bare verdict)
    sort: [
      {
        key: 'somme-difference',
        text: '🥋 Nina écrit : $(x + 7)(x - 7) = x^2 - 14$. Elle…',
        choices: [
          r('se trompe : ce qui part est le carré de 7'),
          w('a raison', '14 est le double de 7 : ce qui part est un carré de tapis.', 'double'),
        ],
      },
      {
        key: 'factoriser',
        text: '⛑️ Sam écrit : $x^2 - 100 = (x + 10)(x - 10)$. Il…',
        choices: [
          r('a raison : 100 est le carré de 10'),
          w(
            'se trompe : c’est $(x + 50)(x - 50)$',
            '50 est la moitié de 100, pas le nombre dont le carré vaut 100.',
            'root',
          ),
        ],
      },
      {
        key: 'factoriser',
        text: '⛑️ Inès écrit : $x^2 + 25 = (x + 5)(x - 5)$. Elle…',
        choices: [
          r('se trompe : $x^2 + 25$ est une somme'),
          w('a raison', 'Le produit de $x + 5$ par $x - 5$ retire 25 : il ne l’ajoute pas.', 'sign'),
        ],
      },
      {
        key: 'carres',
        text: '🏆 Hugo écrit : $(x + 6)^2 = x^2 + 36$. Il…',
        choices: [
          r('se trompe : il manque $12x$'),
          w('a raison', 'Un carré agrandi de 6 gagne aussi deux bandes de 6 sur x.', 'middle'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice) ──
  talk: {
    tatami: {
      hello:
        'Voici le tatami carré : x mètres de côté. Il gêne la table du jury. Mme Marchand veut le raccourcir de 3 mètres à droite et l’allonger de 3 mètres en bas.',
      goalMove: 'Changer la bande de côté',
      goalBack: 'Renvoyer ce qui dépasse',
      goalRead: 'Lire le nouveau tatami',
      move: 'La bande de droite mesure 3 mètres de large. Emporte-la sous le tatami.',
      moveQ: 'Porte la bande de 3 sous le tatami.',
      moveHow: 'Glisse la bande bleue vers le bas : elle se couche.',
      over: 'La bande s’est couchée sous le tatami. Elle est trop longue : un carré dépasse à droite.',
      backQ: 'Renvoie le carré qui dépasse sur le chariot.',
      backHow: 'Glisse le carré rouge sur le chariot.',
      backOk: 'Le rectangle est prêt : $x + 3$ de long, $x - 3$ de large.',
      countQ: 'Combien de tapis sont repartis sur le chariot ? Tape le nombre.',
      countSmall: 'le carré mesure 3 sur 3',
      countNo: (v) => `${num(v)} tapis ? Regarde le chariot : le carré a 3 rangées de 3 tapis.`,
      areaQ: 'Le tatami carré comptait $x^2$ tapis. Et le rectangle ?',
      readOk:
        'Oui : $(x + 3)(x - 3) = x^2 - 9$. La bande n’a fait que changer de côté ; seul le carré de 9 tapis est parti.',
      dire: 'Alors, que vaut le produit d’une somme par une différence ?',
      direQ: '$(a + b)(a - b) =$',
      named: 'Oui ! Le carré du premier, moins le carré du second. Les deux bandes se compensent.',
      predict: 'D’autres tatamis changent de forme. Annonce les tapis qui repartent AVANT que la bande ne bouge.',
      predictQ: (b) => `Le tatami devient $(x + ${b})(x - ${b})$. Combien de tapis repartent ?`,
      predictSmall: 'tape le nombre',
      predOk: (v) => `La bande bouge : ${num(v)} tapis repartent. Bien vu !`,
      predMiss: (v) => `${num(v)} tapis ? Ce n’est pas ce qui dépasse. Un autre tatami arrive.`,
      big: 'Le grand tatami des adultes mesure $2x$ de côté. Même changement : une bande de 3 passe de la droite vers le bas.',
      bigQ: 'Le grand carré de côté $2x$, combien de carrés $x^2$ contient-il ?',
      bigSmall: 'compte les carrés de côté x',
      bigNo: (v) => `${num(v)} ? Compte sur le tatami les carrés de côté x.`,
      bigOk: 'Oui : $(2x + 3)(2x - 3) = 4x^2 - 9$. Le carré de $2x$, moins le carré de 3.',
      hugo: 'Hugo, de l’équipe des minimes, regarde le chariot : « $(x + 3)(x - 3) = x^2 - 6$, non ? »',
      hugoQ: 'Qu’en penses-tu ?',
      hugoOk: 'Oui. Ce qui part est un carré de 3 sur 3 : 9 tapis, pas 6.',
      copy: 'Dernière étape du tatami : développer, comme au brevet.',
    },
    echauffement: {
      hello:
        'Voici la zone d’échauffement : un carré de côté x, avec le poste de secours dans un coin. Sur la feuille de Mme Marchand : aire de la zone, $x^2 - 16$.',
      goalPost: 'Régler le poste',
      goalRect: 'Lire le rectangle',
      post: 'Le poste de secours est un carré de 16 mètres carrés. Règle son côté.',
      postQ: 'Tire le coin du poste jusqu’à ce qu’il occupe 16 m².',
      postHow: 'Glisse le rond bleu : le poste grandit mètre par mètre.',
      postBtn: 'C’est réglé ✓',
      postNo: (c) => `Ton poste mesure ${c} sur ${c} : il occupe ${c * c} m². La feuille en demande 16.`,
      postOk: 'Oui : 4 sur 4, cela fait 16. La zone, c’est $x^2 - 4^2$.',
      rebuild: 'Mme Marchand veut un seul rectangle. Les tapis du haut, à droite, passent sous la zone.',
      sidesQ: 'La zone est devenue un rectangle. Quels sont ses côtés ?',
      rectOk: 'Oui : $x^2 - 16 = (x + 4)(x - 4)$. La même aire, écrite comme un produit : c’est factoriser.',
      dire: 'Alors, comment factorise-t-on une différence de deux carrés ?',
      direQ: '$a^2 - b^2 =$',
      named: 'Oui ! La somme des deux nombres, fois leur différence.',
      predict: 'D’autres zones attendent. Annonce le côté du poste AVANT de le régler.',
      predictQ: (n) => `Une zone mesure $x^2 - ${n}$. Quel est le côté de son poste ?`,
      predictSmall: 'tape le nombre',
      predOk: (c) => `Oui : $x^2 - ${c * c} = (x + ${c})(x - ${c})$. Bien vu !`,
      predMiss: (v, n) =>
        `${num(v)} ? Un poste de ${num(v)} sur ${num(v)} n’occupe pas ${n} m². Une autre zone arrive.`,
      big: 'La grande zone des adultes : son aire est $4x^2 - 49$. Cette fois, règle d’abord le grand carré.',
      bigQ: 'Tire le coin du grand carré jusqu’à ce qu’il contienne $4x^2$.',
      bigHow: 'Glisse le rond bleu : le côté grandit de x en x.',
      bigNo: (k) =>
        `Ton carré de côté ${k === 1 ? 'x' : `${k}x`} contient ${k * k} carré${k > 1 ? 's' : ''} $x^2$. La feuille en demande 4.`,
      bigOk: 'Oui : $4x^2$, c’est le carré de $2x$.',
      rootQ: 'Et le poste de 49 m² : quel est son côté ?',
      rootSmall: 'tape le nombre',
      rootNo: (v) => `${num(v)} ? Un poste de ${num(v)} sur ${num(v)} n’occupe pas 49 m².`,
      bigDone:
        'Oui : $4x^2 - 49 = (2x + 7)(2x - 7)$. Chaque terme écrit comme un carré, puis la somme fois la différence.',
      trap: 'Mme Marchand lit une autre feuille : $x^2 + 16$. Un carré de côté x, et un carré de 16 en plus.',
      trapQ: 'Peut-on factoriser $x^2 + 16$ de la même façon ?',
      trapOk: 'Oui. Rien n’est retiré : ce n’est pas une différence. La règle ne s’applique pas.',
      hugo: 'Hugo factorise la première feuille : « $x^2 - 16 = (x - 4)(x - 4)$. »',
      hugoQ: 'Qu’en penses-tu ?',
      hugoOk: 'Oui. Le rectangle a un côté de $x + 4$ et un côté de $x - 4$.',
      copy: 'Dernière étape de l’échauffement : factoriser, comme au brevet.',
    },
    finale: {
      hello:
        'Pour la finale, le tatami carré de côté x doit grandir de 3 mètres sur deux côtés, et rester un carré. Les tapis sont sur le râtelier.',
      goalBuild: 'Construire le grand carré',
      goalRead: 'Lire le grand carré',
      goalCut: 'Raccourcir le tatami des enfants',
      build: 'Construis le carré de côté $x + 3$ avec les pièces du râtelier.',
      buildQ: 'Pose les pièces autour du tatami, puis « C’est construit ».',
      buildHow: 'Glisse une bande ou le coin dans le contour en pointillés.',
      buildBtn: 'C’est construit ✓',
      buildNone: 'Rien n’est posé : glisse une pièce du râtelier dans le contour.',
      buildNoCorner: 'Ton tatami a un trou dans le coin : ce n’est pas encore un carré.',
      buildNoStrip: 'Un côté de ton tatami n’est pas bordé : ce n’est pas encore un carré.',
      buildOk: 'Le carré est complet : le tatami de départ, deux bandes et un coin.',
      a1Q: 'Combien de x dans les deux bandes ensemble ? Tape le nombre.',
      a1Small: 'chaque bande mesure 3 sur x',
      a1No: (v) => `${num(v)}x ? Chaque bande mesure 3 sur x, et ton tatami en a deux.`,
      a0Q: 'Et le coin, combien de tapis ? Tape le nombre.',
      a0Small: 'le coin mesure 3 sur 3',
      a0No: (v) => `${num(v)} tapis ? Le coin a 3 rangées de 3 tapis.`,
      readOk: 'Oui : $(x + 3)^2 = x^2 + 6x + 9$. Le carré de x, deux bandes de $3x$, le carré de 3.',
      dire: 'Alors, que vaut le carré d’une somme ?',
      direQ: '$(a + b)^2 =$',
      named: 'Oui ! Les deux carrés, et entre eux le double produit : les deux bandes.',
      hugo: 'Hugo calcule un autre tatami : « $(x + 5)^2 = x^2 + 25$, c’est simple ! »',
      hugoQ: 'Qu’en penses-tu ?',
      hugoOk: 'Oui. Il oublie les deux bandes : $(x + 5)^2 = x^2 + 10x + 25$.',
      cut: 'Le tatami des enfants, lui, doit raccourcir de 3 mètres sur deux côtés. Marque ce qui part avec les films rouges.',
      cutQ: 'Pose un film rouge sur chaque bande qui part.',
      cutHow: 'Glisse un film du râtelier sur le bord droit, puis sur le bord du bas.',
      cutOk: 'Les deux films se chevauchent dans le coin : ce coin de 9 tapis est retiré deux fois.',
      cutA1Q: 'Chaque film couvre 3 sur x. Combien de x les deux films retirent-ils ?',
      cutA1Small: 'tape le nombre',
      cutA1No: (v) => `${num(v)}x ? Chaque film couvre 3 sur x, et il y en a deux.`,
      twiceQ: 'On a retiré $6x$, mais le coin est parti deux fois. Il faut…',
      cutDone: 'Oui : $(x - 3)^2 = x^2 - 6x + 9$. On retire les deux bandes, puis on remet le coin compté deux fois.',
      predict: 'D’autres carrés arrivent. Annonce le nombre de x, avec son signe.',
      predictQ: (label) => `Un tatami mesure $${label}$. Combien de x dans son développement ?`,
      predictSmall: 'tape le nombre, avec son signe',
      predOk: (v) => `Oui : ${num(v)}x, le double produit. Bien vu !`,
      predMiss: (v) => `${num(v)}x ? Compte les deux bandes, avec leur signe. Un autre carré arrive.`,
      copy: 'Dernière étape de la finale : développer un carré, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
