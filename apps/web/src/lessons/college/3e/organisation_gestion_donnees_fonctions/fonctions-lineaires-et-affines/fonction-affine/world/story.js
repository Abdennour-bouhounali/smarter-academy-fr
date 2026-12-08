/**
 * « La tour panoramique » — the STORY of `fonction-affine` in its flat world `panoramic-tower` (kit2d): everything the
 * engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_FONCTION_AFFINE.md. A Saturday afternoon: Zéro and his
 * friend Yanis visit the town's panoramic tower. Heights are LEVELS and durations SECONDS, so every graph is
 * orthonormal (one level up the shaft = one second along the time axis; owner, 2026-12-08). The opening question —
 * does the express lift's whole climb, from the car park to the terrace at level 21, fit in Yanis's 13 s of video?
 * (2 s : level 1, 6 s : level 9 → h(x) = 2x − 3, level 21 at 12 s: yes) — is proved at the end as a brevet copy.
 * THREE places (GAME_WORLD.md §0 A4; the count fits the lesson, owner 2026-12-08): A « L’ascenseur de verre » — the
 * FORMULA ax + b; B « La façade lumineuse » — the LINE from two points, then the SIGNS of a and b read on it (a
 * reading of the line just built: a beat, not a place — `module: [2, 3]`); C « Le monte-charge » — a and b BY
 * CALCULATION from two readings. Every number is computed again by `story.test.js`.
 * Rules: a wrong answer is told by HIS value, never followed by the right one; no clock; choices dealt anew.
 * French typography (a narrow space before ? ! ;, a no-break space before : and inside « ») is set by `deep()` below.
 */
import { voiceOf } from './voice';

const BASE = '/courses/college/3e/organisation_gestion_donnees_fonctions';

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
            .replace(/(\d) (s|L|m)(?=[\s,.;:!?)»]|$)/g, '$1 $2')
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
export const LIFT = { a: 2, b: 3 }; // the glass lift: h(x) = 2x + 3
export const HOOK = { x1: 2, y1: 1, x2: 6, y2: 9, top: 21, video: 13 }; // the express lift: h(x) = 2x − 3
export const READINGS = {
  main: { x1: 2, y1: 5, x2: 6, y2: 13 }, // 2x + 1
  down: { x1: 2, y1: 10, x2: 6, y2: 2 }, // −2x + 14
  clara: { x1: 1, y1: 3, x2: 4, y2: 9 }, // 2x + 1; Clara: 3 ÷ 1
  reverse: { a: 2, reading: { x1: 4, y1: 11, x2: 4, y2: 11 } }, // b = 3
};

const STORY0 = {
  title: 'La tour panoramique',
  subtitle: 'Un samedi en haut de la ville',
  lead: '🗼 La tour',
  hello:
    'Samedi après-midi ! Avec mon ami Yanis, on visite la tour panoramique de la ville. Tout en haut, la terrasse. Ici, on compte les hauteurs en niveaux et les durées en secondes.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Yanis veut filmer toute la montée de l’ascenseur express, du parking jusqu’à la terrasse, au niveau 21. Il ne lui reste que 13 s de vidéo. L’écran de la cabine dit : au bout de 2 s, niveau 1 ; au bout de 6 s, niveau 9. Sa vidéo suffit ?',
    answers: [
      ['yes', 'Oui, 13 s suffisent'],
      ['no', 'Non, il manque du temps'],
      ['unsure', 'Je ne sais pas encore'],
    ],
    after: 'Réponse notée. On la vérifiera ensemble à la fin. En route pour la tour !',
    right: 'yes',
    key: 'calcul',
    closeSay: 'Dernière étape : la vidéo de Yanis, comme au brevet. Tu as maintenant tout pour le prouver.',
    problem: {
      ask: 'Un ascenseur express monte à vitesse constante : sa hauteur $h(x)$, en niveaux, au bout de $x$ secondes, est une fonction affine. Au bout de 2 s il est au niveau 1, au bout de 6 s au niveau 9. 1) Écris $h(x)$. 2) Au bout de combien de secondes atteint-il le niveau 21 ? 3) Une vidéo de 13 s suffit-elle pour filmer toute la montée ?',
      lines: [
        '$a = \\dfrac{9 - 1}{6 - 2} =$ [[2]] niveaux par seconde.',
        '$b = 1 - 2 \\times 2 =$ [[−3|3|−1]] : la cabine part [[sous le sol|au-dessus du sol]].',
        '$2x - 3 = 21$ donne $2x = 24$, donc $x =$ [[12]] s.',
        'Il reste 13 s de vidéo : elle [[suffit|ne suffit pas]].',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro:
      'Avant la tour, on vérifie ce que tu sais déjà : la fonction linéaire, le calcul d’une image, un point dans un repère. On commence doucement.',
    topics: {
      lineaire: { name: 'Fonction linéaire et proportionnalité', path: `${BASE}/fonction-lineaire` },
      image: { name: 'Qu’est-ce qu’une fonction ? Image et antécédent', path: `${BASE}/notion-de-fonction` },
      point: { name: 'Lire une fonction dans un tableau ou sur une courbe', path: `${BASE}/lire-une-fonction` },
    },
    questions: [
      {
        topic: 'lineaire',
        q: 'Avec $f(x) = 9x$, l’image de $4$ est…',
        right: '$36$',
        wrong: [
          ['$13$', '13, c’est $9 + 4$ : or $9x$ est un produit.'],
          ['$94$', '94, ce sont les deux chiffres côte à côte : $9x$ veut dire $9 \\times x$.'],
        ],
      },
      {
        topic: 'point',
        q: 'Le point d’abscisse $2$ et d’ordonnée $9$ s’écrit…',
        right: '$(2\\,;9)$',
        wrong: [
          ['$(9\\,;2)$', 'Ici, 9 est écrit en premier : la première place est celle de l’abscisse.'],
          ['$(2\\,;-9)$', 'L’ordonnée est 9 : aucun signe ne change.'],
        ],
      },
      {
        topic: 'image',
        q: 'Avec $f(x) = 3x + 5$, $f(4)$ vaut…',
        right: '$17$',
        wrong: [
          ['$27$', '27, c’est $3 \\times (4 + 5)$ : la multiplication se fait avant l’addition.'],
          ['$12$', '12, c’est $3 + 4 + 5$ : or $3x$ est un produit.'],
        ],
      },
      {
        topic: 'lineaire',
        q: 'La droite qui représente une fonction linéaire passe toujours par…',
        right: 'l’origine du repère',
        wrong: [
          ['le point $(1\\,;1)$', 'Le point $(1\\,;1)$ n’est sur la droite que pour un seul coefficient.'],
          ['le point $(0\\,;1)$', 'L’image de 0 par $f(x) = ax$ est $a \\times 0$ : ce n’est pas 1.'],
        ],
      },
      {
        topic: 'lineaire',
        q: '$k$ est linéaire et $k(4) = 20$. Son coefficient :',
        right: '$5$',
        wrong: [
          ['$16$', '16, c’est $20 - 4$ : le coefficient multiplie, il ne s’ajoute pas.'],
          ['$80$', '80, c’est $20 \\times 4$ : avec ce coefficient, $k(4)$ dépasserait 300.'],
        ],
      },
      {
        topic: 'point',
        q: 'Un point de l’axe des ordonnées a toujours pour abscisse…',
        right: '$0$',
        wrong: [
          ['$1$', 'Un point d’abscisse 1 est à une unité à droite de l’axe des ordonnées.'],
          [
            'son ordonnée',
            'Le point $(5\\,;5)$ a une abscisse égale à son ordonnée : il n’est pas sur l’axe vertical.',
          ],
        ],
      },
      {
        topic: 'image',
        q: 'Le calcul $-2 \\times 4 + 18$ donne…',
        right: '$10$',
        wrong: [
          ['$26$', '26, c’est $8 + 18$ : le produit de $-2$ par 4 est négatif.'],
          ['$-44$', '$-44$, c’est $-2 \\times 22$ : la multiplication se fait avant l’addition.'],
        ],
      },
      {
        topic: 'image',
        q: 'Le calcul $-3 \\times 5 + 20$ donne…',
        right: '$5$',
        wrong: [
          ['$35$', '35, c’est $15 + 20$ : le produit de $-3$ par 5 est négatif.'],
          ['$-75$', '$-75$, c’est $-3 \\times 25$ : la multiplication se fait avant l’addition.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module(s) it completes ──
  places: [
    {
      id: 'verre',
      name: 'L’ascenseur de verre',
      icon: '🛗',
      key: 'affine',
      module: 1,
      set: {
        lift: LIFT,
        maxT: 6,
        stops: [1, 3],
        predict: [5, 6],
        estimate: 12,
        reverse: 7,
        old: [1, 2, 5, 10], // an old lift that accelerates: 1 + x²
        dire: [
          r('Ce qui était là au départ, plus 2 niveaux pour chaque seconde'),
          w(
            '5 niveaux pour chaque seconde',
            'Avec 5 niveaux par seconde, la colonne aurait un panneau doré à chaque seconde : il n’y en a qu’un, en bas.',
            'sum',
          ),
          w(
            '3 niveaux pour chaque seconde, plus 2',
            'Regarde les panneaux bleus : chacun fait 2 niveaux de haut, pas 3. Le 3, c’est le bloc doré du départ.',
            'swap',
          ),
        ],
        why: [
          r('On multiplie d’abord la durée par 2, puis on ajoute les 3 niveaux du départ'),
          w(
            'On ajoute 2 et 3, puis on multiplie par la durée',
            'Ajouter d’abord, c’est compter le départ à chaque seconde : la passerelle ne monte pas avec la cabine.',
            'priority',
          ),
          w(
            'On multiplie la durée par 3, puis on ajoute 2',
            'Ce calcul fait monter la cabine de 3 niveaux par seconde : chaque panneau bleu en compte 2.',
            'swap',
          ),
        ],
        trap: [
          r('Non : il ne monte pas du même nombre de niveaux à chaque seconde'),
          w(
            'Oui : il part du niveau 1 et il monte',
            'Partir d’un niveau et monter ne suffit pas : regarde ses panneaux, ils n’ont pas la même hauteur.',
          ),
          w(
            'Oui : $h(x) = 1 \\times x + 1$',
            'Avec cette plaque, à 2 s : $1 \\times 2 + 1 = 3$. Le vieil ascenseur, lui, est au niveau 5.',
          ),
        ],
        clara: [
          r('Elle a échangé les deux nombres : ce qui se répète chaque seconde doit multiplier $x$'),
          w(
            'Elle a oublié le niveau de départ',
            'Sa plaque ajoute bien un nombre à la fin : rien n’est oublié, mais regarde à quelle place est chaque nombre.',
          ),
          w(
            'Aucune erreur : $3 + 2 = 2 + 3$',
            'L’ordre d’une addition ne compte pas, mais ici un des deux nombres MULTIPLIE $x$ : les échanger change tout.',
            'swap',
          ),
        ],
        copy: {
          ask: 'Un bassin contient déjà 200 L d’eau. Un tuyau y ajoute 15 L chaque minute. On note $v(x)$ le volume, en litres, au bout de $x$ minutes. 1) Écris $v(x)$. 2) Calcule le volume au bout de 8 minutes.',
          lines: ['$v(x) =$ [[15]] $\\times\\, x\\, +$ [[200]]', '$v(8) = 15 \\times 8 + 200 =$ [[320]] L.'],
        },
      },
    },
    {
      id: 'facade',
      name: 'La façade lumineuse',
      icon: '💡',
      key: 'droite',
      // the façade also proves the reading of the signs: a beat of the line just built, not a place of its own
      module: [2, 3],
      set: {
        trips: [
          [1, 4],
          [2, 1],
          [1, 6],
          [2, -3],
        ],
        dire: [
          r('Le trajet gagne le même nombre de niveaux à chaque seconde : tous ses points sont alignés'),
          w(
            'Le fil part toujours du pied de la tour',
            'Regarde où attend la cabine avant de partir : ce n’est pas au pied de la tour.',
            'origin',
          ),
          w(
            'Il faut une lumière par seconde pour être sûr',
            'Tes deux lumières ont suffi : chaque point du trajet est tombé sur le fil.',
          ),
        ],
        clara: {
          trip: [1, 4],
          lights: [
            [0, 0],
            [5, 9],
          ],
          reasons: [
            r('Sa première lumière est au pied de la tour, mais la cabine ne part pas du niveau 0'),
            w('Sa lumière à 5 s est mal placée', 'À 5 s : $5 + 4 = 9$. Cette lumière-là est bien sur le trajet.'),
            w(
              'Aucune erreur : un trajet part toujours du point $(0\\,;0)$',
              'C’était vrai pour une fonction linéaire. Ici la cabine attend plus haut que le sol avant de partir.',
              'origin',
            ),
          ],
        },
        signs: [
          [2, -3],
          [-1, 10],
          [-1, -1],
          [1, 3],
        ],
        signsNeed: 3,
        direB: [
          r('L’endroit où la droite coupe l’axe des ordonnées, sur le puits'),
          w(
            'Le sens de la droite : si elle monte, la cabine part d’au-dessus du sol',
            'Une cabine peut monter en partant du parking : le sens de la droite ne dit pas d’où elle part.',
            'slopeb',
          ),
          w(
            'L’endroit où la droite coupe le sol',
            'Là où la droite coupe le sol, la cabine PASSE au niveau 0, plus tard. Son départ, c’est à 0 s.',
            'ground',
          ),
        ],
        trap: [-2, 8],
        trapReasons: [
          r('Non : $b$ est son niveau de DÉPART, à 0 s, et elle part d’au-dessus du sol'),
          w(
            'Oui : elle finit sous le sol',
            'Où elle finit ne dit rien de $b$ : regarde où la droite touche le puits, à 0 s.',
            'ground',
          ),
          w(
            'Oui : la droite descend',
            'Une droite qui descend, c’est le signe de $a$. Le signe de $b$ se lit sur le puits, à 0 s.',
            'slopeb',
          ),
        ],
        copy: {
          ask: 'On trace la droite qui représente la fonction affine $g(x) = 2x + 3$. 1) Calcule l’ordonnée de ses points d’abscisse 0 et d’abscisse 4. 2) Une autre droite représente $k(x) = -2x + 18$ : monte-t-elle ou descend-elle ? Où coupe-t-elle l’axe des ordonnées ?',
          lines: [
            '$g(0) =$ [[3]] : c’est l’ordonnée à l’origine. $g(4) =$ [[11]].',
            'Ces deux points [[suffisent|ne suffisent pas]] pour tracer la droite de $g$.',
            'Pour $k$ : $a = -2$ est [[négatif|positif]], donc la droite [[descend|monte]].',
            'Elle coupe l’axe des ordonnées au point d’ordonnée [[18]].',
          ],
        },
      },
    },
    {
      id: 'monte',
      name: 'Le monte-charge',
      icon: '🧰',
      key: 'calcul',
      module: 4,
      set: {
        main: READINGS.main,
        down: READINGS.down,
        reverse: READINGS.reverse,
        dire: [
          r('Entre les deux relevés, la cabine a monté de $13 - 5$ niveaux en $6 - 2$ secondes'),
          w(
            'Elle a monté de 5 niveaux en 2 s : $5 \\div 2$',
            'Ce calcul suppose qu’elle est partie du sol à 0 s : personne ne l’a vue partir.',
            'linear',
          ),
          w(
            'Elle a monté de 13 niveaux en 6 s : $13 \\div 6$',
            'Ce calcul suppose aussi un départ au niveau 0 : rien ne le dit dans le carnet.',
            'linear',
          ),
        ],
        clara: {
          pair: READINGS.clara,
          reasons: [
            r('Elle a divisé un niveau par sa durée, comme si la cabine était partie du sol'),
            w(
              'Elle a mal lu le carnet',
              'Ses nombres, 3 et 1, sont bien ceux du premier relevé : l’erreur est dans le calcul choisi.',
            ),
            w(
              'Aucune erreur : $3 \\div 1 = 3$',
              'La division est juste, mais regarde sa cabine : elle passe à côté du second relevé.',
              'linear',
            ),
          ],
        },
        copy: {
          ask: '$f$ est une fonction affine, $f(1) = 5$ et $f(3) = 11$. Écris $f(x)$.',
          lines: [
            '$a = \\dfrac{11 - 5}{3 - 1} =$ [[3]]',
            '$b = f(1) - a \\times 1 = 5 - 3 =$ [[2]]',
            'Donc $f(x) =$ [[3]] $\\times\\, x\\, +$ [[2]]',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7); none uses a word of a later place ──
  windows: {
    affine: {
      icon: '🛗',
      title: 'La fonction affine',
      idea: 'Une fonction affine multiplie $x$ par un nombre $a$, puis ajoute un nombre $b$ : ce qui se répète multiplie $x$, ce qui est là au départ s’ajoute une seule fois.',
      formula: 'f(x) = ax + b',
      method: [
        'On cherche ce qui se répète pour chaque unité de $x$ : c’est $a$. Ici, 2 niveaux par seconde.',
        'On cherche ce qui est là au départ, quand $x = 0$ : c’est $b$, car $f(0) = b$. Ici, le niveau 3.',
        'On calcule une image en multipliant d’abord, puis en ajoutant : $h(5) = 2 \\times 5 + 3 = 13$.',
      ],
      trap: '$3x + 2$ n’est pas $2x + 3$ : échanger $a$ et $b$ change tout. Et quand $b = 0$, la fonction affine est une fonction linéaire.',
      exam: {
        ask: 'Un abonnement coûte 12 € d’inscription, puis 4 € par séance. On note $p(x)$ le prix pour $x$ séances. Écris $p(x)$, puis calcule $p(10)$.',
        answer: ['$p(x) = 4x + 12$.', '$p(10) = 4 \\times 10 + 12 = 52$ : 52 € pour 10 séances.'],
      },
      short: '$f(x) = ax + b$ : $a$ multiplie $x$, $b$ s’ajoute',
      lab: { kind: 'lift', a: 2, b: 3 },
    },
    droite: {
      icon: '💡',
      title: 'La droite d’une fonction affine',
      idea: 'Dans un repère, les points d’une fonction affine sont alignés : sa représentation graphique est une droite. Deux points suffisent pour la tracer.',
      formula: '(0\\,; b) \\ \\text{et}\\ (x\\,; ax + b)',
      method: [
        'On choisit deux nombres et on calcule leurs images : $h(0) = 4$ et $h(5) = 9$.',
        'On place les deux points, $(0\\,;4)$ et $(5\\,;9)$, puis on trace la droite à la règle.',
        'Le point d’abscisse 0 est sur l’axe des ordonnées : son ordonnée $b$ s’appelle l’ordonnée à l’origine.',
      ],
      trap: 'La droite d’une fonction affine ne passe pas forcément par l’origine du repère : elle coupe l’axe des ordonnées en $b$.',
      exam: {
        ask: 'Trace la droite qui représente $g(x) = 3x + 1$ : donne deux de ses points.',
        answer: [
          '$g(0) = 1$ et $g(2) = 3 \\times 2 + 1 = 7$.',
          'La droite passe par les points $(0\\,;1)$ et $(2\\,;7)$.',
        ],
      },
      short: 'Une droite : deux points suffisent',
      lab: { kind: 'line', a: 1, b: 4 },
    },
    signes: {
      icon: '🅿️',
      title: 'Les signes de a et de b',
      idea: 'Le nombre $a$ s’appelle le coefficient directeur : son signe dit le sens de la droite. Le signe de $b$ dit où elle coupe l’axe des ordonnées.',
      formula: 'a > 0 : \\text{elle monte} \\qquad a < 0 : \\text{elle descend}',
      method: [
        'On regarde la droite de gauche à droite : si elle monte, $a > 0$ ; si elle descend, $a < 0$.',
        'On regarde où elle coupe l’axe des ordonnées : au-dessus de l’origine, $b > 0$ ; en dessous, $b < 0$.',
        'Exemples : $f(x) = 2x - 3$ part de $-3$ et monte ; $g(x) = -x + 10$ part de 10 et descend.',
      ],
      trap: 'Le signe de $b$ ne se lit ni sur le sens de la droite, ni là où elle coupe l’axe des abscisses : seulement à $x = 0$.',
      exam: {
        ask: 'Une droite descend et coupe l’axe des ordonnées au point $(0\\,;6)$. Quels sont les signes de $a$ et de $b$ ?',
        answer: [
          'La droite descend : $a < 0$.',
          'Elle coupe l’axe des ordonnées en 6, au-dessus de l’origine : $b > 0$.',
        ],
      },
      short: '$a$ : le sens ; $b$ : le départ',
      lab: { kind: 'signs', a: -1, b: 8 },
    },
    calcul: {
      icon: '🧰',
      title: 'Retrouver a et b',
      idea: 'Deux nombres et leurs images suffisent pour retrouver une fonction affine : d’abord $a$, par les différences ; ensuite $b$.',
      formula: 'a = \\dfrac{f(x_2) - f(x_1)}{x_2 - x_1} \\qquad b = f(x_1) - a \\times x_1',
      method: [
        'On divise la différence des images par la différence des nombres, dans le même ordre : $a = \\dfrac{13 - 5}{6 - 2} = 2$.',
        'On retire à une image ce que $a$ a apporté : $b = 5 - 2 \\times 2 = 1$.',
        'On écrit la fonction, puis on vérifie avec l’autre nombre : $h(x) = 2x + 1$ et $h(6) = 13$.',
      ],
      trap: 'Diviser une image par son nombre ($5 \\div 2$) ne marche que pour une fonction linéaire. Et les deux différences se prennent dans le même ordre.',
      exam: {
        ask: 'Une citerne se remplit à débit régulier : au bout de 4 minutes elle contient 180 L, au bout de 10 minutes 270 L. On note $v(x)$ le volume au bout de $x$ minutes. Écris $v(x)$.',
        answer: ['$a = \\dfrac{270 - 180}{10 - 4} = 15$.', '$b = 180 - 15 \\times 4 = 120$, donc $v(x) = 15x + 120$.'],
      },
      short: '$a$ par les différences, puis $b$',
      lab: { kind: 'calc', a: 2, b: 1 },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    swap: { name: 'Les nombres $a$ et $b$ échangés' },
    sum: { name: 'Le départ compté à chaque seconde, ou oublié' },
    priority: { name: 'L’addition faite avant la multiplication' },
    origin: { name: 'La droite tracée depuis l’origine' },
    slopeb: { name: 'Le signe de $b$ lu sur le sens de la droite' },
    ground: { name: '$b$ lu là où la droite coupe le sol' },
    linear: { name: 'Une image divisée par son nombre, comme pour une fonction linéaire' },
    order: { name: 'Les deux différences prises dans des ordres opposés' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, puis le tri des plaques d’ascenseur, puis la vidéo de Yanis.',
    questions: [
      {
        key: 'affine',
        q: '$f(x) = 4x + 7$ : $f(3)$',
        right: '$19$',
        wrong: [
          ['$33$', '33, c’est $(4 + 7) \\times 3$ : la multiplication se fait avant l’addition.'],
          ['$12$', '12, c’est $4 \\times 3$ : il reste le 7 à ajouter.'],
        ],
      },
      {
        key: 'affine',
        q: 'Une cuve contient 40 L. On y ajoute 6 L chaque minute. Volume au bout de $x$ minutes :',
        right: '$6x + 40$',
        wrong: [
          ['$40x + 6$', 'Les 40 L sont là dès le départ : ils ne reviennent pas chaque minute.'],
          ['$46x$', 'Les 40 L ne multiplient pas $x$ : ils sont versés une seule fois.'],
        ],
      },
      {
        key: 'droite',
        q: 'Droite de $f(x) = 3x + 2$ : son point d’abscisse $4$',
        right: '$(4\\,;14)$',
        wrong: [
          ['$(14\\,;4)$', 'L’abscisse s’écrit en premier : c’est le nombre de départ.'],
          ['$(4\\,;12)$', 'L’ordonnée est l’image de l’abscisse : il manque le 2 à ajouter.'],
        ],
      },
      {
        key: 'signes',
        q: 'Une droite descend et coupe l’axe des ordonnées sous l’origine :',
        right: '$a < 0$ et $b < 0$',
        wrong: [
          ['$a > 0$ et $b < 0$', 'Le signe de $a$ dit le sens : avec $a > 0$, la droite monterait.'],
          [
            '$a < 0$ et $b > 0$',
            'Le signe de $b$ dit le départ : avec $b > 0$, elle couperait l’axe au-dessus de l’origine.',
          ],
        ],
      },
      {
        key: 'calcul',
        q: '$f$ est affine, $f(1) = 7$ et $f(4) = 19$. Son coefficient $a$ :',
        right: '$4$',
        wrong: [
          ['$12$', '12 est la différence des images : il reste à la diviser par la différence des nombres.'],
          ['$7$', '7, c’est $7 \\div 1$ : une image divisée par son nombre, comme pour une fonction linéaire.'],
        ],
      },
    ],
    // four lift plates: affine, or not — each choice a reason
    sort: [
      {
        key: 'affine',
        text: '🛗 La plaque d’un ascenseur : $h(x) = 5x + 2$. Fonction affine ?',
        choices: [
          r('Oui : $a = 5$ et $b = 2$'),
          w('Oui : $a = 2$ et $b = 5$', 'Regarde quel nombre multiplie $x$ : ce n’est pas 2.', 'swap'),
          w('Non : il y a une addition', 'Une addition après le produit, c’est justement la forme $ax + b$.'),
        ],
      },
      {
        key: 'affine',
        text: '🛗 Une autre plaque : $h(x) = 4x$. Fonction affine ?',
        choices: [
          r('Oui : $a = 4$ et $b = 0$'),
          w(
            'Non : elle est linéaire, donc pas affine',
            'Une fonction linéaire s’écrit aussi $ax + b$, avec un $b$ particulier : elle part du niveau 0.',
          ),
          w('Non : il manque un nombre', 'Rien ne manque : le nombre ajouté peut être nul.'),
        ],
      },
      {
        key: 'affine',
        text: '🛗 La plaque du vieil ascenseur : $h(x) = x^2 + 1$. Fonction affine ?',
        choices: [
          r('Non : $x$ est multiplié par lui-même, pas par un nombre fixe'),
          w('Oui : $a = 1$ et $b = 1$', 'Avec $a = 1$ et $b = 1$, à 3 s : $1 \\times 3 + 1 = 4$. Or $3^2 + 1 = 10$.'),
          w('Oui : on ajoute bien 1', 'Ajouter un nombre ne suffit pas : ce qui multiplie $x$ doit rester le même.'),
        ],
      },
      {
        key: 'signes',
        text: '🛗 La plaque d’une cabine : $h(x) = 20 - 2x$. Fonction affine ?',
        choices: [
          r('Oui : $a = -2$ et $b = 20$, elle descend'),
          w('Oui : $a = 20$ et $b = -2$', 'Regarde quel nombre multiplie $x$ : ce n’est pas 20.', 'swap'),
          w('Non : on soustrait', 'Soustraire $2x$, c’est ajouter $-2x$ : la forme $ax + b$ accepte un $a$ négatif.'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice) ──
  talk: {
    verre: {
      hello:
        'Le hall de la tour ! Mme Lambert nous confie l’ascenseur de verre. Il attend sur la passerelle, au niveau 3. Maintiens le levier : la cabine monte, et sa hauteur se peint sur la vitre.',
      goal: (s) => `S’arrêter au bout de ${s} s`,
      vivreQ:
        'Mme Lambert : « Les visiteurs descendent où ils veulent. Arrête-toi au bout de 1 s, puis au bout de 3 s. »',
      vivreHow: 'Maintiens le bouton bleu « Monter » (ou la barre d’espace), puis lâche.',
      thanks: (s, lv) => `Arrêt au bout de ${s} s : niveau ${lv}. « Merci ! » dit un visiteur en sortant.`,
      stopAt: (s, lv) => `Arrêt au bout de ${s} s : la cabine est au niveau ${lv}.`,
      vivreDone: 'Deux arrêts réussis ! Regarde la vitre : un bloc doré en bas, puis un panneau bleu par seconde.',
      build:
        'À toi de reconstruire la hauteur au bout de 4 s, sur le quadrillage. Prends des copies des pièces peintes sur la vitre : elles restent à leur place.',
      buildQ: 'Remplis la colonne en pointillés, à 4 s, avec des copies du bloc doré et du panneau bleu.',
      buildHow: 'Attrape une pièce sur la vitre et lâche-la sur la colonne (ou clique la pièce).',
      pieceMiss: 'La copie revient : lâche-la sur la colonne en pointillés.',
      goldTwice: 'Le bloc doré, c’est le départ : la cabine ne part qu’une fois. Il ne se pose qu’une fois.',
      blueFull: 'Quatre secondes, quatre panneaux bleus : il n’y a plus de place pour un autre.',
      built: 'Un bloc doré, puis quatre panneaux bleus : $3 + 4 \\times 2 = 11$. La cabine monte vérifier.',
      plate: 'Le plancher de la cabine arrive pile en haut de ta colonne. Écris maintenant la plaque de cet ascenseur.',
      plateQ: 'La hauteur $h(x)$ au bout de $x$ secondes : complète la plaque.',
      plateSmall: 'deux nombres : celui de chaque seconde, celui du départ',
      plateSwap: (pa, pb, x, v, hx) =>
        `Avec ta plaque, à ${x} s : $${pa} \\times ${x} + ${pb} = ${v}$. Or la cabine était au niveau ${hx} : chaque panneau bleu compte-t-il ${pa} niveaux ?`,
      plateSum: (pa, x, v, hx) =>
        `Avec ta plaque, à ${x} s : ${v}. Or la cabine était au niveau ${hx}. Le bloc doré ne se pose qu’une fois, pas à chaque seconde.`,
      plateOther: (x, v, hx) =>
        `Avec ta plaque, à ${x} s, la cabine serait au niveau ${v}. Or elle était au niveau ${hx} : compare avec les pièces de ta colonne.`,
      plateOk: 'Oui : $h(x) = 2x + 3$. Deux niveaux pour chaque seconde, plus les trois du départ.',
      dire: 'Alors, de quoi est faite la hauteur de la cabine ?',
      direQ: 'La hauteur de la cabine, c’est…',
      named:
        'Exactement ! Une fonction qui multiplie $x$ par un nombre, puis ajoute un autre nombre, s’appelle une fonction affine : $h(x) = ax + b$.',
      predict: 'Avant de monter plus haut, prévois.',
      predictQ: (x) => `Où sera la cabine au bout de ${x} s ?`,
      predictSmall: 'le niveau, calculé avec la plaque',
      estimate: (n) => `À l’œil : plus haut ou plus bas que le niveau ${n} ?`,
      estimateChoices: [
        ['bas', 'Plus bas'],
        ['haut', 'Plus haut'],
      ],
      estimated: 'Noté. Maintenant calcule le niveau exact : ton repère restera sur le puits.',
      predPriority: (v, x) =>
        `${v}, c’est $(2 + 3) \\times ${x}$ : tu as ajouté avant de multiplier. Ton repère est loin de la cabine.`,
      predNoStart: (v, x) =>
        `${v}, c’est $2 \\times ${x}$ : ce que la cabine a monté. Il manque ce qui était là au départ.`,
      predSwap: (v, x) => `${v}, c’est $3 \\times ${x} + 2$ : les deux nombres de la plaque sont échangés.`,
      predOther: (v) => `Ton repère est au niveau ${v} : la cabine s’est arrêtée ailleurs.`,
      predAgain: 'Elle repart de la passerelle : une autre durée.',
      predOk: 'La cabine s’arrête pile sur ton repère !',
      why: 'Comment as-tu trouvé ?',
      whyQ: (x) => `Pour calculer $h(${x})$…`,
      whyOk: 'Oui : la multiplication d’abord, le départ ensuite.',
      reverse: 'Dans l’autre sens : un visiteur veut descendre au niveau 7.',
      reverseQ: (lv) => `L’écran doit afficher le niveau ${lv}. Au bout de combien de secondes faut-il s’arrêter ?`,
      reverseSmall: 'la cabine ira à TA durée, et y restera',
      revOut: (v) => `${v} s : l’ascenseur de verre ne roule que de 0 à 6 s.`,
      revMiss: (v, hv, lv) => `Au bout de ${v} s, l’écran affiche le niveau ${hv}, pas le niveau ${lv}.`,
      revOk: 'L’écran affiche 7 : le visiteur descend au bon niveau.',
      trap: 'Mme Lambert montre le vieil ascenseur, de l’autre côté du hall : il démarre doucement, puis accélère.',
      trapQ: 'La hauteur du vieil ascenseur est-elle une fonction affine de la durée ?',
      trapSmall: (list) => `ses niveaux à 0, 1, 2 et 3 s : ${list}`,
      trapOk: 'Bien vu : pour une fonction affine, chaque seconde ajoute toujours le même nombre.',
      clara: 'Clara, une camarade, a écrit sa propre plaque pour l’ascenseur de verre.',
      claraQ: (x, hers, real) =>
        `À ${x} s, la plaque de Clara annonce le niveau ${hers}. La cabine est au niveau ${real}. Quelle est son erreur ?`,
      claraOk: 'Plaque corrigée : ce qui se répète multiplie $x$, le départ s’ajoute une fois.',
      copy: 'Maintenant, écris-le comme au brevet.',
    },
    facade: {
      hello:
        'La façade de la tour ! Elle s’allume comme un grand quadrillage : une colonne par seconde, une rangée par niveau. Le panoramique descend jusqu’au parking, sous le sol.',
      goal1: 'Préparer un trajet avec deux lumières',
      goal2: 'Un trajet avec une lumière à 0 s, sur le puits',
      vivreQ:
        'Mme Lambert : « Prépare le dessin du trajet avant qu’il parte : deux lumières sur la façade, puis Démarrer. »',
      vivreQ0: 'Mme Lambert : « Encore un trajet. Cette fois, plante une lumière à 0 s, là où la cabine attend. »',
      vivreHow: 'Clique un croisement du quadrillage pour planter une lumière ; tu peux ensuite la déplacer.',
      wired: 'Deux lumières : le fil lumineux se tend tout seul, jusqu’au puits. Démarre le trajet !',
      thanks1: 'Chaque seconde, la cabine est tombée pile sur ton fil. Les visiteurs applaudissent !',
      vivreDone: 'Bravo ! Ta lumière à 0 s est sur le puits, juste à côté de la cabine qui attend.',
      needZero:
        'Le trajet suit ton fil ! Mais Mme Lambert voulait une lumière à 0 s, sur le puits. Un autre trajet arrive.',
      lightOff: (x, y) =>
        `Ta lumière $(${x}\\,;${y})$ n’est pas sur le trajet : à ${x} s, la cabine est passée ailleurs. Un autre trajet arrive.`,
      wireOff: 'Le trajet quitte ton fil. Un autre trajet arrive.',
      sameSecond:
        'Deux lumières à la même seconde : la cabine ne peut pas être à deux niveaux à la fois. La seconde lumière revient.',
      build:
        'Regarde la première marche du fil : une seconde vers la droite, puis la montée. Prends-en des copies et pose-les à la suite, le long du fil.',
      buildQ: 'Pose quatre copies de la marche le long du fil.',
      buildHow:
        'Attrape la première marche, près du puits, et lâche sa copie sur une place en pointillés (ou clique-la).',
      stepMiss: 'La copie revient : lâche-la sur une place en pointillés, le long du fil.',
      built: (a) =>
        `La même marche partout : une seconde de plus, ${a} niveau${a > 1 ? 'x' : ''} de plus. Voilà pourquoi tous les points sont alignés.`,
      dire: 'Pourquoi deux lumières ont-elles suffi ?',
      direQ: 'Deux lumières suffisent pour dessiner tout le trajet, parce que…',
      named:
        'Oui ! Les points d’une fonction affine sont alignés : sa représentation est une droite. Et la lumière posée sur le puits, à 0 s, donne $b$ : l’ordonnée à l’origine.',
      clara: 'Clara a préparé le fil du trajet suivant. Regarde bien où elle a planté sa première lumière.',
      claraQ: 'La cabine attend, et le fil de Clara ne passe pas par elle. Quelle est son erreur ?',
      claraFix: 'Répare son fil : fais glisser sa lumière le long du puits.',
      claraFixQ: 'Déplace la lumière de Clara, à 0 s, jusqu’au niveau où la cabine attend.',
      claraFixHow: 'Attrape la lumière bleue sur le puits et monte-la.',
      claraMiss: (v) => `Au niveau ${v}, la lumière n’est pas en face du plancher de la cabine qui attend.`,
      claraOk: 'Le fil passe maintenant par le départ de la cabine, et tout le trajet le suit.',
      signs:
        'Maintenant, l’inverse : la façade affiche la droite d’un trajet, sans sa formule. À toi de régler la cabine pour qu’elle la suive.',
      signsGoal: (n) => `Régler ${n} cabines sur leur droite`,
      signsQ: 'Lis la droite, puis règle la cabine : son sens, et son départ.',
      signsHow: 'deux réglages, puis Démarrer : la cabine roulera selon TES réglages',
      signOk: 'La cabine suit la droite, seconde après seconde. Une autre !',
      signsDone: 'Trois cabines bien réglées : tu lis le départ et le sens directement sur la droite.',
      signBoth:
        'Ta cabine ne part pas du bon côté du sol, et elle ne va pas dans le sens de la droite. Une autre droite arrive.',
      signStart:
        'Ta cabine va dans le bon sens, mais elle ne part pas du bon côté du sol : regarde où la droite touche le puits. Une autre droite arrive.',
      signSense: 'Ta cabine part du bon côté du sol, mais pas dans le sens de la droite. Une autre droite arrive.',
      direB: 'Qu’est-ce qui t’a dit d’où partait la cabine ?',
      direBQ: 'Sur la droite, le départ de la cabine se lit à…',
      namedSigns:
        'Oui ! Le nombre $a$ s’appelle le coefficient directeur : positif, la droite monte ; négatif, elle descend. Et $b$ est positif au-dessus du sol, négatif en dessous.',
      trap: 'Un dernier trajet : cette cabine termine sa course dans le parking.',
      trapQ: 'Cette cabine finit sous le sol. Son nombre $b$ est-il négatif ?',
      trapOk: 'Bien vu : $b$ se lit au départ, sur le puits. Ici, il est positif.',
      copy: 'À toi d’écrire, comme au brevet.',
    },
    monte: {
      hello:
        'Le couloir de service ! Théo, le technicien, est ennuyé : le monte-charge est parti sans lui. Il n’a que deux relevés dans son carnet. Son mètre et son chronomètre sont accrochés au sol et à 0 s.',
      goalA: 'Le rythme de la cabine : $a$',
      goalB: 'Son niveau de départ : $b$',
      paceQ: 'Théo : « De combien de niveaux monte-t-elle chaque seconde ? Mesure entre mes deux relevés. »',
      paceSmall: 'Tire les bouts du mètre 📏 et du chronomètre ⏱ sur les crochets, puis tape leur quotient.',
      noTime: 'Ton chronomètre ne mesure aucune durée : ses deux bouts sont sur la même encoche.',
      noLen: 'Ton mètre ne mesure aucune hauteur : ses deux bouts sont sur le même crochet.',
      badDivision: (l, d, v) => `Ton mètre lit ${l} et ton chronomètre ${d} : leur quotient ne fait pas ${v}.`,
      paceOut: (v) => `À ${v} niveaux par seconde, la cabine sort du puits avant d’arriver.`,
      paceLinear: (v, x2, lv, y2) =>
        `À ${v} par seconde depuis le premier relevé, la cabine est au niveau ${lv} à ${x2} s, pas au niveau ${y2}. Un de tes outils part du sol ou de 0 s : la cabine y était-elle ?`,
      paceMiss: (v, x2, lv, y2) =>
        `À ${v} par seconde depuis le premier relevé, la cabine est au niveau ${lv} à ${x2} s, pas au niveau ${y2}. Regarde où sont accrochés tes outils.`,
      paceOk: 'À ce rythme, la cabine passe pile par le second relevé.',
      dire: 'Pourquoi fallait-il mesurer entre les deux relevés ?',
      direQ: 'Le rythme de la cabine, c’est…',
      named:
        'Oui : $a$ est la différence des images divisée par la différence des nombres. Ici, $a = \\dfrac{13 - 5}{6 - 2} = 2$.',
      start: 'Reste à savoir d’où elle est partie. Remonte le temps jusqu’à 0 s.',
      startQ: 'De quel niveau la cabine est-elle partie, à 0 s ?',
      startSmall: (ax) => `on sait que $h(x) = ${ax} + b$ ; la cabine repartira de TON niveau`,
      startOut: (v) => `Le niveau ${v} n’existe pas dans ce puits.`,
      startMiss: (v, x1, lv, y1) =>
        `Partie du niveau ${v}, la cabine est au niveau ${lv} à ${x1} s : elle passe à côté du relevé, noté au niveau ${y1}.`,
      startOk: 'La cabine repasse par les deux relevés : $h(x) = 2x + 1$. Merci, dit Théo, le carnet est complet !',
      down: 'Théo ouvre une autre page : cette cabine-là descendait.',
      downQ: 'Même méthode : mesure entre les deux relevés, puis tape le rythme de cette cabine.',
      downOk: 'Oui : le mètre pointe vers le bas, la différence est négative, et $a$ aussi.',
      downDone: 'Partie du niveau 14, elle descend de 2 niveaux par seconde : $h(x) = -2x + 14$.',
      reverse: 'Dernière page : le rythme est connu, il ne reste qu’un seul relevé.',
      reverseQ: (a) => `Cette cabine monte de ${a} niveaux par seconde. De quel niveau est-elle partie ?`,
      reverseSmall: 'un relevé suffit quand $a$ est connu',
      reverseOk: 'Oui : $11 - 2 \\times 4 = 3$. Un seul relevé suffit quand on connaît le rythme.',
      clara: 'Clara a calculé le rythme d’une cabine avec un seul relevé. Regarde sa cabine partir.',
      claraWatch: 'La cabine de Clara part du sol, à son rythme…',
      claraQ: 'La cabine de Clara passe à côté des deux relevés. Quelle est son erreur ?',
      claraOk: 'Avec les deux relevés : $a = \\dfrac{9 - 3}{4 - 1} = 2$, puis $b = 3 - 2 \\times 1 = 1$.',
      copy: 'À toi d’écrire, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
