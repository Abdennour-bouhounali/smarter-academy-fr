/**
 * « Le food-truck de Léa » — the STORY of `notion-de-fonction` in its flat world `food-truck` (kit2d): everything the
 * engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_NOTION_DE_FONCTION.md. A Friday evening on the town's
 * square: Zéro helps his friend Léa in her family's food-truck — 4 € a wrap, 3 € for the delivery (once). The till is a
 * FUNCTION: a number of wraps goes in, ONE price comes out (g(x) = 4x + 3). The opening question — the football team
 * orders 9 wraps, their kitty holds 40 €: enough? (g(9) = 39: yes) — is proved at the end as a brevet copy.
 * THREE places, one learning point each (GAME_WORLD.md §0 A4, A4bis):
 *   A « Le comptoir »           the IMAGE (P2): he builds the till's PROGRAMME with copies of the board's steps, sends
 *                               the customers' tickets through it, then announces prices before the till runs;
 *   B « L’écran des commandes » the NOTATION (P1): he carries a receipt's two numbers into g(☐) = ☐ and g : ☐ ⟼ ☐;
 *   C « Le ticket perdu »       the WORDS (P3): he carries a lost ticket to the customer whose order it is, lays the
 *                               tags « l’image » and « un antécédent », and finds the TWO cards a squares machine sends
 *                               to 9.
 * Every number is computed again by `story.test.js`. Rules: a wrong answer is told by HIS value, never followed by the
 * right one; no clock; choices dealt anew. French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** French punctuation outside the formulas. PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/(\d) €/g, '$1 €')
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

/** The numbers of the story, re-computed by `story.test.js`. */
export const TILL = { a: 4, b: 3 }; // Léa's till: g(x) = 4x + 3 (4 € a wrap, 3 € of delivery, once)
export const g = (x) => TILL.a * x + TILL.b;
export const HOOK = { wraps: 9, kitty: 40 }; // g(9) = 39 ≤ 40
export const CREPES = { a: 2, b: 5, x: 6 }; // Max's crêpes: 2x + 5, for 6 crêpes
export const SQUARES = { cards: [-3, 1, 3, 9], target: 9 }; // Noé's machine k(x) = x²

const STORY0 = {
  title: 'Le food-truck de Léa',
  subtitle: 'Un vendredi soir sur la place',
  lead: '🌯 Le food-truck',
  hello:
    'Vendredi soir ! Mon amie Léa tient le food-truck de sa famille sur la place, et ce soir je l’aide. Un wrap coûte 4 €, la livraison 3 €, une seule fois par commande.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'L’équipe de foot commande 9 wraps, livrés au stade. Dans leur cagnotte, il y a 40 €. Chez Léa : 4 € le wrap, plus 3 € de livraison pour toute la commande. La cagnotte suffit ?',
    answers: [
      ['yes', 'Oui, 40 € suffisent'],
      ['no', 'Non, il manque de l’argent'],
      ['unsure', 'Je ne sais pas encore'],
    ],
    after: 'Réponse notée. On la vérifiera ensemble à la fin. En route pour la place !',
    right: 'yes',
    key: 'mots',
    closeSay: 'Dernière étape : la commande de l’équipe de foot, comme au brevet. Tu as maintenant tout pour le prouver.',
    problem: {
      ask: 'Chez Léa, le prix d’une commande de $x$ wraps livrés est $g(x) = 4x + 3$, en euros. L’équipe de foot commande 9 wraps et dispose de 40 €. 1) Calcule l’image de 9 par $g$. 2) Complète la phrase avec le bon mot. 3) La cagnotte suffit-elle ?',
      lines: [
        `$g(${HOOK.wraps}) = 4 \\times ${HOOK.wraps} + 3 =$ [[${g(HOOK.wraps)}]] €.`,
        `$${g(HOOK.wraps)}$ est [[l’image|un antécédent]] de $${HOOK.wraps}$ par la fonction $g$.`,
        `La cagnotte de ${HOOK.kitty} € [[suffit|ne suffit pas]].`,
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro:
      'Avant d’ouvrir le food-truck, on vérifie ce que tu sais déjà : les priorités de calcul, une lettre remplacée par un nombre, une formule. On commence doucement.',
    topics: {
      priorites: { name: 'Les priorités de calcul', path: '/courses/college/5e/nombres_calculs/operations-5e' },
      lettre: {
        name: 'Remplacer une lettre par un nombre',
        path: '/courses/college/5e/nombres_calculs/calcul-litteral-5e',
      },
      formule: {
        name: 'Une formule qui dépend d’une grandeur',
        path: '/courses/college/4e/proportionnalite_fonctions/fonctions-4e',
      },
    },
    questions: [
      {
        topic: 'priorites',
        q: '$2 + 3 \\times 4$ vaut…',
        right: '$14$',
        wrong: [
          ['$20$', '20, c’est $(2 + 3) \\times 4$ : la multiplication se fait avant l’addition.'],
          ['$9$', '9, c’est $2 + 3 + 4$ : le signe $\\times$ est une multiplication.'],
        ],
      },
      {
        topic: 'lettre',
        q: 'Avec $x = 5$, $3x$ vaut…',
        right: '$15$',
        wrong: [
          ['$35$', '35, ce sont les deux chiffres côte à côte : $3x$ veut dire $3 \\times x$.'],
          ['$8$', '8, c’est $3 + 5$ : $3x$ est un produit.'],
        ],
      },
      {
        topic: 'formule',
        q: 'Une place de cinéma coûte 7 €. Le prix de $n$ places :',
        right: '$7n$',
        wrong: [
          ['$n + 7$', '$n + 7$ n’ajoute 7 € qu’une seule fois : or chaque place coûte 7 €.'],
          ['$7$', '7 €, c’est le prix d’une seule place.'],
        ],
      },
      {
        topic: 'priorites',
        q: '$5 \\times 6 - 4$ vaut…',
        right: '$26$',
        wrong: [
          ['$10$', '10, c’est $5 \\times (6 - 4)$ : la multiplication se fait avant la soustraction.'],
          ['$7$', '7, c’est $5 + 6 - 4$ : le premier signe est un $\\times$.'],
        ],
      },
      {
        topic: 'lettre',
        q: 'Avec $x = 2$, $4x + 1$ vaut…',
        right: '$9$',
        wrong: [
          ['$12$', '12, c’est $4 \\times (2 + 1)$ : on multiplie avant d’ajouter.'],
          ['$43$', '43, ce sont les chiffres côte à côte : $4x$ veut dire $4 \\times x$.'],
        ],
      },
      {
        topic: 'formule',
        q: 'Un vélo en location : 2 € l’heure, plus 4 € de casque. Le prix pour $d$ heures :',
        right: '$2d + 4$',
        wrong: [
          ['$4d + 2$', 'Le casque se paie une seule fois : ses 4 € ne multiplient pas $d$.'],
          ['$6d$', '$6d$ fait payer le casque à chaque heure.'],
        ],
      },
      {
        topic: 'lettre',
        q: 'Avec $x = 3$, $x^2$ vaut…',
        right: '$9$',
        wrong: [
          ['$6$', '6, c’est $3 \\times 2$ : $x^2$ veut dire $x \\times x$.'],
          ['$32$', '32, ce sont les chiffres côte à côte : $x^2$ veut dire $x \\times x$.'],
        ],
      },
      {
        topic: 'priorites',
        q: '$(7 - 2) \\times 3$ vaut…',
        right: '$15$',
        wrong: [
          ['$1$', '1, c’est $7 - 2 \\times 3$ : la parenthèse se calcule d’abord.'],
          ['$8$', '8, c’est $7 - 2 + 3$ : le dernier signe est un $\\times$.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'comptoir',
      name: 'Le comptoir',
      icon: '🌯',
      key: 'image',
      module: 1,
      set: {
        tiles: [
          { id: 't4', op: 'times', n: 4 },
          { id: 'p3', op: 'plus', n: 3 },
          { id: 'p4', op: 'plus', n: 4 },
          { id: 't3', op: 'times', n: 3 },
        ],
        serve: [3, 5, 3],
        predict: [10, 7, 6],
        estimate: 40,
        crepes: CREPES,
        clara: { x: 6, says: 36 },
        dire: [
          r('À chaque nombre de wraps, la caisse associe un seul prix'),
          w(
            'Pour le même nombre de wraps, la caisse peut afficher deux prix',
            'Le troisième client avait 3 wraps, comme le premier : la caisse a affiché le même prix.',
            'oneprice',
          ),
          w(
            'La caisse ajoute 4 et 3 au nombre de wraps',
            'Regarde ses deux postes : le premier ne fait pas + 4, il multiplie.',
            'priority',
          ),
        ],
        why: [
          r('On multiplie le nombre de wraps par 4, puis on ajoute 3'),
          w(
            'On ajoute 4 et 3, puis on multiplie par le nombre de wraps',
            'Ce calcul fait payer la livraison à chaque wrap : elle ne se paie qu’une fois.',
            'priority',
          ),
          w('On multiplie par 3, puis on ajoute 4', 'Avec ce calcul, un wrap coûterait 3 € : le tableau dit 4 €.', 'swap'),
        ],
        trap: [
          r('Non : pour 2 boules, le chariot affiche deux prix'),
          w(
            'Oui : le prix augmente avec le nombre de boules',
            'Augmenter ne suffit pas : pour 2 boules, il y a deux prix sur le tableau.',
            'oneprice',
          ),
          w(
            'Oui : chaque prix correspond à un nombre de boules',
            'Ce qui compte, c’est l’autre sens : pour UN nombre de boules, combien de prix ? Regarde « 2 boules ».',
            'oneprice',
          ),
        ],
        claraWhy: [
          r('Elle a ajouté 3 avant de multiplier : la livraison est comptée pour chaque wrap'),
          w('Elle a oublié la livraison', 'Le « + 3 » est bien dans son calcul : regarde à quel moment elle l’ajoute.'),
          w(
            'Rien : son prix est juste',
            'Son calcul ajoute 3 avant de multiplier par 4 : les 3 € de livraison deviennent 12 €.',
            'priority',
          ),
        ],
        copy: {
          ask: 'Voici un programme de calcul : « Choisir un nombre. Le multiplier par 5. Soustraire 2 au résultat. » 1) Quel résultat obtient-on avec 7 ? 2) On note $x$ le nombre choisi : écris le résultat en fonction de $x$. 3) Calcule le résultat avec 10.',
          lines: [
            'Avec 7 : $7 \\times 5 - 2 =$ [[33]].',
            'Avec $x$ : $5 \\times x - 2$, c’est-à-dire [[5]] $x\\, -$ [[2]].',
            'Avec 10 : le résultat est [[48]].',
          ],
        },
      },
    },
    {
      id: 'ecran',
      name: 'L’écran des commandes',
      icon: '📺',
      key: 'notation',
      module: 2,
      set: {
        receipts: [
          { x: 6, form: 'paren' },
          { x: 2, form: 'arrow' },
        ],
        pair: { x: 5, wrong: 26 },
        predict: [12, 11, 8],
        estimate: 40,
        clara: { x: 7 },
        dire: [
          r('L’image de 6 par la fonction $g$ est 27'),
          w(
            'L’image de 27 par la fonction $g$ est 6',
            'Dans la parenthèse, le nombre qui ENTRE dans la caisse : ici, les 6 wraps.',
            'swapnote',
          ),
          w(
            '$g$ multiplié par 6 donne 27',
            '$g$ n’est pas un nombre : c’est le nom de la caisse. $g(6)$ se lit « g de 6 ».',
            'product',
          ),
        ],
        claraWhy: [
          r('Elle a échangé les deux nombres : dans la parenthèse, il faut les 7 wraps'),
          w(
            'Rien : on peut écrire les nombres dans l’ordre qu’on veut',
            'Son écriture dit : 31 wraps coûtent 7 €. Ce n’est pas le ticket de Tom.',
            'swapnote',
          ),
          w(
            'Elle aurait dû écrire $g = 31$',
            '$g$ est le nom de la caisse : la caisse donne beaucoup de prix, pas un seul.',
            'product',
          ),
        ],
        copy: {
          ask: 'La fonction $m$ associe au nombre 3 le nombre 11. 1) Écris-le avec la notation $m(\\ldots) = \\ldots$ 2) Puis avec une flèche.',
          lines: ['$m($ [[3]] $) =$ [[11]]', '$m :$ [[3]] $\\longmapsto$ [[11]]'],
        },
      },
    },
    {
      id: 'ticket',
      name: 'Le ticket perdu',
      icon: '🧾',
      key: 'mots',
      module: 3,
      set: {
        lost: [
          { price: 23, bench: [4, 5, 6, 7] },
          { price: 43, bench: [10, 11, 12] },
        ],
        words: { x: 5 },
        predict: [31, 15, 47],
        squares: SQUARES,
        dire: [
          r('5 est un antécédent de 23 par la fonction $g$'),
          w(
            '5 est l’image de 23 par la fonction $g$',
            'L’image, c’est le nombre qui SORT de la caisse : ici 23 sort, 5 entre.',
            'words',
          ),
          w(
            '23 est un antécédent de 5 par la fonction $g$',
            '23 est le prix qui sort de la caisse : il n’entre pas dedans.',
            'words',
          ),
        ],
        trap: [
          r('Deux antécédents par $k$ : 3 et −3'),
          w('Un seul antécédent : 3', 'La machine a affiché 9 pour deux cartes : regarde-les toutes les deux.', 'unique'),
          w(
            'Deux images',
            '9 est le nombre qui sort : on parle de ses antécédents. Chaque carte, elle, n’a qu’une image.',
            'words',
          ),
        ],
        copy: {
          ask: 'On sait que $h(4) = 13$. 1) Quelle est l’image de 4 par $h$ ? 2) Donne un antécédent de 13 par $h$. 3) Écris l’égalité avec une flèche.',
          lines: [
            'L’image de 4 par $h$ est [[13]].',
            '[[4]] est un antécédent de 13 par $h$.',
            '$h :$ [[4]] $\\longmapsto$ [[13]]',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7); none uses a word of a later place ──
  windows: {
    image: {
      icon: '🌯',
      title: 'Une fonction, l’image d’un nombre',
      idea: 'Une fonction associe à chaque nombre UN SEUL nombre, appelé son image. Un programme de calcul, ou une expression comme $4x + 3$, est une fonction.',
      formula: '6 \\ \\longrightarrow\\ 4 \\times 6 + 3 = 27',
      method: [
        'Avec un programme : on fait ses étapes dans l’ordre, en partant du nombre.',
        'Avec une expression : on remplace $x$ par le nombre, puis on calcule en respectant les priorités.',
        'On conclut : l’image de 6 est 27.',
      ],
      trap: 'Ajouter avant de multiplier change tout : $(6 + 3) \\times 4 = 36$, pas 27. Et un nombre n’a jamais deux images : le chariot de glaces, avec deux prix pour 2 boules, n’est pas une fonction.',
      exam: {
        ask: 'Programme : « Choisir un nombre, le multiplier par 3, ajouter 7. » Quel résultat obtient-on avec 5 ? Écris le résultat en fonction de $x$.',
        answer: ['Avec 5 : $5 \\times 3 + 7 = 22$.', 'Avec $x$ : $3x + 7$.'],
      },
      short: 'Un nombre → une seule image',
      lab: { kind: 'till' },
    },
    notation: {
      icon: '📺',
      title: 'La notation des fonctions',
      idea: 'On nomme une fonction par une lettre. $g(6)$ se lit « g de 6 » : c’est l’image de 6 par $g$. Dans la parenthèse, le nombre de départ.',
      formula: 'g(6) = 27 \\qquad g : 6 \\longmapsto 27',
      method: [
        '« La fonction $g$ associe à 6 le nombre 27 » s’écrit $g(6) = 27$.',
        'On écrit aussi $g : 6 \\longmapsto 27$, et pour tous les nombres $g : x \\longmapsto 4x + 3$.',
        '$g(x) = 4x + 3$ est l’expression de la fonction $g$.',
      ],
      trap: '$g(6) = 27$ n’est pas $g(27) = 6$ : le nombre de départ est dans la parenthèse. Et $g$ n’est pas un nombre : $g(6)$ ne veut pas dire $g \\times 6$.',
      exam: {
        ask: 'La fonction $s$ associe au nombre 8 le nombre $-3$. Écris-le de deux façons.',
        answer: ['$s(8) = -3$.', '$s : 8 \\longmapsto -3$.'],
      },
      short: '$g(\\text{départ}) = \\text{image}$',
      lab: { kind: 'note' },
    },
    mots: {
      icon: '🧾',
      title: 'Image et antécédent',
      idea: 'Si $g(5) = 23$ : 23 est L’image de 5 par $g$, et 5 est UN antécédent de 23 par $g$. Un nombre a une seule image, mais il peut avoir plusieurs antécédents.',
      formula: 'g(\\underbrace{5}_{\\text{un antécédent}}) = \\underbrace{23}_{\\text{l’image}}',
      method: [
        'L’image : le nombre qui sort, à droite du signe $=$.',
        'Un antécédent : un nombre qui entre, dans la parenthèse.',
        'Pour chercher un antécédent de 23, on cherche un nombre dont l’image est 23.',
      ],
      trap: 'On dit « l’image » mais « un antécédent » : avec $k(x) = x^2$, 3 et $-3$ sont deux antécédents de 9.',
      exam: {
        ask: 'On sait que $f(7) = 2$. Complète : 2 est … de 7 par $f$ ; 7 est … de 2 par $f$.',
        answer: ['2 est l’image de 7 par $f$.', '7 est un antécédent de 2 par $f$.'],
      },
      short: '$g(\\text{un antécédent}) = \\text{l’image}$',
      lab: { kind: 'words' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    priority: { name: 'L’addition faite avant la multiplication' },
    once: { name: 'La livraison oubliée, ou comptée à chaque wrap' },
    swap: { name: 'Les deux nombres du tableau échangés' },
    oneprice: { name: 'Deux images acceptées pour un même nombre' },
    swapnote: { name: 'Le nombre de départ hors de la parenthèse' },
    product: { name: '$g(6)$ lu comme un produit' },
    words: { name: 'Les mots image et antécédent échangés' },
    unique: { name: 'Un seul antécédent cherché, alors qu’il peut y en avoir plusieurs' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, puis le tri des tickets, puis la commande de l’équipe de foot.',
    questions: [
      {
        key: 'image',
        q: '$f(x) = 5x - 2$ : l’image de $3$',
        right: '$13$',
        wrong: [
          ['$5$', '5, c’est $5 \\times (3 - 2)$ : la soustraction a été faite avant la multiplication.'],
          ['$15$', '15, c’est $5 \\times 3$ : il reste à soustraire 2.'],
        ],
      },
      {
        key: 'image',
        q: 'Choisir un nombre, multiplier par $3$, ajouter $7$. Avec $4$ :',
        right: '$19$',
        wrong: [
          ['$33$', '33, c’est $(4 + 7) \\times 3$ : le programme multiplie d’abord.'],
          ['$14$', '14, c’est $4 + 3 + 7$ : le programme multiplie par 3, il n’ajoute pas 3.'],
        ],
      },
      {
        key: 'notation',
        q: 'La fonction $m$ associe à $5$ le nombre $12$. On écrit :',
        right: '$m(5) = 12$',
        wrong: [
          ['$m(12) = 5$', 'Dans la parenthèse, le nombre de départ : ici 5.'],
          ['$m \\times 5 = 12$', '$m$ est le nom de la fonction, pas un nombre.'],
        ],
      },
      {
        key: 'mots',
        q: '$h(2) = 9$. Alors :',
        right: '$2$ est un antécédent de $9$',
        wrong: [
          ['$2$ est l’image de $9$', 'L’image est le nombre qui sort : ici 9.'],
          ['$9$ est un antécédent de $2$', '9 est ce que donne $h$ : c’est l’image de 2.'],
        ],
      },
      {
        key: 'notation',
        q: '$g : x \\longmapsto x^2 + 1$. $g(3)$ vaut :',
        right: '$10$',
        wrong: [
          ['$7$', '7, c’est $3 \\times 2 + 1$ : $x^2$ veut dire $x \\times x$.'],
          ['$16$', '16, c’est $(3 + 1)^2$ : on élève au carré d’abord, puis on ajoute 1.'],
        ],
      },
    ],
    // four tickets: a function, or not; a word — each choice a reason
    sort: [
      {
        key: 'image',
        text: '🧾 La caisse de Léa : à chaque nombre de wraps, un prix. Est-ce une fonction ?',
        choices: [
          r('Oui : un seul prix pour chaque nombre de wraps'),
          w(
            'Non : la caisse affiche beaucoup de prix différents',
            'Beaucoup de prix, un pour chaque nombre : c’est permis. Ce qui est interdit, c’est deux prix pour un même nombre.',
            'oneprice',
          ),
        ],
      },
      {
        key: 'image',
        text: '🍦 Le chariot de glaces : 2 boules, 5 € en cornet ou 6 € en pot. Le prix est-il une fonction du nombre de boules ?',
        choices: [
          r('Non : 2 boules ont deux prix'),
          w('Oui : plus de boules, plus cher', 'Pour 2 boules, deux prix : un nombre aurait deux images.', 'oneprice'),
        ],
      },
      {
        key: 'mots',
        text: '🔢 $k(x) = x^2$ : $k(3) = 9$ et $k(-3) = 9$. Est-ce encore une fonction ?',
        choices: [
          r('Oui : chaque nombre a une seule image ; 9 a deux antécédents'),
          w(
            'Non : 9 a deux antécédents',
            'Deux antécédents pour 9, c’est permis : chaque nombre, lui, n’a qu’une image.',
            'unique',
          ),
        ],
      },
      {
        key: 'mots',
        text: '🧾 Un ticket dit $g(4) = 19$. Alors 19 est…',
        choices: [
          r('l’image de 4 par $g$'),
          w('un antécédent de 4 par $g$', '19 est le prix qui sort de la caisse : c’est une image.', 'words'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice) ──
  talk: {
    comptoir: {
      hello:
        'Léa est catastrophée : la caisse a perdu son programme ! Il faut le refaire avec le tableau : 4 € le wrap, 3 € de livraison.',
      goalBuild: 'Remettre le programme dans la caisse',
      goal: (x) => `Servir le client de ${x} wraps`,
      buildQ: 'Glisse deux étapes du tableau dans les deux postes de la caisse, dans l’ordre.',
      buildHow: 'Attrape une étape sur le tableau et lâche-la sur un poste (ou clique-la).',
      buildFull: 'Les deux postes sont pleins : pour changer une étape, clique-la pour la retirer.',
      built: 'La caisse a un programme. Un client arrive !',
      sendQ: 'Glisse le ticket du client dans la fente de la caisse.',
      sendHow: 'Le ticket montre son nombre de wraps.',
      sendEmpty: 'La caisse n’a pas encore ses deux étapes : elle ne peut rien calculer.',
      thanks: (x, v) => `« ${x} wraps, ${v} €. Merci ! »`,
      again: 'Moi aussi, 3 wraps ! Même nombre de wraps : la caisse affiche le même prix.',
      wrongOnce: (x, v) =>
        `« ${v} € pour ${x} wraps ? La livraison, on ne la paie qu’une fois, pas pour chaque wrap ! » Change une étape, puis renvoie son ticket.`,
      wrongNoFee: (x, v) => `« ${v} € pour ${x} wraps ? Et la livraison ? » Change une étape, puis renvoie son ticket.`,
      wrongOther: (x, v) =>
        `« ${v} € pour ${x} wraps ? Ce n’est pas ce que dit le tableau ! » Change une étape, puis renvoie son ticket.`,
      served:
        'Trois clients servis ! Regarde : le troisième avait 3 wraps, comme le premier, et il a payé le même prix.',
      expr: 'La caisse écrit son programme en une seule ligne : $4 \\times x + 3$, qu’on écrit $4x + 3$. Le $x$, c’est le nombre de wraps.',
      dire: 'Alors, que fait la caisse ?',
      direQ: 'La caisse de Léa…',
      named:
        'Oui ! Une machine qui associe à chaque nombre un seul nombre, c’est une fonction. Le prix qui sort est l’image du nombre de wraps.',
      predict: 'Maintenant, annonce le prix AVANT que la caisse calcule.',
      estimate: (n) => `À l’œil : 10 wraps, plus ou moins de ${n} € ?`,
      estimateChoices: [
        ['moins', 'Moins'],
        ['plus', 'Plus'],
      ],
      estimated: 'Noté. Maintenant le prix exact : la caisse vérifiera.',
      predictQ: (x) => `Le client a ${x} wraps : quelle est l’image de ${x} ?`,
      predictSmall: 'le prix, en euros, que la caisse va afficher',
      predOk: 'La caisse affiche ton prix, pile !',
      predPriority: (v, x) =>
        `Tu annonces ${v} € : c’est $(${x} + 3) \\times 4$. La caisse, elle, a affiché son prix. Un autre client arrive.`,
      predNoFee: (v, x) =>
        `Tu annonces ${v} € : c’est $${x} \\times 4$, sans la livraison. La caisse a affiché son prix. Un autre client arrive.`,
      predOther: (v) => `Tu annonces ${v} € : la caisse a affiché un autre prix. Un autre client arrive.`,
      why: 'Comment as-tu trouvé ?',
      whyQ: 'Pour calculer l’image d’un nombre de wraps…',
      whyOk: 'Oui : la multiplication d’abord, la livraison ensuite.',
      crepes:
        'Max, le voisin des crêpes, n’a pas de programme : son tableau affiche une expression. $x$ est le nombre de crêpes.',
      crepesQ: (x) => `Quelle est l’image de ${x} par l’expression $2x + 5$ ?`,
      crepesSmall: 'remplace $x$, puis calcule',
      crepesPriority: (v) => `${v}, c’est $2 \\times (6 + 5)$ : on remplace $x$, puis on multiplie avant d’ajouter.`,
      crepesNoB: (v) => `${v}, c’est $2 \\times 6$ : il reste le « + 5 » de l’expression.`,
      crepesOther: (v) => `Avec ${v} €, Max ne retrouve pas son prix : remplace $x$ par 6 dans $2x + 5$.`,
      crepesOk: 'Max est ravi : c’est bien son prix.',
      trap: 'Sur la place, il y a aussi le chariot de glaces. Regarde son tableau.',
      trapQ: 'Le prix au chariot de glaces est-il une fonction du nombre de boules ?',
      trapOk: 'Exactement : un nombre de boules aurait deux prix. Ce n’est pas une fonction.',
      clara: 'Clara remplace Léa à la caisse et calcule à la main le prix de 6 wraps : 36 €.',
      claraQ: 'Qu’a fait Clara ?',
      claraOk: 'Oui. La caisse, elle, multiplie d’abord : regarde.',
      copy: 'Dernière étape du comptoir : un programme de calcul, comme au brevet.',
    },
    ecran: {
      hello:
        'L’écran des commandes affiche chaque ticket avec la notation des fonctions. Léa a donné un nom à sa caisse : la fonction $g$.',
      goal: (k) => (k === 0 ? 'Écrire le ticket de 6 wraps' : 'Écrire le ticket de 2 wraps avec une flèche'),
      goalBin: 'Jeter le ticket impossible',
      writeQ: 'Glisse les deux nombres du ticket dans les cases de l’écran.',
      writeQArrow: 'Cette fois, l’écran écrit avec une flèche : glisse les deux nombres du ticket.',
      writeHow: 'Les nombres du ticket restent : tu en poses des copies.',
      written: (x, y) => `L’écran lit : $g(${x}) = ${y}$, « g de ${x} égale ${y} ». Pour ${x} wraps, ${y} €.`,
      writtenArrow: (x, y) => `L’écran lit : $g : ${x} \\longmapsto ${y}$, « g associe ${y} à ${x} ».`,
      swapped: (x, y) =>
        `L’écran lit ton écriture : $g(${y}) = ${x}$, ${y} wraps pour ${x} € ? Dans la parenthèse, le nombre qui ENTRE dans la caisse.`,
      swappedArrow: (x, y) =>
        `L’écran lit ton écriture : $g : ${y} \\longmapsto ${x}$, ${y} wraps pour ${x} € ? La flèche part du nombre qui ENTRE.`,
      bin: 'Deux tickets disent ce qu’a payé une commande de 5 wraps. L’un des deux est impossible : jette-le.',
      binQ: 'Glisse dans la poubelle le ticket qui ne peut pas exister.',
      binHow: 'Calcule l’image de 5 de tête.',
      binWrong: (v) => `Tu jettes le ticket de ${v} €. Calcule $g(5) = 4 \\times 5 + 3$, puis regarde quel ticket le dit.`,
      binOk: 'Bien vu : 5 wraps n’ont qu’un seul prix. $g(5)$ est UN nombre.',
      dire: 'Alors, que veut dire $g(6) = 27$ ?',
      direQ: '$g(6) = 27$ veut dire…',
      named: 'Oui : $g(6)$ se lit « g de 6 », c’est l’image de 6 par la fonction $g$.',
      predict: 'Des clients appellent avec la notation de l’écran. Réponds-leur.',
      estimate: (n) => `À l’œil : $g(12)$, plus ou moins que ${n} ?`,
      estimateChoices: [
        ['moins', 'Moins'],
        ['plus', 'Plus'],
      ],
      estimated: 'Noté. Le nombre exact, maintenant : l’écran affichera le ticket de la caisse.',
      predictQ: (x) => `Un client crie : « $g(${x})$, c’est combien ? »`,
      predictSmall: 'le nombre que vaut cette écriture',
      predOk: (x, v) => `L’écran affiche $g(${x}) = ${v}$ : pile ton nombre !`,
      predSwap: (v, x) =>
        `Tu réponds ${v}. La caisse a calculé l’image de ${x} : l’écran affiche son ticket. Un autre client appelle.`,
      predOther: (v) => `Tu réponds ${v} : l’écran a affiché un autre nombre. Un autre client appelle.`,
      clara: 'Clara tape le ticket de Tom sur l’écran : 7 wraps, 31 €.',
      claraQ: 'Qu’a fait Clara ?',
      claraOk: 'Oui. Corrigée, l’écriture dit bien : pour 7 wraps, 31 €.',
      copy: 'Dernière étape de l’écran : une notation, comme au brevet.',
    },
    ticket: {
      hello:
        'C’est la fermeture. Léa trouve un ticket par terre. À qui est-il ? Les clients qui attendent montrent leur nombre de wraps.',
      goal: (p) => `Rendre le ticket de ${p} €`,
      goalWords: 'Poser les deux mots sur l’égalité',
      carryQ: (p) => `Porte le ticket de ${p} € au client qui l’a payé.`,
      carryHow: 'La caisse calcule le prix du client sur qui tu le poses.',
      notHis: (x, v, p) => `Pour ${x} wraps, la caisse affiche $g(${x}) = ${v}$ : ce n’est pas le ticket de ${p} €.`,
      his: (x, p) => `« C’est le mien ! ${x} wraps, ${p} €. Merci ! »`,
      second: 'Un deuxième ticket, sous la table !',
      words: 'L’écran écrit le premier ticket rendu. Il y a deux mots pour ses deux nombres.',
      wordsQ: 'Pose chaque mot sur son nombre.',
      wordsHow: 'Glisse « l’image » et « un antécédent » sur l’égalité.',
      wordImageOn: 'Tu poses « l’image » sur le nombre qui ENTRE dans la caisse : l’image, c’est ce qui sort.',
      wordAntOn: 'Tu poses « un antécédent » sur le nombre qui SORT de la caisse : un antécédent, c’est ce qui entre.',
      wordsOk: '23 est l’image de 5 ; 5 est un antécédent de 23.',
      dire: 'Alors, comment dire ce que tu as trouvé avec le ticket ?',
      direQ: 'Le ticket de 23 € était celui de 5 wraps…',
      named: 'Oui : 5 est un antécédent de 23 par $g$. Chercher un antécédent, c’est chercher ce qui est entré.',
      predict: 'Un client montre son ticket. Combien de wraps a-t-il commandés ?',
      predictQ: (p) => `Son ticket dit ${p} €. Tape un antécédent de ${p} par $g$.`,
      predictSmall: 'un nombre de wraps : la caisse calculera TON nombre',
      predOk: (x, p) => `La caisse affiche $g(${x}) = ${p}$ : c’est bien un antécédent !`,
      predMiss: (x, v, p) =>
        `La caisse calcule $g(${x}) = ${v}$, pas ${p}. Ton nombre reste sur l’écran. Un autre client arrive.`,
      trap: 'Noé, le petit frère de Léa, joue avec sa machine à carrés : $k(x) = x^2$. Il cherche tous les nombres qui donnent 9.',
      trapQ: 'Glisse des cartes dans la machine à carrés : trouve TOUTES celles qui donnent 9.',
      trapHow: 'La machine affiche le carré de chaque carte.',
      trapFound: (n) => `$k(${n}) = 9$ : une carte qui donne 9 !`,
      trapNot: (n, v) => `$k(${n}) = ${v}$ : cette carte ne donne pas 9.`,
      trapAll: 'Deux cartes donnent 9. Alors ?',
      trapAsk: 'Par la machine $k$, le nombre 9 a…',
      trapOk: 'Oui ! Un nombre a une seule image, mais il peut avoir plusieurs antécédents.',
      copy: 'Dernière étape du ticket perdu : les deux mots, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
