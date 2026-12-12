/**
 * « Le musée des automates » — the STORY of `multiples-et-diviseurs-communs` in its flat world `automata-museum`
 * (kit2d): everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_MULTIPLES_ET_DIVISEURS_COMMUNS.md.
 * A small museum of old automata reopens on Saturday; each machine repeats its movement with its own rhythm, and the
 * visitors want to see them move TOGETHER. Zéro walks from room to room through four places, always forward (one per
 * key, `keys.js › K`):
 *   1 « La boîte à musique » (P1, K.pilier)     a paper tape punched by two rhythms, played, then cut into a loop;
 *   2 « La toile de fond »   (P2, K.facteurs)   a canvas whose length is made of prime cards: two friezes, whole or cut;
 *   3 « Les engrenages »     (P3, K.rendezvous) two meshed wheels cranked until their marks meet again: turns, a duration;
 *   4 « Le calendrier »      (P3, K.equipes)    automata that play one day then rest, pegs on the great hall's calendar.
 * The opening question — the rooster every 24 min, the drum every 32 min, together at 10 h: when again? — is proved at
 * the end as a brevet copy. Every number is computed again by `story.test.js` with its own oracle. Rules: a wrong answer
 * is told by HIS value, never followed by the right one; no clock; choices dealt anew. « multiple commun » is named at
 * the end of the music box's first DIRE, « plus petit multiple commun » at its second; never « PPCM ». French typography
 * is set by `deep()` below.
 */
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
/** A number of four digits or more as a sentence writes it: a narrow no-break space between the thousands. */
const n = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
/** « le magicien et l’acrobate » — names said as a list. */
const listed = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} et ${xs.at(-1)}` : String(xs[0]));
const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);

/** The numbers of the story, re-computed by `story.test.js`. */
// the opening question: the rooster and the drum, together at 10 h
export const HOOK_RHYTHMS = { a: 24, b: 32, h: 10 };
// place 1: the tape of goals 1 and 2; the predictions; 7 and 11; Nino's product; the copy (the birds, 32 s and 80 s)
export const MUSIC = {
  first: [12, 16],
  predict: [
    [12, 21],
    [9, 21],
    [15, 25],
    [7, 28],
  ],
  coprime: [7, 11],
  nino: 192,
  copy: [32, 80],
};
// place 2: the canvas of goals 1 and 2; the predictions; the cards alone; Nino's 21; the copy (126 mm and 140 mm)
export const CLOTH = {
  first: [30, 50],
  powers: [36, 120],
  predict: [
    [45, 54],
    [28, 49],
    [22, 77],
    [13, 20],
  ],
  cardsOnly: [63, 105],
  nino: 21,
  copy: [126, 140],
};
// place 3: the wheels of goals 1 and 2; the predictions (the wheel asked: 'a' the small, 'b' the large); the turntables;
// the meeting and the sharing; the copy (42 and 60 teeth)
export const WHEELS = {
  first: [14, 35],
  set: [20, 32],
  predict: [
    [21, 28, 'a'],
    [16, 28, 'b'],
    [12, 42, 'a'],
    [18, 42, 'b'],
  ],
  duration: [48, 64],
  start: 15,
  meet: [6, 14],
  share: [39, 65],
  copy: [42, 60],
};
// place 4: the rests of goal 1 and the dragon's; the predictions (rests); the count up to day 60; the copy (three rests)
export const DAYS = {
  first: [3, 9],
  dragon: 11,
  predict: [
    [13, 15],
    [7, 17],
    [4, 7],
    [5, 19],
  ],
  countTo: 60,
  copy: [6, 19, 27],
};

const STORY0 = {
  title: 'Le musée des automates',
  subtitle: 'La veille de la réouverture',
  lead: '⚙️ Le musée des automates',
  hello: 'Samedi, le petit musée des automates rouvre. Aujourd’hui, Zéro aide Mme Vidal à régler ses machines.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    // Zéro's card: four lines at most (the long sentence was five in the walk, 2026-12-12)
    ask: 'Le coq chante toutes les 24 min, le tambour toutes les 32 min. Ensemble à 10 h : quand de nouveau ?',
    answers: [
      ['h1056', 'À 10 h 56'],
      ['h1136', 'À 11 h 36'],
      ['h2248', 'À 22 h 48'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de la visite. En route pour le musée !',
    right: 'h1136',
    key: K.rendezvous,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: '$2^{5} \\times 3 = 96$ min après 10 h : à 11 h 36',
    // what the question's picture draws (the world's `art.hook`): the two rhythms and the clock, nothing of the answer
    rhythms: HOOK_RHYTHMS,
    closeSay: 'Dernière étape : le coq et le tambour, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'Le coq chante toutes les 24 min, le tambour joue toutes les 32 min. Ils ont joué ensemble à 10 h. 1) Décompose 24 et 32 en produits de facteurs premiers. 2) Dans combien de minutes joueront-ils de nouveau ensemble ? 3) À quelle heure ?',
      lines: [
        // an exponent cannot be a hole of the page (a hole stands outside a formula): it is named n
        '$24 = 2^{3} \\times 3$ et $32 = 2^{n}$ avec $n =$ [[5]]',
        'Ils joueront ensemble dans [[96]] min, soit 1 h [[36]] min.',
        'Ils joueront de nouveau ensemble à [[11]] h [[36]].',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. A topic with `path` links to
  //    its built lesson; one without shows its name alone ──
  check: {
    title: 'Le check-up',
    intro: 'Avant la visite, un tour rapide : multiples, facteurs premiers, PGCD et durées.',
    topics: {
      multiples: { name: 'Multiples et diviseurs' },
      facteurs: {
        name: 'Décomposer en facteurs premiers',
        path: '/courses/college/3e/nombres_calculs/decomposer-en-facteurs-premiers',
      },
      pgcd: { name: 'Trouver le PGCD', path: '/courses/college/3e/nombres_calculs/trouver-le-pgcd' },
      durees: { name: 'Durées' },
    },
    questions: [
      {
        topic: 'multiples',
        q: 'Lequel est un multiple de 9 ?',
        right: '54',
        wrong: [
          ['49', '$49 = 9 \\times 5 + 4$ : il reste 4.'],
          ['56', '$56 = 9 \\times 6 + 2$ : il reste 2.'],
        ],
      },
      {
        topic: 'facteurs',
        q: '$2^{2} \\times 3 \\times 5$ vaut…',
        right: '60',
        wrong: [
          ['30', '$2^{2}$ vaut $2 \\times 2$, et non 2.'],
          ['45', '45 est impair : un produit qui contient 2 est pair.'],
        ],
      },
      {
        topic: 'facteurs',
        q: 'Quelle est la décomposition de 48 en facteurs premiers ?',
        right: '$2^{4} \\times 3$',
        wrong: [
          ['$6 \\times 8$', '6 et 8 ne sont pas des nombres premiers.'],
          ['$2^{3} \\times 3$', '$2^{3} \\times 3$ vaut 24.'],
        ],
      },
      {
        topic: 'pgcd',
        q: '$\\text{PGCD}(21 ; 49)$ vaut…',
        right: '7',
        wrong: [
          ['3', '3 ne divise pas 49.'],
          ['147', '147 est plus grand que les deux nombres : il ne les divise pas.'],
        ],
      },
      {
        topic: 'durees',
        q: '75 minutes, c’est…',
        right: '1 h 15 min',
        wrong: [
          ['1 h 25 min', 'Une heure, c’est 60 minutes : $75 - 60 = 15$.'],
          ['7 h 05 min', '75 minutes, c’est un peu plus d’une heure.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'musique',
      name: 'La musique',
      icon: '🎵',
      key: K.pilier,
      module: 1,
      set: {
        ...MUSIC,
        names: ['le tambour', 'la cloche'],
        unit: 'crans',
        together: [
          r('Aux crans qui sont multiples de 12 et aussi de 16'),
          w('Au cran 28, car $12 + 16 = 28$', '28 n’est ni un multiple de 12 ni un multiple de 16.', 'somme'),
          w('Une seule fois, au départ', 'La bande a sonné double au cran 48.'),
        ],
        step: [
          r('On ajoute 48 : ce sont les multiples de 48'),
          w('On ajoute 12', 'Au cran 60, la cloche ne frappe pas.'),
          w('On double à chaque fois', 'Après 96, le suivant est 144, pas 192.'),
        ],
        ninoSays: [
          r('192 est un multiple commun, mais pas le plus petit'),
          w('192 n’est pas un multiple de 16', '$192 = 16 \\times 12$ : c’est un multiple de 16.'),
          w('C’est le bon cran', 'La bande sonne double bien avant, au cran 48.', 'produit'),
        ],
        copy: {
          ask: 'Un oiseau mécanique siffle toutes les 32 secondes, un autre toutes les 80 secondes. Ils viennent de siffler ensemble. 1) Écris les premiers multiples de 32 et de 80. 2) Dans combien de secondes siffleront-ils ensemble pour la première fois ?',
          lines: [
            'Multiples de 32 : 32 ; 64 ; 96 ; [[128]] ; [[160]].',
            'Multiples de 80 : 80 ; [[160]].',
            'Ils siffleront ensemble dans [[160]] secondes.',
          ],
        },
      },
    },
    {
      id: 'toile',
      name: 'La toile',
      icon: '🧵',
      key: K.facteurs,
      module: 2,
      set: {
        ...CLOTH,
        exponent: [
          r('3, le plus grand des deux'),
          w('2, le plus petit des deux', '120 a besoin de trois facteurs 2.', 'pgcd'),
          w('5, car $2 + 3 = 5$', 'Trois facteurs 2 suffisent aux deux nombres.', 'somme'),
        ],
        five: [
          r('Oui : sans lui, la longueur ne contient pas 120'),
          w('Non : il n’est pas commun', 'Sans le 5, la toile coupe le motif de 120 cm.', 'pgcd'),
          w('Oui, mais deux fois', 'Un seul 5 suffit : 120 n’en a qu’un.', 'produit'),
        ],
        ninoSays: [
          r('Leur PGCD : il a pris les plus petits exposants'),
          w('Un multiple commun trop petit', '21 est plus petit que 63 : ce n’est pas un de ses multiples.', 'pgcd'),
          w('Le plus petit multiple commun', 'Une toile de 21 cm coupe les deux motifs.', 'pgcd'),
        ],
        inside: [
          r('Oui : chaque facteur du second est dans le premier'),
          w('Non : il faut d’abord les calculer', 'Les facteurs suffisent : $2^{3}$ et 5 sont dans le premier.'),
          w('Non : les exposants de 2 ne sont pas égaux', 'Quatre facteurs 2 contiennent trois facteurs 2.'),
        ],
        copy: {
          ask: 'Une toile porte deux motifs, l’un de 126 mm, l’autre de 140 mm. 1) Décompose 126 et 140 en produits de facteurs premiers. 2) Quelle est la plus petite longueur qui contient chaque motif un nombre entier de fois ?',
          lines: [
            '$126 = 2 \\times 3^{2} \\times$ [[7]] et $140 = 2^{2} \\times$ [[5]] $\\times$ [[7]]',
            'La plus petite longueur est [[1260]] mm.',
            'Elle contient [[10]] motifs de 126 mm et [[9]] motifs de 140 mm.',
          ],
        },
      },
    },
    {
      id: 'roues',
      name: 'Les engrenages',
      icon: '⚙️',
      key: K.rendezvous,
      module: [],
      set: {
        ...WHEELS,
        tables: ['la danseuse', 'le joueur de flûte'],
        notes: {
          meet: ['Deux lampes s’allument toutes les 6 s', 'et toutes les 14 s.', 'Quand se rallument-elles ensemble ?'],
          share: ['Deux tiges de 39 cm et de 65 cm', 'coupées en morceaux égaux,', 'les plus longs possible.'],
        },
        shareGcd: 13,
        counts: [
          r('Les dents passées jusqu’au premier rendez-vous'),
          w('Les tours de la petite roue', 'Elle a fait 8 tours, et 160 dents sont passées.', 'unite'),
          w('Les dents des deux roues ensemble', '$20 + 32 = 52$ : les repères ne sont pas face à face.', 'somme'),
        ],
        more: [
          r('La plus petite'),
          w('La plus grande', 'Elle a fait 5 tours pendant que l’autre en faisait 8.'),
          w('Autant l’une que l’autre', 'Pas avec 20 et 32 dents : 8 tours d’un côté, 5 de l’autre.'),
        ],
        ninoSays: [
          r('192 compte des secondes : elle fait 4 tours'),
          w('Il fallait 48 tours', '48 est la durée d’un tour, en secondes.', 'unite'),
          w('Rien', '192 tours de 48 s dureraient plus de 2 heures.', 'unite'),
        ],
        copy: {
          ask: 'Deux roues de 42 et 60 dents s’engrènent, repères face à face. Une dent passe chaque seconde. On donne $42 = 2 \\times 3 \\times 7$ et $60 = 2^{2} \\times 3 \\times 5$. 1) Au bout de combien de secondes les repères se retrouvent-ils ? 2) Combien de tours chaque roue a-t-elle faits ?',
          lines: [
            'Le plus petit multiple commun de 42 et 60 est [[420]].',
            'Les repères se retrouvent au bout de [[420]] s, soit [[7]] min.',
            'La petite roue a fait [[10]] tours, la grande [[7]] tours.',
          ],
        },
      },
    },
    {
      id: 'calendrier',
      name: 'Le calendrier',
      icon: '📆',
      key: K.equipes,
      // the gears' key and this one prove module 3 together (`keys.js › MODULE_KEYS`): it is marked here
      module: 3,
      set: {
        ...DAYS,
        autos: {
          magician: 'le magicien',
          acrobat: 'l’acrobate',
          dragon: 'le dragon',
          juggler: 'le jongleur',
          walker: 'le funambule',
        },
        cycle: [
          r('Tous les 12 jours'),
          w('Tous les 11 jours', 'Il faut compter aussi le jour où il joue.', 'repos'),
          w('Tous les 13 jours', '$1 + 11 = 12$, et non 13.'),
        ],
        day21: [
          r('On part du jour 1 : 20 jours plus tard, c’est le jour 21'),
          w('Parce que 21 est un multiple commun', '21 n’est ni un multiple de 4 ni un multiple de 10.', 'jour-un'),
          w('On ajoute un jour de repos', 'Le repos est déjà dans le cycle.', 'repos'),
        ],
        weekday: [
          r('Un dimanche'),
          w('Un samedi', 'Le jour 7 est un dimanche, et le jour 21 est dans sa colonne.'),
          w('Un lundi', 'Les lundis sont les jours 1, 8, 15, 22…'),
        ],
        ninoSays: [
          r('Il a oublié le jour où chacun joue : les cycles sont 4 et 10'),
          w('Il fallait ajouter : $3 + 9 = 12$', 'Le jour 12, le magicien se repose.', 'somme'),
          w('C’est juste', 'Le jour 27, l’acrobate se repose.', 'produit'),
        ],
        copy: {
          ask: 'Trois automates jouent ensemble le jour 1. Ensuite, chacun joue 1 jour puis se repose : le premier 6 jours, le deuxième 19 jours, le troisième 27 jours, et ainsi de suite. 1) Donne la durée de chaque cycle. 2) Quel jour joueront-ils de nouveau tous les trois ?',
          lines: [
            'Les cycles durent 7, [[20]] et [[28]] jours.',
            'Le plus petit multiple commun est $2^{2} \\times 5 \\times 7 =$ [[140]].',
            'Ils joueront de nouveau ensemble le jour [[141]].',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.pilier]: {
      icon: '🎵',
      title: 'Multiples communs',
      idea: 'Deux rythmes partis ensemble se retrouvent à leurs multiples communs. Le plus petit qui n’est pas 0 est leur plus petit multiple commun.',
      formula: '48 = 12 \\times 4 \\quad 48 = 16 \\times 3',
      method: [
        'J’écris les multiples du plus grand nombre.',
        'Je garde le premier qui est aussi un multiple de l’autre.',
        'C’est le plus petit multiple commun.',
      ],
      trap: 'Le produit $12 \\times 16 = 192$ est un multiple commun, mais pas le plus petit : c’est 48.',
      exam: {
        ask: 'Trouve le plus petit multiple commun de 12 et 28.',
        answer: ['Multiples de 28 : 28, 56, 84…', '$84 = 12 \\times 7$ : le plus petit multiple commun est 84.'],
      },
      short: 'le premier rendez-vous de deux rythmes',
      lab: { kind: 'tape', first: [12, 16] },
    },
    [K.facteurs]: {
      icon: '🧵',
      title: 'Par les facteurs premiers',
      idea: 'On décompose les deux nombres. Le plus petit multiple commun prend tous les facteurs premiers, chacun avec son plus grand exposant.',
      formula: '2^{4} \\times 3 \\times 5 = 240',
      method: [
        'Je décompose chaque nombre en facteurs premiers.',
        'Je prends tous les facteurs, communs ou non.',
        'Je garde pour chacun le plus grand exposant.',
      ],
      trap: 'Les plus petits exposants donnent le PGCD : $2^{3} = 8$, et 8 n’est pas un multiple de 40.',
      exam: {
        ask: 'On donne $24 = 2^{3} \\times 3$ et $90 = 2 \\times 3^{2} \\times 5$. Calcule leur plus petit multiple commun.',
        answer: [
          'Chaque facteur, avec son plus grand exposant : $2^{3}$, $3^{2}$ et 5.',
          '$2^{3} \\times 3^{2} \\times 5 = 360$',
        ],
      },
      short: 'tous les facteurs, au plus grand exposant',
      lab: { kind: 'canvas', first: [36, 120] },
    },
    [K.rendezvous]: {
      icon: '⚙️',
      title: 'Rendez-vous : des tours, une durée',
      idea: 'Deux rythmes partis ensemble se retrouvent après leur plus petit multiple commun. Chacun a fait ce nombre divisé par sa période : ses tours.',
      formula: '160 = 20 \\times 8 \\quad 160 = 32 \\times 5',
      method: [
        'Je calcule le plus petit multiple commun des deux périodes.',
        'C’est la durée, ou le nombre de dents, jusqu’au rendez-vous.',
        'Je le divise par chaque période : les tours.',
      ],
      trap: '160 compte des dents, pas des tours : la petite roue fait $160 \\div 20 = 8$ tours.',
      exam: {
        ask: 'Deux roues de 16 et 20 dents s’engrènent. Combien de tours fait chacune jusqu’au premier rendez-vous ?',
        answer: [
          'Le plus petit multiple commun de 16 et 20 est 80.',
          '$80 \\div 16 = 5$ et $80 \\div 20 = 4$ : 5 tours et 4 tours.',
        ],
      },
      short: 'le multiple commun, puis les tours ou la durée',
      lab: { kind: 'gears', first: [20, 32] },
    },
    [K.equipes]: {
      icon: '⏳',
      title: 'Plusieurs rythmes, depuis le jour 1',
      idea: 'Jouer 1 jour puis se reposer $x$ jours fait un cycle de $x + 1$ jours. Partis ensemble le jour 1, ils rejouent ensemble le jour $1 +$ le plus petit multiple commun des cycles.',
      formula: '1 + 20 = 21',
      method: [
        'J’ajoute le jour de jeu au repos : la durée du cycle.',
        'Je calcule le plus petit multiple commun des cycles.',
        'Le jour cherché vient ce nombre de jours après le jour 1.',
      ],
      trap: 'Le cycle est le repos plus un jour, et le jour est le multiple plus un : avec des cycles de 4 et 10, c’est le jour 21, pas le jour 20.',
      exam: {
        ask: 'Deux automates jouent le jour 1, puis se reposent 2 jours et 4 jours. Quel jour rejouent-ils ensemble ?',
        answer: [
          'Cycles de 3 et 5 jours : le plus petit multiple commun est 15.',
          'Ils rejouent ensemble le jour $1 + 15 = 16$.',
        ],
      },
      short: 'le jour 1, plus le multiple des cycles',
      lab: { kind: 'calendar', first: [3, 9] },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    somme: { name: 'Les deux rythmes ajoutés' },
    produit: { name: 'Le produit, ou un multiple commun qui n’est pas le plus petit' },
    pgcd: { name: 'Les plus petits exposants : le PGCD' },
    unite: { name: 'Des dents ou des secondes lues comme des tours' },
    repos: { name: 'Le jour de jeu oublié dans le cycle' },
    'jour-un': { name: 'Compté depuis le jour 0, et non le jour 1' },
    partage: { name: 'Un partage pris pour une rencontre, ou l’inverse' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre carnets à trier, puis le coq et le tambour.',
    questions: [
      {
        key: K.pilier,
        q: 'Le plus petit multiple commun de 4 et 14 est…',
        right: '28',
        wrong: [
          ['56', '$4 \\times 14 = 56$ est un multiple commun, mais il en existe un plus petit.'],
          ['2', '2 divise 4 et 14 : c’est un diviseur commun.'],
        ],
      },
      {
        key: K.pilier,
        q: 'Le plus petit multiple commun de 9 et 30 est…',
        right: '90',
        wrong: [
          ['270', '$9 \\times 30 = 270$ est un multiple commun, mais il en existe un plus petit.'],
          ['39', '$9 + 30 = 39$, et 39 n’est pas un multiple de 9.'],
        ],
      },
      {
        key: K.facteurs,
        q: 'Le plus petit multiple commun de $2^{3} \\times 5$ et $2^{2} \\times 7$ est…',
        right: '$2^{3} \\times 5 \\times 7$',
        wrong: [
          ['$2^{2}$', '$2^{2}$ divise les deux nombres : c’est un diviseur commun.'],
          ['$2^{5} \\times 5 \\times 7$', 'On garde le plus grand exposant de 2, sans additionner : 3.'],
        ],
      },
      {
        key: K.rendezvous,
        q: 'Roues de 15 et 36 dents : combien de tours fait la petite roue jusqu’au premier rendez-vous ?',
        right: '12',
        wrong: [
          ['180', '180 compte les dents passées, pas les tours.'],
          ['5', 'Cinq tours, c’est la grande roue.'],
        ],
      },
      {
        key: K.equipes,
        q: 'Repos de 3 jours et de 8 jours, ensemble le jour 1. Quel jour joueront-ils de nouveau ensemble ?',
        right: 'Le jour 37',
        wrong: [
          ['Le jour 36', '36 jours APRÈS le jour 1, on est le jour 37.'],
          ['Le jour 25', 'Le cycle compte aussi le jour de jeu : 4 jours et 9 jours.'],
        ],
      },
    ],
    // four notebooks: a situation, what it asks for — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.rendezvous,
        text: '📓 Deux lampes s’allument toutes les 10 s et toutes les 24 s. Quand se rallument-elles ensemble ? On cherche…',
        choices: [
          r('Un multiple commun : 120 s'),
          w(
            'Un diviseur commun',
            'Un diviseur commun vaut au plus 10 s : la lampe de 24 s ne s’est pas encore rallumée.',
            'partage',
          ),
          w('Leur somme, 34 s', 'À 34 s, la lampe de 10 s ne s’allume pas.', 'somme'),
        ],
      },
      {
        key: K.rendezvous,
        text: '📓 72 perles et 96 anneaux en sachets identiques, le plus de sachets possible. On cherche…',
        choices: [
          r('Un diviseur commun : 24 sachets'),
          w('Un multiple commun', 'Avec 288 sachets, il n’y aurait pas assez de perles.', 'partage'),
          w('Le plus petit nombre, 72 sachets', 'En 72 sachets, les 96 anneaux ne se partagent pas également.'),
        ],
      },
      {
        key: K.facteurs,
        text: '📓 Des frises de 35 cm et de 42 cm sur une même toile, sans motif coupé, la plus courte. On cherche…',
        choices: [
          r('Un multiple commun : 210 cm'),
          w('Un diviseur commun', 'Une toile de 7 cm coupe les deux motifs.', 'partage'),
          w('Leur produit, 1 470 cm', 'C’est un multiple commun, mais 210 en est un plus petit.', 'produit'),
        ],
      },
      {
        key: K.rendezvous,
        text: '📓 Deux tiges de 56 cm et 84 cm coupées en morceaux égaux, les plus longs possible. On cherche…',
        choices: [
          r('Un diviseur commun : 28 cm'),
          w('Un multiple commun', 'Un multiple commun de 56 et 84 est plus long que les deux tiges.', 'partage'),
          w('La plus petite tige, 56 cm', 'La tige de 84 cm en morceaux de 56 cm laisse 28 cm.'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    musique: {
      hello: 'Voici la boîte à musique de Mme Vidal. Sa bande de papier a 100 crans, numérotés à partir de 0.',
      goalPunch: 'Percer la bande',
      goalLoop: 'Le plus petit',
      first: 'Le tambour frappe tous les 12 crans, la cloche tous les 16. Perce d’abord les trous du tambour.',
      drumQ: 'Le tambour frappe tous les 12 crans, à partir du cran 0. Où perces-tu ?',
      bellQ: 'La cloche frappe tous les 16 crans, à partir du cran 0. Où perces-tu ?',
      punchHow: 'Glisse le poinçon sur la bande, ou tape le cran. Puis « Percer ».',
      punchLabel: 'cran',
      punchBtn: 'Percer',
      notch: 'Tape un cran de la bande : un nombre entier de 1 à 99.',
      already: (v) => `Le cran ${v} est déjà percé.`,
      notMultiple: (v, k) => `${n(v)} n’est pas un multiple de ${k}.`,
      holeOk: (v, name) => `Un trou au cran ${v} : ${name} y frappera. Le suivant ?`,
      rowAuto: (name) => `Trois trous justes ! Le poinçon finit seul la rangée : ${name} a son rythme.`,
      bellGo: 'Au tour de la cloche : un trou tous les 16 crans.',
      play: 'Les deux rangées sont percées. Écoute la bande !',
      together: 'Ensemble : au cran 0, au cran 48, au cran 96.',
      loop: 'Mme Vidal veut une bande la plus courte possible, qui recommence en boucle juste. Coupe-la.',
      cutQ: 'Où coupes-tu la bande pour qu’elle recommence juste ?',
      cutHow: 'Glisse les ciseaux, ou tape le nombre de crans. Puis « Couper ».',
      cutLabel: 'longueur de la bande',
      cutBtn: 'Couper et jouer ✂️',
      loopOffA: (v) => `À ${v}, le tambour n’a pas fini son pas.`,
      loopOffB: (v) => `À ${v}, la cloche n’a pas fini son pas.`,
      loopBoth: (v) => `À ${v}, ni le tambour ni la cloche n’a fini son pas.`,
      loopLong: 'Juste. Mais une bande plus courte marche aussi.',
      loopOk: 'La bande de 48 crans recommence juste : c’est la plus courte.',
      dire: 'Regarde la bande : les colonnes lumineuses et les deux rangées.',
      dire1Q: 'Le tambour et la cloche frappent ensemble…',
      named1: 'Oui ! Un nombre qui est un multiple de 12 et de 16 à la fois est un multiple commun de 12 et 16.',
      dire2Q: '0, 48, 96, 144… Comment passe-t-on de l’un à l’autre ?',
      named2: 'Oui ! 48, le plus petit qui n’est pas 0, est le plus petit multiple commun de 12 et 16.',
      predict: 'D’autres bandes arrivent. Annonce le premier cran double AVANT de jouer la bande.',
      predictQ: (a, b) =>
        `Le tambour tous les ${a} crans, la cloche tous les ${b}. À quel cran sonnent-ils ensemble pour la première fois après le départ ?`,
      predictSmall: 'tape le cran',
      wholeNotch: 'Au cran 0, ils partent ensemble : tape un cran après le départ, un nombre entier.',
      past: (v) => `La bande n’a que 100 crans : le cran ${n(v)} n’y est pas.`,
      neither: (v) => `Au cran ${v}, ni le tambour ni la cloche ne frappe.`,
      notA: (v) => `Au cran ${v}, le tambour ne frappe pas.`,
      notB: (v) => `Au cran ${v}, la cloche ne frappe pas.`,
      notFirst: (v) => `Au cran ${v}, ils frappent ensemble, mais la bande a sonné double avant.`,
      nextBtn: 'Une autre bande →',
      predOk: 'La bande sonne double à ton cran : bien vu !',
      coprime: 'Une nouvelle bande : le tambour tous les 7 crans, la cloche tous les 11. Même question.',
      coprimeOk: 'Au cran 77, pour la première fois. Ici, le produit est le plus petit.',
      nino: 'Nino écrit : « Pour 12 et 16, je multiplie : 192. »',
      ninoQ: 'Qu’en dis-tu ?',
      ninoOk: 'Oui. 192 est un multiple commun de 12 et 16, mais la bande sonne double dès 48.',
      beyond: 'La bande continue après 100. Donne deux multiples communs de 12 et 16 plus grands que 100.',
      beyondQ: 'Deux multiples communs de 12 et 16, plus grands que 100 ?',
      beyondSmall: 'tape deux nombres différents',
      beyondFirstLabel: 'un premier',
      beyondSecondLabel: 'un second',
      notBeyond: (v) => `${n(v)} n’est pas plus grand que 100.`,
      same: 'Tape deux nombres différents.',
      beyondOk: 'Oui ! Les multiples communs de 12 et 16 sont les multiples de 48.',
      copy: 'Dernière étape de la boîte à musique : les oiseaux mécaniques, comme au brevet.',
    },
    toile: {
      hello: 'Voici la toile de fond du théâtre de marionnettes. Elle tourne sur deux rouleaux.',
      goalSew: 'Coudre la toile',
      goalPowers: 'Avec les puissances',
      first: 'Arbres tous les 30 cm, nuages tous les 50 cm : le produit des cartes du rail est la longueur.',
      sewQ: 'Quelle longueur pour que les deux frises tombent juste à la couture ?',
      sewHow: 'Glisse les cartes sur le rail, ou clique dessus. Puis « Coudre ».',
      sewBtn: 'Coudre 🧵',
      railEmpty: 'Le rail est vide : pose au moins une carte.',
      cutBoth: (L) => `Avec ${n(L)} cm, les deux frises sont coupées.`,
      cutOne: (L, len) => `Avec ${n(L)} cm, la frise de ${len} cm est coupée.`,
      lacks: (cards, f) => `Il manque ${cards} pour contenir $${f}$.`,
      extra: (cards) => `Juste, mais trop longue : ${cards} en trop.`,
      tooLong: (L) => `Une toile de ${n(L)} cm contient les deux motifs, mais une plus courte aussi.`,
      sewOk: 'Une toile de 150 cm : 5 arbres et 3 nuages, tous entiers.',
      powers: 'Fleurs tous les 36 cm, maisons tous les 120 cm. Un tiroir par facteur premier.',
      powersQ: 'Combien de cartes dans chaque tiroir ?',
      powersHow: 'tape l’exposant de chaque facteur, puis « Coudre »',
      expLabel: (p) => `facteur ${p}`,
      wholeExp: 'Un exposant est un nombre entier : 0, 1, 2…',
      expBig: 'Un exposant de 0 à 6 suffit ici.',
      expLow: (pw, len) => `Avec $${pw}$, la frise de ${len} cm est coupée.`,
      expHigh: (pw) => `Juste, mais trop longue : $${pw}$, c’est plus qu’il ne faut.`,
      powersOk: 'Une toile de 360 cm : 10 fleurs et 3 maisons.',
      dire: 'Regarde les tiroirs et les deux décompositions.',
      dire1Q: 'Pour que la longueur contienne 36 et 120, quel exposant prend-on pour 2 ?',
      named1: 'Oui ! Chaque facteur premier est pris avec son plus grand exposant.',
      dire2Q: '5 n’est que dans 120. Le prend-on ?',
      named2: 'Oui ! Le plus petit multiple commun : tous les facteurs, chacun à son plus grand exposant.',
      predict: 'D’autres toiles arrivent. Annonce la plus petite longueur AVANT de coudre.',
      predictQ: (a, b) => `Motifs de ${a} cm et de ${b} cm : quelle est la plus petite longueur de toile ?`,
      predictSmall: 'tape la longueur',
      wholeLen: 'Une longueur est un nombre entier de centimètres, plus grand que 0.',
      nextBtn: 'Une autre toile →',
      predOk: 'Les deux frises tombent juste : bien vu !',
      cardsOnly: 'Plus de toile : les cartes seules. Des motifs de 63 cm et de 105 cm.',
      cardsQ: (a, b) => `Quel est le plus petit multiple commun de ${a} et ${b} ?`,
      notMultiple: (v, k) => `${n(v)} n’est pas un multiple de ${k}.`,
      notSmallest: (v) => `${n(v)} est un multiple commun, mais pas le plus petit.`,
      cardsOk: 'Oui : chaque facteur, avec son plus grand exposant.',
      nino: 'Nino écrit : « Pour 63 et 105, je prends les facteurs communs : 21. »',
      ninoQ: 'Qu’a-t-il trouvé ?',
      ninoOk: 'Oui. Avec les plus petits exposants, il a trouvé leur PGCD, pas un multiple commun.',
      inside: 'Mme Vidal montre deux étiquettes, sans les calculer.',
      insideQ: 'Le premier nombre est-il un multiple du second ?',
      insideOk: 'Oui : chaque facteur du second est dans le premier.',
      copy: 'Dernière étape de la toile : les deux motifs, comme au brevet.',
    },
    roues: {
      hello: 'Voici le mécanisme de la danseuse, ouvert : deux roues dentées, un repère rouge sur chacune.',
      goalCrank: 'Tourner jusqu’au rendez-vous',
      goalSet: 'Régler sans tourner',
      first: '14 dents et 35 dents, les repères face à face. Tourne la manivelle jusqu’à ce qu’ils se retrouvent.',
      crankQ: 'Tourne la manivelle : quand les repères se retrouvent-ils ?',
      crankHow: 'Fais tourner la poignée autour de la petite roue, ou tiens la flèche →.',
      met: 'Les repères se retrouvent après 70 dents : 5 tours et 2 tours. 70 est un multiple de 14 et de 35.',
      set: 'Roues de 20 et 32 dents, manivelle bloquée : règle le nombre de tours de chaque roue.',
      setQ: 'Combien de tours fait chaque roue jusqu’au rendez-vous ?',
      setHow: 'tape les deux nombres de tours, puis « Jouer »',
      turnsSmallLabel: 'tours, roue de 20',
      turnsLargeLabel: 'tours, roue de 32',
      playBtn: 'Jouer ▶',
      wholeTurns: 'Un nombre de tours est un nombre entier, plus grand que 0.',
      impossible: (ta, tb) =>
        `La première fait passer ${n(ta)} dents, la seconde ${n(tb)} : elles s’engrènent, c’est impossible.`,
      before: 'Les repères se retrouvent. Mais ils se sont déjà retrouvés avant.',
      setOk: 'Huit tours et cinq tours : les repères se retrouvent pour la première fois.',
      dire: 'Regarde les compteurs.',
      dire1Q: 'Que compte le plus petit multiple commun de 20 et 32 ?',
      named1: 'Oui ! 160 compte les dents passées jusqu’au premier rendez-vous ; les tours s’en déduisent.',
      dire2Q: 'Quelle roue fait le plus de tours ?',
      named2: 'Oui ! La petite roue a moins de dents : elle fait plus de tours.',
      predict: 'D’autres mécanismes arrivent. Annonce le nombre de tours AVANT de les jouer.',
      predictSmallQ: (a, b) =>
        `Roues de ${a} et ${b} dents. Combien de tours fait la petite roue jusqu’au premier rendez-vous ?`,
      predictLargeQ: (a, b) =>
        `Roues de ${a} et ${b} dents. Combien de tours fait la grande roue jusqu’au premier rendez-vous ?`,
      predictSmall: 'tape le nombre de tours',
      predOff: (v) => `Après ${n(v)} tours, les repères ne sont pas face à face.`,
      predLate: (v) => `Après ${n(v)} tours, ils se retrouvent, mais ils s’étaient déjà retrouvés avant.`,
      nextBtn: 'Un autre mécanisme →',
      predOk: 'Les repères se retrouvent à ton tour : bien vu !',
      duration: 'La danseuse fait un tour en 48 s, le joueur de flûte en 64 s. Ils partent ensemble à 15 h.',
      durationQ: 'Dans combien de secondes seront-ils de nouveau ensemble face au public ?',
      durationSmall: 'tape la durée',
      wholeSecs: 'Une durée en secondes est un nombre entier.',
      durOff: (v, name) => `Après ${n(v)} s, ${name} n’a pas fini son tour.`,
      durLate: (v) => `Après ${n(v)} s, ils sont ensemble, mais ils l’étaient déjà avant.`,
      durationOk: '192 s : 4 tours de la danseuse, 3 du joueur de flûte.',
      clockQ: 'L’horloge de la salle : écris 192 s en minutes et secondes.',
      clockSmall: 'tape les minutes, puis les secondes',
      minLabel: 'minutes',
      secLabel: 'secondes',
      sixty: 'Une minute, c’est 60 secondes : les secondes vont de 0 à 59.',
      clockOff: (m, s) => `${m} min ${s} s ne font pas 192 s.`,
      clockOk: 'Trois minutes et douze secondes : ils se retrouvent à 15 h 03 min 12 s.',
      nino: 'Nino répond : « La danseuse fait 192 tours. »',
      ninoQ: 'Qu’a-t-il confondu ?',
      ninoOk: 'Oui. 192 compte des secondes : la danseuse fait 4 tours.',
      notes: 'Karim a deux fiches. Une rencontre, ou un partage ? Accroche chacune au bon crochet.',
      notesQ: 'Accroche chaque fiche au bon crochet.',
      notesHow: 'Glisse une fiche sur un crochet, ou clique sur la fiche puis sur le crochet.',
      hookMeetLabel: 'ils se retrouvent',
      hookShareLabel: 'on partage',
      meetAsShare:
        'Les lampes ne se rallument pas ensemble avant que la plus lente ait fini : ce n’est pas un partage.',
      shareAsMeet: 'Un morceau ne peut pas être plus long que la tige de 39 cm : ce n’est pas une rencontre.',
      meetOk: 'Oui : les lampes se rallument ensemble à un multiple commun.',
      shareOk: 'Oui : des morceaux égaux, les plus longs possible, c’est un diviseur commun.',
      notesOk: 'Se retrouver, c’est un multiple commun ; partager, c’est un diviseur commun.',
      copy: 'Dernière étape des engrenages : deux roues, comme au brevet.',
    },
    calendrier: {
      hello: 'Voici le grand hall et son calendrier. Les vieux automates jouent un jour, puis se reposent.',
      goalPegs: 'Un jour, puis repos',
      goalThree: 'Les trois ensemble',
      first: 'Le magicien joue 1 jour, puis se repose 3 jours. Il joue le jour 1 : pose ses pastilles.',
      pegQ: (name) => `Quels jours joue ${name} ?`,
      pegHow: 'Clique sur un jour du calendrier pour y poser une pastille.',
      already: (d) => `Le jour ${d} a déjà sa pastille.`,
      rests: (d, name, p, rest) =>
        `Le jour ${d}, ${name} se repose encore : il a joué le jour ${p}, puis ${rest} jours de repos.`,
      pegOk: (d, name) => `Le jour ${d}, ${name} joue. Le suivant ?`,
      cycle: (rest, c) => `1 jour de jeu, puis ${rest} jours de repos : un cycle de ${c} jours.`,
      acrobatGo: 'Voici l’acrobate : il joue 1 jour, puis se repose 9 jours. Pose ses pastilles.',
      both: 'Le jour 21, ils jouent tous les deux : 20 jours après le jour 1.',
      dragonGo: 'Le dragon les rejoint : 1 jour de jeu, puis 11 jours de repos. Tous les trois jouent le jour 1.',
      threeQ: 'Quel jour les trois joueront-ils de nouveau ensemble ?',
      daySmall: 'tape le jour',
      wholeDay: 'Le jour 1 est le départ : tape un jour après lui, un nombre entier.',
      far: (v) => `Le jour ${n(v)} est loin : le calendrier de la saison s’arrête au jour 210.`,
      dayLcm: (v) => `Le jour ${v}, aucun ne joue. Compte depuis le jour 1 : ${v} jours plus tard, quel jour est-ce ?`,
      dayLate: (v) => `Le jour ${n(v)}, ils jouent ensemble, mais ils avaient déjà joué ensemble avant.`,
      dayWho: (d, on, off) => {
        if (!Array.isArray(on) || !on.length) return `Le jour ${d}, aucun ne joue.`;
        if (!off.length) return `Le jour ${d}, ils jouent tous.`;
        return `Le jour ${d}, ${listed(on)} ${on.length > 1 ? 'jouent' : 'joue'}. ${cap(listed(off))} ${off.length > 1 ? 'se reposent' : 'se repose'}.`;
      },
      threeOk: 'Le jour 61, les trois jouent ensemble : 60 jours après le jour 1.',
      dire: 'Regarde le calendrier : le jour 21 et ses pastilles.',
      dire1Q: 'Le dragon joue 1 jour, puis se repose 11 jours : tous les combien de jours rejoue-t-il ?',
      named1: 'Oui ! Le cycle compte le jour de jeu et les jours de repos : $1 + 11 = 12$ jours.',
      dire2Q: 'Les cycles sont 4 et 10, leur plus petit multiple commun est 20. Pourquoi le jour 21 ?',
      named2: 'Oui ! Depuis le jour 1, ils rejouent ensemble le jour $1 +$ le plus petit multiple commun des cycles.',
      predict: 'D’autres automates arrivent. Annonce le jour AVANT que les pages tournent.',
      predictQ: (r1, r2) =>
        `Repos de ${r1} jours et de ${r2} jours, ensemble le jour 1. Quel jour joueront-ils de nouveau ensemble ?`,
      nextBtn: 'D’autres automates →',
      predOk: 'Les deux pastilles tombent sur ton jour : bien vu !',
      weekday: 'Le jour 1 de la saison est un lundi.',
      weekdayQ: 'Quel jour de la semaine est le jour 21 ?',
      weekdayOk: 'Oui : 20 jours après un lundi, deux semaines et 6 jours plus tard, c’est un dimanche.',
      nino: 'Nino écrit : « Repos de 3 et 9 jours : je multiplie, donc le jour 27. »',
      ninoQ: 'Que lui dis-tu ?',
      ninoOk: 'Oui. Avec leur jour de jeu, les cycles sont 4 et 10 : ils rejouent ensemble le jour 21.',
      counts: 'Du jour 1 au jour 60, combien de fois chacun a-t-il joué ? Tourne les pages pour compter.',
      countsQ: 'Combien de fois chacun a-t-il joué, du jour 1 au jour 60 ?',
      countsHow: 'tape un nombre par automate ; ◀ ▶ tournent les pages',
      wholeCount: 'Un nombre de fois est un nombre entier.',
      countOff: (name, v, end) => `${cap(name)} n’a pas joué ${n(v)} fois du jour 1 au jour ${end}.`,
      countsOk: '15 fois, 6 fois et 5 fois : chaque cycle tient un nombre entier de fois dans 60 jours.',
      standLine: (rest) => `joue 1 jour, repos ${rest} jours`,
      copy: 'Dernière étape du calendrier : trois automates, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
