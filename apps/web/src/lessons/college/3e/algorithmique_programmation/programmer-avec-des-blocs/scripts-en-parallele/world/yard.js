/**
 * Lesson 3 of « Programmer : blocs, boucles et scripts » (3e) — « Faire interagir des lutins », played in its own flat
 * world « La game jam » (`game-jam`, kit2d; its story: `world/story.js`): a weekend game jam at the town's médiathèque,
 * Zéro's team makes « Tirs au but » — a keeper who glides by himself, a ball the player aims and shoots. This file is the
 * lesson's YARD: what the platform reads of any lesson (its keys and their rules, the warm-up questions, the written
 * answers, the brevet challenge, the fiche). Every number the student reads or must find is COMPUTED here from its data.
 * Learning points: P1 scripts in parallel (🗝 scripts-en-parallele); P2 an interaction between two sprites
 * (🗝 interaction-entre-lutins); P3 a small game (🗝 petit-jeu).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { K } from './story';

/** French typography outside the formulas: U+00A0 before « : » and inside « », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) =>
      i % 2
        ? p
        : p
            .replace(/ :/g, ' :')
            .replace(/ ([;?!])/g, ' $1')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
/** Every sentence of a piece of content, typeset (functions and numbers are left as they are). */
const typeset = (v) =>
  typeof v === 'string'
    ? fr(v)
    : Array.isArray(v)
      ? v.map(typeset)
      : v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype
        ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, typeset(w)]))
        : v;
const exact = (v) => Math.round(v * 1e9) / 1e9;

/** A sprite gliding from −a to a in T seconds, then back, forever: its x at the instant t. PURE. */
export function patrol(a, T, t) {
  const p = ((t % (2 * T)) + 2 * T) % (2 * T);
  const v = (2 * a) / T;
  return exact(p <= T ? -a + v * p : a - v * (p - T));
}

// —— the written answers ——
/** P1: a keeper ±75 in 3 s; the ball waits 3 s, glides 1 s. */
export const W1 = { a: 75, T: 3, wait: 3, glide: 1 };
const w1 = [W1.wait + W1.glide, patrol(W1.a, W1.T, W1.wait + W1.glide)];
/** P2: costumes 50 and 20 pas wide; the keeper at x = −12, the ball arrives at x = 19. */
export const W2 = { keeper: 50, ball: 20, kx: -12, bx: 19 };
const w2 = [(W2.keeper + W2.ball) / 2, Math.abs(W2.bx - W2.kx)];
/** P3: 13 pas a press; → 5 times then ← 2 times; 8 shots, 5 saves. */
export const W3 = { step: 13, right: 5, left: 2, shots: 8, saves: 5 };
const w3 = [W3.step * (W3.right - W3.left), W3.shots - W3.saves];

export const WRITTEN = typeset({
  [K.par]: {
    intro: 'Sans la scène, comme sur ta copie : deux scripts, le même drapeau.',
    prompt: `Au drapeau vert, le gardien glisse de $x = -${W1.a}$ à $x = ${W1.a}$ en ${W1.T} s, puis revient, sans fin. En même temps, le ballon attend ${W1.wait} s puis glisse en ${W1.glide} s. À quel instant le ballon arrive-t-il ? Où est alors le gardien ?`,
    template: ['arrivée : ', { a: w1[0] }, ' s ; gardien en x = ', { a: w1[1] }],
    help: 'Le ballon arrive après son attente et son glissement ; le gardien revient depuis une seconde, à 50 pas par seconde.',
    bravo: `$${W1.wait} + ${W1.glide} = ${w1[0]}$ s ; le gardien revient depuis $1$ s : $${W1.a} - 50 = ${w1[1]}$.`,
    lineText: 'l’instant d’arrivée et la position du gardien',
    evidence: numbersOf(K.par, w1),
  },
  [K.inter]: {
    intro: 'Deux costumes qui se touchent : on compare l’écart des centres à la demi-somme des largeurs.',
    prompt: `Le gardien mesure ${W2.keeper} pas de large, le ballon ${W2.ball}. Sous quel écart des centres se touchent-ils ? Le gardien est en $x = −${-W2.kx}$, le ballon arrive en $x = ${W2.bx}$ : quel est l’écart des centres ?`,
    template: ['ils se touchent sous ', { a: w2[0] }, ' pas ; écart : ', { a: w2[1] }, ' pas'],
    help: 'La demi-somme des deux largeurs ; puis la distance entre −12 et 19 sur la droite des x.',
    bravo: `$\\dfrac{${W2.keeper} + ${W2.ball}}{2} = ${w2[0]}$ ; $19 - (-12) = ${w2[1]}$, moins que $${w2[0]}$ : arrêt.`,
    lineText: 'le seuil et l’écart',
    evidence: numbersOf(K.inter, w2),
  },
  [K.jeu]: {
    intro: 'Un petit jeu : chaque touche lance son script.',
    prompt: `Chaque pression sur → ajoute ${W3.step} à x, chaque pression sur ← enlève ${W3.step}. Le joueur appuie ${W3.right} fois sur →, puis ${W3.left} fois sur ←, depuis x = 0. Où vise-t-il ? Sur ${W3.shots} tirs, le gardien en arrête ${W3.saves} : combien de fois le message « but » est-il envoyé ?`,
    template: ['x = ', { a: w3[0] }, ' ; messages « but » : ', { a: w3[1] }],
    help: 'Chaque pression lance une fois son script ; un tir qui n’est pas arrêté envoie « but ».',
    bravo: `$${W3.step} \\times (${W3.right} - ${W3.left}) = ${w3[0]}$ ; $${W3.shots} - ${W3.saves} = ${w3[1]}$ messages.`,
    lineText: 'la visée et les messages',
    evidence: numbersOf(K.jeu, w3),
  },
});

// —— the exam sheet: another team's game, « Le chat et le poisson » ——
/** The cat ±80 in 4 s; the fish waits 5 s, glides 1 s to x = 20; costumes 60 and 20; → moves the fish's aim by 10. */
export const FISH = { a: 80, T: 4, wait: 5, glide: 1, aim: 20, cat: 60, fish: 20, step: 10 };
const fishAt = FISH.wait + FISH.glide;
const catAt = patrol(FISH.a, FISH.T, fishAt);
const reach = (FISH.cat + FISH.fish) / 2;
const gap = Math.abs(FISH.aim - catAt);
/** The fewest presses on → so that the gap is no longer under the reach. */
const presses = (() => {
  let k = 0;
  while (Math.abs(FISH.aim + k * FISH.step - catAt) < reach) k += 1;
  return k;
})();
export const BREVET = typeset({
  title: 'Le chat et le poisson',
  statement: `Une autre équipe de la game jam a fait ce jeu. Au drapeau vert, le chat glisse de $x = -${FISH.a}$ à $x = ${FISH.a}$ en ${FISH.T} s, puis revient, sans fin. En même temps, le poisson attend ${FISH.wait} s puis glisse en ${FISH.glide} s jusqu’à $x = ${FISH.aim}$, à la hauteur du chat. Le chat mesure ${FISH.cat} pas de large, le poisson ${FISH.fish} : ils se touchent quand l’écart de leurs centres est inférieur à la moitié de la somme des largeurs.`,
  parts: [
    {
      key: K.par,
      q: 'À quel instant le poisson arrive-t-il ? Où est alors le chat ?',
      template: ['arrivée : ', { a: fishAt }, ' s ; chat en x = ', { a: catAt }],
      help: 'Le chat fait un aller en 4 s : à 6 s, il revient depuis 2 s.',
      ok: `$${FISH.wait} + ${FISH.glide} = ${fishAt}$ s ; le chat revient depuis $2$ s à $40$ pas par seconde : $${FISH.a} - 80 = ${catAt}$.`,
      evidence: numbersOf(K.par, [fishAt, catAt]),
    },
    {
      key: K.inter,
      q: 'Sous quel écart se touchent-ils ? Quel est l’écart des centres à l’arrivée ?',
      template: ['ils se touchent sous ', { a: reach }, ' pas ; écart : ', { a: gap }, ' pas'],
      help: 'La moitié de 60 + 20 ; puis la distance entre le chat et le poisson.',
      ok: `$\\dfrac{${FISH.cat} + ${FISH.fish}}{2} = ${reach}$ ; l’écart vaut $${gap}$, moins que $${reach}$ : le chat attrape le poisson.`,
      evidence: numbersOf(K.inter, [reach, gap]),
    },
    {
      key: K.jeu,
      q: `Le joueur peut, avant le départ, appuyer sur → : chaque pression ajoute ${FISH.step} à la visée. Combien de pressions au moins pour que le chat ne touche pas le poisson ? Où vise alors le poisson ?`,
      template: ['pressions : ', { a: presses }, ' ; x = ', { a: FISH.aim + presses * FISH.step }],
      help: 'L’écart doit atteindre 40 : bord contre bord, ils ne se touchent pas encore.',
      ok: `$${FISH.aim} + ${presses} \\times ${FISH.step} = ${FISH.aim + presses * FISH.step}$ : l’écart vaut $${reach}$, qui n’est pas inférieur à $${reach}$.`,
      evidence: numbersOf(K.jeu, [presses, FISH.aim + presses * FISH.step]),
    },
  ],
});

// —— the warm-up road ——
export const SKILLS = typeset({
  evenement: {
    name: 'Un événement lance un script',
    recall:
      'Un chapeau (« quand le drapeau vert est cliqué », « quand la touche espace est pressée ») lance le script placé dessous.',
    ex: 'Sous « quand la touche espace est pressée », le script part à chaque pression.',
    more: [
      {
        q: 'Un script sans chapeau, posé seul sur la zone des scripts…',
        o: ['ne démarre jamais seul', 'démarre au drapeau vert', 'démarre au hasard'],
        a: 0,
        why: 'Sans événement, rien ne le lance.',
      },
      {
        q: '« quand ce lutin est cliqué » lance son script…',
        o: ['quand on clique sur ce lutin', 'au drapeau vert', 'quand un autre lutin bouge'],
        a: 0,
        why: 'Son événement est un clic sur le lutin.',
      },
    ],
  },
  repere: {
    name: 'Se repérer sur la scène',
    recall: 'Sur la scène, x va de −240 à 240 de gauche à droite, y de −180 à 180 de bas en haut.',
    ex: '« aller à x : −100 y : 50 » : à gauche du centre, un peu en haut.',
    more: [
      {
        q: 'Un lutin en x = −70 va à x = 30 : il s’est déplacé de',
        o: ['$100$ pas vers la droite', '$40$ pas vers la droite', '$100$ pas vers la gauche'],
        a: 0,
        why: '$30 - (-70) = 100$.',
      },
      {
        q: 'Le centre de la scène est en',
        o: ['$x = 0$, $y = 0$', '$x = 240$, $y = 180$', '$x = -240$, $y = -180$'],
        a: 0,
        why: 'Les deux coordonnées valent 0 au centre.',
      },
    ],
  },
  glisser: {
    name: 'Un glissement régulier',
    recall: '« glisser en T s » parcourt la distance à vitesse constante : à mi-temps, le lutin est à mi-chemin.',
    ex: 'De −50 à 50 en 2 s : 50 pas par seconde, au centre à 1 s.',
    more: [
      {
        q: 'De 0 à 90 en 3 s : après 1 s, le lutin est en',
        o: ['$x = 30$', '$x = 90$', '$x = 3$'],
        a: 0,
        why: '$90 \\div 3 = 30$ pas par seconde.',
      },
      {
        q: 'De −40 à 40 en 4 s : sa vitesse est de',
        o: ['$20$ pas par seconde', '$10$ pas par seconde', '$80$ pas par seconde'],
        a: 0,
        why: 'Il parcourt $80$ pas en $4$ s.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'evenement',
    q: 'Deux lutins ont chacun un script sous « quand le drapeau vert est cliqué ». Au clic, ils démarrent…',
    o: ['ensemble', 'l’un après l’autre', 'jamais'],
    a: 0,
    why: 'Le même événement les lance au même instant.',
  },
  {
    skill: 'evenement',
    q: '« envoyer à tous [bravo] » lance les scripts…',
    o: ['sous « quand je reçois bravo »', 'sous le drapeau vert', 'de ce lutin seulement'],
    a: 0,
    why: 'Un message lance les scripts qui le reçoivent, chez tous les lutins.',
  },
  {
    skill: 'repere',
    q: 'Un lutin en x = 25 et un autre en x = −15 : l’écart de leurs centres est de…',
    o: ['$40$', '$10$', '$-40$'],
    a: 0,
    why: '$25 - (-15) = 40$.',
  },
  {
    skill: 'repere',
    q: 'Pour aller vers la gauche, x doit…',
    o: ['diminuer', 'augmenter', 'rester le même'],
    a: 0,
    why: 'Vers la gauche, les abscisses diminuent.',
  },
  {
    skill: 'glisser',
    q: 'Un lutin glisse de −60 à 60 en 2 s. Après 0,5 s, il est en…',
    o: ['$x = -30$', '$x = 30$', '$x = 0$'],
    a: 0,
    why: '$-60 + 60 \\times 0{,}5 = -30$.',
  },
  {
    skill: 'glisser',
    q: 'Un ballon attend 2 s puis glisse en 1 s. Il arrive à…',
    o: ['$3$ s', '$2$ s', '$1$ s'],
    a: 0,
    why: '$2 + 1 = 3$.',
  },
];
const NO = [
  [null, 'Chaque script a son propre chapeau : aucun n’attend l’autre.', 'Le drapeau vert lance bien leurs scripts.'],
  [null, 'Le drapeau n’envoie pas ce message.', 'Un message est envoyé à tous les lutins.'],
  [
    null,
    'Les deux nombres ont été soustraits sans le signe de −15.',
    'Un écart est une distance : il n’est jamais négatif.',
  ],
  [null, 'Quand x augmente, le lutin va vers la droite.', 'Si x ne change pas, le lutin ne bouge pas de côté.'],
  [null, 'Le signe du départ a été oublié : il part de −60.', 'Il n’est au centre qu’à 1 s.'],
  [null, 'C’est l’instant du départ, pas de l’arrivée.', 'C’est la durée du glissement seul.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

export const YARD = typeset({
  title: 'Faire interagir des lutins',
  tagline: 'des scripts en même temps, deux lutins qui se touchent, un petit jeu',
  world: 'La game jam',
  hello:
    'Ce week-end, la médiathèque organise une game jam : l’équipe de Zéro fait « Tirs au but », un gardien et un ballon programmés en Scratch.',
  method:
    'La méthode : un script par lutin, sous son événement ; pour un instant, je calcule où en est chaque script ; je teste le contact au moment où il peut avoir lieu, avec le bon lutin ; un message fait réagir un autre lutin ; un événement par touche du joueur.',
  goals: [
    'écrire plusieurs scripts qui s’exécutent en parallèle',
    'gérer une interaction entre deux lutins',
    'programmer un petit jeu à deux lutins',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : un événement, la scène, un glissement.',
      bravo: 'Tout est prêt. La médiathèque ouvre ses portes.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'La médiathèque',
      icon: '🗝',
      module: 1,
      key: {
        id: K.par,
        name: 'la clé des scripts en parallèle',
        rule: 'chaque lutin a ses scripts ;\nle même événement les lance ensemble, ils se déroulent en même temps',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'Des *scripts en parallèle* sont lancés par le même événement et s’exécutent en même temps, chacun à son rythme.',
          ],
          ['Méthode', 'Pour un instant donné, calcule où en est chaque script : son attente, puis son glissement.'],
          ['Remarque', 'Des blocs placés après « répéter indéfiniment » ne sont jamais exécutés.'],
        ],
        example:
          'Le ballon attend $1{,}8$ s, glisse $1$ s : il arrive à $2{,}8$ s, quand le gardien revient en $x = -63$.',
      },
      bravo: 'Un script par lutin ; tous démarrent au drapeau vert.',
    },
    {
      id: 'k2',
      name: 'L’espace jeunes',
      icon: '🗝',
      module: 2,
      key: {
        id: K.inter,
        name: 'la clé du contact',
        rule: '« touche le lutin ? » est testé à l’instant où son bloc s’exécute ;\nun message fait réagir un autre lutin',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            '« touche le lutin ? » est vraie quand les deux costumes se chevauchent, à l’instant du test.',
          ],
          [
            'Méthode',
            'Place le test au moment où le contact peut avoir lieu ; choisis le bon lutin ; envoie un message pour faire réagir un autre lutin.',
          ],
          ['Remarque', 'Bord contre bord, les costumes ne se chevauchent pas encore.'],
        ],
        example: 'Gardien en $23$, ballon en $44$ : écart $21 < 32$, c’est un arrêt.',
      },
      bravo: 'Le test au bon moment, le bon lutin, un message.',
    },
    {
      id: 'k3',
      name: 'La salle des fêtes',
      icon: '🗝',
      module: 3,
      key: {
        id: K.jeu,
        name: 'la clé du petit jeu',
        rule: 'un événement par touche du joueur ;\nles lutins autonomes ont leur boucle, les contacts envoient des messages',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'Un *petit jeu* : des lutins et leurs scripts en parallèle, commandés par les touches du joueur.',
          ],
          ['Méthode', 'Un chapeau par touche ; une boucle sans fin pour ce qui bouge seul ; un message pour le score.'],
          ['Remarque', '« stop tout » arrête tous les lutins ; « stop ce script » seulement le sien.'],
        ],
        example: 'Deux pressions sur → à $17$ pas : le ballon vise $x = 34$.',
      },
      bravo: 'Les touches, les boucles, les messages : un vrai jeu.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Sur la scène ou sur ta copie : des instants, des écarts, des touches.',
      rounds: [() => written(WRITTEN[K.par]), () => written(WRITTEN[K.inter]), () => written(WRITTEN[K.jeu])],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'Des scripts en parallèle, un contact, une touche : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les scripts en parallèle, le contact, le petit jeu.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'le même événement lance les scripts ensemble ; ils se déroulent en même temps',
                  name: 'scripts en parallèle',
                  ex: '$1{,}8 + 1 = 2{,}8$ s',
                },
                {
                  rule: 'le contact est testé à l’instant du bloc ; un message fait réagir un autre lutin',
                  name: 'interaction',
                  ex: '$|44 - 23| = 21 < 32$',
                },
                {
                  rule: 'un événement par touche ; une boucle pour ce qui bouge seul',
                  name: 'petit jeu',
                  ex: '$2 \\times 17 = 34$',
                },
              ],
              example: [
                'le chat glisse de −80 à 80 en 4 s, sans fin',
                'le poisson arrive à 6 s, le chat est en 0',
                'écart 20, moins que 40 : attrapé',
              ],
              traps: [
                'Des blocs après « répéter indéfiniment ».',
                'Prendre l’instant du départ pour celui de l’arrivée.',
                'Un test de contact fait trop tôt, ou avec le mauvais lutin.',
                '« stop tout » au lieu de « stop ce script ».',
              ],
              words: [
                ['script', 'une pile de blocs sous un événement'],
                ['en parallèle', 'en même temps, chacun à son rythme'],
                ['message', 'un signal envoyé à tous les lutins'],
              ],
            }),
          ),
      ],
    },
  ],
});
