/**
 * « La game jam » — the STORY of `scripts-en-parallele` in its flat world `game-jam` (kit2d): everything the engine
 * plays, nothing it draws. Design: docs/reports/DESIGN_2D_SCRIPTS_EN_PARALLELE.md. The town's médiathèque holds a
 * weekend game jam for collégiens: Zéro's team — Rose, Nathan and Sami — makes « Tirs au but » in Scratch (a keeper
 * who glides from side to side, a ball the player aims and shoots); Mme Lemoine runs the jam; Nathan's mistakes are
 * discussed. One key a place (the pack's coach):
 *   1 « La médiathèque »   (P1, scripts-en-parallele)     the INSTANT: the ball's stack moved under its own hat, the
 *                                                         time bar scrubbed, the wait typed;
 *   2 « L’espace jeunes »  (P2, interaction-entre-lutins) the CONTACT: the sensor plugged into a « si », the « si »
 *                                                         placed after the glide, message ropes tied;
 *   3 « La salle des fêtes » (P3, petit-jeu)              the CONTROLS: key caps plugged on the hats, the game played
 *                                                         with the real keyboard, « stop » chosen.
 * The opening question — does another team's keeper save the shot? — is proved at the end as a brevet copy. Every
 * number is computed again by `story.test.js` with an oracle of its own. A wrong answer is told by HIS value, never
 * followed by the right one; no clock; choices dealt anew.
 */
import { voiceOf } from './voice';

/** The three keys, in the order of the pack's coach. */
export const K = {
  par: 'scripts-en-parallele',
  inter: 'interaction-entre-lutins',
  jeu: 'petit-jeu',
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
  return `${t < 0 ? '−' : ''}${i}${d ? `,${d}` : ''}`;
};

// ── the numbers of the story, re-computed by `story.test.js` ──
/** The opening question: another team's keeper ±78 in 2 s; the ball waits 4,5 s, glides 1 s to x = 49. */
export const HOOK = { a: 78, T: 2, wait: 4.5, aim: 49, arrive: 5.5, keeper: 39, gap: 10 };
/** The costumes: 46 and 18 pas wide, they touch under 32 pas. */
export const SIZES = { keeper: 46, ball: 18, reach: 32 };
/** Place 1: the keeper ±63 in 1,4 s (90 pas par seconde, back at −63 every 2,8 s); the waits, the predictions… */
export const MEDIA_SET = {
  keeper: { a: 63, T: 1.4, y: 86 },
  nathan: { wait: 1, aim: 40 },
  left: { wait: 1.8, arrive: 2.8 },
  centre: { early: 0.7, wait: 2.5, arrive: 3.5 },
  trapGoal: { wait: 2.8, arrive: 3.8, keeper: 27 },
  scrub: { wait: 1.8, t: 2.5, keeper: -36, ball: 34.4 },
  predict: [
    { wait: 1, aim: 43, arrive: 2, keeper: 9, gap: 34 },
    { wait: 0.4, aim: 47, arrive: 1.4, keeper: 63, gap: 16 },
    { wait: 2.2, aim: -47, arrive: 3.2, keeper: -27, gap: 20 },
    { wait: 1.3, aim: 31, arrive: 2.3, keeper: -18, gap: 49 },
  ],
  reverse: { at: 18, wait: 0.9, arrive: 1.9 },
  trap: { want: 63, wait: 0.4, slip: 1.4, slipArrive: 2.4, slipKeeper: -27 },
  copyN: { a: 66, T: 2.4, speed: 55, wait: 2.6, aim: -27, arrive: 3.6, keeper: 0, gap: 27 },
};
/** Place 2: the ball 172 pas below the keeper, the predictions, the reverse, the copy. */
export const ESPACE_SET = {
  below: 172,
  shots: [
    { wait: 1, aim: 43 },
    { wait: 0.4, aim: 47 },
    { wait: 2.2, aim: -47 },
    { wait: 1.3, aim: 31 },
    { wait: 1.8, aim: -63 },
  ],
  predict: [
    { keeper: 23, ball: 44, gap: 21, save: true },
    { keeper: -26, ball: 17, gap: 43, save: false },
    { keeper: -45, ball: -31, gap: 14, save: true },
    { keeper: 42, ball: -31, gap: 73, save: false },
  ],
  reverse: { ball: 61, from: 30, edge: 29 },
  trapGlide: 2,
  copyN: { keeper: -28, near: -47, nearGap: 19, far: 37, farGap: 65 },
};
/** Place 3: 17 pas a press; the walk's shots; the predictions; the reverse −68; the copy. */
export const SALLE_SET = {
  step: 17,
  predict: [
    { presses: 2, dir: '→', at: 0.8, x: 34, arrive: 1.8, keeper: 27, gap: 7, save: true },
    { presses: 4, dir: '←', at: 0.8, x: -68, arrive: 1.8, keeper: 27, gap: 95, save: false },
    { presses: 1, dir: '→', at: 2.5, x: 17, arrive: 3.5, keeper: 0, gap: 17, save: true },
  ],
  reverse: { aim: -68, presses: 4 },
  shots: 5,
  copyN: { presses: 3, at: 1, x: -51, arrive: 2, keeper: 9, gap: 60 },
};

const STORY0 = {
  title: 'La game jam',
  subtitle: 'Un week-end pour faire un jeu',
  lead: '🎮 La game jam',
  hello:
    'Ce week-end, la médiathèque organise une game jam : des équipes de trois font un jeu en Scratch. Notre équipe fait « Tirs au but » !',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Le jeu d’une autre équipe : le gardien va et vient en 2 s, le ballon part à 4,5 s vers x = 49. Le gardien arrêtera-t-il ce tir ?',
    answers: [
      ['arrete', 'Oui, il l’arrête'],
      ['gauche', 'Non, il est trop à gauche'],
      ['droite', 'Non, il est trop à droite'],
    ],
    after: 'Réponse notée. On la prouvera à la fin du week-end. En route pour la médiathèque !',
    right: 'arrete',
    key: K.inter,
    proved: `$-${HOOK.a} + ${HOOK.a} \\times 1{,}5 = ${HOOK.keeper}$ et $${HOOK.aim} - ${HOOK.keeper} = ${HOOK.gap} < ${SIZES.reach}$`,
    closeSay: 'Dernière étape : le jeu de l’autre équipe, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'Dans le jeu d’une autre équipe, le gardien va de $x = -78$ à $x = 78$ en 2 s puis revient, sans fin, à 78 pas par seconde. Le ballon attend 4,5 s puis glisse en 1 s jusqu’à $x = 49$, à la hauteur du gardien. Les deux scripts démarrent au drapeau vert. Le gardien mesure 46 pas de large, le ballon 18. 1) À quel instant le ballon arrive-t-il ? 2) Où est le gardien à cet instant ? 3) Le gardien arrête-t-il le tir ? Justifie.',
      lines: [
        'Le ballon arrive à [[5,5]] s.',
        'Après un aller-retour de 4 s, le gardien va vers la droite depuis 1,5 s : il est en $x =$ [[39]].',
        'L’écart des centres est de [[10]] pas, moins que $\\dfrac{46 + 18}{2} = 32$ : [[il l’arrête|c’est un but|on ne peut pas savoir]].',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro: 'Avant la médiathèque, un check-up : un événement, les coordonnées, un glissement, un message, un contact.',
    topics: {
      evenement: { name: 'Déclencher un script par un événement (4e)' },
      plan: { name: 'Se repérer dans le plan (5e)' },
      proportion: { name: 'La proportionnalité (5e)' },
      si: { name: 'Si … alors (4e)' },
    },
    questions: [
      {
        topic: 'evenement',
        q: 'Le bloc « quand le drapeau vert est cliqué » lance son script…',
        right: 'quand on clique sur le drapeau vert',
        wrong: [
          ['dès que le lutin bouge', 'C’est un événement : il attend le clic.'],
          ['après les autres scripts', 'Il démarre en même temps que les autres.'],
        ],
      },
      {
        topic: 'plan',
        q: 'Dans Scratch, quand x augmente, le lutin va…',
        right: 'vers la droite',
        wrong: [
          ['vers le haut', 'C’est quand y augmente.'],
          ['vers la gauche', 'Il faudrait que x diminue.'],
        ],
      },
      {
        topic: 'proportion',
        q: 'Un lutin glisse en 2 s de $x = -72$ à $x = 72$. Où est-il après 0,5 s ?',
        right: '$-36$',
        wrong: [
          ['$36$', 'Il part de −72 : après 0,5 s il est encore à gauche.'],
          ['$-54$', 'En 0,5 s il fait le quart du trajet, pas le huitième.'],
        ],
      },
      {
        topic: 'evenement',
        q: '« envoyer à tous [but] » est reçu par…',
        right: 'tous les lutins qui ont un script « quand je reçois but »',
        wrong: [
          ['le lutin qui l’envoie seulement', 'Un message est envoyé à tous les lutins.'],
          ['le lutin le plus proche', 'La distance ne compte pas pour un message.'],
        ],
      },
      {
        topic: 'si',
        q: 'Deux lutins se touchent quand leurs centres sont à moins de 66 pas. L’un est en $x = 14$, l’autre en $x = 61$. Se touchent-ils ?',
        right: 'oui',
        wrong: [
          ['non', 'L’écart est de 47 pas, et 47 est moins que 66.'],
          ['on ne peut pas savoir', 'On connaît les deux centres : on peut calculer leur écart.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'mediatheque',
      name: 'La médiathèque',
      icon: '📚',
      key: K.par,
      module: 1,
      set: {
        ...MEDIA_SET,
        dire1: [
          r('démarrent ensemble et se déroulent en même temps'),
          w(
            's’exécutent l’un après l’autre',
            'Sur la barre du temps, les deux têtes de lecture avancent ensemble.',
            'script-unique',
          ),
          w(
            'attendent que l’autre ait fini',
            'Le gardien ne finit jamais : le ballon est quand même parti.',
            'script-unique',
          ),
        ],
        dire2: [
          r('Ses blocs étaient après « répéter indéfiniment » : ils n’étaient jamais atteints.'),
          w('Il manquait « attendre ».', 'Ses blocs avaient « attendre 1 secondes ».', 'script-unique'),
          w(
            'Le gardien bloquait le ballon.',
            'Le ballon n’a pas bougé du tout : ses blocs ne se sont pas exécutés.',
            'script-unique',
          ),
        ],
        nathanList: [
          r('Il a mis dans le même script ce qui doit se passer en même temps.'),
          w(
            'Il a oublié de cliquer sur le drapeau.',
            'Le gardien bouge : le drapeau a bien été cliqué.',
            'script-unique',
          ),
          w('La musique est trop longue.', 'Son bloc n’a jamais été atteint.', 'script-unique'),
        ],
        copy: {
          ask: 'Dans un autre jeu, le gardien va de $x = -66$ à $x = 66$ en 2,4 s, puis revient, sans fin (55 pas par seconde). Le ballon attend 2,6 s puis glisse en 1 s jusqu’à $x = -27$, à la hauteur du gardien. Les deux scripts démarrent au drapeau vert. 1) À quel instant le ballon arrive-t-il ? 2) Où est le gardien à cet instant ? 3) Quelle distance sépare leurs centres ?',
          lines: [
            'Le ballon arrive à [[3,6]] s.',
            'Le gardien est en $x =$ [[0]].',
            'Distance des centres : [[27]] pas.',
          ],
        },
      },
    },
    {
      id: 'espace',
      name: 'L’espace jeunes',
      icon: '🕹️',
      key: K.inter,
      module: 2,
      set: {
        ...ESPACE_SET,
        dire1: [
          r('à l’instant où son bloc s’exécute'),
          w(
            'pendant tout le tir',
            'Testé avant le glissement, il a répondu non à chaque tir.',
            'test-au-mauvais-moment',
          ),
          w('à la fin du jeu', 'Il a répondu à chaque tir, au moment du « si ».', 'test-au-mauvais-moment'),
        ],
        dire2: [
          r('Le ballon envoie le message « but » ; le tableau a un script « quand je reçois but ».'),
          w(
            'Le tableau touche le ballon.',
            'Le tableau est en haut à droite : il ne touche jamais le ballon.',
            'mauvais-lutin',
          ),
          w('Le tableau lit le script du ballon.', 'Un lutin n’exécute que ses propres scripts.', 'mauvais-lutin'),
        ],
        nathanList: [
          r('Il demande au gardien s’il touche le gardien.'),
          w('Il a oublié le message.', 'Son script envoie bien « arrêt ».', 'mauvais-lutin'),
          w('Le gardien est trop petit.', 'Le capteur du gardien ne regarde jamais le ballon.', 'mauvais-lutin'),
        ],
        copy: {
          ask: 'Le gardien mesure 46 pas de large, le ballon 18. Ils se touchent quand leurs centres sont à moins de 32 pas. À l’arrivée du ballon, le gardien est en $x = -28$. 1) Le ballon arrive en $x = -47$ : distance des centres ? Arrêt ou but ? 2) Il arrive en $x = 37$ : distance ? Arrêt ou but ? 3) Quel lutin envoie le message « but » ?',
          lines: [
            'En $-47$ : [[19]] pas, [[arrêt|but]].',
            'En $37$ : [[65]] pas, [[but|arrêt]].',
            'Le message est envoyé par [[le ballon|le gardien|le tableau]].',
          ],
        },
      },
    },
    {
      id: 'salle',
      name: 'La salle des fêtes',
      icon: '🎉',
      key: K.jeu,
      module: 3,
      set: {
        ...SALLE_SET,
        dire1: [
          r('au moins deux : celui du gardien et celui du tir'),
          w('un seul, celui de la touche espace', 'Pendant ton tir, le gardien a continué de bouger.', 'stop-tout'),
          w('un par touche pressée, l’un après l’autre', 'Le gardien glissait pendant que tu visais.', 'stop-tout'),
        ],
        dire2: [
          r('arrête tous les scripts de tous les lutins'),
          w('arrête seulement le tableau', 'Le gardien s’est arrêté aussi.', 'stop-tout'),
          w('arrête le ballon seulement', 'Le tableau et le gardien se sont arrêtés aussi.', 'stop-tout'),
        ],
        nathanList: [
          r('Il a arrêté tous les scripts alors qu’il voulait arrêter le tableau.'),
          w('Il a oublié le drapeau vert.', 'Le jeu a démarré : le drapeau a été cliqué.', 'stop-tout'),
          w('Le gardien est cassé.', 'Le gardien s’est arrêté à cause de « stop tout ».', 'stop-tout'),
        ],
        copy: {
          ask: 'Dans « Tirs au but », chaque pression sur une flèche déplace le ballon de 17 pas. Le joueur appuie 3 fois sur ←, puis sur espace 1 s après le drapeau vert ; le ballon glisse en 1 s. Le gardien est celui de la médiathèque : à l’arrivée du ballon il est en $x = 9$. 1) Où le ballon arrive-t-il ? 2) Distance des centres ? 3) Arrêt ou but ?',
          lines: [
            'Le ballon arrive en $x =$ [[-51]].',
            'Distance des centres : [[60]] pas.',
            'C’est [[un but|un arrêt]].',
          ],
        },
      },
    },
  ],
  // ── the rule windows, in the order of the pack's coach ──
  windows: {
    [K.par]: {
      icon: '⏱️',
      title: 'Des scripts en parallèle',
      idea: 'Chaque lutin a ses scripts. Tous ceux qui commencent par le même événement, le drapeau vert, démarrent ensemble et se déroulent en même temps. Ce qu’un script fait à un instant se lit sur sa propre ligne du temps.',
      formula: '\\text{drapeau vert} \\to \\text{Gardien ET Ballon} \\quad 1{,}8 + 1 = 2{,}8 \\text{ s}',
      method: [
        'Je donne à chaque lutin son script, avec son événement.',
        'Pour un instant, je calcule où en est chaque script.',
        'Je ne mets rien après « répéter indéfiniment ».',
      ],
      trap: 'Des blocs placés après « répéter indéfiniment » ne sont jamais atteints ; l’instant du départ n’est pas celui de l’arrivée.',
      exam: {
        ask: 'Le gardien va de −66 à 66 en 2,4 s puis revient ; le ballon attend 2,6 s puis glisse en 1 s jusqu’à x = −27 : où est le gardien quand le ballon arrive ?',
        answer: [
          'Le ballon arrive à $2{,}6 + 1 = 3{,}6$ s.',
          'Le gardien revient depuis $1{,}2$ s : $66 - 55 \\times 1{,}2 = 0$.',
        ],
      },
      short: 'le même drapeau, ensemble',
      lab: { kind: 'montage' },
    },
    [K.inter]: {
      icon: '🤝',
      title: 'Deux lutins qui interagissent',
      idea: '« touche le lutin ? » est une condition vraie quand les costumes se chevauchent, à l’instant où elle est testée. Un lutin prévient les autres par un message : « envoyer à tous » d’un côté, « quand je reçois » de l’autre.',
      formula: '|x_G - x_B| < \\dfrac{46 + 18}{2} = 32',
      method: [
        'Je place le test au moment où le contact peut avoir lieu.',
        'Je choisis le bon lutin dans le capteur.',
        'J’envoie un message pour faire réagir un autre lutin.',
      ],
      trap: 'Un test fait trop tôt répond toujours non ; un lutin qui se teste lui-même ne voit pas l’autre.',
      exam: {
        ask: 'Le gardien est en x = −28 à l’arrivée du ballon, en x = −47 : arrêt ou but ?',
        answer: [
          'L’écart des centres : $|-47 - (-28)| = 19$ pas.',
          '$19 < 32$ : les costumes se touchent, c’est un arrêt.',
        ],
      },
      short: 'au bon moment, le bon lutin',
      lab: { kind: 'collisions' },
    },
    [K.jeu]: {
      icon: '🎮',
      title: 'Un petit jeu',
      idea: 'Un jeu, ce sont des lutins et leurs scripts en parallèle : des événements du joueur, les touches, des mouvements qui tournent seuls, des tests de contact, des messages et un score.',
      formula: '\\text{touche} \\to : x + 17 \\quad \\text{espace : tir}',
      method: [
        'Un événement par action du joueur.',
        'Les lutins autonomes ont leur boucle sans fin.',
        'Les contacts envoient des messages au score ; « stop » seulement à la fin.',
      ],
      trap: '« stop tout » arrête tous les lutins, pas seulement celui qui l’exécute.',
      exam: {
        ask: 'Trois pressions sur ←, espace à 1 s, le gardien en x = 9 à l’arrivée : arrêt ou but ?',
        answer: [
          'Le ballon arrive en $x = -3 \\times 17 = -51$.',
          '$|-51 - 9| = 60$ pas, plus que $32$ : c’est un but.',
        ],
      },
      short: 'un événement par touche',
      lab: { kind: 'atelier' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    'script-unique': { name: 'Mettre dans un seul script ce qui doit se passer en même temps' },
    'instant-de-depart': { name: 'Prendre l’instant du départ pour celui de l’arrivée' },
    'test-au-mauvais-moment': { name: 'Tester le contact au mauvais moment' },
    'mauvais-lutin': { name: 'Demander le contact au mauvais lutin' },
    'touche-inversee': { name: 'Brancher une touche sur le mauvais script' },
    'stop-tout': { name: '« stop tout » au lieu de « stop ce script »' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre jeux à trier, puis le jeu de l’autre équipe.',
    questions: [
      {
        key: K.par,
        q: 'Deux scripts « quand le drapeau vert est cliqué » de deux lutins s’exécutent…',
        right: 'en même temps',
        wrong: [
          ['l’un après l’autre', 'Le même événement les lance ensemble.'],
          ['au hasard', 'L’ordre ne dépend pas du hasard : ils démarrent au même clic.'],
        ],
      },
      {
        key: K.par,
        q: 'Un gardien va de −62 à 62 en 2 s, puis revient, sans fin. Où est-il à 3 s ?',
        right: '0',
        wrong: [
          ['62', 'À 2 s il est en 62 ; il revient depuis 1 s.'],
          ['−62', 'Il ne revient en −62 qu’à 4 s.'],
        ],
      },
      {
        key: K.inter,
        q: 'Un test « touche le gardien ? » placé avant le glissement répond…',
        right: 'toujours non',
        wrong: [
          ['toujours oui', 'Avant le glissement, le ballon est en bas, loin du gardien.'],
          ['au hasard', 'Le ballon est toujours au même endroit au moment du test.'],
        ],
      },
      {
        key: K.jeu,
        q: '« stop tout » arrête…',
        right: 'tous les scripts',
        wrong: [
          ['ce script', 'C’est « stop ce script ».'],
          ['ce lutin', 'Les autres lutins s’arrêtent aussi.'],
        ],
      },
      {
        key: K.jeu,
        q: '5 pressions sur → à 11 pas chacune : x augmente de ?',
        right: '55',
        wrong: [
          ['16', 'Chaque pression ajoute 11 : on ne les ajoute pas à 5.'],
          ['11', 'C’est une seule pression.'],
        ],
      },
    ],
    // four games: the ball leaves or never — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.par,
        text: '🎮 Les blocs du ballon sont après le « répéter indéfiniment » du gardien : le ballon…',
        choices: [
          r('ne part jamais'),
          w('part', 'Les blocs placés après « répéter indéfiniment » ne sont jamais atteints.', 'script-unique'),
        ],
      },
      {
        key: K.par,
        text: '🎮 Deux scripts, chacun sous « quand le drapeau vert est cliqué » : le ballon…',
        choices: [
          r('part'),
          w('ne part jamais', 'Son script a son propre événement : il démarre au drapeau.', 'script-unique'),
        ],
      },
      {
        key: K.inter,
        text: '🎮 Le script du ballon est sous « quand je reçois tir », et aucun script n’envoie « tir » : le ballon…',
        choices: [
          r('ne part jamais'),
          w('part', 'Personne n’envoie « tir » : son script n’est jamais lancé.', 'mauvais-lutin'),
        ],
      },
      {
        key: K.jeu,
        text: '🎮 Le script du ballon est sous « quand la touche espace est pressée » : le ballon…',
        choices: [
          r('part, quand on presse espace'),
          w('ne part jamais', 'La touche espace est un événement : elle lance son script.', 'touche-inversee'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    mediatheque: {
      hello: 'Vendredi soir, la médiathèque. Rose a fait le gardien, Nathan a ajouté le ballon. Lançons leur jeu.',
      goalStack: 'Le ballon part',
      goalTime: 'Le bon moment',
      runBtn: 'Drapeau vert ▶',
      nathanRun: 'Le gardien glisse sans fin, mais le ballon ne bouge pas. Ses blocs sont gris sur la barre du temps.',
      lemoine: 'Mme Lemoine : « Chaque lutin a ses propres scripts. »',
      stackQ: 'Glisse les blocs du ballon sous un chapeau du lutin Ballon.',
      stackHow: 'Attrape la pile par son premier bloc, ou clique sur elle puis sur une place.',
      noHat: 'Ce script n’a pas d’événement pour démarrer.',
      clicked: 'Ton ballon part quand on le clique, pas au drapeau.',
      bothRun: 'Drapeau vert : le gardien ET le ballon démarrent ensemble.',
      sami: 'Sami : « Je veux que le ballon arrive quand le gardien est tout à gauche. »',
      scrubQ: 'Fais glisser la tête de lecture : quand le gardien est-il en x = −63 ? Puis tape l’attente.',
      scrubSmall: 'tape la durée d’attente',
      leftOk: 'Le ballon arrive à 2,8 s : le gardien est en x = −63.',
      departed: 'Ton ballon part à 2,8 s : il arrive 1 s plus tard.',
      arrivedAt: (t, x) => `Ton ballon arrive à ${his(t)} s ; le gardien est alors en x = ${his(x)}.`,
      centre: 'Sami : « Maintenant, au centre, quand le gardien va vers la droite. »',
      centreQ: 'Le gardien est au centre en allant à droite : quand ? Tape l’attente.',
      tooEarly: 'Ton attente est négative : le ballon ne peut pas partir avant le drapeau.',
      tooLate: 'Une attente si longue ne tient pas sur la barre du temps : 6 secondes au plus.',
      centreOk: 'Arrivée à 3,5 s : le gardien passe au centre, vers la droite.',
      dire1Q: 'Quand on clique sur le drapeau vert, les scripts du gardien et du ballon…',
      named1: 'Oui : ils démarrent ensemble et se déroulent en même temps.',
      dire2Q: 'Pourquoi le ballon de Nathan ne partait-il pas ?',
      named2: 'Oui : rien n’est exécuté après « répéter indéfiniment ».',
      predict: 'Des tirs de test. Annonce où sera le gardien AVANT que le ballon arrive.',
      predictQ: (c) =>
        `Le ballon attend ${his(c.wait)} s puis glisse en 1 s jusqu’à x = ${his(c.aim)} : où est le gardien à son arrivée ?`,
      predictSmall: 'tape le x du gardien',
      predNo: (v) => `Tu as annoncé x = ${his(v)}. Regarde le tir, puis un autre arrive.`,
      predOk: 'Bien vu : le gardien est là où tu l’as annoncé.',
      reverse: 'Rose : « Je veux que le ballon arrive quand le gardien passe en x = 18, en allant vers la GAUCHE. »',
      reverseQ: 'Quelle attente ? Tape-la, le tir sera joué.',
      reverseOk: 'Arrivée à 1,9 s : le gardien passe en 18, vers la gauche.',
      reverseNo: (t, x, right) =>
        `Ton ballon arrive à ${his(t)} s ; le gardien est en x = ${his(x)}${right ? ', en allant vers la droite' : ''}.`,
      trap: 'Sami : « Et quand le gardien est tout à droite, en x = 63 ? Il y arrive à 1,4 s. »',
      trapQ: 'Quelle attente pour que le ballon ARRIVE quand le gardien est en 63 ?',
      trapOk: 'Arrivée à 1,4 s : le gardien est tout à droite.',
      nathan: 'Nathan, dans un autre jeu : « J’ai mis la musique après répéter indéfiniment : elle ne joue jamais. »',
      nathanQ: 'Qu’a fait Nathan ?',
      nathanOk: 'Oui : la musique a besoin de son propre script, sous le drapeau vert.',
      copy: 'Dernière étape de la médiathèque : un autre jeu, comme au brevet.',
    },
    espace: {
      hello: 'Samedi, l’espace jeunes. Le jeu doit savoir si le ballon touche le gardien.',
      goalSensor: 'Arrêt ou but ?',
      goalRopes: 'Les messages',
      sensorQ: 'Branche le capteur dans le « si », puis place le « si » dans le script du ballon.',
      sensorHow: 'Glisse le capteur sur l’hexagone, puis le « si » sur une place du script.',
      siQ: 'Place le « si » dans le script du ballon, là où il doit tester.',
      runBtn: 'Quatre tirs ▶',
      before: 'Ton test se fait au départ : le ballon est encore en bas.',
      border: 'Ton ballon teste s’il touche le bord de la scène.',
      board: 'Ton ballon teste s’il touche le tableau des scores.',
      sensorOk: 'À chaque arrivée, le capteur compare les deux costumes : arrêt ou but.',
      ropes: 'Sami : « Le gardien doit crier sur un arrêt, et le tableau compter les buts. »',
      ropesQ: 'Tire chaque corde d’un message vers le script qui doit le recevoir.',
      ropesHow: 'Attrape le bout d’une corde et lâche-le sur un chapeau « quand je reçois ».',
      ropesBtn: 'Cinq tirs ▶',
      ropesWrong: 'Ton tableau compte les arrêts, et ton gardien crie sur les buts.',
      ropesHalf: 'Une des deux cordes n’est pas tirée : son message n’est reçu par personne.',
      ropesOk: 'Le gardien crie sur chaque arrêt, le tableau compte chaque but.',
      dire1Q: 'Le capteur « touche le Gardien ? » répond…',
      named1: 'Oui : à l’instant où son bloc s’exécute.',
      dire2Q: 'Comment le tableau sait-il qu’il y a but ?',
      named2: 'Oui : un message, et un script qui le reçoit.',
      predict: 'D’autres arrivées. Annonce arrêt ou but AVANT que le jeu les joue.',
      predictQ: (c) =>
        `À l’arrivée, le gardien est en x = ${his(c.keeper)} et le ballon en x = ${his(c.ball)} : arrêt ou but ?`,
      saveBtn: 'Arrêt',
      goalBtn: 'But',
      predNo: (said) => `Tu as annoncé « ${said} ». Regarde les costumes, puis une autre arrivée.`,
      predOk: 'Bien vu : le capteur a répondu comme tu l’as annoncé.',
      reverse: 'Rose : « Le ballon arrive en x = 61. À partir d’où, le plus à gauche, le gardien peut-il l’arrêter ? »',
      reverseQ: 'Le ballon arrive en x = 61 : la position la plus à gauche où le gardien l’arrête ?',
      reverseSmall: 'tape le x du gardien, en nombre entier de pas',
      edge: 'Bord contre bord : pas encore. Les centres sont à 32 pas.',
      reverseFar: (x, d) => `En x = ${his(x)}, les centres sont à ${his(d)} pas : les costumes ne se touchent pas.`,
      reverseIn: (x, d) =>
        `En x = ${his(x)}, les centres sont à ${his(d)} pas : ils se touchent. Plus à gauche aussi ?`,
      notWhole: 'Une position en nombre entier de pas.',
      reverseOk: 'En x = 30, les centres sont à 31 pas : le gardien touche le ballon.',
      trap: 'Le jeu de Sami : son ballon glisse en 2 s, et le test est placé avant le glissement.',
      trapBtn: 'Quatre tirs ▶',
      trapDone: 'But, but, but, but : le test se fait quand le ballon est encore en bas.',
      trapQ: 'Déplace le « si » là où le contact peut avoir lieu, puis relance.',
      trapOk: 'Le test se fait à l’arrivée : les arrêts sont vus.',
      nathan: 'Nathan a mis « si touche le Gardien ? alors envoyer à tous arrêt » dans le script du GARDIEN.',
      nathanBtn: 'Lancer le jeu de Nathan ▶',
      nathanDone: 'Le gardien ne crie jamais, même quand le ballon le touche.',
      nathanQ: 'Qu’a fait Nathan ?',
      nathanOk: 'Oui : il demande au gardien s’il touche le gardien.',
      menuQ: 'Change le lutin du capteur de Nathan : touche son menu.',
      menuOk: 'Le capteur du gardien regarde le ballon : il crie sur les arrêts.',
      copy: 'Dernière étape de l’espace jeunes : un contact, comme au brevet.',
    },
    salle: {
      hello: 'Dimanche, la salle des fêtes : chacun essaie les jeux des autres. Il manque les touches au nôtre.',
      goalKeys: 'Les touches',
      goalShots: 'Cinq tirs',
      keysQ: 'Branche les trois touches sur les chapeaux de leurs scripts.',
      keysHow: 'Glisse une touche sur la case vide d’un chapeau, ou clique sur elle puis sur la case.',
      playQ: 'Joue : ← et → pour viser, espace pour tirer.',
      playSmall: 'les flèches et la barre d’espace du clavier',
      swapped: 'Ta flèche droite envoie le ballon à gauche.',
      swappedOf: (k, what) => `Ta touche ${k} ${what}.`,
      fixKeys: 'Rebranche les touches, puis rejoue.',
      firstOk: 'Ton premier tir, joué avec tes touches.',
      shots: 'Sami : « Cinq tirs pour de vrai ! Le jeu rejoue chacun avec les costumes. »',
      shotsDone: 'Cinq tirs joués : le tableau a compté tes buts.',
      nathan: 'Le tableau de Nathan finit par « stop tout ». Regarde un but.',
      nathanBtn: 'Jouer un tir de Nathan ▶',
      nathanDone: '« stop tout » arrête aussi le gardien et le ballon : le jeu ne peut pas continuer.',
      stopQ: 'Touche le menu de « stop » pour choisir ce qu’il arrête, puis rejoue.',
      stopBtn: 'Rejouer ▶',
      stopStill: 'Ton « stop » arrête encore tout le jeu.',
      stopOk: 'Le tableau s’arrête seul ; le gardien continue.',
      dire1Q: 'Dans votre jeu, combien de scripts tournent en même temps pendant un tir ?',
      named1: 'Oui : celui du gardien et celui du tir, et le tableau quand il reçoit.',
      dire2Q: '« stop tout » à la fin du script du tableau…',
      named2: 'Oui : il arrête tous les scripts de tous les lutins.',
      predict: 'Des tirs annoncés. Dis arrêt ou but AVANT que le jeu les joue.',
      predictQ: (c) =>
        `${c.presses} pression${c.presses > 1 ? 's' : ''} sur ${c.dir}, puis espace à ${his(c.at)} s : arrêt ou but ?`,
      saveBtn: 'Arrêt',
      goalBtn: 'But',
      predNo: (said) => `Tu as annoncé « ${said} ». Regarde le tir, puis un autre arrive.`,
      predOk: 'Bien vu : le jeu a donné ce que tu as annoncé.',
      reverse: 'Rose : « Pour viser x = −68, combien de pressions sur ← ? »',
      reverseQ: 'Tape le nombre de pressions : elles seront jouées.',
      reverseSmall: 'tape le nombre',
      reverseNo: (n, x) => `${n} pression${n > 1 ? 's' : ''} : ton ballon vise x = ${his(x)}.`,
      reverseOk: 'Quatre pressions : le ballon vise x = −68.',
      trap: 'Sami garde la barre d’espace enfoncée pendant un tir.',
      trapBtn: 'Garder espace enfoncé ▶',
      trapDone: 'Ta touche espace, gardée enfoncée, relance le tir : le ballon revient en bas.',
      nathanQ: 'Qu’a fait Nathan ?',
      nathanOk: 'Oui : il voulait arrêter le tableau, il a tout arrêté.',
      copy: 'Dernière étape de la salle des fêtes : un tir, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
