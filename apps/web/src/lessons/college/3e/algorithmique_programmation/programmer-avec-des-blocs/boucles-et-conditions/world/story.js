/**
 * « Le club de tennis » — the STORY of `boucles-et-conditions` in its flat world `tennis-club` (kit2d): everything the
 * engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_BOUCLES_ET_CONDITIONS.md. The town's tennis club has a
 * programmable ball machine (a counted basket, a speed, an aim) and an electronic scoreboard; on Saturday the coach
 * Hélène Vidal asks the collège's coding club for their programmes. Zéro walks with the club's tablet; M. Benali repairs
 * the machines; Malik and Jeanne play; Yanis's mistakes are discussed. One key a place (the pack's coach):
 *   1 « Le court n° 4 »           (P1, repeter-jusqu-a) the STOP: a condition dropped into « répéter jusqu'à », its
 *                                 comparator and its number — Malik's 4 good returns, the speed ramp 37 + 7;
 *   2 « La halle couverte »       (P2, boucles-et-si) the PLACE of a block: the « si » of the sweep, the two branches
 *                                 of the scoreboard, the reset of a mini-set;
 *   3 « Le tableau du tournoi »   (P3, simuler-et-compter) the COUNT: « ajouter 1 à revers » placed, batches of 65,
 *                                 850, 8500 simulated balls;
 *   4 « L'atelier du réparateur » (P4, tester-et-corriger) the FAULT: the trace of a count-down read, ONE block changed.
 * The opening question — how many balls the machine throws when « balles » goes 2 by 2 until it equals 27 — is proved
 * at the end as a brevet copy (never 27: the 58 balls of the basket). Every number is computed again by
 * `story.test.js` with an interpreter of its own. A wrong answer is told by HIS value, never followed by the right one;
 * no clock; choices dealt anew. A CONDITION may be « vraie » or « fausse »: that is its value, never a verdict on him.
 */
import { voiceOf } from './voice';

/** The four keys, in the order of the pack's coach. */
export const K = {
  jusqua: 'repeter-jusqu-a',
  si: 'boucles-et-si',
  simul: 'simuler-et-compter',
  teste: 'tester-et-corriger',
};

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
/** HIS number as a sentence writes it (« −2,8 »). */
const his = (v) => {
  const t = Math.round(v * 1000) / 1000;
  const [i, d] = String(Math.abs(t)).split('.');
  return `${t < 0 ? '−' : ''}${i.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f')}${d ? `,${d}` : ''}`;
};
const BASE = '/courses/college/3e/organisation_gestion_donnees_fonctions';

// ── the numbers of the story, re-computed by `story.test.js` ──
/** The opening question: « balles » 2 by 2 until it equals 27; a basket of 58. */
export const HOOK = { basket: 58, target: 27, step: 2, fixed: 26 };
const HOOK_SAYS = `La machine lance-balles a un panier de ${HOOK.basket} balles. Son programme : mettre balles à 0 ; répéter jusqu’à balles = ${HOOK.target} [lancer ${HOOK.step} balles ; ajouter ${HOOK.step} à balles].`;
/** Place 1: Malik's returns, the ramp, the predictions, Jeanne, the trap, the copy. */
export const COURT_SET = {
  returns: 4,
  ramp: { start: 37, step: 7, last: 79, end: 86, balls: 7 },
  predict: [
    { a: 34, d: 5, L: 74, n: 9 },
    { a: 52, d: 6, L: 82, n: 6 },
    { a: 38, d: 8, L: 86, n: 7 },
  ],
  jeanne: { a: 26, d: 5, n: 10, last: 71 },
  trap: { a: 82, L: 79 },
  copy: { a: 44, d: 5, L: 84 },
};
/** Place 2: the sweep, the scoreboard, the predictions, Jeanne's aims, the copy. */
export const HALLE_SET = {
  sweep: { from: -2.8, step: 1.4, balls: 12, per: 2, max: 2.8 },
  predict: [
    { from: -2, step: 1, max: 2, per: 1, ball: 9, at: 1 },
    { from: -4, step: 2, max: 4, per: 2, ball: 11, at: -4 },
    { points: 3, score: 40 },
  ],
  jeanne: { from: -4, aims: 5, step: 2, T: [4, 6] },
};
/** Place 3: the backhands, the batches, the predictions, the second opponent, the copy. */
export const TOURNOI_SET = {
  m: 5,
  k: 2,
  real: 65,
  realRev: 26,
  batches: [65, 850, 8500],
  predict: [
    { m: 8, k: 3, N: 56, about: 21 },
    { m: 4, k: 1, N: 28, about: 7 },
    { m: 5, k: 2, N: 20, about: 8 },
  ],
  second: { m: 4, p: 0.75 },
  other: { m: 8, k: 3, p: 0.375 },
  copy: { m: 10, k: 7, N: 80 },
};
/** Place 4: the basket of 65, the « jeux », the predictions, the basket of 43, the trap « = 22 ». */
export const ATELIER_SET = {
  basket: 65,
  predict: [
    { start: 58, d: -2, cmp: '=', L: 0, n: 29 },
    { start: 25, d: -3, cmp: '<', L: 1, n: 9 },
    { start: 35, d: -5, cmp: '<', L: 0, n: 8 },
  ],
  spare: 43,
  jump: { target: 22, basket: 66 },
};

const STORY0 = {
  title: 'Le club de tennis',
  subtitle: 'Un samedi avec la machine lance-balles',
  lead: '🎾 Le club de tennis',
  hello:
    'Au club, la machine lance-balles et le tableau des scores se programment en blocs. Hélène, l’entraîneuse, a besoin de nous !',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Le panier de la machine contient 58 balles. Hélène veut 27 balles pour Malik : combien la machine va-t-elle en lancer ?',
    answers: [
      ['vingtsept', '27 balles'],
      ['vingtsix', '26 balles'],
      ['panier', 'les 58 balles du panier'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de la journée. En route pour le court n° 4 !',
    right: 'panier',
    key: K.jusqua,
    proved: '$0, 2, \\ldots, 26, 28$ : jamais $27$',
    closeSay: 'Dernière étape : le programme du matin, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: `${HOOK_SAYS} 1) Écris les valeurs de balles après chaque tour : la condition devient-elle vraie ? 2) Combien de balles la machine lance-t-elle ? 3) Corrige la condition pour qu’elle s’arrête dès que 26 balles sont dépassées : combien de balles partent alors ?`,
      lines: [
        'balles vaut 0, 2, 4, …, 26, [[28]] … : la condition est [[jamais vraie|vraie au 14e tour|vraie au 13e tour]].',
        'La machine lance les [[58]] balles du panier.',
        'Avec « jusqu’à balles > 26 », [[28]] balles partent.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro: 'Avant le court, un check-up : une variable, une comparaison, un « si », une probabilité, une fréquence.',
    topics: {
      variables: { name: 'Les variables dans un script (4e)' },
      comparer: { name: 'Comparer des nombres (6e)' },
      si: { name: 'Si … alors … sinon (4e)' },
      proba: { name: 'Calculer une probabilité', path: `${BASE}/probabilite-une-epreuve` },
      frequence: { name: 'Fréquence et probabilité', path: `${BASE}/frequence-et-probabilite` },
    },
    questions: [
      {
        topic: 'variables',
        q: 'mettre n à 14 ; répéter 3 fois [ajouter 4 à n]. n vaut ?',
        right: '26',
        wrong: [
          ['18', 'La boucle tourne trois fois.'],
          ['12', 'n ne part pas de 0.'],
        ],
      },
      {
        topic: 'comparer',
        q: 'La condition $16 > 19$ est…',
        right: 'fausse',
        wrong: [
          ['vraie', '16 est plus petit que 19.'],
          ['ni vraie ni fausse', 'Une comparaison de deux nombres est toujours vraie ou fausse.'],
        ],
      },
      {
        topic: 'si',
        q: 'si n > 10 alors dire « grand » sinon dire « petit ». Avec n égal à 10 ?',
        right: '« petit »',
        wrong: [
          ['« grand »', 'La condition demande plus grand que 10 : 10 ne l’est pas.'],
          ['rien', 'Avec « sinon », une des deux branches s’exécute toujours.'],
        ],
      },
      {
        topic: 'proba',
        q: 'On lance un dé équilibré. La probabilité d’obtenir 5 ou 6 ?',
        right: '$\\dfrac{1}{3}$',
        wrong: [
          ['$\\dfrac{1}{6}$', 'Deux faces sur six conviennent.'],
          ['$\\dfrac{5}{6}$', 'Ce sont les faces 5 et 6 seulement.'],
        ],
      },
      {
        topic: 'frequence',
        q: 'Sur 50 lancers, le 6 sort 9 fois. Sa fréquence ?',
        right: '$0{,}18$',
        wrong: [
          ['$0{,}9$', '$9 \\div 10$ : il y a 50 lancers.'],
          ['$41$', '$50 - 9$ : une fréquence est un quotient.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'court',
      name: 'Le court n° 4',
      icon: '🎾',
      key: K.jusqua,
      module: 1,
      set: {
        ...COURT_SET,
        dire1: [
          r('dès que sa condition est vraie, testée avant chaque tour'),
          w(
            'quand sa condition est fausse',
            'Avec vitesse < 79, la condition était vraie dès le départ : zéro balle.',
            'condition-inverse',
          ),
          w(
            'après le tour où la condition devient vraie',
            'Avec vitesse = 79, la balle de 79 n’est pas partie.',
            'egal-jamais-atteint',
          ),
        ],
        dire2: [
          r('Pour que la balle de 79 parte, la boucle doit s’arrêter quand vitesse vaut 86.'),
          w(
            '« = » ne marche jamais.',
            'Avec = 79, la machine s’est bien arrêtée, après la balle de 72.',
            'egal-jamais-atteint',
          ),
          w(
            '« > » lance une balle de plus que demandé.',
            'Avec > 79, la dernière balle est partie à 79.',
            'egal-jamais-atteint',
          ),
        ],
        yanisList: [
          r('Il a écrit la condition pour continuer, pas celle pour s’arrêter.'),
          w(
            'Il a oublié d’ajouter 7.',
            'Ajouter 7 est dans sa boucle ; la boucle n’a jamais tourné.',
            'condition-inverse',
          ),
          w('Il fallait 80.', 'Avec < 80, il y aurait aussi zéro balle.', 'condition-inverse'),
        ],
        copy: {
          ask: 'La machine exécute : mettre vitesse à 44 ; répéter jusqu’à vitesse > 84 [lancer à vitesse ; ajouter 5 à vitesse]. 1) Écris les quatre premières vitesses. 2) Combien de balles sont lancées ? Que vaut vitesse à la fin ? 3) Avec « jusqu’à vitesse = 84 », combien de balles ?',
          lines: [
            '$44$ ; [[49]] ; [[54]] ; [[59]]',
            '[[9]] balles ; à la fin vitesse vaut [[89]].',
            'Avec « = 84 » : [[8]] balles.',
          ],
        },
      },
    },
    {
      id: 'halle',
      name: 'La halle couverte',
      icon: '🏟️',
      key: K.si,
      module: 2,
      set: {
        ...HALLE_SET,
        dire1: [
          r('est testé à chaque tour de la boucle'),
          w(
            'est testé une fois, au début',
            'Le balayage a remis x à −2,8 après la sixième visée, pas avant la première.',
            'si-hors-boucle',
          ),
          w(
            'remplace la boucle',
            'La boucle a lancé 12 balles ; le « si » a seulement remis x à gauche.',
            'si-hors-boucle',
          ),
        ],
        dire2: [
          r('Au 3e point, il ajoute 15 : il affiche 45.'),
          w('Rien ne change.', 'À 30, la condition ≤ 30 est vraie, < 30 était fausse.', 'branches-inversees'),
          w(
            'Il affiche 40 plus tôt.',
            'Les deux premiers points font 15 et 30 dans les deux cas.',
            'branches-inversees',
          ),
        ],
        yanisList: [
          r('Il a mis l’ajout de 15 dans « sinon » et celui de 10 dans « si ».'),
          w(
            'Il a écrit score > 30.',
            'Avec > 30, le premier point ajouterait aussi 10, puis 10 et 10 : son tableau ne finirait pas à 45.',
            'branches-inversees',
          ),
          w('Il a oublié de remettre score à 0.', 'Son tableau part bien de 0.', 'branches-inversees'),
        ],
        copy: {
          ask: 'Le tableau exécute, à chaque point gagné : si score < 30 alors ajouter 15 à score sinon ajouter 10 à score. Le score part de 0. 1) Que vaut score après 1 point ? après 2 points ? 2) Après 3 points ? 3) Avec « si score ≤ 30 », que vaut score après 3 points ?',
          lines: [
            'Après 1 point : [[15]] ; après 2 points : [[30]].',
            'Après 3 points : [[40]].',
            'Avec ≤ 30 : [[45]].',
          ],
        },
      },
    },
    {
      id: 'tournoi',
      name: 'Le tournoi',
      icon: '🏆',
      key: K.simul,
      module: 3,
      set: {
        ...TOURNOI_SET,
        dire1: [
          r('est mis à 0 avant la boucle, et augmente de 1 dans le « si » des revers'),
          w('est mis à 0 dans la boucle', 'Ton compteur finissait à 0 ou 1.', 'compteur-dans-boucle'),
          w('augmente de 1 à chaque tour', 'Il compterait toutes les balles : 65 sur 65.', 'compteur-dans-boucle'),
        ],
        dire2: [
          r('se rapproche de la probabilité, 0,4'),
          w('vaut exactement 0,4', 'Ton essai de 850 a donné une autre fréquence.', 'compteur-non-remis-a-zero'),
          w('s’éloigne de 0,4', 'Ton essai de 8 500 est le plus proche de 0,4.', 'compteur-non-remis-a-zero'),
        ],
        malikList: [
          r('Il n’a pas remis le compteur à 0 avant le deuxième essai.'),
          w('La machine envoie plus de revers.', 'La condition n’a pas changé : 2 sur 5.', 'compteur-non-remis-a-zero'),
          w(
            'Il a mal compté.',
            'Le compteur a compté juste : les revers des deux essais.',
            'compteur-non-remis-a-zero',
          ),
        ],
        copy: {
          ask: 'Pour un autre adversaire, Hélène simule le service : répéter 80 fois [si nombre aléatoire entre 1 et 10 ≤ 7 alors ajouter 1 à premiers]. 1) Où place-t-on « mettre premiers à 0 » ? 2) Quelle est la probabilité qu’un service soit compté ? 3) Combien de services comptés peut-on attendre environ ?',
          lines: [
            '« mettre premiers à 0 » se place [[avant la boucle|dans la boucle|dans le si]].',
            'Probabilité : [[0,7]].',
            'Environ [[56]] services.',
          ],
        },
      },
    },
    {
      id: 'atelier',
      name: 'L’atelier',
      icon: '🔧',
      key: K.teste,
      module: 4,
      set: {
        ...ATELIER_SET,
        dire1: [
          r('on lance le programme sur un cas dont on connaît le résultat, et on le suit pas à pas'),
          w(
            'on change les blocs un par un jusqu’à ce que ça marche',
            'Yanis a changé le départ : le panier se vide bien, et le compteur dit −1.',
            'ligne-fausse',
          ),
          w('on relance plus vite', 'Plus vite, la toux est toujours là.', 'ligne-fausse'),
        ],
        dire2: [
          r('Quand b vaut 0, la condition est fausse : un tour de plus part avec un panier vide.'),
          w('Le panier avait 64 balles.', 'Le panier en avait 65 : 65 balles sont parties.', 'ligne-fausse'),
          w('« ajouter −1 » enlève deux balles.', 'La trace montre b qui baisse de 1 à chaque tour.', 'ligne-fausse'),
        ],
        yanisList: [
          r('Il a changé deux blocs ; un seul était fautif.'),
          w('Il a mal compté le panier.', 'Le panier a 65 balles, la trace le montre.', 'ligne-fausse'),
          w('La machine est usée.', 'Elle a fait exactement son programme.', 'ligne-fausse'),
        ],
        copy: {
          ask: 'Avec un panier de 43 balles, le programme est : mettre b à 43 ; répéter jusqu’à b < 0 [lancer une balle ; ajouter −1 à b]. 1) Combien de fois la machine lance-t-elle ? 2) Quelle instruction est fautive ? 3) Corrige-la et dis combien de balles partent.',
          lines: [
            'La machine lance [[44]] fois.',
            'L’instruction fautive : [[répéter jusqu’à b < 0|mettre b à 43|ajouter −1 à b]].',
            'Avec « jusqu’à b = 0 », [[43]] balles partent.',
          ],
        },
      },
    },
  ],
  // ── the rule windows, in the order of the pack's coach ──
  windows: {
    [K.jusqua]: {
      icon: '🔁',
      title: 'La boucle « répéter jusqu’à »',
      idea: '« Répéter jusqu’à condition » teste la condition AVANT chaque tour et s’arrête dès qu’elle est vraie. Si elle est vraie au départ, aucun tour ; si elle n’est jamais vraie, la boucle ne s’arrête pas.',
      formula: '37, 44, \\ldots, 79 \\text{ : la boucle s’arrête à } 86 > 79',
      method: [
        'J’écris la suite des valeurs de la variable.',
        'Je repère la première pour laquelle la condition est vraie.',
        'Les tours faits sont ceux d’avant.',
      ],
      trap: 'Une condition « = » sur une valeur que la variable saute n’est jamais vraie ; une condition déjà vraie au départ ne fait aucun tour.',
      exam: {
        ask: 'mettre vitesse à 44 ; répéter jusqu’à vitesse > 84 [lancer à vitesse ; ajouter 5 à vitesse] : combien de balles ?',
        answer: ['Les vitesses : $44, 49, \\ldots, 84$.', '$9$ balles ; à la fin vitesse vaut $89$.'],
      },
      short: 'testée avant chaque tour',
      lab: { kind: 'rampe', first: 'jusqua' },
    },
    [K.si]: {
      icon: '🧩',
      title: 'Boucles et « si » ensemble',
      idea: 'Un « si » dans une boucle est testé à chaque tour. Une boucle peut en contenir une autre : on dit qu’on les imbrique ; la boucle intérieure fait tous ses tours à chaque tour de l’extérieure.',
      formula: '0 \\to 15 \\to 30 \\to 40 \\to \\text{Jeu}',
      method: [
        'Je dis ce qui se fait à chaque tour.',
        'Je mets le « si » là où il doit être testé.',
        'Je suis une variable sur quelques tours pour vérifier.',
      ],
      trap: 'Un « si » placé après la boucle n’est testé qu’une fois ; deux branches inversées donnent un autre résultat.',
      exam: {
        ask: 'si score < 30 alors ajouter 15 à score sinon ajouter 10 à score : que vaut score après 3 points ?',
        answer: ['$0 \\to 15 \\to 30 \\to 40$ : score vaut $40$.', 'Avec « si score ≤ 30 », il vaudrait $45$.'],
      },
      short: 'le « si » à chaque tour',
      lab: { kind: 'tableau', first: 'balayage' },
    },
    [K.simul]: {
      icon: '🎲',
      title: 'Simuler et compter',
      idea: 'Pour simuler une expérience, un nombre aléatoire choisit l’issue ; un compteur, mis à 0 avant la boucle, augmente de 1 quand l’issue arrive. Sur beaucoup de tours, la fréquence se rapproche de la probabilité.',
      formula: '\\text{revers} \\div \\text{balles} \\approx 0{,}4',
      method: [
        'J’écris la condition qui a la bonne probabilité.',
        'Je place « mettre à 0 » avant la boucle, « ajouter 1 » dans le « si ».',
        'Je calcule le compteur divisé par le nombre de tours.',
      ],
      trap: 'Un compteur remis à 0 dans la boucle, ou jamais remis à 0, ne compte plus ce qu’on veut.',
      exam: {
        ask: 'répéter 80 fois [si nombre aléatoire entre 1 et 10 ≤ 7 alors ajouter 1 à premiers] : combien de services comptés environ ?',
        answer: ['Probabilité : $\\dfrac{7}{10} = 0{,}7$.', '$80 \\times 0{,}7 = 56$ : environ $56$ services.'],
      },
      short: 'le compteur à 0 avant la boucle',
      lab: { kind: 'simulation', first: 'deux-sur-cinq' },
    },
    [K.teste]: {
      icon: '🔧',
      title: 'Tester et corriger',
      idea: 'On teste un programme sur un cas dont on connaît le résultat. S’il se trompe, on le suit pas à pas, sa trace, jusqu’à la première ligne qui s’écarte, et on corrige UNE instruction fautive.',
      formula: 'b = 0 \\quad b < 0 \\text{ fausse} \\quad \\text{lancer}',
      method: [
        'Je choisis un cas simple au résultat connu.',
        'Je le déroule pas à pas.',
        'Je change l’instruction de la première ligne qui s’écarte, puis je reteste.',
      ],
      trap: 'Changer plusieurs blocs à la fois peut cacher l’erreur au lieu de la corriger.',
      exam: {
        ask: 'Un panier de 43 balles ; mettre b à 43 ; répéter jusqu’à b < 0 [lancer une balle ; ajouter −1 à b] : combien de lancers ?',
        answer: ['$44$ lancers : le dernier part à vide.', 'Avec « jusqu’à b = 0 » : $43$ balles, pas de toux.'],
      },
      short: 'un cas connu, pas à pas',
      lab: { kind: 'etabli', first: 'toux' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    'condition-inverse': { name: 'Écrire la condition pour continuer au lieu de celle pour s’arrêter' },
    'egal-jamais-atteint': { name: 'Une condition « = » sur une valeur sautée' },
    'si-hors-boucle': { name: 'Le « si » placé hors de la boucle' },
    'branches-inversees': { name: 'Les branches du « si » et du « sinon » inversées' },
    'compteur-dans-boucle': { name: 'Le compteur remis à 0 dans la boucle' },
    'compteur-non-remis-a-zero': { name: 'Le compteur jamais remis à 0' },
    'ligne-fausse': { name: 'Changer plusieurs blocs à la fois' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre programmes à trier, puis le programme du matin.',
    questions: [
      {
        key: K.jusqua,
        q: 'mettre n à 5 ; répéter jusqu’à n > 55 [mettre n à n × 2]. À la fin, n vaut ?',
        right: '80',
        wrong: [
          ['40', 'Avec 40, la condition est encore fausse : un tour de plus.'],
          ['55', 'n double à chaque tour, en partant de 5 : il ne vaut jamais 55.'],
        ],
      },
      {
        key: K.jusqua,
        q: 'n vaut déjà 80 ; répéter jusqu’à n > 55 [ajouter 1 à n]. Combien de tours ?',
        right: '0',
        wrong: [
          ['1', 'Le premier test a lieu avant le premier tour.'],
          ['2', 'Un tour n’a lieu que si la condition est fausse au moment du test.'],
        ],
      },
      {
        key: K.si,
        q: 'si x < 0 alors ajouter 3 à x sinon ajouter −3 à x. Avec x égal à −1, x devient ?',
        right: '2',
        wrong: [
          ['−4', 'C’est le résultat du « sinon » : teste la condition avec −1.'],
          ['−1', 'Une des deux branches s’exécute toujours.'],
        ],
      },
      {
        key: K.simul,
        q: 'nombre aléatoire entre 1 et 10 ≤ 7 : quelle probabilité ?',
        right: '0,7',
        wrong: [
          ['0,6', 'Les nombres de 1 à 7 sont sept.'],
          ['7', 'Une probabilité est un nombre entre 0 et 1.'],
        ],
      },
      {
        key: K.simul,
        q: 'Un compteur de revers se met à 0…',
        right: 'avant la boucle',
        wrong: [
          ['dans la boucle', 'Il repartirait de 0 à chaque tour.'],
          ['dans le « si »', 'Il repartirait de 0 à chaque revers.'],
        ],
      },
    ],
    // four programmes: the loop stops or never — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.jusqua,
        text: '📓 mettre n à 11 ; répéter jusqu’à n = 31 [ajouter 5 à n] : la boucle…',
        choices: [
          r('s’arrête'),
          w('ne s’arrête jamais', 'n vaut 11, 16, 21, 26, puis la valeur de la condition.', 'egal-jamais-atteint'),
        ],
      },
      {
        key: K.jusqua,
        text: '📓 mettre n à 11 ; répéter jusqu’à n = 34 [ajouter 4 à n] : la boucle…',
        choices: [
          r('ne s’arrête jamais'),
          w('s’arrête', 'n vaut 11, 15, 19, 23, 27, 31, 35 : il saute 34.', 'egal-jamais-atteint'),
        ],
      },
      {
        key: K.jusqua,
        text: '📓 mettre n à 43 ; répéter jusqu’à n < 0 [ajouter −6 à n] : la boucle…',
        choices: [
          r('s’arrête'),
          w('ne s’arrête jamais', 'n baisse de 6 à chaque tour : il finit par passer sous 0.', 'condition-inverse'),
        ],
      },
      {
        key: K.jusqua,
        text: '📓 mettre n à 2 ; répéter jusqu’à n = 44 [mettre n à n × 3] : la boucle…',
        choices: [r('ne s’arrête jamais'), w('s’arrête', 'n vaut 2, 6, 18, 54 : il saute 44.', 'egal-jamais-atteint')],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    court: {
      hello: 'Voici le court n° 4. La machine attend au fond du court, Malik est prêt à renvoyer.',
      goalReturns: 'Jusqu’à 4 bons retours',
      goalRamp: 'La rampe de vitesse',
      old: 'Hélène : « Mon ancien programme lance 10 balles. Regardez Malik. »',
      oldBtn: 'Lancer le programme d’Hélène ▶',
      oldDone: 'Après son 4e bon retour, Malik renvoie encore, pour rien.',
      want: 'Hélène : « Je veux que la machine s’arrête après son 4e bon retour. »',
      condQ: 'Glisse la condition dans la case de « répéter jusqu’à », puis tape son nombre.',
      condHow: 'Glisse le bloc vert sur la case, ou clique sur lui puis sur la case.',
      numQ: 'Tape le nombre de la condition, puis lance.',
      numSmall: 'tape le nombre',
      runBtn: 'Lancer ▶',
      returnsAt: (k, n) => `La machine s’est arrêtée après le ${k}e bon retour : balle ${n}.`,
      returnsOk: 'Balle 6 : 4 bons retours, et la machine s’arrête.',
      ramp: 'Hélène : « Des balles de plus en plus rapides : 37 km/h, puis 7 de plus à chaque balle. La dernière doit partir à 79 km/h. »',
      rampQ: 'Glisse un des trois blocs verts dans la case, puis tape son nombre.',
      rampEq: 'Quand vitesse vaut 79, la condition est vraie AVANT le tour : la balle de 79 n’est pas lancée.',
      rampLt: 'Au départ, vitesse vaut 37 : $37 < 79$ est vrai, la boucle s’arrête avant le premier tour.',
      rampLast: (v, n) => `Ta dernière balle part à ${his(v)} km/h : ${n} balles.`,
      rampNone: 'Aucune balle n’est partie : la condition était vraie dès le premier test.',
      rampOk: 'Sept balles, de 37 à 79 km/h. À la fin, vitesse vaut 86.',
      dire1Q: 'Une boucle « répéter jusqu’à » s’arrête…',
      named1: 'Oui : dès que sa condition est vraie, testée avant chaque tour.',
      dire2Q: 'Pourquoi « > 79 » plutôt que « = 79 » ici ?',
      named2: 'Oui : la boucle s’arrête quand vitesse vaut 86, après la balle de 79.',
      predict: 'D’autres rampes. Annonce le nombre de balles AVANT que la machine lance.',
      predictQ: (c) =>
        `mettre vitesse à ${c.a} ; répéter jusqu’à vitesse > ${c.L} [lancer ; ajouter ${c.d} à vitesse] : combien de balles ?`,
      predictSmall: 'tape le nombre',
      predNo: (v) => `Tu as annoncé ${his(v)} balles. Regarde la machine, puis une autre rampe arrive.`,
      predOk: 'Bien vu : la machine a lancé autant de balles que tu l’as annoncé.',
      jeanne: 'Jeanne veut exactement 10 balles, de 26 km/h, 5 de plus à chaque balle. Écris la condition.',
      jeanneNo: (n, last) =>
        n
          ? `Ta condition lance ${n} balles ; la dernière part à ${his(last)} km/h.`
          : 'Ta condition ne lance aucune balle.',
      jeanneOk: 'Dix balles : la dernière part à 71 km/h.',
      trap: 'Hélène lance une rampe à 82 km/h, avec « jusqu’à vitesse > 79 ».',
      trapBtn: 'Lancer la rampe ▶',
      trapDone: 'Aucune balle : la condition est testée avant le premier tour, et $82 > 79$ est déjà vrai.',
      yanis: 'Yanis : « Je veux que la machine lance TANT QUE vitesse < 79 : j’écris jusqu’à vitesse < 79. »',
      yanisBtn: 'Lancer le programme de Yanis ▶',
      yanisDone: 'Zéro balle : la machine n’a jamais lancé.',
      yanisQ: 'Qu’a fait Yanis ?',
      yanisOk: 'Oui : il a écrit la condition pour continuer, pas celle pour s’arrêter.',
      copy: 'Dernière étape du court : une rampe, comme au brevet.',
    },
    halle: {
      hello: 'Voici la halle couverte. M. Benali a réglé la machine pour balayer le court en largeur.',
      goalSweep: 'Le balayage',
      goalBoard: 'Le tableau des points',
      sweep: 'M. Benali : « Mon balayage, sans « si ». Regardez où tombent les balles. »',
      sweepBtn: 'Lancer le balayage ▶',
      sweepOut: 'Les balles 11 et 12 tombent à 4,2 m, dans le couloir : dehors en simple.',
      want: 'Hélène : « En simple, la balle doit revenir à gauche après la droite. »',
      siQ: 'Glisse le bloc « si » dans le programme, là où il doit être testé, puis lance.',
      siHow: 'Lâche-le sur une place entre deux blocs, ou clique sur lui puis sur une place.',
      runBtn: 'Lancer ▶',
      siOk: 'Douze balles dans le court de simple : x revient à −2,8 après 2,8.',
      siInner: 'Testé à chaque balle : ça marche aussi, avec deux fois plus de tests.',
      siOnce: 'Ton « si » est hors de la boucle : il n’est testé qu’une fois.',
      siLate: (k, x) => `Ta balle ${k} est partie à ${his(x)} m avant le test : dans le couloir.`,
      board: 'Le tableau doit compter un jeu : 0, 15, 30, 40, puis Jeu. Il lui manque ses deux ajouts.',
      boardQ: 'Glisse « ajouter 15 » et « ajouter 10 » dans les bouches du « si » et du « sinon ».',
      boardHow: 'Glisse un bloc sur une bouche ; un bloc déjà placé peut changer de bouche.',
      boardBtn: 'Hélène gagne 4 points ▶',
      boardSwap: 'Après ton premier point, le tableau affiche 10.',
      boardSeq: (list) => `Ton tableau affiche ${list.join(', ')}.`,
      boardOk: 'Le tableau compte 0, 15, 30, 40, puis Jeu : en 4 points.',
      set: 'Hélène veut un mini-set de 3 jeux. Où remettre le score à 0 ?',
      setQ: 'Glisse « mettre score à 0 » dans le programme du mini-set, puis joue.',
      setBtn: 'Jouer le mini-set ▶',
      setBefore: 'Le score reste à 50 après le premier jeu : les jeux 2 et 3 s’arrêtent avant leur premier point.',
      setPoint: 'Le score repart de 0 à chaque point : il n’atteint jamais 50, le programme est arrêté.',
      setOk: 'Trois jeux de 4 points : 12 points, et trois fois Jeu.',
      dire1Q: 'Un « si » placé dans une boucle…',
      named1: 'Oui : il est testé à chaque tour.',
      dire2Q: 'Avec « si score ≤ 30 », que devient le tableau ?',
      named2: 'Oui : au 3e point, la condition est vraie à 30, et le tableau ajoute 15.',
      predict: 'D’autres réglages. Annonce le résultat AVANT de lancer.',
      predictSweepQ: (c) =>
        `x part de ${his(c.from)}, ajouter ${his(c.step)} à x, si x > ${his(c.max)} alors x à ${his(c.from)}, ${c.per === 1 ? 'une balle' : 'deux balles'} par visée : où tombe la balle ${c.ball} ?`,
      predictBoardQ: 'Le tableau de la halle, après 3 points gagnés : que vaut score ?',
      predictSmall: 'tape le nombre',
      predNo: (v) => `Tu as annoncé ${his(v)}. Regarde le résultat, puis un autre réglage arrive.`,
      predOk: 'Bien vu : le résultat est celui que tu as annoncé.',
      jeanne:
        'Jeanne veut viser −4, −2, 0, 2, 4, puis −4 encore, une balle par visée. Écris l’ajout et le seuil du « si ».',
      stepQ: 'Tape le nombre ajouté à x à chaque tour.',
      seuilQ: 'Tape le seuil du « si » : si x > ☐ alors x à −4.',
      jeanneNo: (list) => `Tes visées : ${list.map(his).join(' ; ')}.`,
      jeanneOk: 'Six visées, puis retour à −4 : la balle ne quitte jamais le court de simple.',
      trap: 'Yanis a mis la règle des points APRÈS « répéter jusqu’à score = 50 ».',
      trapBtn: 'Lancer le programme de Yanis ▶',
      trapDone: 'Le score reste à 0 : la règle n’est jamais atteinte, et le programme est arrêté.',
      yanis: 'Le tableau de Yanis affiche 0, 10, 20, 30, 45.',
      yanisQ: 'Qu’a fait Yanis ?',
      yanisOk: 'Oui : ses deux ajouts sont inversés. Remets-les à leur place.',
      yanisFixed: 'Le tableau de Yanis compte juste.',
      copy: 'Dernière étape de la halle : le tableau, comme au brevet.',
    },
    tournoi: {
      hello: 'Voici le club-house et le tableau du tournoi. La prochaine adversaire de Malik joue souvent au revers.',
      goalCount: 'Compter les revers',
      goalBatch: '65, 850, 8 500 balles',
      helene: 'Hélène : « Elle envoie 2 balles sur 5 au revers. La machine joue comme elle, au hasard. »',
      countQ: 'Glisse « ajouter 1 à revers » là où il doit compter, puis lance.',
      countHow: 'Lâche-le sur une place, ou clique sur lui puis sur une place.',
      runBtn: 'Lancer 65 balles ▶',
      countSinon: 'Ton compteur ajoute 1 quand la balle va au coup droit.',
      countLoop: 'Ton compteur ajoute 1 à chaque balle : il compte les 65.',
      countIn: 'Ton compteur repart de 0 à chaque balle.',
      countSaid: (c, rev) => `Ton compteur dit ${his(c)} ; la machine a lancé ${his(rev)} revers.`,
      countOk: 'Le compteur a compté chaque revers.',
      batch:
        'Hélène : « Sur 65 vraies balles du dernier match, elle en a envoyé 26 au revers. » Lance 850, puis 8 500 balles.',
      batchQ: 'Clique sur « 850 balles », puis sur « 8 500 balles ».',
      batchSaid: (n, c) => `${his(n)} balles : ${his(c)} revers.`,
      batchOk: 'Plus il y a de balles, plus la fréquence se rapproche de 0,4.',
      malik: 'Malik relance 850 balles, sans remettre le compteur à 0.',
      malikBtn: 'Relancer 850 balles ▶',
      malikDone: 'Le compteur a gardé les revers du premier essai : la fréquence est près de 0,8.',
      dire1Q: 'Pour compter les revers, le compteur…',
      named1: 'Oui : à 0 avant la boucle, plus 1 dans le « si » des revers.',
      dire2Q: 'Avec beaucoup de balles simulées, la fréquence des revers…',
      named2: 'Oui : elle se rapproche de la probabilité.',
      predict: 'D’autres adversaires. Annonce le nombre de revers environ, AVANT la simulation.',
      predictQ: (c) =>
        `nombre aléatoire entre 1 et ${c.m} ≤ ${c.k} pour le revers, ${c.N} balles : combien de revers environ ?`,
      predictSmall: 'tape le nombre',
      predNo: (v) =>
        `Tu as annoncé ${his(v)} revers environ : regarde le compteur de la simulation. Un autre adversaire arrive.`,
      predOk: (v, n) => `Bien vu : environ ${his(v)}, la simulation en a compté ${his(n)}.`,
      reverse: 'Le deuxième adversaire envoie 3 balles sur 4 au revers. Écris la condition.',
      reverseQ: 'Choisis un comparateur, tape son nombre, puis lance 8 500 balles.',
      reverseNo: (p) => `Ta condition a une probabilité de ${his(p)} : la barre se pose près de ${his(p)}.`,
      reverseOk: 'La barre se pose près de 0,75.',
      trap: 'Yanis écrit « nombre aléatoire entre 1 et 5 < 2 ».',
      trapBtn: 'Lancer 8 500 balles ▶',
      trapDone: 'La barre se pose près de 0,2 : des nombres de 1 à 5, seul 1 est plus petit que 2.',
      other: 'Une autre adversaire : « nombre aléatoire entre 1 et 8 ≤ 3 ».',
      otherDone: 'Trois nombres sur huit : la barre se pose près de 0,375.',
      malikQ: 'Qu’a fait Malik ?',
      malikOk: 'Oui : il n’a pas remis le compteur à 0 avant le deuxième essai.',
      copy: 'Dernière étape du club-house : une simulation, comme au brevet.',
    },
    atelier: {
      hello: 'Voici l’atelier de M. Benali. La machine du club est sur l’établi.',
      goalCough: 'La balle fantôme',
      goalGames: 'Les jeux comptés',
      benali: 'M. Benali : « Elle tousse une fois à la fin de chaque panier. » Le panier a 65 balles.',
      runBtn: 'Lancer le programme ▶',
      coughDone: 'Soixante-cinq balles, puis un lancer à vide : la machine tousse.',
      stepQ: 'Remets la trace au début avec ⏮, puis déroule-la avec ⏭ jusqu’au lancer à vide.',
      stepHow: 'Le tableau de droite garde une ligne par tour.',
      found: 'Voici la ligne du lancer à vide. Clique sur le bloc à changer : un seul.',
      editQ: 'Clique sur un bloc du programme pour le changer.',
      editHow: 'Un seul bloc à la fois : l’autre reprend sa valeur.',
      cmpQ: 'Choisis le comparateur, tape le nombre, puis lance.',
      startQ: 'Tape le nombre de départ, puis lance.',
      editGo: 'Changer et lancer ▶',
      fixOk: 'Soixante-cinq balles, et plus de toux.',
      fixLess1: 'b < 1 et b = 0 arrêtent au même moment ici.',
      startNo: 'Ton panier est vide et le compteur dit −1 : le programme ne compte plus les balles.',
      otherNo: (balls, cough) =>
        `Ta version lance ${balls} balle${balls > 1 ? 's' : ''}${cough ? ` et ${cough} lancer${cough > 1 ? 's' : ''} à vide` : ''}.`,
      games: 'Le mini-set, avec un compteur de jeux : le tableau affiche « Jeux : 12 » après trois jeux.',
      gamesQ: 'Glisse « ajouter 1 à jeux » à sa place, puis teste.',
      gamesHow: 'Lâche-le sur une place du programme, ou clique sur lui puis sur une place.',
      gamesBtn: 'Tester le mini-set ▶',
      gamesNo: (n) => `Ta version affiche « Jeux : ${n} » après trois jeux.`,
      gamesOk: 'Jeux : 3. Un jeu, c’est 4 points, et 3 jeux font 12 points.',
      dire1Q: 'Pour trouver l’instruction fautive…',
      named1: 'Oui : un cas connu, suivi pas à pas.',
      dire2Q: 'Pourquoi la machine tousse-t-elle avec « b < 0 » ?',
      named2: 'Oui : à 0, la condition est encore fausse, et un tour de plus part à vide.',
      predict: 'Des comptes à rebours. Annonce le nombre de tours AVANT de dérouler.',
      predictQ: (c) =>
        `mettre b à ${c.start} ; répéter jusqu’à b ${c.cmp} ${c.L} [lancer ; ajouter ${his(c.d)} à b] : combien de tours ?`,
      predictSmall: 'tape le nombre',
      predNo: (v) => `Tu as annoncé ${his(v)} tours. Regarde la trace, puis un autre compte arrive.`,
      predOk: 'Bien vu : la trace a autant de tours que tu l’as annoncé.',
      spare: 'M. Benali : « Avec un panier de 43, combien de lancers fait le programme qui tousse ? »',
      spareQ: 'Tape le nombre de lancers, à vide compris.',
      spareNo: (v) => `Tu as annoncé ${his(v)} lancers ; la trace en montre un autre nombre.`,
      spareOk: 'Quarante-trois balles et un lancer à vide.',
      spareFix: 'Change la condition pour que la machine lance les 43 balles, sans toux.',
      spareFixed: 'Quarante-trois balles, plus de toux.',
      jump: 'Avec « jusqu’à balles = 22 » et 2 balles par tour : 11 tours. La machine de Yanis en lance 3 à la fois.',
      jumpBtn: 'Lancer la machine de Yanis ▶',
      jumpDone: 'Avec 3 balles par tour, balles ne vaut jamais 22 : le panier de 66 se vide.',
      yanis: 'Yanis a changé deux blocs à la fois : mettre b à 64 et jusqu’à b = 0. La machine lance 64 balles.',
      yanisQ: 'Qu’a fait Yanis ?',
      yanisOk: 'Oui : il a changé deux blocs ; un seul était fautif.',
      copy: 'Dernière étape de l’atelier : un panier de 43, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
