/**
 * Lesson 2 of « La notion de fonction » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde réglable »):
 * the ROAD of places Zéro rides through. Written by hand (the compiler's `world/index.js` reads `ROAD`). Since
 * 2026-12-06 the road keeps the rule ONE UNKNOWN PER PLACE (GAME_WORLD.md « Lesson B »): four places, four unknowns,
 * four gestures on the place's own objects, four scene kinds.
 *   0 « L'échauffement » the prerequisite test as a ride (kind `warmup`): the yard's four questions — an image computed,
 *                         a point's coordinates, the two words, a product with a bracket — each skill with the lesson
 *                         that teaches it (the first lesson of this chapter for the image and the words).
 *   1 « À vélo »         the IMAGE, read on a curve (kind `ride`). Hugo's speed v (km/h) minute by minute — the
 *                         atelier's « À vélo au collège » (`curveStudio.js › SITUATIONS`, imported) — as the PAPER
 *                         STRIP of his bike computer: he slides HIS MARK on the pole, Zéro rides the strip; two asks in
 *                         Hugo's words, two in the function's (« l'image de 7 par v », « v(2) »), then ONE launch →
 *                         🗝 l'image (P2). Earns the receipt roll (the table of his readings).
 *   2 « Les poteaux »    the POINT (kind `stakes`). A mountain path h(x) = 10x(10 − x), the height in metres above the
 *                         car park after x km, known by its expression only: he TYPES the image in an empty column of
 *                         the board, then CARRIES each column into the meadow, to its point — so far along the ground,
 *                         so high on the pole; ONE launch → 🗝 le tableau (P1); the world finishes the table; then he
 *                         POINTS at the column that answers a reading. Earns the neon.
 *   3 « Le sentier »     the ANTECEDENTS (kind `level`). He stretches a ROPE at the height asked and hangs a pennant
 *                         wherever it meets a stake of the table, then the path itself — as many as he thinks; ONE
 *                         launch → 🗝 les antécédents (P3). Earns the sentence strip.
 *   4 « Le thermographe » the MEANING of a reading (kind `units`). The day in May t (°C, hour of the day) — the
 *                         atelier's « Une journée de mai » — on a recorder's paper: he lays the two UNIT tags on the
 *                         numbers of « t(10) = 15 », carries the numbers of a spoken sentence into « t(☐) = ☐ », then
 *                         types a reading and chooses its unit; ONE launch → 🗝 le sens (P4).
 *   5–7                  the yard's written answers, the brevet challenge, the fiche (the kit's rounds, unchanged).
 * Places 1–4 each carry their LESSON WINDOW (`lesson`): what he has just lived there, stated as a lesson, with his own
 * last launch as the example. A window never uses what a later place brings (`places.test.js`).
 * Every number a person asks or the world shows is COMPUTED (`places.test.js` checks it independently). The path is the
 * yard's hike x(10 − x) made a ground; its heights are ten times the hike's numbers (one mark of the pole every 10 m).
 */
import { curveOf, numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { situationById } from '../../../../../../common/lessonlab/workbench/curveStudio';
import { QUIZ, SKILLS, YARD } from './yard';

const NB = ' '; // before a unit and « : »
const NN = ' '; // before ? ! ;
const BIKE = situationById('bike');
const DAY = situationById('day');
/** The mountain path: h(x) = 10x(10 − x) m above the car park after x km (the refuge at km 5, 250 m up). */
const ALT = { name: 'h', tex: '10x(10 - x)', f: (x) => 10 * x * (10 - x), xMax: 8, yMax: 300, yStep: 50, snap: 10 };
const T = curveOf(ALT);
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
/** Hugo's speed at a minute he measured (the atelier's own numbers). */
const speed = (x) => BIKE.pts.find(([m]) => m === x)?.[1] ?? null;
/** The temperature of the day in May at an hour it was measured (the atelier's own numbers). */
const temp = (x) => DAY.pts.find(([h]) => h === x)?.[1] ?? null;
const list = (xs) => (xs.length === 1 ? `$${xs[0]}$` : `$${xs.slice(0, -1).join('$, $')}$ et $${xs.at(-1)}$`);

// —— the numbers of each place: DATA only ——
// `words`: the asks made in the function's own words (« l'image de 7 par v », « v(2) »)
export const VELO = { items: [3, 5], spare: [9], words: [7, 2], wordsSpare: [8], once: [1, 4, 6] };
export const POTEAUX = {
  posts: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  known: [0],
  // the columns he fills, then plants himself
  items: [1, 5, 4],
  once: [2, 3, 7, 8],
  // the finished table, read: the column he points at
  read: [6, 3],
  readSpare: [7],
};
// the rope: a height asked in the table (its stakes), then on the path; `once`: two meetings each
export const SENTIER = { table: [240], tableSpare: [90], items: [240, 250], spare: [90], once: [210, 160] };
export const JOUR = {
  // the points the recorder pins: he lays the two unit tags on « t(10) = 15 »
  tags: [10, 14],
  // the sentences someone says: he carries their two numbers into « t(☐) = ☐ »
  said: [20, 6],
  // the questions of the situation: an image asked ({ x }), an antecedent asked ({ y })
  items: [{ x: 18 }, { y: 11 }],
  spare: [{ x: 12 }, { y: 9 }],
  once: [{ x: 16 }, { x: 22 }],
};

// —— the grounds ——
const bike = {
  name: BIKE.fn,
  sit: BIKE.id,
  x: { lo: BIKE.x.lo, hi: BIKE.x.hi, tick: 1, step: 1 },
  y: { lo: 0, hi: 30, tick: 5, minor: 1, step: 1 },
  xUnit: BIKE.xUnit,
  yUnit: BIKE.yUnit,
  xAxis: BIKE.xAxis,
  yAxis: BIKE.yAxis,
  at: BIKE.at,
};
// the path's two rulers: the plates along the ground (km) and the pole (m), one mark every 10 m
const pathX = { lo: 0, hi: ALT.xMax, unit: 'km' };
const pathY = { lo: 0, hi: ALT.yMax, tick: ALT.yStep, step: 10, unit: 'm' };
const day = {
  name: 't',
  sit: DAY.id,
  x: { lo: DAY.x.lo, hi: DAY.x.hi, tick: 2, step: 1 },
  y: { lo: 0, hi: 30, tick: 5, step: 1 },
  xUnit: DAY.xUnit,
  yUnit: DAY.yUnit,
  clock: true,
  xAxis: DAY.xAxis,
  yAxis: DAY.yAxis,
  at: DAY.at,
};

const velo = {
  id: 'velo',
  name: 'À vélo',
  art: 'bike',
  modules: [0, 2],
  earns: ['roll'],
  key: stepOf('k2').key,
  bravo:
    'On part de la minute sur la bande, on monte jusqu’à la courbe, on lit la hauteur sur le mât : c’est *l’image*.',
  lesson: {
    blocks: [
      [
        'Méthode',
        'Pour lire l’image d’un nombre sur une courbe : on part de ce nombre sur l’axe horizontal, on monte jusqu’à la courbe, puis on lit la hauteur sur l’axe vertical.',
      ],
      [
        'Notation',
        `Cette lecture s’écrit $v(${VELO.items[0]}) = ${speed(VELO.items[0])}$${NB}: l’image de $${VELO.items[0]}$ par $v$ est $${speed(VELO.items[0])}$.`,
      ],
    ],
    example: (x) =>
      `Sur la bande de Hugo, au-dessus de $${x}$${NB}min, la courbe est à la hauteur $${speed(x)}$${NB}: $v(${x}) = ${speed(x)}$. L’image de $${x}$ par $v$ est $${speed(x)}$.`,
    x: VELO.items[0],
  },
  scene: {
    kind: 'ride',
    curve: bike,
    land: 'strip',
    goals: [
      {
        kind: 'image',
        items: VELO.items,
        spare: VELO.spare,
        need: 2,
        battery: 4,
        intro:
          'Le compteur du vélo de Hugo imprime sa vitesse, minute par minute : Zéro roule sur la bande. Règle *ta marque* sur le mât (↑ ↓, ou glisse-la) à la vitesse que tu lis, puis *Lancer ▸*.',
        ask: (x) => `C’est mon trajet du matin. Au bout de $${x}$${NB}min, je roulais à combien${NN}?`,
      },
      {
        kind: 'image',
        items: VELO.words,
        spare: VELO.wordsSpare,
        need: 2,
        battery: 4,
        intro:
          'La bande est la courbe de la fonction $v$ : à chaque minute, elle associe la vitesse de Hugo. On te parle maintenant avec ses mots : *l’image*, $v(2)$. La lecture est la même.',
        ask: (x) =>
          x === VELO.words[0]
            ? `Quelle est l’image de $${x}$ par $v$${NN}?`
            : `Sur la bande${NB}: $v(${x}) = \\ldots$${NN}?`,
      },
      {
        kind: 'image',
        once: true,
        items: VELO.once,
        intro: '*Un seul lancer* : lis la vitesse sur la bande, pose ta marque, puis lance.',
        ask: (x) => `Et au bout de $${x}$${NB}min${NN}? Tu n’as qu’un essai${NN}!`,
        evidence: (x) => numbersOf('image', [BIKE.pts.find(([m]) => m === x)[1]]),
      },
    ],
  },
};

const poteaux = {
  id: 'poteaux',
  name: 'Les poteaux',
  art: 'posts',
  module: 1,
  earns: ['neon'],
  // the yard's key speaks of « la courbe », which this road brings only at the next place: here a column is a point
  key: {
    ...stepOf('k1').key,
    rule: 'on remplace $x$ par chaque nombre, on calcule son image\nchaque colonne du tableau donne un point $(x\\,;\\,f(x))$',
  },
  bravo: `Chaque colonne du tableau est un poteau, un point $(x\\,;\\,h(x))$. *Entre deux poteaux, le tableau ne dit rien.*`,
  lesson: {
    blocks: [
      ['Définition', 'Un *tableau de valeurs* d’une fonction donne des nombres $x$ et, sous chacun, son image.'],
      [
        'Méthode',
        'Pour remplir une colonne : dans l’expression, on remplace $x$ par le nombre, puis on calcule. Pour lire une image : elle est juste sous le nombre.',
      ],
      [
        'À retenir',
        `Chaque colonne donne un point $(x\\,;\\,h(x))$${NB}: son abscisse est $x$, son ordonnée est $h(x)$. Entre deux colonnes, le tableau ne dit rien.`,
      ],
    ],
    example: (x) =>
      `Le poteau du kilomètre $${x}$${NB}: $h(${x}) = ${T.atTex(x)} = ${T.value(x)}$. C’est le point $(${x}\\,;\\,${T.value(x)})$.`,
    x: POTEAUX.once[0],
  },
  scene: {
    kind: 'stakes',
    fn: { name: ALT.name, tex: ALT.tex, f: ALT.f, calc: (x) => T.atTex(x) },
    x: { ...pathX, step: 1 },
    y: pathY,
    xs: POTEAUX.posts,
    known: POTEAUX.known,
    goals: [
      {
        kind: 'fill',
        xs: POTEAUX.items,
        battery: 5,
        intro: `Le sentier du refuge${NB}: $h(x) = ${ALT.tex}$, la hauteur en mètres au-dessus du parking après $x$${NB}km. On ne le voit pas encore${NB}: on n’a que son expression. Remplis le *tableau*${NB}: tape la hauteur de la colonne vide, puis *Lancer ▸*.`,
        ask: (x) =>
          x === POTEAUX.items[1]
            ? `La colonne de $${x}$${NB}: on remplace $x$ par $${x}$. Combien vaut $h(${x})$${NN}?`
            : `Après $${x}$${NB}km de sentier, à quelle hauteur est-on${NN}?`,
      },
      {
        kind: 'plant',
        battery: 5,
        intro:
          'Chaque colonne du tableau est un poteau à planter. Porte-le dans le pré, à *son* point : aussi loin que dit le premier nombre, aussi haut que dit le second. Puis *Lancer ▸*.',
      },
      {
        kind: 'once',
        pool: POTEAUX.once,
        intro: '*Un seul lancer* : calcule cette colonne avant de lancer.',
        ask: (x) => `La colonne de $${x}$, du premier coup${NN}!`,
        evidence: (x) => numbersOf('tableau', [T.value(x)]),
      },
      {
        kind: 'read',
        xs: POTEAUX.read,
        spare: POTEAUX.readSpare,
        need: 2,
        battery: 4,
        intro:
          'Le tableau de valeurs est complet, chaque colonne a son poteau. Maintenant on le *lit* : montre la colonne qui répond, puis *Lancer ▸*.',
        ask: (x, i) =>
          i % 2
            ? `Lis dans le tableau${NB}: $h(${x}) = \\ldots$${NN}?`
            : `Dans le tableau, quelle est l’image de $${x}$ par $h$${NN}?`,
      },
    ],
  },
};

const sentier = {
  id: 'sentier',
  name: 'Le sentier',
  art: 'trail',
  module: 3,
  earns: ['strip'],
  key: stepOf('k3').key,
  bravo: `$240$ a deux antécédents, $${T.antecedents(240).join('$ et $')}$ ; $250$ n’en a qu’un, $${T.antecedents(250)[0]}$ : un nombre peut avoir un ou plusieurs antécédents.`,
  lesson: {
    blocks: [
      [
        'Méthode',
        'Pour lire les antécédents d’un nombre sur une courbe : on suit la ligne horizontale à cette hauteur ; chaque point où elle rencontre la courbe donne un antécédent, lu sur l’axe horizontal.',
      ],
      ['À retenir', 'Un nombre peut avoir un seul antécédent, ou plusieurs.'],
      ['À éviter', 'S’arrêter au premier antécédent : suis la ligne jusqu’au bout de la courbe.'],
    ],
    example: (x) => {
      const y = ALT.f(x);
      const xs = T.antecedents(y);
      return xs.length === 1
        ? `À $${y}$${NB}m, la ligne ne rencontre le sentier qu’une fois, au kilomètre $${xs[0]}$${NB}: $${y}$ a un seul antécédent par $h$, c’est $${xs[0]}$.`
        : `À $${y}$${NB}m, la ligne rencontre le sentier aux kilomètres ${list(xs)}${NB}: les antécédents de $${y}$ par $h$ sont ${list(xs)}.`;
    },
    x: T.antecedents(SENTIER.items[1])[0],
  },
  scene: {
    kind: 'level',
    fn: { name: ALT.name, f: ALT.f },
    x: { ...pathX, step: 0.5, tick: 1 },
    y: pathY,
    posts: POTEAUX.posts,
    goals: [
      {
        kind: 'find',
        ground: 'posts',
        items: SENTIER.table,
        spare: SENTIER.tableSpare,
        need: 1,
        battery: 3,
        intro:
          'On lit le tableau à l’envers : on connaît la hauteur, on cherche les kilomètres. Monte *la corde* à la hauteur demandée (glisse son anneau sur le mât, ou tape-la), puis accroche un fanion au-dessus de *chaque* poteau qu’elle touche.',
        ask: (y) => `Dans le tableau, quels sont les antécédents de $${y}$ par $h$${NN}?`,
      },
      {
        kind: 'find',
        ground: 'path',
        items: SENTIER.items,
        spare: SENTIER.spare,
        need: 2,
        battery: 5,
        intro:
          'Les poteaux sont reliés : voici le sentier entier. Même geste : la corde à la hauteur demandée, puis *autant de fanions que tu crois*, partout où la corde touche le sentier.',
        ask: (y) =>
          y === SENTIER.items[1]
            ? `Quels sont les antécédents de $${y}$ par $h$${NN}?`
            : `À quels endroits du sentier est-on à $${y}$${NB}m${NN}?`,
      },
      {
        kind: 'once',
        ground: 'path',
        pool: SENTIER.once,
        intro: '*Un seul lancer* : la corde, puis tous les fanions, du premier coup.',
        ask: (y) => `Je veux tous les endroits où l’on est à $${y}$${NB}m. Un seul essai${NN}!`,
        evidence: (y) => numbersOf('antecedents', T.antecedents(y)),
      },
    ],
  },
};

const jour = {
  id: 'jour',
  name: 'Le thermographe',
  art: 'day',
  module: 4,
  key: stepOf('k4').key,
  bravo:
    '« À $10$ h, il faisait $15$ °C » : $10$ se lit sur la bande des heures ; $15$ sur le mât, en degrés. *Chaque nombre garde l’unité de sa règle.*',
  lesson: {
    blocks: [
      [
        'Méthode',
        'Une lecture se dit par une phrase de la situation : le nombre lu sur l’axe horizontal avec son unité, son image avec l’unité de l’axe vertical.',
      ],
      [
        'Notation',
        `$t(${JOUR.tags[0]}) = ${temp(JOUR.tags[0])}$ veut dire${NB}: «${NB}à $${JOUR.tags[0]}$${NB}h, il fait $${temp(JOUR.tags[0])}$${NB}°C${NB}».`,
      ],
      ['À éviter', 'Échanger les deux nombres : celui qui est entre parenthèses se lit sur l’axe horizontal.'],
    ],
    example: ({ x, y }) =>
      `Ta dernière lecture${NB}: $t(${x}) = ${y}$, c’est-à-dire «${NB}à $${x}$${NB}h, il faisait $${y}$${NB}°C${NB}».`,
    x: { x: JOUR.tags[0], y: temp(JOUR.tags[0]) },
  },
  scene: {
    kind: 'units',
    curve: day,
    sentence: `À {x}${NB}h, il faisait {y}${NB}°C.`,
    rulers: {
      x: { what: 'une heure', where: 'sur la bande des heures' },
      y: { what: 'une température', where: 'sur le mât' },
    },
    goals: [
      {
        kind: 'tag',
        xs: JOUR.tags,
        battery: 4,
        intro: `Le thermographe du parc a dessiné la température d’une journée de mai. Son aiguille montre un point, sa fiche écrit la lecture. Pose chaque *unité* sous son nombre${NB}: lequel est une heure, lequel une température${NN}? Puis *Lancer ▸*.`,
      },
      {
        kind: 'write',
        xs: JOUR.said,
        battery: 4,
        intro:
          'Dans l’autre sens, maintenant : quelqu’un *dit* ce qu’il a relevé. Écris-le comme une fonction : porte ses deux nombres dans les trous de la fiche, puis *Lancer ▸*.',
      },
      {
        kind: 'tell',
        items: JOUR.items,
        spare: JOUR.spare,
        need: 2,
        battery: 4,
        intro:
          'On te pose une question de la journée. Lis la bande, tape le nombre *et* choisis son unité, puis *Lancer ▸*.',
        ask: (it) =>
          it.x != null
            ? `À $${it.x}$${NB}h, quelle température faisait-il${NN}?`
            : `Il faisait $${it.y}$${NB}°C quand je suis sortie. Quelle heure était-il${NN}?`,
      },
      {
        kind: 'once',
        pool: JOUR.once,
        intro: '*Un seul lancer* : le nombre et son unité, du premier coup.',
        ask: (it) => `Et à $${it.x}$${NB}h${NN}? Un seul essai${NN}!`,
        evidence: (it) => numbersOf('sens', [temp(it.x)]),
      },
    ],
  },
};

/**
 * « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills,
 * each skill with the published lesson that teaches it (the link of its « À revoir » line). The image of a number and
 * the two words are what the FIRST lesson of this chapter taught.
 */
const FIRST = {
  title: 'Qu’est-ce qu’une fonction ? Image et antécédent',
  path: '/courses/college/3e/organisation_gestion_donnees_fonctions/notion-de-fonction',
};
const LESSONS = {
  image: FIRST,
  repere: {
    title: 'Repérage sur une droite et dans le plan (5e)',
    path: '/courses/college/5e/espace_geometrie/reperage-5e',
  },
  mots: FIRST,
  calcul: { title: 'Opérations (5e)', path: '/courses/college/5e/nombres_calculs/operations-5e' },
};
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt pour la route.',
  scene: {
    kind: 'warmup',
    items: QUIZ,
    skills: Object.fromEntries(Object.entries(SKILLS).map(([id, s]) => [id, { ...s, lesson: LESSONS[id] ?? null }])),
  },
};

/** The kit's rounds of the yard's last steps, unchanged: the written answers, the brevet challenge, the fiche. */
const rounds = (id, name, art) => {
  const s = stepOf(id);
  return { id, name, art, module: s.module, text: s.text, bravo: s.bravo, rounds: s.rounds };
};

export const ROAD = {
  title: YARD.title,
  world: 'Le monde réglable',
  hello:
    'Aujourd’hui, on lit des courbes et des tableaux. D’abord un échauffement : la question est en haut, les réponses arrivent sur trois voies.',
  method: YARD.method,
  next: YARD.next,
  places: [
    warmup,
    velo,
    poteaux,
    sentier,
    jour,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
