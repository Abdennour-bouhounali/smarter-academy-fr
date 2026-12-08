/**
 * Lesson 1 of « La notion de fonction » (3e) — « Qu’est-ce qu’une fonction ? Image et antécédent », played in the flat
 * world « La galerie des nombres » (`number-gallery`, a shopping mall on three floors, Zéro on a scooter, his chest
 * screen shows the number in play). Every number the student reads or must find is COMPUTED here from the function it
 * belongs to (`world/yard.test.js` checks it independently).
 * Learning points: P2 the image of a number from an expression or a « programme de calcul » (🗝 image), P1 the
 * notations f(x) and x ↦ f(x), one number in gives ONE number out (🗝 notation), P3 an equality like g(7) = 31 said with
 * « image » and « antécédent » (🗝 mots).
 * The game: ONE machine, the kiosk (`machines.js › kiosk`) — its tickets (P2), its screen (P1), the price known and the
 * two words (P3); the kiosk of the meal `g : x ↦ 4x + 3` and, for variety, the bowling `h : x ↦ 6x + 2` and the car
 * park `p : x ↦ 2x + 1`. Between two machines, « Les portiques »: three puzzles of its own, one path each.
 */
import { written, brevet, fiche, numbersOf, fnOf, frTex } from '../../../../../../common/gameworld/numberGallery';

const K = { image: 'image', notation: 'notation', mots: 'mots' };

// —— the functions of the mall: DATA only ——
/** The kiosk of the meal: 4 € a menu, then 3 € of delivery. */
export const G = {
  name: 'g',
  ops: [
    ['times', 4],
    ['plus', 3],
  ],
  labels: ['$4$ € par menu', '$3$ € de livraison'],
  unit: '€',
  x: 'menus',
};
/** The bowling, a « programme de calcul »: multiply by 6 (6 € a game), then add 2 (the shoes). */
export const H = {
  name: 'h',
  ops: [
    ['times', 6],
    ['plus', 2],
  ],
  labels: ['$6$ € par partie', '$2$ € de chaussures'],
  unit: '€',
  x: 'parties',
};
/** The car park of the mall: 2 € an hour, then 1 € for the ticket — its x may be a decimal. */
export const P = {
  name: 'p',
  ops: [
    ['times', 2],
    ['plus', 1],
  ],
  labels: ['$2$ € par heure', '$1$ € de ticket'],
  unit: '€',
  x: 'heures',
};
const g = fnOf(G);
const h = fnOf(H);

export const TICKETS = [
  {
    mode: 'ticket',
    x: 3,
    cap: 'Trois menus',
    intro:
      'La borne de commande compte $4$ € par menu, puis ajoute $3$ € de livraison. Tu commandes $3$ menus. *Quel ticket va sortir ?* Choisis-le, puis valide.',
  },
  {
    mode: 'ticket',
    x: 5,
    cap: 'Cinq menus',
    intro: 'Cette fois, $5$ menus pour toute l’équipe de foot. Quel ticket va sortir ?',
  },
  {
    mode: 'ticket',
    x: 4,
    fn: H,
    cap: 'Le bowling',
    intro:
      'Au bowling, une autre borne. Son programme de calcul : *multiplier par $6$*, puis *ajouter $2$* — $6$ € la partie, $2$ € pour les chaussures. Vous jouez $4$ parties.',
  },
  {
    mode: 'ticket',
    x: 1.5,
    fn: P,
    cap: 'Le parking',
    intro:
      'La borne du parking compte $2$ € par heure, puis $1$ € pour le ticket. La voiture est restée $1{,}5$ heure. Quel ticket va sortir ?',
  },
];
export const SCREENS = [
  {
    mode: 'write',
    x: 2,
    cap: 'L’écran de la borne',
    intro:
      'La borne vient de servir $2$ menus. Sur son écran, écris ce qui s’est passé : glisse chaque nombre dans sa case.',
  },
  {
    mode: 'write',
    x: 3,
    fn: H,
    cap: 'L’écran du bowling',
    intro: 'Le bowling vient de compter $3$ parties. À toi d’écrire son écran.',
  },
];
export const ORDERS = [
  {
    mode: 'order',
    target: 31,
    cap: 'Le prix connu',
    intro:
      'Tu as exactement $31$ € sur ta carte. Combien de menus commander pour que le ticket affiche $31$ € ? Règle le nombre, puis valide. L’historique garde tes essais.',
  },
  {
    mode: 'words',
    x: 7,
    cap: 'Les mots des fonctions',
    intro: 'La borne vient de calculer pour $7$ menus. Range les deux mots dans les phrases.',
  },
  {
    mode: 'order',
    target: 38,
    fn: H,
    cap: 'Le bowling, à l’envers',
    intro: 'Léa a payé $38$ € au bowling. Combien de parties a-t-elle jouées ?',
  },
  {
    mode: 'words',
    x: 6,
    fn: H,
    cap: 'Les mots, au bowling',
    intro: 'Le bowling a compté les parties de Léa. Dis-le avec les deux mots.',
  },
];

// —— « La halte s’ouvre » (owner, 2026-12-03: « use A and Some from C »): each stop opens « L’atelier des machines »
// full screen, in MISSION mode (`lessonlab/workbench/machineMission.js`). The stops keep their keys, their order and
// what each proves; the orders are the atelier's real situations (`machineAtelier.js › SITUATIONS`), each with its
// TRUE machine — the kiosk's g, h, p are its « menus », « bowling », « parking ». Every value: `world/mission.test.js`.
const NB = ' ';
const NN = ' ';
export const MISSIONS = [
  {
    id: 'k1',
    mode: 'ticket',
    views: ['table'],
    key: { name: 'la clé de l’image' },
    orders: [
      {
        sit: 'menus',
        name: 'g',
        x: TICKETS[0].x,
        say: `Tu commandes $3$ menus${NB}: $4$${NB}€ le menu, puis $3$${NB}€ de livraison. *Quel ticket va sortir${NN}?*`,
      },
      {
        sit: 'taxi',
        name: 't',
        x: 10,
        say: `Un taxi${NB}: $4$${NB}€ de prise en charge, puis $1{,}50$${NB}€ le kilomètre. La course fait $10$${NB}km. *Quel ticket${NN}?*`,
      },
      {
        sit: 'menus',
        name: 'g',
        x: TICKETS[1].x,
        say: `Cette fois, $5$ menus pour toute l’équipe de foot. *Quel ticket va sortir${NN}?*`,
      },
      {
        sit: 'bowling',
        name: 'h',
        x: TICKETS[2].x,
        say: `Au bowling, une autre machine${NB}: *multiplier par $6$*, puis *ajouter $2$*. Vous jouez $4$ parties. *Quel ticket${NN}?*`,
      },
      {
        sit: 'parking',
        name: 'p',
        x: TICKETS[3].x,
        say: `Le parking${NB}: $2$${NB}€ l’heure, puis $1$${NB}€ le ticket. La voiture est restée $1{,}5$${NB}heure. *Quel ticket${NN}?*`,
      },
    ],
    rule: { sit: 'bowling', name: 'h' },
  },
  {
    id: 'k2',
    mode: 'write',
    views: ['screen'],
    key: { name: 'la clé de l’écran' },
    orders: [
      {
        sit: 'menus',
        name: 'g',
        x: SCREENS[0].x,
        say: `La borne va servir $2$ menus. *Écris son écran avant qu’elle calcule*${NB}: ce qui entre, ce qui sort.`,
      },
      {
        sit: 'savings',
        name: 'l',
        x: 3,
        say: `La tirelire de Lina${NB}: $40$${NB}€ au départ, puis $10$${NB}€ par semaine. Écris son écran après $3$ semaines.`,
      },
      {
        sit: 'bowling',
        name: 'h',
        x: SCREENS[1].x,
        say: `Ta machine du bowling compte $3$ parties. Écris son écran avant qu’elle calcule.`,
      },
    ],
    rule: { sit: 'bowling', name: 'h' },
  },
  {
    id: 'k3',
    mode: 'find',
    views: ['graph'],
    key: { name: 'la clé des mots' },
    orders: [
      {
        sit: 'menus',
        name: 'g',
        target: ORDERS[0].target,
        say: `Tu as exactement $31$${NB}€ sur ta carte. Combien de menus commander pour que le ticket affiche $31$${NB}€${NN}?`,
      },
      {
        sit: 'phone',
        name: 'm',
        target: 18,
        say: `Le forfait de Sami${NB}: $10$${NB}€ par mois, puis $2$${NB}€ le Go en plus. Ce mois-ci, il a payé $18$${NB}€. Combien de Go en plus${NN}?`,
      },
      {
        sit: 'bowling',
        name: 'h',
        target: ORDERS[2].target,
        say: `Léa a payé $38$${NB}€ au bowling, chaussures comprises. Combien de parties a-t-elle jouées${NN}?`,
      },
    ],
    rule: { sit: 'menus', name: 'g' },
  },
];

// —— « Les portiques »: own numbers, exactly one path each (`gateOf` throws otherwise) ——
export const GATES = [
  {
    start: 4,
    target: 13,
    banks: [
      [
        ['times', 3],
        ['plus', 2],
        ['times', 2],
      ],
      [
        ['plus', 1],
        ['minus', 3],
        ['times', 2],
      ],
    ],
  },
  {
    start: 6,
    target: 9,
    banks: [
      [
        ['div', 2],
        ['plus', 4],
        ['minus', 1],
      ],
      [
        ['times', 3],
        ['plus', 2],
        ['minus', 2],
      ],
    ],
  },
  {
    start: 5,
    target: 16,
    banks: [
      [
        ['times', 2],
        ['plus', 3],
        ['minus', 1],
      ],
      [
        ['plus', 6],
        ['times', 3],
        ['minus', 2],
      ],
    ],
  },
  // after « Le carnet de commandes » (its `gatesAfter`): the bowling's h itself — 3 games go in, the gates are h's
  // own operations among others, the door wants h(3) = 6 × 3 + 2 = 20
  {
    start: 3,
    target: 20,
    banks: [
      [
        ['plus', 6],
        ['times', 6],
        ['times', 2],
      ],
      [
        ['times', 2],
        ['plus', 4],
        ['plus', 2],
      ],
    ],
  },
];

// —— the written answers, as on paper ——
/** f : x ↦ 5x + 4, the image of 6. */
export const W1 = { a: 5, b: 4, x: 6 };
/** The programme k: multiply by 3, then subtract 2; it receives 4. */
export const W2 = { a: 3, b: 2, x: 4 };
/** p : x ↦ 2x + 7 and p(9) = 25. */
export const W3 = { a: 2, b: 7, x: 9 };
const y1 = W1.a * W1.x + W1.b;
const y2 = W2.a * W2.x - W2.b;
const y3 = W3.a * W3.x + W3.b;

export const WRITTEN = {
  image: {
    intro: 'Sans borne, comme sur ta copie : une image par le calcul.',
    prompt: `On considère la fonction $f : x \\mapsto ${W1.a}x + ${W1.b}$. Calcule l’image de $${W1.x}$ par $f$.`,
    template: [`f(${W1.x}) = `, { a: y1 }],
    help: `Remplace $x$ par $${W1.x}$, puis fais la multiplication avant l’addition.`,
    bravo: `$f(${W1.x}) = ${W1.a} \\times ${W1.x} + ${W1.b} = ${y1}$.`,
    lineText: `$f : x \\mapsto ${W1.a}x + ${W1.b}$`,
    evidence: numbersOf(K.image, [y1]),
  },
  notation: {
    intro: 'Un programme de calcul, écrit avec la notation des fonctions.',
    prompt: `Le programme $k$ multiplie un nombre par $${W2.a}$, puis soustrait $${W2.b}$. On lui donne $${W2.x}$. Écris ce qu’il fait avec la notation des fonctions.`,
    template: ['k(', { a: W2.x }, ') = ', { a: y2 }],
    help: 'Entre les parenthèses, le nombre qui entre ; après le signe égal, celui qui sort.',
    bravo: `$k(${W2.x}) = ${W2.a} \\times ${W2.x} - ${W2.b} = ${y2}$.`,
    lineText: `le programme $k$ avec $${W2.x}$`,
    evidence: numbersOf(K.notation, [W2.x, y2]),
  },
  mots: {
    intro: 'Une égalité, dite avec les deux mots.',
    prompt: `On sait que $p(${W3.x}) = ${y3}$. Complète les deux phrases.`,
    template: [
      `$${y3}$ est l’image de `,
      { a: W3.x },
      ` par $p$, et $${W3.x}$ est un antécédent de `,
      { a: y3 },
      ' par $p$.',
    ],
    help: 'L’image sort de la fonction ; l’antécédent y entre.',
    bravo: `$${y3}$ est l’image de $${W3.x}$ par $p$ ; $${W3.x}$ est un antécédent de $${y3}$ par $p$.`,
    lineText: `$p(${W3.x}) = ${y3}$`,
    evidence: numbersOf(K.mots, [W3.x, y3]),
  },
};

// —— the exam sheet: the ice rink ——
/** A season card of 8 €, then 4 € an entry; n entries; Inès's equality r(11) = 52. */
export const RINK = { a: 4, b: 8, n: 6, m: 11 };
const rN = RINK.a * RINK.n + RINK.b;
const rM = RINK.a * RINK.m + RINK.b;
export const BREVET = {
  title: 'La patinoire',
  statement: `À la patinoire, la carte de la saison coûte $${RINK.b}$ €, puis chaque entrée coûte $${RINK.a}$ €. On note $r(x)$ le prix payé, en euros, pour la carte et $x$ entrées.`,
  parts: [
    {
      key: K.notation,
      q: 'Écris $r(x)$ en fonction de $x$.',
      template: ['r(x) = ', { a: RINK.a }, 'x + ', { a: RINK.b }],
      help: 'Ce qui se paie à chaque entrée multiplie $x$ ; la carte se paie une seule fois.',
      ok: `$r(x) = ${RINK.a}x + ${RINK.b}$.`,
      evidence: numbersOf(K.notation, [RINK.a, RINK.b]),
    },
    {
      key: K.image,
      q: `Calcule le prix payé pour $${RINK.n}$ entrées.`,
      template: [`r(${RINK.n}) = `, { a: rN }],
      help: `Remplace $x$ par $${RINK.n}$ dans ton expression.`,
      ok: `$r(${RINK.n}) = ${RINK.a} \\times ${RINK.n} + ${RINK.b} = ${rN}$ : $${rN}$ €.`,
      evidence: numbersOf(K.image, [rN]),
    },
    {
      key: K.mots,
      q: `Inès a payé $${rM}$ € pour $${RINK.m}$ entrées : $r(${RINK.m}) = ${rM}$. Complète.`,
      template: [
        `$${rM}$ est l’image de `,
        { a: RINK.m },
        ` par $r$ ; $${RINK.m}$ est un antécédent de `,
        { a: rM },
        '.',
      ],
      help: 'L’image sort de la fonction ; l’antécédent y entre.',
      ok: `$${rM}$ est l’image de $${RINK.m}$, et $${RINK.m}$ un antécédent de $${rM}$ par $r$.`,
      evidence: numbersOf(K.mots, [RINK.m, rM]),
    },
  ],
};

// —— the warm-up ——
export const SKILLS = {
  priorites: {
    name: 'Les priorités de calcul',
    recall: 'Sans parenthèses, on fait les multiplications avant les additions et les soustractions.',
    ex: '$2 \\times 5 + 1 = 10 + 1 = 11$.',
    more: [
      { q: '$4 + 2 \\times 3$', o: ['$10$', '$18$', '$9$'], a: 0, why: '$2 \\times 3$ d’abord : $4 + 6$.' },
      { q: '$5 \\times 2 - 4$', o: ['$6$', '$-10$', '$3$'], a: 0, why: '$5 \\times 2$ d’abord : $10 - 4$.' },
      { q: '$7 + 3 \\times 0$', o: ['$7$', '$0$', '$10$'], a: 0, why: '$3 \\times 0 = 0$, puis $7 + 0$.' },
    ],
  },
  valeur: {
    name: 'Calculer une expression pour une valeur de $x$',
    recall: 'On remplace $x$ par la valeur, puis on calcule avec les priorités.',
    ex: 'Pour $x = 4$ : $2x + 1 = 2 \\times 4 + 1 = 9$.',
    more: [
      { q: '$5x - 2$ pour $x = 3$', o: ['$13$', '$33$', '$5$'], a: 0, why: '$5 \\times 3 - 2 = 15 - 2$.' },
      { q: '$2x + 7$ pour $x = 6$', o: ['$19$', '$33$', '$15$'], a: 0, why: '$2 \\times 6 + 7 = 12 + 7$.' },
      { q: '$x + 9$ pour $x = 4$', o: ['$13$', '$36$', '$49$'], a: 0, why: '$4 + 9$.' },
    ],
  },
  produit: {
    name: 'Le signe × caché',
    recall: 'Entre un nombre et une lettre, le signe $\\times$ est sous-entendu : $4x = 4 \\times x$.',
    ex: 'Pour $x = 3$ : $4x = 4 \\times 3 = 12$.',
    more: [
      { q: '$7x$ pour $x = 2$', o: ['$14$', '$72$', '$9$'], a: 0, why: '$7 \\times 2$.' },
      { q: '$3x$ pour $x = 10$', o: ['$30$', '$310$', '$13$'], a: 0, why: '$3 \\times 10$.' },
      { q: '$2x$ pour $x = 8$', o: ['$16$', '$28$', '$10$'], a: 0, why: '$2 \\times 8$.' },
    ],
  },
  programme: {
    name: 'Un programme de calcul',
    recall: 'On fait les étapes du programme une par une, dans l’ordre où il les donne.',
    ex: 'Choisir $3$, ajouter $1$, puis multiplier par $5$ : $3 + 1 = 4$, puis $4 \\times 5 = 20$.',
    more: [
      {
        q: 'Choisir $2$, multiplier par $3$, puis ajouter $4$',
        o: ['$10$', '$18$', '$9$'],
        a: 0,
        why: '$2 \\times 3 = 6$, puis $6 + 4$.',
      },
      {
        q: 'Choisir $5$, soustraire $1$, puis multiplier par $2$',
        o: ['$8$', '$3$', '$9$'],
        a: 0,
        why: '$5 - 1 = 4$, puis $4 \\times 2$.',
      },
      {
        q: 'Choisir $4$, ajouter $2$, puis multiplier par $3$',
        o: ['$18$', '$10$', '$9$'],
        a: 0,
        why: '$4 + 2 = 6$, puis $6 \\times 3$.',
      },
    ],
  },
};
export const QUIZ = [
  {
    skill: 'priorites',
    q: '$3 \\times 4 + 2$ vaut…',
    o: ['$14$', '$18$', '$9$'],
    a: 0,
    why: 'La multiplication d’abord : $12 + 2$.',
    no: [
      'La multiplication d’abord.',
      'Tu as fait l’addition avant la multiplication : relis les priorités.',
      'Le signe $\\times$ s’est perdu : $3 \\times 4$ n’est pas $3 + 4$.',
    ],
  },
  {
    skill: 'valeur',
    q: 'Pour $x = 5$, l’expression $3x + 1$ vaut…',
    o: ['$16$', '$36$', '$9$'],
    a: 0,
    why: '$3 \\times 5 + 1 = 15 + 1$.',
    no: [
      'On remplace $x$ par $5$.',
      '$3x$ ne colle pas le $3$ et le $5$ : entre eux, un signe est caché.',
      '$3x$ n’est pas $3 + x$ : quel signe cache-t-il ?',
    ],
  },
  {
    skill: 'produit',
    q: 'Pour $x = 2$, $4x$ veut dire…',
    o: ['$4 \\times 2$', '$42$', '$4 + 2$'],
    a: 0,
    why: '$4x$ est un produit : $4 \\times x$.',
    no: [
      '$4x$ est un produit.',
      '$x$ est un nombre qu’on remplace, pas un chiffre qu’on colle derrière le $4$.',
      'Entre $4$ et $x$, le signe caché n’est pas une addition.',
    ],
  },
  {
    skill: 'programme',
    q: 'Choisir $6$, le multiplier par $2$, puis soustraire $5$. On obtient…',
    o: ['$7$', '$2$', '$3$'],
    a: 0,
    why: '$6 \\times 2 = 12$, puis $12 - 5$.',
    no: [
      'Les étapes dans l’ordre.',
      'Tu as soustrait d’abord : le programme multiplie en premier.',
      'Ton calcul ajoute $2$ : relis la première étape du programme.',
    ],
  },
];

export const YARD = {
  title: 'Qu’est-ce qu’une fonction ? Image et antécédent',
  tagline: 'un nombre entre, un seul nombre sort',
  world: 'La galerie des nombres',
  hello:
    'La galerie ouvre ses portes. *→* pour rouler, *↑ ↓* pour changer d’étage. Mon écran montre *le nombre que je transporte*.',
  method:
    'La méthode : je mets le nombre à la place de $x$ et je calcule ; j’écris $g(3) = 15$ ; je dis « $15$ est l’image de $3$, et $3$ un antécédent de $15$ ».',
  next: {
    title: 'Lire une fonction dans un tableau ou sur une courbe',
    path: '/courses/college/3e/organisation_gestion_donnees_fonctions/lire-une-fonction',
  },
  goals: [
    'calculer l’image d’un nombre avec une expression ou un programme de calcul',
    'écrire avec les notations $f(x)$ et $x \\mapsto f(x)$',
    'dire une égalité avec les mots image et antécédent',
  ],
  gates: GATES,
  // a return to the lesson starts before the gates of the gap he is in: his next stop is reached through its game
  gatesOnReturn: true,
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Quatre questions rapides : les priorités, une lettre à remplacer, un programme de calcul.',
      bravo: 'Les calculs sont prêts. Plus loin, une borne attend ta commande.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'La borne de commande',
      icon: '🗝',
      module: 1,
      key: {
        id: K.image,
        name: 'la clé de l’image',
        rule: `pour l’image de $5$ par $g$ : on remplace $x$ par $5$, puis on calcule\n$${g.calc(5)}$`,
      },
      bravo: `Le nombre de menus entre, le prix sort : $${g.calc(5)}$. Le prix est *l’image* du nombre de menus.`,
      machine: { kind: 'kiosk', fn: G, levels: TICKETS, mission: { stops: MISSIONS, id: 'k1' } },
    },
    {
      id: 'k2',
      name: 'L’écran de la borne',
      icon: '🗝',
      module: 2,
      key: {
        id: K.notation,
        name: 'la clé de l’écran',
        rule: `$g(2) = ${g.f(2)}$ : entre parenthèses ce qui entre, après le signe égal ce qui sort\n$${g.maps}$ : à chaque nombre $x$, *un seul* nombre`,
      },
      bravo: `Pour $2$ menus, la borne n’affiche qu’un seul prix : $g(2) = ${g.f(2)}$. Une fonction associe à chaque nombre *un seul* nombre.`,
      machine: { kind: 'kiosk', fn: G, levels: SCREENS, mission: { stops: MISSIONS, id: 'k2' } },
    },
    {
      id: 'k3',
      name: 'Le prix connu',
      icon: '🗝',
      module: 3,
      key: {
        id: K.mots,
        name: 'la clé des mots',
        rule: `$g(7) = ${g.f(7)}$ : $${g.f(7)}$ est l’image de $7$ par $g$\n$7$ est un antécédent de $${g.f(7)}$ par $g$`,
      },
      bravo: `$g(7) = ${g.f(7)}$ : ce qui sort, $${g.f(7)}$, est *l’image* de $7$ ; ce qui entre, $7$, est *un antécédent* de $${g.f(7)}$.`,
      machine: { kind: 'kiosk', fn: G, levels: ORDERS, mission: { stops: MISSIONS, id: 'k3' } },
    },
    {
      id: 'carnet',
      name: 'Le carnet de commandes',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Sur la borne ou sur ta copie : calculer, écrire, dire.',
      // three written answers in a row: then a game (« Les portiques », the 4th puzzle of GATES) before the exam sheet
      gatesAfter: true,
      rounds: [() => written(WRITTEN.image), () => written(WRITTEN.notation), () => written(WRITTEN.mots)],
    },
    {
      id: 'brevet',
      name: 'Le point information : défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'L’expression, l’image, les deux mots : les trois clés.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'Le plan de la galerie : la fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les méthodes, un exemple, les pièges.',
      bravo: 'Tout est sur le plan de la galerie : la fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche({
            rules: [
              {
                rule: 'remplacer $x$, puis calculer',
                name: 'l’image d’un nombre',
                ex: `$${g.calc(3)}$`,
              },
              {
                rule: 'les étapes dans l’ordre',
                name: 'un programme de calcul',
                ex: `$${h.calc(4)}$`,
              },
              {
                rule: 'ce qui entre, entre parenthèses',
                name: 'la notation',
                ex: `$${g.maps}$`,
              },
              {
                rule: 'l’image sort, l’antécédent entre',
                name: 'les deux mots',
                ex: `$g(7) = ${g.f(7)}$`,
              },
            ],
            example: [
              `$f : x \\mapsto ${W1.a}x + ${W1.b}$`,
              `$f(${W1.x}) = ${W1.a} \\times ${W1.x} + ${W1.b} = ${y1}$`,
              `$${y1}$ est l’image de $${W1.x}$ par $f$`,
            ],
            traps: [
              'Coller le $4$ de $4x$ devant le nombre.',
              'Faire les étapes d’un programme dans le désordre.',
              'Échanger image et antécédent.',
            ],
            words: [
              ['image', 'le nombre qui sort de la fonction'],
              ['antécédent', 'un nombre qui entre dans la fonction'],
              [`$g(3)$`, `le nombre que $g$ associe à $3$, ici $${frTex(g.f(3))}$`],
            ],
          }),
      ],
    },
  ],
};
