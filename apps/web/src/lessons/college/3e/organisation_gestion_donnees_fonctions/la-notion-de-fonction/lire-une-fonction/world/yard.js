/**
 * Lesson 2 of « La notion de fonction » (3e) — « Lire une fonction dans un tableau ou sur une courbe », played in the
 * flat world « La galerie des nombres » (`number-gallery`, a shopping mall on three floors, Zéro on a scooter, his chest
 * screen shows the number in play). Every number the student reads or must find is COMPUTED here from the curve or the
 * table it belongs to (`world/yard.test.js` checks it independently).
 * Learning points: P1 a table of values computed from the expression, its points placed (🗝 tableau); P2 the image of a
 * number read on a curve or in a table (🗝 image); P3 one or several antecedents read (🗝 antecedents); P4 a reading
 * said in the situation, with its units (🗝 sens).
 * The game: ONE machine, the battery wall (`machines.js › battery`) — the phone's battery f(x) = 5x(8 − x) in %, x hours
 * after he plugged the power bank, and, for variety, the temperature of a hike T(x) = x(10 − x) in °C, x hours after
 * leaving at 8 h. Between two machines, « Les portiques »: three puzzles of its own, one path each.
 */
import { written, brevet, fiche, numbersOf, curveOf } from '../../../../../../common/gameworld/numberGallery';

const K = { tableau: 'tableau', image: 'image', antecedents: 'antecedents', sens: 'sens' };

// —— the two curves of the wall: DATA only ——
/** The phone's battery, in %, x hours after he plugged the power bank (it charges, then it is empty and he uses it). */
export const BATTERY = {
  name: 'f',
  tex: '5x(8 - x)',
  f: (x) => 5 * x * (8 - x),
  xMax: 8,
  yMax: 90,
  yStep: 10,
  snap: 5,
  xUnit: 'h',
  yUnit: '%',
  xLabel: 'heures',
  yLabel: 'batterie (%)',
  what: 'la batterie',
};
/** The temperature of a hike in the mountains, in °C, x hours after leaving at 8 h. */
export const HIKE = {
  name: 'T',
  tex: 'x(10 - x)',
  f: (x) => x * (10 - x),
  xMax: 8,
  yMax: 30,
  yStep: 5,
  snap: 1,
  xUnit: 'h',
  yUnit: '°C',
  xLabel: 'heures de marche',
  yLabel: 'température (°C)',
  what: 'la température',
};
const B = curveOf(BATTERY);
const T = curveOf(HIKE);

// —— the levels of the wall ——
export const TRACES = [
  {
    mode: 'trace',
    ask: [1, 3, 6],
    cap: 'La batterie de ton téléphone',
    intro:
      'Ton téléphone se recharge sur la batterie externe ; quand elle est vide, il se décharge. $f(x) = 5x(8 - x)$ : sa batterie en %, au bout de $x$ heures. *Avance heure par heure* (→) : aux heures marquées, c’est *toi* qui calcules et places le point (↑ ↓).',
  },
  {
    mode: 'trace',
    curve: HIKE,
    ask: [2, 5, 7],
    cap: 'La randonnée',
    intro:
      'Une randonnée en montagne, départ à $8$ h. $T(x) = x(10 - x)$ : la température en °C au bout de $x$ heures de marche. Même chantier : avance, calcule, place.',
  },
];
export const IMAGES = [
  {
    mode: 'image',
    x: 2,
    cap: 'La batterie au bout de 2 h',
    intro: 'Le curseur est sur $2$ h. *Monte la ligne rouge* (↑) jusqu’au point de la courbe, puis valide.',
  },
  {
    mode: 'image',
    curve: HIKE,
    x: 3,
    cap: 'La température au bout de 3 h',
    intro: 'Le curseur est sur $3$ h de marche. Quelle température lis-tu sur la courbe ?',
  },
  {
    mode: 'image',
    x: 7,
    cap: 'La batterie au bout de 7 h',
    intro: 'Retour au téléphone : le curseur est sur $7$ h. Monte jusqu’à la courbe.',
  },
];
export const ANTECEDENTS = [
  {
    mode: 'antecedents',
    y: 60,
    cap: 'La batterie à 60 %',
    intro:
      'La ligne rouge est à $60$ %. *À quelles heures* la courbe la touche-t-elle ? Va d’heure en heure (← →), plante un drapeau (↑), puis valide.',
  },
  {
    mode: 'antecedents',
    y: 75,
    cap: 'La batterie à 75 %',
    intro: 'La ligne monte à $75$ %. Plante un drapeau à *chaque* heure où elle touche la courbe.',
  },
  {
    mode: 'antecedents',
    y: 80,
    cap: 'La batterie à 80 %',
    intro: 'Et à $80$ % ? Combien de drapeaux, cette fois ?',
  },
];
export const MEANINGS = [
  {
    mode: 'meaning',
    x: 2,
    sentence: ['Au bout de ', 'x', ', la batterie est à ', 'y', '.'],
    cap: 'Dis-le avec les unités',
    intro: 'Tu as lu $f(2) = 60$. Dis-le comme dans la vie : glisse chaque étiquette dans sa case.',
  },
  {
    mode: 'meaning',
    y: 80,
    sentence: ['La batterie est à ', 'y', ' au bout de ', 'x', '.'],
    cap: 'La batterie à 80 %',
    intro: 'Tu as trouvé à quelle heure la batterie est à $80$ %. La phrase commence par la batterie, cette fois.',
  },
  {
    mode: 'meaning',
    curve: HIKE,
    x: 3,
    sentence: ['Au bout de ', 'x', ' de marche, il fait ', 'y', '.'],
    cap: 'La randonnée',
    intro: 'Sur la courbe de la randonnée, tu as lu $T(3) = 21$. Des heures, des degrés : chaque nombre son unité.',
  },
  {
    mode: 'meaning',
    curve: HIKE,
    y: 25,
    sentence: ['Il fait ', 'y', ' au bout de ', 'x', ' de marche.'],
    cap: 'Le plus chaud de la journée',
    intro: 'La courbe est la plus haute à $25$ °C. Quand ? Dis-le avec les unités.',
  },
];

// —— « Les portiques »: three puzzles, one path each (`gateOf` checks it) ——
export const GATES = [
  {
    start: 3,
    target: 20,
    banks: [
      [
        ['times', 4],
        ['plus', 3],
        ['minus', 1],
      ],
      [
        ['plus', 8],
        ['times', 2],
        ['minus', 2],
      ],
    ],
  },
  {
    start: 5,
    target: 16,
    banks: [
      [
        ['times', 3],
        ['plus', 5],
        ['minus', 2],
      ],
      [
        ['plus', 6],
        ['times', 2],
        ['minus', 3],
      ],
    ],
  },
  {
    start: 8,
    target: 21,
    banks: [
      [
        ['div', 2],
        ['plus', 4],
        ['times', 2],
      ],
      [
        ['times', 5],
        ['minus', 3],
        ['plus', 9],
      ],
    ],
  },
];

// —— the written answers: a table of values given in the prompt, as on paper ——
/** A table of values as KaTeX. */
const tableTex = (name, xs, ys) =>
  `$\\begin{array}{|c|${'c|'.repeat(xs.length)}}\\hline x & ${xs.join(' & ')} \\\\ \\hline ${name}(x) & ${ys.join(
    ' & ',
  )} \\\\ \\hline\\end{array}$`;

/** P1: k(x) = 2x² + 1 for x = 1, 2, 3. */
export const W1 = { f: (x) => 2 * x * x + 1, xs: [1, 2, 3] };
/** P2: the gym's temperature, in °C, x hours after 8 h: t(x) = x² − 4x + 12, read in its table. */
export const W2 = { f: (x) => x * x - 4 * x + 12, xs: [0, 1, 2, 3, 4], ask: [3, 0] };
/** P3: the wind on the beach, in km/h, x hours after noon (a measured table, no expression). */
export const W3 = { xs: [0, 1, 2, 3, 4, 5, 6], ys: [10, 25, 30, 25, 20, 30, 15], y: 30 };
/** P4: a hot-air balloon, h(6) = 150 (minutes, metres). */
export const W4 = { x: 6, y: 150 };
const w1 = W1.xs.map(W1.f);
const w2 = W2.xs.map(W2.f);
const w3 = W3.xs.filter((_, i) => W3.ys[i] === W3.y);

export const WRITTEN = {
  tableau: {
    intro: 'Sans le mur, comme sur ta copie : l’expression, puis le tableau.',
    prompt: 'On considère la fonction $k$ définie par $k(x) = 2x^{2} + 1$. Complète son tableau de valeurs.',
    template: ['k(1) = ', { a: w1[0] }, ' ; k(2) = ', { a: w1[1] }, ' ; k(3) = ', { a: w1[2] }],
    help: 'Remplace $x$ par le nombre : le carré d’abord, puis la multiplication, puis l’addition.',
    bravo: `$k(1) = ${w1[0]}$, $k(2) = ${w1[1]}$, $k(3) = ${w1[2]}$ : trois points de la courbe, $(1\\,;\\,${w1[0]})$, $(2\\,;\\,${w1[1]})$, $(3\\,;\\,${w1[2]})$.`,
    lineText: '$k(x) = 2x^{2} + 1$',
    evidence: numbersOf(K.tableau, w1),
  },
  image: {
    intro: 'Un tableau de valeurs : l’image se lit sous le nombre.',
    prompt: `Le tableau donne la température $t(x)$, en °C, du gymnase, $x$ heures après $8$ h. ${tableTex('t', W2.xs, w2)} Lis $t(3)$, puis la température à $8$ h.`,
    template: ['t(3) = ', { a: W2.f(3) }, ' °C ; à $8$ h, il fait ', { a: W2.f(0) }, ' °C dans le gymnase'],
    help: 'Cherche le nombre dans la ligne des $x$ ; l’image est juste en dessous. À $8$ h, il s’est écoulé $0$ heure.',
    bravo: `$t(3) = ${W2.f(3)}$ et $t(0) = ${W2.f(0)}$ : à $8$ h, il fait $${W2.f(0)}$ °C dans le gymnase.`,
    lineText: 'la température du gymnase',
    evidence: numbersOf(K.image, [W2.f(3), W2.f(0)]),
  },
  antecedents: {
    intro: 'Le même nombre peut revenir dans le tableau.',
    prompt: `Le tableau donne la vitesse $v(x)$ du vent, en km/h, sur la plage, $x$ heures après midi. ${tableTex('v', W3.xs, W3.ys)} Donne tous les antécédents de $${W3.y}$ par $v$, dans l’ordre croissant.`,
    template: ['les antécédents de $30$ sont ', { a: w3[0] }, ' et ', { a: w3[1] }],
    help: `Cherche $${W3.y}$ dans toute la seconde ligne, jusqu’au bout.`,
    bravo: `$v(${w3[0]}) = ${W3.y}$ et $v(${w3[1]}) = ${W3.y}$ : le vent souffle à $${W3.y}$ km/h à $${12 + w3[0]}$ h et à $${12 + w3[1]}$ h.`,
    lineText: 'le vent sur la plage',
    evidence: numbersOf(K.antecedents, w3),
  },
  sens: {
    intro: 'Une lecture, dite avec les unités.',
    prompt: `La courbe de $h$ donne la hauteur $h(x)$, en mètres, d’une montgolfière, $x$ minutes après son départ. On lit $h(${W4.x}) = ${W4.y}$. Écris ce que cela signifie.`,
    template: ['au bout de ', { a: W4.x }, ' min, la montgolfière est à ', { a: W4.y }, ' m de haut'],
    help: 'Le nombre entre parenthèses est une durée ; son image est une hauteur.',
    bravo: `Au bout de $${W4.x}$ min, la montgolfière est à $${W4.y}$ m de haut.`,
    lineText: 'la montgolfière',
    evidence: numbersOf(K.sens, [W4.x, W4.y]),
  },
};

// —— the exam sheet: a water rocket at the science club ——
export const ROCKET = { f: (x) => x * (12 - x), xs: [0, 2, 4, 6, 8, 10, 12], ask: 3, read: 4, level: 20 };
const r = ROCKET.f;
const rAnts = ROCKET.xs.filter((x) => r(x) === ROCKET.level);
const rTop = ROCKET.xs.reduce((a, x) => (r(x) > r(a) ? x : a), 0);
export const BREVET = {
  title: 'La fusée à eau',
  statement: `Au club de sciences, Nora lance une fusée à eau. Sa hauteur, en mètres, $x$ secondes après le lancement est $h(x) = x(12 - x)$. Voici une partie du tableau de valeurs de $h$ ; sa courbe monte jusqu’à son point le plus haut, puis redescend. ${tableTex('h', ROCKET.xs, ROCKET.xs.map(r))}`,
  parts: [
    {
      key: K.tableau,
      q: `Calcule $h(${ROCKET.ask})$ : c’est un point de la courbe qui manque au tableau.`,
      template: [`h(${ROCKET.ask}) = `, { a: r(ROCKET.ask) }],
      help: `Remplace $x$ par $${ROCKET.ask}$ : la parenthèse d’abord.`,
      ok: `$h(${ROCKET.ask}) = ${ROCKET.ask} \\times (12 - ${ROCKET.ask}) = ${r(ROCKET.ask)}$ : le point $(${ROCKET.ask}\\,;\\,${r(ROCKET.ask)})$.`,
      evidence: numbersOf(K.tableau, [r(ROCKET.ask)]),
    },
    {
      key: K.image,
      q: `Lis dans le tableau l’image de $${ROCKET.read}$ par $h$.`,
      template: [`h(${ROCKET.read}) = `, { a: r(ROCKET.read) }],
      help: `Cherche $${ROCKET.read}$ dans la ligne des $x$.`,
      ok: `$h(${ROCKET.read}) = ${r(ROCKET.read)}$.`,
      evidence: numbersOf(K.image, [r(ROCKET.read)]),
    },
    {
      key: K.antecedents,
      q: `Donne tous les antécédents de $${ROCKET.level}$ par $h$, dans l’ordre croissant.`,
      template: [`les antécédents de $${ROCKET.level}$ sont `, { a: rAnts[0] }, ' et ', { a: rAnts[1] }],
      help: `Cherche $${ROCKET.level}$ partout dans la seconde ligne.`,
      ok: `$h(${rAnts[0]}) = ${ROCKET.level}$ et $h(${rAnts[1]}) = ${ROCKET.level}$.`,
      evidence: numbersOf(K.antecedents, rAnts),
    },
    {
      key: K.sens,
      q: 'À quelle hauteur la fusée monte-t-elle au plus haut, et au bout de combien de secondes ?',
      template: ['au bout de ', { a: rTop }, ' s, la fusée est au plus haut, à ', { a: r(rTop) }, ' m de haut'],
      help: 'Cherche la plus grande valeur de la seconde ligne, puis le nombre $x$ au-dessus ; chaque nombre a son unité.',
      ok: `$h(${rTop}) = ${r(rTop)}$ : au bout de $${rTop}$ s, la fusée est à $${r(rTop)}$ m, au plus haut.`,
      evidence: numbersOf(K.sens, [rTop, r(rTop)]),
    },
  ],
};

// —— the warm-up road ——
export const SKILLS = {
  image: {
    name: 'L’image d’un nombre',
    recall: 'L’image de $a$ par $f$, c’est $f(a)$ : on remplace $x$ par $a$, puis on calcule.',
    ex: 'Avec $f(x) = 3x - 1$ : $f(2) = 3 \\times 2 - 1 = 5$.',
    more: [
      { q: '$g(x) = 4x + 1$ : $g(3)$', o: ['$13$', '$16$', '$8$'], a: 0, why: '$4 \\times 3 + 1$.' },
      { q: '$h(x) = 2(x + 5)$ : $h(1)$', o: ['$12$', '$7$', '$11$'], a: 0, why: '$2 \\times (1 + 5)$.' },
      { q: '$k(x) = x^{2} - 3$ : $k(4)$', o: ['$13$', '$5$', '$1$'], a: 0, why: '$4^{2} - 3 = 16 - 3$.' },
    ],
  },
  repere: {
    name: 'Les coordonnées d’un point',
    recall: 'Un point a deux coordonnées : d’abord l’abscisse (l’axe horizontal), puis l’ordonnée (l’axe vertical).',
    ex: 'Le point $(4\\,;\\,1)$ est à $4$ vers la droite et $1$ vers le haut.',
    more: [
      {
        q: '$2$ vers la droite, $6$ vers le haut :',
        o: ['$(2\\,;\\,6)$', '$(6\\,;\\,2)$', '$(2\\,;\\,2)$'],
        a: 0,
        why: 'D’abord l’abscisse, puis l’ordonnée.',
      },
      {
        q: 'L’ordonnée de $(5\\,;\\,8)$ :',
        o: ['$8$', '$5$', '$13$'],
        a: 0,
        why: 'L’ordonnée est la seconde coordonnée.',
      },
      {
        q: 'Le point $(0\\,;\\,4)$ est sur…',
        o: ['l’axe vertical', 'l’axe horizontal', 'aucun axe'],
        a: 0,
        why: 'Son abscisse est $0$ : il n’est ni à droite ni à gauche.',
      },
    ],
  },
  mots: {
    name: 'Image et antécédent',
    recall: 'Si $f(a) = b$ : $b$ est l’image de $a$, et $a$ est un antécédent de $b$.',
    ex: '$f(2) = 9$ : $9$ est l’image de $2$ ; $2$ est un antécédent de $9$.',
    more: [
      {
        q: '$g(5) = 1$. L’image de $5$ est…',
        o: ['$1$', '$5$', '$6$'],
        a: 0,
        why: 'L’image est ce qui sort : $g(5) = 1$.',
      },
      {
        q: '$h(0) = 7$. Un antécédent de $7$ est…',
        o: ['$0$', '$7$', '$1$'],
        a: 0,
        why: 'L’antécédent est ce qui entre.',
      },
    ],
  },
  calcul: {
    name: 'Un produit avec une parenthèse',
    recall: 'On calcule d’abord la parenthèse, puis on multiplie.',
    ex: '$2 \\times 5 \\times (6 - 5) = 10 \\times 1 = 10$.',
    more: [
      { q: '$3 \\times 2 \\times (9 - 2)$', o: ['$42$', '$52$', '$13$'], a: 0, why: '$6 \\times 7$.' },
      { q: '$6 \\times (10 - 4)$', o: ['$36$', '$56$', '$12$'], a: 0, why: '$6 \\times 6$.' },
    ],
  },
};
export const QUIZ = [
  {
    skill: 'image',
    q: 'Avec $g(x) = 2x + 7$, l’image de $4$ est…',
    o: ['$15$', '$22$', '$11$'],
    a: 0,
    why: '$g(4) = 2 \\times 4 + 7 = 8 + 7$.',
    no: [
      'La multiplication d’abord.',
      'Tu as ajouté $7$ avant de multiplier : $2x + 7$ multiplie $x$ d’abord.',
      'Le $2$ s’est perdu : $2x$ veut dire $2 \\times x$.',
    ],
  },
  {
    skill: 'repere',
    q: 'Le point $A$ est à $3$ carreaux à droite de l’origine et $5$ carreaux au-dessus. Ses coordonnées :',
    o: ['$(3\\,;\\,5)$', '$(5\\,;\\,3)$', '$(0\\,;\\,5)$'],
    a: 0,
    why: 'D’abord l’abscisse, $3$, puis l’ordonnée, $5$.',
    no: [
      'D’abord l’abscisse.',
      'Tu as écrit la hauteur en premier : la première coordonnée se lit sur l’axe horizontal.',
      'Une abscisse $0$ mettrait $A$ sur l’axe vertical : or il est à droite de l’origine.',
    ],
  },
  {
    skill: 'mots',
    q: '$h(6) = 13$. Alors…',
    o: ['$13$ est l’image de $6$', '$6$ est l’image de $13$', '$13$ est un antécédent de $6$'],
    a: 0,
    why: 'Ce qui sort, $13$, est l’image de ce qui entre, $6$.',
    no: [
      'Ce qui sort est l’image.',
      'Dans $h(6)$, c’est $6$ qui entre : il ne peut pas être ce qui sort.',
      'Un antécédent, c’est ce qui entre : est-ce $13$ qui est entre les parenthèses ?',
    ],
  },
  {
    skill: 'calcul',
    q: '$4 \\times 3 \\times (7 - 3)$ vaut…',
    o: ['$48$', '$81$', '$16$'],
    a: 0,
    why: 'La parenthèse d’abord : $7 - 3 = 4$, puis $12 \\times 4$.',
    no: [
      'La parenthèse d’abord.',
      'Tu as calculé $4 \\times 3 \\times 7$, puis enlevé $3$ : la parenthèse s’est envolée.',
      'Tu as ajouté $12$ et $4$ : entre les deux, il y a un signe $\\times$.',
    ],
  },
];

export const YARD = {
  title: 'Lire une fonction dans un tableau ou sur une courbe',
  tagline: 'calculer, placer, lire dans les deux sens',
  world: 'La galerie des nombres',
  hello:
    'Retour à la galerie. *→* pour rouler, *↑ ↓* pour changer d’étage. Au dernier étage, un mur dessine des courbes : on va le remplir, puis le lire.',
  method:
    'La méthode : je calcule le tableau de valeurs et je place les points ; pour une image, je pars de l’axe horizontal ; pour les antécédents, je suis la ligne horizontale jusqu’au bout ; je réponds avec les unités.',
  next: {
    title: 'Trouver un antécédent par le calcul',
    path: '/courses/college/3e/organisation_gestion_donnees_fonctions/antecedent-par-le-calcul',
  },
  goals: [
    'construire un tableau de valeurs et placer les points',
    'lire l’image d’un nombre sur une courbe ou dans un tableau',
    'lire un ou plusieurs antécédents',
    'dire une lecture dans la situation, avec ses unités',
  ],
  gates: GATES,
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Quatre questions rapides : une image, un point, deux mots, un produit.',
      bravo: 'Tout est prêt. Au bout de l’allée, le mur de la batterie attend tes calculs.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'La batterie se dessine',
      icon: '🗝',
      module: 1,
      key: {
        id: K.tableau,
        name: 'la clé du tableau',
        rule: 'on remplace $x$ par chaque nombre, on calcule son image\nchaque colonne $(x\\,;\\,f(x))$ est un point de la courbe',
      },
      bravo: `$f(3) = ${B.atTex(3)} = ${B.value(3)}$ : chaque calcul remplit une colonne du tableau, chaque colonne pose un point.`,
      machine: { kind: 'battery', curve: BATTERY, levels: TRACES },
    },
    {
      id: 'k2',
      name: 'Lire une image',
      icon: '🗝',
      module: 2,
      key: {
        id: K.image,
        name: 'la clé de l’image',
        rule: 'l’image de $x$ : je pars de $x$ sur l’axe horizontal\nje vais jusqu’à la courbe, je lis la hauteur',
      },
      bravo: `$f(2) = ${B.value(2)}$ et $T(3) = ${T.value(3)}$ : on part de l’axe horizontal, on monte jusqu’à la courbe, on lit la hauteur.`,
      machine: { kind: 'battery', curve: BATTERY, levels: IMAGES },
    },
    {
      id: 'k3',
      name: 'Tous les antécédents',
      icon: '🗝',
      module: 3,
      key: {
        id: K.antecedents,
        name: 'la clé des antécédents',
        rule: 'les antécédents de $y$ : la ligne à la hauteur $y$\nun antécédent à chaque point où elle touche la courbe',
      },
      bravo: `$${B.value(2)}$ a deux antécédents, $${B.antecedents(60).join('$ et $')}$ ; $80$ n’en a qu’un, $${B.antecedents(80)[0]}$ : un nombre peut avoir un ou plusieurs antécédents.`,
      machine: { kind: 'battery', curve: BATTERY, levels: ANTECEDENTS },
    },
    {
      id: 'k4',
      name: 'Avec les unités',
      icon: '🗝',
      module: 4,
      key: {
        id: K.sens,
        name: 'la clé du sens',
        rule: 'une lecture se dit en phrase\n$x$ avec l’unité de l’axe horizontal, $f(x)$ avec celle de l’axe vertical',
      },
      bravo: `$T(3) = ${T.value(3)}$ : au bout de $3$ h de marche, il fait $${T.value(3)}$ °C. Chaque nombre garde l’unité de son axe.`,
      machine: { kind: 'battery', curve: BATTERY, levels: MEANINGS },
    },
    {
      id: 'carnet',
      name: 'Le carnet de bord',
      icon: '✍️',
      text: 'Quatre réponses à écrire, comme sur ta copie.',
      bravo: 'Sur le mur ou sur ta copie : calculer, placer, lire dans les deux sens, dire avec les unités.',
      rounds: [
        () => written(WRITTEN.tableau),
        () => written(WRITTEN.image),
        () => written(WRITTEN.antecedents),
        () => written(WRITTEN.sens),
      ],
    },
    {
      id: 'brevet',
      name: 'L’atelier : défi brevet',
      icon: '🎓',
      module: 6,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Calculer, lire une image, tous les antécédents, la réponse avec ses unités : les quatre clés.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'Le refuge : la fiche',
      icon: '📄',
      module: 5,
      text: 'Ta page de révision : les méthodes, un exemple, les pièges.',
      bravo: 'Tout est dans le refuge : la fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche({
            rules: [
              {
                rule: 'une colonne, un point',
                name: 'le tableau de valeurs',
                ex: `$f(3) = ${B.value(3)}$ : le point $(3\\,;\\,${B.value(3)})$`,
              },
              {
                rule: 'de l’axe horizontal à la courbe',
                name: 'lire une image',
                ex: `$f(2) = ${B.value(2)}$`,
              },
              {
                rule: 'la ligne, jusqu’au bout',
                name: 'lire les antécédents',
                ex: `$f(x) = 75$ pour $x = ${B.antecedents(75).join('$ ou $x = ')}$`,
              },
              {
                rule: 'chaque nombre, son unité',
                name: 'dire la lecture',
                ex: `au bout de $3$ h de marche, $${T.value(3)}$ °C`,
              },
            ],
            example: [
              `$h(x) = x(12 - x)$ : $h(${ROCKET.ask}) = ${r(ROCKET.ask)}$`,
              `les antécédents de $${ROCKET.level}$ : $${rAnts.join('$ et $')}$`,
              `au bout de $${rTop}$ s, la fusée est à $${r(rTop)}$ m`,
            ],
            traps: [
              'Oublier la parenthèse dans $5x(8 - x)$.',
              'Lire une image en partant de l’axe vertical.',
              'S’arrêter au premier antécédent.',
              'Échanger les unités des deux axes.',
            ],
            words: [
              ['tableau de valeurs', 'des nombres $x$ et, dessous, leurs images'],
              ['abscisse', 'la première coordonnée, sur l’axe horizontal'],
              ['ordonnée', 'la seconde coordonnée, sur l’axe vertical'],
            ],
          }),
      ],
    },
  ],
};
