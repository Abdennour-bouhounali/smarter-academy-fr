/**
 * « Le stand du club sciences » — the STORY of `racine-carree-en-probleme` in its flat world `science-stand` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/PILOT_2D_RACINE_DESIGN.md. Open day at the
 * collège: Zéro helps Inès of the science club set up its stand, on foot from the workshop to the courtyard; every
 * length of the workshop is known by its SQUARE. The opening question — is a reel of 6,5 m enough for the cable of the
 * weather mast? (√45 ≈ 6,71: no) — is proved at the end as a brevet copy.
 * Three places, one unknown each (GAME_WORLD.md §0 A4): A « Le panneau carré » — the SIDE of a square of known area;
 * B « Le hauban » — a LENGTH by Pythagoras; C « La découpe » — ROUNDING to the precision an order asks (no exact value).
 * Every number is computed again by `story.test.js` (in whole numbers: `tunable/root/root.js`). Rules: GAME_WORLD.md §0
 * (a wrong answer is told by HIS value, never followed by the right one; no clock; choices dealt anew).
 * French typography (a narrow space before ? ! ;, a no-break space before : and inside « ») is set by `fr()` below.
 */
import { voiceOf } from './voice';

const BASE = '/courses/college';

/** French punctuation outside the formulas: « a ? » → narrow no-break space; « a : » → no-break space. PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            // a number never leaves its unit at the end of a line (« 20 m² », « 6,5 m »)
            .replace(/(\d) (m²|cm²|m|cm)(?=[\s,.;:!?)»]|$)/g, '$1 $2')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
const deep = (v) =>
  typeof v === 'string'
    ? frPunct(v)
    : typeof v === 'function'
      ? (...a) => frPunct(v(...a))
      : Array.isArray(v)
        ? v.map(deep)
        : v && typeof v === 'object'
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)]))
          : v;

const r = (text) => ({ text, right: true });
const w = (text, why, family) => ({ text, why, ...(family ? { family } : {}) });

const STORY0 = {
  title: 'Le stand du club sciences',
  subtitle: 'Portes ouvertes au collège',
  lead: '🧪 Club sciences',
  hello:
    'Samedi, portes ouvertes au collège ! Inès, du club sciences, m’attend à l’atelier pour monter le stand. Ici, chaque longueur se connaît par son carré.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Le mât de la station météo mesure 6 m de haut. Pour le tenir, le club veut tendre un câble de son sommet jusqu’au sol, à 3 m de son pied. Il reste une bobine de 6,5 m. Elle suffit ?',
    answers: [
      ['yes', 'Oui, elle suffit'],
      ['no', 'Non, elle est trop courte'],
      ['unsure', 'Je ne sais pas encore'],
    ],
    after: 'Réponse notée. On la vérifiera ensemble à la fin. En route pour l’atelier !',
    right: 'no',
    key: 'pythagore',
    closeSay: 'Dernière étape : la bobine de 6,5 m, comme au brevet. Tu as maintenant tout pour le prouver.',
    problem: {
      ask: 'Le mât vertical $[SP]$ de la station météo mesure 6 m. Un câble tendu relie son sommet $S$ au point $A$ du sol, à 3 m du pied $P$. 1) Écris la valeur exacte de $SA$, avec le symbole $\\sqrt{\\phantom{0}}$. 2) Donne $SA$ au centimètre près. 3) La bobine de 6,5 m suffit-elle ?',
      lines: [
        'Le triangle $SPA$ est rectangle en $P$ ; d’après le théorème de Pythagore :',
        '$SA^2 = SP^2 + PA^2 = 6^2 + 3^2 =$ [[45]], donc $SA =$ [[√45]] m.',
        'Au centimètre près : $SA \\approx$ [[6,71]] m.',
        'La bobine mesure $6{,}5$ m : elle [[ne suffit pas|suffit]].',
      ],
    },
  },
  // ── the check-up: what the lesson stands on (4e), the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro:
      'Avant l’atelier, on vérifie ce que tu sais déjà : les carrés, la racine carrée, Pythagore, l’arrondi. On commence doucement.',
    topics: {
      carres: {
        name: 'Les carrés et la racine carrée (4e)',
        path: `${BASE}/4e/espace_geometrie/carres-parfaits-et-racine-carree`,
      },
      pythagore: {
        name: 'Le théorème de Pythagore (4e)',
        path: `${BASE}/4e/espace_geometrie/pythagore-calculer-une-longueur`,
      },
      arrondi: {
        name: 'Encadrer et arrondir un décimal (6e)',
        path: `${BASE}/6e/nombres_calculs/encadrer-et-arrondir-un-decimal`,
      },
    },
    questions: [
      {
        topic: 'carres',
        q: '$6^2 = ?$',
        right: '36',
        wrong: [
          ['12', '12, c’est $6 \\times 2$ : le carré multiplie 6 par lui-même.'],
          ['8', '8, c’est $6 + 2$ : l’exposant ne s’ajoute pas.'],
        ],
      },
      {
        topic: 'carres',
        q: '$9^2 = ?$',
        right: '81',
        wrong: [
          ['18', '18, c’est $9 \\times 2$ : le carré, c’est 9 fois 9.'],
          ['11', '11, c’est $9 + 2$ : l’exposant n’est pas un nombre qu’on ajoute.'],
        ],
      },
      {
        topic: 'carres',
        q: '$\\sqrt{36} = ?$',
        right: '6',
        wrong: [
          ['18', '18 est la moitié de 36 : or $18 \\times 18$ dépasse 300.'],
          ['9', '9, c’est $36 \\div 4$ : or $9 \\times 9 = 81$, pas 36.'],
        ],
      },
      {
        topic: 'carres',
        q: '$\\sqrt{100} = ?$',
        right: '10',
        wrong: [
          ['50', '50 est la moitié de 100 : $50 \\times 50 = 2\\,500$.'],
          ['25', '$25 \\times 25 = 625$ : bien plus que 100.'],
        ],
      },
      {
        topic: 'carres',
        q: '20 est compris entre deux carrés qui se suivent :',
        right: '$4^2 = 16$ et $5^2 = 25$',
        wrong: [
          ['$2^2 = 4$ et $3^2 = 9$', '9 est encore plus petit que 20 : ces carrés sont trop petits.'],
          ['$10^2 = 100$ et $11^2 = 121$', '100 dépasse déjà 20 : ces carrés sont trop grands.'],
        ],
      },
      {
        topic: 'pythagore',
        q: 'Le triangle $ABC$ est rectangle en $A$. Son hypoténuse est :',
        right: '$[BC]$',
        wrong: [
          ['$[AB]$', '$[AB]$ part du sommet de l’angle droit : c’est un côté de l’angle droit.'],
          ['$[AC]$', '$[AC]$ part du sommet de l’angle droit : c’est un côté de l’angle droit.'],
        ],
      },
      {
        topic: 'pythagore',
        q: '$ABC$ est rectangle en $A$. Le théorème de Pythagore s’écrit :',
        right: '$BC^2 = AB^2 + AC^2$',
        wrong: [
          ['$AB^2 = BC^2 + AC^2$', 'Ici, $AB$ est à la place de l’hypoténuse ; or $[AB]$ touche l’angle droit.'],
          [
            '$BC = AB + AC$',
            'Les longueurs ne s’ajoutent pas ainsi : un côté est plus court que les deux autres réunis.',
          ],
        ],
      },
      {
        topic: 'arrondi',
        q: 'L’arrondi de $3{,}46$ au dixième :',
        right: '3,5',
        wrong: [
          ['3,4', '3,4, c’est 3,46 coupé après les dixièmes : le chiffre qui suit compte aussi.'],
          ['3,6', '3,6 est à plus d’un dixième de 3,46 : trop loin.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'panneau',
      name: 'Le panneau carré',
      icon: '🖼️',
      key: 'cote',
      module: 1,
      set: {
        fabrics: [28],
        calc: '5,2915…',
        dire: [
          r('Le nombre dont le carré est 28'),
          w(
            'La moitié de 28, soit 14',
            'Un cadre de 14 m de côté aurait une aire de $14 \\times 14 = 196$ m² : sept fois trop.',
            'half',
          ),
          w(
            '$28 \\div 4$ : un côté sur les quatre',
            '$28 \\div 4$ partage un TOUR de cadre en quatre côtés ; 28 m² est une aire : un cadre de 7 m couvre 49 m².',
            'perimeter',
          ),
        ],
        why: [
          r('Parce que $5^2 = 25$ est sous 28 et $6^2 = 36$ au-dessus'),
          w(
            'Parce que $28 \\div 5$ fait environ 5,6',
            '$28 \\div 5$ découpe l’aire en bandes : cela ne donne pas un côté.',
          ),
          w(
            'Parce que 28 est entre 25 et 30',
            '30 n’est le carré d’aucun entier : ce sont les CARRÉS 25 et 36 qui encadrent 28.',
          ),
        ],
        trap: [
          r('Non : il n’est pas carré, ses côtés n’ont pas la même longueur'),
          w(
            'Oui : un panneau de 28 m² a des côtés de $\\sqrt{28}$ m',
            '$\\sqrt{28}$ est le côté d’un CARRÉ de 28 m² ; mesure les baguettes de celui-ci : 5,6 m et 5 m.',
            'square',
          ),
          w(
            'Oui, car $5{,}6 \\times 5 = 28$',
            '$5{,}6 \\times 5 = 28$ donne son aire ; ses deux côtés ne sont pas égaux : aucun ne mesure $\\sqrt{28}$.',
            'square',
          ),
        ],
        copy: {
          ask: 'Une toile carrée a une aire de 28 m². 1) Écris la valeur exacte de son côté $c$, avec le symbole $\\sqrt{\\phantom{0}}$. 2) Encadre $c$ par deux entiers consécutifs. 3) Donne un encadrement de $c$ au dixième.',
          lines: [
            '$c^2 = 28$ et $c > 0$, donc $c =$ [[√28]] m.',
            '$25 < 28 < 36$, donc [[5]] $< \\sqrt{28} <$ [[6]].',
            '$27{,}04 < 28 < 28{,}09$, donc [[5,2]] $< \\sqrt{28} <$ [[5,3]].',
          ],
        },
      },
    },
    {
      id: 'hauban',
      name: 'Le hauban',
      icon: '📡',
      key: 'pythagore',
      module: 2,
      set: {
        station: { S: [0, 6], A: [3, 0] },
        predict: { S: [0, 6], A: [4, 0], tenth: 72 },
        reverse: { S: [0, 8], A: [6, 0], la: 'PA = ?', ls: 'SP = 8 m' },
        lean: { S: [-1.6, 5.78], A: [3, 0], ls: '6 m' },
        dire: [
          r('Les pièces des deux autres carrés, toutes : $36 + 9$'),
          w(
            '$3 + 6 = 9$ carreaux',
            '$3 + 6$ additionne des LONGUEURS ; le carré du câble a reçu toutes les pièces des deux tapis.',
            'add',
          ),
          w(
            '$(3 + 6)^2 = 81$ carreaux',
            '$(3 + 6)^2$ serait un seul carré de 9 m de côté : bien plus que les deux tapis réunis.',
            'sumsq',
          ),
        ],
        why: [
          r('Parce que le triangle est rectangle en $P$ : $SA^2 = SP^2 + PA^2$'),
          w('Parce que $6 + 4 = 10$', 'Les longueurs ajoutées font un chemin par le pied du mât, pas le câble.', 'add'),
          w(
            'Parce que le câble est plus long que le mât',
            'C’est vrai, mais cela ne donne pas sa longueur : il faut les carrés des deux côtés.',
          ),
        ],
        trap: [
          r('Non : le poteau penche, il n’y a pas d’angle droit en $P$'),
          w(
            'Oui : $SA^2 = 6^2 + 3^2$',
            'Regarde le carré du câble : les deux tapis ne le remplissent pas. Sans angle droit, l’égalité ne tient pas.',
          ),
          w(
            'Oui, si on mesure bien les deux côtés',
            'Même bien mesurés, les deux tapis ne remplissent pas le carré du câble : l’angle n’est pas droit.',
          ),
        ],
        leo: [
          r('Il a pris la racine de chaque carré : $\\sqrt{9 + 36}$ n’est pas $\\sqrt{9} + \\sqrt{36}$'),
          w(
            'Il s’est trompé de côté de l’angle droit',
            'Ses côtés, 3 et 6, sont bien ceux de l’angle droit : l’erreur est ailleurs.',
          ),
          w(
            'Aucune erreur : $3 + 6 = 9$',
            'Un câble de 9 m irait plus loin que le pied du mât puis l’ancrage réunis… regarde le dessin : il est trop long.',
            'add',
          ),
        ],
        copy: {
          ask: 'Le triangle $ABC$ est rectangle en $B$, avec $AB = 4$ m et $BC = 7$ m. 1) Écris la valeur exacte de $AC$, avec le symbole $\\sqrt{\\phantom{0}}$. 2) Donne $AC$ au dixième près.',
          lines: [
            'Le triangle $ABC$ est rectangle en $B$ ; d’après le théorème de [[Pythagore|Thalès]] :',
            '$AC^2 = AB^2 + BC^2 = 16 + 49 =$ [[65]], donc $AC =$ [[√65]] m.',
            'Au dixième près : $AC \\approx$ [[8,1]] m.',
          ],
        },
      },
    },
    {
      id: 'decoupe',
      name: 'La découpe',
      icon: '✂️',
      key: 'precision',
      module: 3,
      set: {
        // ONE cable, the hauban's (6,7082… m, met at the hauban), three precisions (owner, 2026-12-08: « simplify the stage »)
        orders: [
          {
            r: 45,
            want: 0,
            calc: '6,7082…',
            from: 'le magasin',
            text: 'Commander le câble du hauban au magasin : au mètre près.',
            goal: 'Le magasin, au mètre',
            say: '',
            thanks: 'Au mètre près : le magasin a sa commande.',
          },
          {
            r: 45,
            want: 1,
            calc: '6,7082…',
            from: 'la notice',
            text: 'La longueur du hauban sur la notice du kit : au dixième près.',
            goal: 'La notice, au dixième',
            say: 'Le bon suivant est pour la notice du kit.',
            thanks: 'Au dixième : la notice a sa longueur.',
          },
          {
            r: 45,
            want: 2,
            calc: '6,7082…',
            from: 'le hauban',
            text: 'Le câble du hauban lui-même : au centième près.',
            goal: 'Le hauban, au centième',
            say: 'Dernier bon : le câble du hauban lui-même.',
            thanks: 'Au centième : le hauban est prêt.',
          },
        ],
        predict: {
          r: 52,
          want: 1,
          calc: '7,2111…',
          from: 'le mât du drapeau',
          text: 'Le câble du mât du drapeau : au dixième près.',
        },
        trap: {
          r: 46,
          want: 1,
          calc: '6,7823…',
          from: 'la girouette',
          text: 'Le hauban de la girouette : au dixième près.',
        },
        ines: {
          r: 45,
          want: 2,
          calc: '6,7082…',
          from: 'Inès',
          text: 'Le hauban de rechange : au centième près.',
        },
        dire: [
          r('On regarde le chiffre juste après la précision demandée'),
          w(
            'On garde les chiffres jusqu’à la précision, sans regarder la suite',
            'Garder sans regarder la suite, c’est tronquer : au mètre, 6 m serait trop court pour l’ancrage.',
            'cut',
          ),
          w(
            'On coupe au nombre de la calculatrice',
            'La calculatrice n’affiche que le début : 6,7082… continue après le 2, aucune lame ne coupe là.',
          ),
        ],
        why: [
          r('$7{,}2111\\ldots$ : après les dixièmes vient un 1, on garde $7{,}2$'),
          w('On arrondit toujours au-dessus', 'Au-dessus, c’est 7,3 : la mesure en est plus loin que de 7,2.'),
          w(
            'On garde les chiffres jusqu’aux dixièmes',
            'Garder sans regarder la suite, c’est tronquer : ici cela tombe juste, pas toujours.',
            'cut',
          ),
        ],
        reverse: [
          r('Toute longueur de 6,65 m à 6,75 m'),
          w(
            'Toute longueur de 6,7 m à 6,8 m',
            'Ça, c’est tronquer : une commande de 6,78 m s’arrondit à 6,8, pas à 6,7.',
            'cut',
          ),
          w('Exactement 6,7 m', 'Au dixième près, bien d’autres longueurs donnent aussi 6,7 : 6,72 m par exemple.'),
        ],
        inesWhy: [
          r('Le bon demande le centième, elle a coupé au dixième'),
          w('Elle a tronqué', 'Au dixième, 6,7082… donne bien 6,7 : son arrondi est juste, sa précision ne l’est pas.'),
          w('Elle a bien fait : 6,7 m suffit', 'Le bon dit « au centième » : il veut deux chiffres après la virgule.'),
        ],
        copy: {
          // the place's own cable (owner, 2026-12-08: the « Au brevet » parts agree with the places)
          ask: 'La calculatrice affiche la longueur du câble du hauban : $6{,}7082\\ldots$ m. Donne son arrondi au mètre, au dixième, puis au centième.',
          lines: [
            'Au mètre : $6{,}7082\\ldots \\approx$ [[7]] m.',
            'Au dixième : $6{,}7082\\ldots \\approx$ [[6,7]] m.',
            'Au centième : $6{,}7082\\ldots \\approx$ [[6,71]] m.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7); none uses a word of a later place ──
  windows: {
    cote: {
      icon: '🖼️',
      title: 'La racine carrée d’une aire',
      idea: 'Le côté d’un carré d’aire $a$ est le nombre positif dont le carré est $a$ : c’est la racine carrée de $a$, notée $\\sqrt{a}$.',
      formula: '\\sqrt{a} \\times \\sqrt{a} = a',
      method: [
        'On encadre l’aire entre deux carrés qui se suivent : $25 < 28 < 36$, donc $5 < \\sqrt{28} < 6$.',
        'On resserre au dixième : $5{,}2^2 = 27{,}04$ et $5{,}3^2 = 28{,}09$, donc $5{,}2 < \\sqrt{28} < 5{,}3$.',
        'La valeur exacte s’écrit $\\sqrt{28}$ ; la calculatrice en affiche le début : $5{,}291\\ldots$',
      ],
      trap: '$\\sqrt{28}$ n’est pas 14 (la moitié) ni 7 (le quart) : $14^2 = 196$ et $7^2 = 49$. Et seul un CARRÉ a pour côté $\\sqrt{a}$.',
      exam: {
        ask: 'Un carré a une aire de 30 cm². Écris la valeur exacte de son côté, avec le symbole $\\sqrt{\\phantom{0}}$, puis encadre-la par deux entiers.',
        answer: ['$c^2 = 30$ et $c > 0$, donc $c = \\sqrt{30}$ cm.', '$25 < 30 < 36$, donc $5 < \\sqrt{30} < 6$.'],
      },
      short: 'Côté d’un carré d’aire $a$ : $\\sqrt{a}$',
      lab: { kind: 'square' },
    },
    pythagore: {
      icon: '📡',
      title: 'Pythagore, puis la racine',
      idea: 'Dans un triangle rectangle, le carré de l’hypoténuse contient exactement les carrés des deux autres côtés : on calcule ce carré, puis sa racine carrée donne la longueur.',
      formula: 'SA^2 = SP^2 + PA^2 \\;\\Rightarrow\\; SA = \\sqrt{SP^2 + PA^2}',
      method: [
        'On repère l’angle droit ; l’hypoténuse est le côté en face.',
        'On écrit l’égalité de Pythagore et on calcule le carré : $6^2 + 3^2 = 45$.',
        'On prend sa racine carrée : $SA = \\sqrt{45}$. Pour un côté de l’angle droit, on soustrait : $PA^2 = SA^2 - SP^2$.',
      ],
      trap: '$\\sqrt{3^2 + 6^2}$ n’est pas $3 + 6$ : ce sont les carrés qui s’ajoutent. Et sans angle droit, l’égalité ne tient pas.',
      exam: {
        ask: 'Le triangle $EFG$ est rectangle en $F$, avec $EF = 2$ cm et $FG = 5$ cm. Écris la valeur exacte de $EG$, avec le symbole $\\sqrt{\\phantom{0}}$.',
        answer: [
          'Le triangle $EFG$ est rectangle en $F$ ; d’après le théorème de Pythagore :',
          '$EG^2 = EF^2 + FG^2 = 4 + 25 = 29$, donc $EG = \\sqrt{29}$ cm.',
        ],
      },
      short: 'Hypoténuse : $\\sqrt{a^2 + b^2}$',
      lab: { kind: 'tiles' },
    },
    precision: {
      icon: '✂️',
      title: 'Arrondir à la précision demandée',
      idea: 'La calculatrice n’affiche que le début de la valeur ; on arrondit à la précision demandée : on regarde le chiffre qui suit.',
      formula: '6{,}7082\\ldots \\approx 7 \\approx 6{,}7 \\approx 6{,}71',
      method: [
        'On lit la précision demandée : au mètre, au dixième, au centième.',
        'On regarde le chiffre juste après : de 0 à 4 on garde, de 5 à 9 on augmente le dernier chiffre gardé.',
        'On écrit « $\\approx$ » devant une valeur arrondie.',
      ],
      trap: 'Couper les chiffres (tronquer) n’est pas arrondir : $6{,}7823\\ldots$ s’arrondit à $6{,}8$ au dixième, pas à $6{,}7$ — le câble serait trop court.',
      exam: {
        ask: 'La calculatrice affiche $\\sqrt{60} = 7{,}7459\\ldots$ Donne l’arrondi au dixième, puis au centième.',
        answer: ['Au dixième : $\\sqrt{60} \\approx 7{,}7$.', 'Au centième : $\\sqrt{60} \\approx 7{,}75$.'],
      },
      short: 'Arrondir : regarder le chiffre qui suit',
      lab: { kind: 'ruler' },
    },
  },
  // ── the mistake families (A8): the second of a family since its last repair opens a repair, when it has one ──
  families: {
    half: { name: 'La racine prise pour la moitié' },
    perimeter: { name: 'L’aire partagée comme un périmètre' },
    square: { name: 'La racine d’une aire qui n’est pas un carré' },
    add: { name: 'Les longueurs ajoutées au lieu des carrés' },
    sumsq: { name: 'La somme élevée au carré' },
    sub: { name: 'Les carrés ajoutés quand un côté de l’angle droit est cherché' },
    cut: { name: 'Tronquer au lieu d’arrondir' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route avec les robots du club, puis le tri des valeurs, puis la bobine du début.',
    questions: [
      {
        key: 'cote',
        q: '$\\sqrt{30}$ est compris entre :',
        right: '5 et 6',
        wrong: [
          ['15 et 16', '15, c’est la moitié de 30 : $15^2$ est bien plus grand que 30.'],
          ['7 et 8', '$7^2 = 49$ : déjà plus que 30.'],
        ],
      },
      {
        key: 'cote',
        q: 'Un carré a une aire de 50 m². Son côté, valeur exacte :',
        right: '$\\sqrt{50}$ m',
        wrong: [
          ['25 m', '25 m est la moitié de 50 : un carré de 25 m couvre 625 m².'],
          ['12,5 m', '12,5 m, c’est $50 \\div 4$, un partage de périmètre : 50 m² est une aire.'],
        ],
      },
      {
        key: 'pythagore',
        q: 'Rectangle, côtés de l’angle droit 2 m et 5 m. Le carré de l’hypoténuse :',
        right: '29',
        wrong: [
          ['49', '49, c’est $(2 + 5)^2$ : on a ajouté les côtés avant de les élever au carré.'],
          ['7', '7, c’est $2 + 5$ : les longueurs ne s’ajoutent pas.'],
        ],
      },
      {
        key: 'pythagore',
        q: 'Hypoténuse 10 m, un côté de l’angle droit 6 m. Le carré de l’autre côté :',
        right: '64',
        wrong: [
          ['136', '136, c’est $10^2 + 6^2$ : le carré de l’hypoténuse contient les deux autres, il est le plus grand.'],
          ['4', '4, c’est $10 - 6$ : on a soustrait les longueurs, pas leurs carrés.'],
        ],
      },
      {
        key: 'precision',
        q: '$\\sqrt{45} = 6{,}7082\\ldots$ Son arrondi au centième :',
        right: '6,71',
        wrong: [
          ['6,70', '6,70, c’est couper après les centièmes : le chiffre suivant compte aussi.'],
          ['6,7', '6,7 n’a qu’un chiffre après la virgule : c’est une précision au dixième.'],
        ],
      },
    ],
    // each order a precision, each choice a rounding (owner, 2026-12-08: no exact value at the cutter)
    sort: [
      {
        key: 'precision',
        text: '✂️ Couper le câble du hauban, au centième près. La calculatrice : $6{,}7082\\ldots$ m.',
        choices: [
          r('6,71 m'),
          w(
            '6,70 m',
            'Garder les chiffres sans regarder le suivant, c’est tronquer : le câble serait trop court.',
            'cut',
          ),
          w('6,7 m', '6,7 n’a qu’un chiffre après la virgule : c’est une coupe au dixième.'),
        ],
      },
      {
        key: 'precision',
        text: '📦 Commander le câble au magasin, au mètre près. La calculatrice : $6{,}7082\\ldots$ m.',
        choices: [
          r('7 m'),
          w('6 m', 'Couper la virgule, c’est tronquer : 6 m de câble n’atteindraient pas l’ancrage.', 'cut'),
          w('6,7 m', 'Le magasin vend au mètre : il lui faut un nombre entier de mètres.'),
        ],
      },
      {
        key: 'precision',
        text: '🚩 Le câble du mât du drapeau, au dixième près. La calculatrice : $7{,}2111\\ldots$ m.',
        choices: [
          r('7,2 m'),
          w('7,3 m', 'Après les dixièmes vient un 1 : 7,2111… est plus près de 7,2 que de 7,3.'),
          w('7,21 m', '7,21 a deux chiffres après la virgule : c’est une coupe au centième.'),
        ],
      },
      {
        key: 'precision',
        text: '🧵 Acheter la toile au magasin, au dixième de mètre près. La calculatrice : $5{,}2915\\ldots$ m.',
        choices: [
          r('5,3 m'),
          w('5,2 m', 'Couper les décimales, c’est tronquer : il manquerait de la toile.', 'cut'),
          w('5,29 m', 'Le vendeur mesure au dixième : un seul chiffre après la virgule.'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice) ──
  talk: {
    panneau: {
      hello:
        'L’atelier du club ! Inès fabrique les cadres carrés des affiches. Sa toile des planètes est posée sur le quadrillage : un carreau, un mètre carré.',
      goalPredict: 'Prévoir : entre quels entiers est le côté ?',
      goalWhole: 'Le cadre trop petit, puis le cadre trop grand',
      goalTenth: 'À la loupe : les deux dixièmes',
      predictQ: (a) =>
        `Inès : « Ma toile fait ${a} m². Avant de toucher au cadre : son côté est entre quels entiers ? »`,
      predictSmall: 'deux nombres entiers qui se suivent, en mètres',
      predHalf: (v, a, sq) =>
        `${v} m, c’est la moitié de ${a} : un cadre de ${v} m couvrirait $${v} \\times ${v} = ${sq}$ m². Beaucoup trop !`,
      predQuarter: (v, a, sq) =>
        `${v} m, c’est $${a} \\div 4$ : le côté d’un TOUR de ${a} m. Un cadre de ${v} m couvrirait ${sq} m².`,
      newFabric: (a) => `Inès change de toile : celle-ci fait ${a} m². Prévois son côté.`,
      predicted: 'Noté ! Maintenant, vérifie avec le cadre.',
      predictedBack: 'Juste ! Revenons à la toile des planètes, 28 m² : vérifie avec le cadre.',
      drag: 'Voici ton cadre. Tire le coin bleu : il grandit d’un mètre à chaque fois.',
      dragQ: 'Trouve le plus grand cadre trop petit pour la toile, et le plus petit cadre trop grand.',
      howto: 'Tire le coin bleu ; ← → pour un mètre de plus ou de moins.',
      vFits: '✓ La toile est pile à sa taille',
      vAlmost: '≈ Presque : à un cheveu du bord',
      vOver: '↗ Trop petit : la toile dépasse',
      vShort: '↙ Trop grand : la toile ne le couvre pas',
      over: 'La toile dépasse : le cadre est trop petit pour elle.',
      short: 'La toile ne couvre pas tout le cadre : il est trop grand.',
      dragDone: 'Cinq fois cinq, vingt-cinq : trop petit. Six fois six, trente-six : trop grand.',
      wholeQ: 'Écris-le : le côté de la toile de 28 m² est entre…',
      both: 'Remplis les deux cases.',
      lowTooBig: (x, sq, a) =>
        `${x} est trop grand pour commencer : $${x.replace(',', '{,}')}^2 = ${sq.replace(',', '{,}')}$ dépasse déjà ${a}.`,
      highTooSmall: (y, sq, a) =>
        `${y} ne suffit pas pour finir : $${y.replace(',', '{,}')}^2 = ${sq.replace(',', '{,}')}$ n’atteint pas ${a}.`,
      notNext: (x, y) => `Entre ${x} et ${y}, c’est juste mais trop large : prends deux nombres qui se suivent.`,
      why: 'Pourquoi est-ce sûr ?',
      whyQ: 'Pourquoi le côté est-il entre 5 et 6 ?',
      whyOk: 'Exactement : on compare les carrés à l’aire.',
      dire: 'Alors, ce côté, qu’est-ce que c’est ?',
      direQ: 'Le côté du cadre de la toile de 28 m², c’est…',
      named: 'Oui ! Ce nombre s’appelle la racine carrée de 28, et s’écrit $\\sqrt{28}$.',
      loupe: 'Inès sort sa loupe : elle grossit le coin de la toile, autant en largeur qu’en hauteur.',
      loupeQ: 'À la loupe, trouve les deux dixièmes qui entourent le bord de la toile.',
      howtoB: 'Tire le coin bleu ; ← → pour un dixième : 5,1 ; 5,2 ; 5,3…',
      overTenth: 'Toujours trop petit d’un peu : la toile dépasse.',
      shortTenth: 'Un peu trop grand : la toile ne couvre pas.',
      loupeDone: 'Entre 5,2 m et 5,3 m ! Et aucun dixième ne tombe pile sur le bord de la toile.',
      tenthQ: 'Encadre $\\sqrt{28}$ au dixième :',
      tenthSmall: 'deux nombres à un chiffre après la virgule, qui se suivent',
      calc: 'La calculatrice du club affiche le début de $\\sqrt{28}$ : 5,2915… Il est bien entre 5,2 et 5,3.',
      reverse: 'Dans l’autre sens : Hugo a fait un cadre de 5,5 m de côté.',
      reverseQ: 'Le cadre de Hugo fait 5,5 m de côté. Quelle est son aire ?',
      rev11: '11, c’est $5{,}5 \\times 2$ : le double du côté, pas son carré.',
      rev22: '22 m, c’est le tour du cadre : son aire, elle, se compte en mètres carrés.',
      rev25: '25 m², c’est le carré de 5 m : il manque les bandes du demi-mètre autour.',
      revOther: (v) => `${v} m² : compte les carreaux du cadre, les demis aussi.`,
      revOk: 'Oui : $5{,}5^2 = 30{,}25$ m². Le cadre de Hugo couvre 30,25 mètres carrés.',
      trap: 'Hugo apporte le panneau de l’affiche principale.',
      trapQ: 'Ce panneau fait aussi 28 m². Ses côtés mesurent-ils $\\sqrt{28}$ m ?',
      trapOk: 'Bien vu : la racine carrée donne le côté d’un CARRÉ, pas de n’importe quel panneau.',
      copy: 'Maintenant, écris-le comme au brevet.',
    },
    hauban: {
      hello:
        'La cour ! Le mât de la station météo doit être tenu par un câble. Inès a des tapis de sol carrés, d’un mètre carré par carreau.',
      goalMats: 'Les deux tapis : 3 × 3 et 6 × 6',
      goalBuild: 'Le carré du câble, construit avec les tapis',
      unrollQ: 'Déroule un tapis sur chaque côté de l’angle droit.',
      unrollHow: 'Tire le rond bleu de chaque tapis vers l’extérieur.',
      oneMore: 'Un tapis déroulé. Au tour de l’autre côté de l’angle droit !',
      placed:
        'Maintenant, des lignes partagent le carré du câble : un petit carré au centre, et quatre triangles autour.',
      cut: 'Inès trace les découpes sur les tapis : le grand en quatre triangles, le petit reste entier. Tu en prendras des copies.',
      buildQ: 'Construis le carré du câble avec les pièces des deux tapis.',
      buildHow:
        'Attrape une pièce d’un tapis : tu en emportes une copie. Lâche-la sur une place qui lui va : elle tourne toute seule.',
      noFit: 'Cette pièce n’a pas la forme de cette place : elle revient.',
      slotTaken: 'Cette place est déjà prise : la pièce revient.',
      pieceMiss: 'Lâche la pièce sur une place du carré du câble.',
      full: '$36 + 9 = 45$ m² : le carré du câble est plein.',
      c2Q: 'Le carré construit sur le câble :',
      add9: '9, c’est $3 + 6$ : ce sont les longueurs. Le carré du câble a reçu les deux tapis, $36 + 9$.',
      c2Other: (v) => `${v} m² : compte les pièces posées, le grand tapis et le petit.`,
      rootQ: 'Le câble est le côté de ce carré de 45 m² :',
      rootOther: (v) =>
        `$\\sqrt{${v.replace(',', '{,}')}}$ m serait le côté d’un carré de ${v} m², pas de celui du câble.`,
      thanks2: 'Le câble est le côté d’un carré de 45 m² : il mesure $\\sqrt{45}$ m. Merci pour la station !',
      dire: 'Qu’as-tu mis dans le carré du câble ?',
      direQ: 'Le carré construit sur le câble contient…',
      named:
        'Oui ! C’est le théorème de Pythagore : $SA^2 = SP^2 + PA^2$. Puis la racine carrée donne le câble : $SA = \\sqrt{45}$.',
      predict: 'Le mât du drapeau : 6 m de haut, l’ancrage à 4 m. Prévois avant de dérouler.',
      predictQ: 'Le mât du drapeau : 6 m, ancré à 4 m',
      estimate: 'À l’œil : le câble fait plus ou moins de 7 m ?',
      estimateChoices: [
        ['moins', 'Moins de 7 m'],
        ['plus', 'Plus de 7 m'],
      ],
      estimated: 'Noté. Calcule d’abord le carré du câble.',
      sqQ: 'Combien de carreaux dans le carré du câble ?',
      add10: '10, c’est $6 + 4$ : ce sont les longueurs, pas les carreaux des tapis.',
      sumsq100: '100, c’est $(6 + 4)^2$ : un seul grand carré de 10 m de côté, pas les deux tapis.',
      sqOther: (v) => `${v} carreaux ne viennent pas des deux tapis : compte ceux du carré de 6 et du carré de 4.`,
      sqOk: 'C’est ça. Maintenant, sa longueur.',
      lenQ: 'Le câble, au dixième près :',
      lenSmall: 'la calculatrice : $\\sqrt{52} = 7{,}2111\\ldots$',
      lenHundredth: (v) => `${v} m est au centième : le bon demande le dixième, un seul chiffre après la virgule.`,
      lenShort: (v) => `Un câble de ${v} m, déroulé du sommet : il s’arrête avant l’ancrage. Trop court.`,
      lenLong: (v) => `Un câble de ${v} m, déroulé du sommet : il en reste une boucle par terre. Trop long.`,
      lenOk: 'Déroulé du sommet, il arrive pile à l’ancrage.',
      why: 'Pourquoi ce calcul marche-t-il ici ?',
      whyQ: 'On a le droit d’écrire $SA^2 = 6^2 + 4^2$ parce que…',
      whyOk: 'Oui : l’angle droit au pied du mât, c’est ce qui permet Pythagore.',
      reverse: 'Dans l’autre sens : un câble de 10 m, attaché en haut d’un mât de 8 m. Où planter l’ancrage ?',
      revCut:
        'Inès trace deux découpes sur le tapis du mât, par son centre : l’une le long du câble, l’autre en travers. Quatre pièces.',
      revSlots: 'Des lignes partagent les coins du carré du câble : chaque pièce a sa place, sans tourner.',
      revBuildQ: 'Remplis les coins du carré du câble avec les pièces du tapis de 64.',
      revBuildHow: 'Attrape une pièce : tu en emportes une copie. Elle glisse sans tourner ; chaque pièce a son coin.',
      holeSay: 'Les quatre coins sont pleins : il reste un trou carré au centre.',
      holeQ: '$100 - 64 = {?}$ Pose le carré du trou sur le côté $[PA]$.',
      holeHow: 'Attrape le trou et lâche-le sur le carré en pointillés du sol.',
      holeMiss: 'Le trou revient au centre : lâche-le sur le carré en pointillés, au pied du mât.',
      holeDone: 'Le trou se pose pile sur le côté du sol : ses carreaux, ce sont ceux qui manquaient.',
      revQ: 'À quelle distance du pied du mât faut-il planter l’ancrage ?',
      rev2: '2 m, c’est $10 - 8$ : on a soustrait les longueurs, pas les carreaux.',
      rev36: '36, ce sont les carreaux qui restent : la distance est le côté de ce carré.',
      rev164: (v) => `${v} m serait plus long que le câble lui-même : on a ajouté les carreaux au lieu d’en retirer.`,
      revOther: (v) => `Un ancrage à ${v} m : regarde le côté du carré posé sur $[PA]$.`,
      revOk: 'Oui : $36$ carreaux restent, un carré de 6 m de côté. L’ancrage est à 6 m.',
      trap: 'Le poteau de la banderole est un peu penché. Le même calcul marche-t-il ?',
      trapQ: 'Peut-on calculer ce câble avec le théorème de Pythagore ?',
      trapOk: 'Bien vu : sans angle droit, les deux tapis ne remplissent pas le carré du câble.',
      leo: 'Léo a calculé le câble de la station sur sa copie.',
      leoQ: 'Quelle erreur Léo a-t-il faite ?',
      leoFix: 'Corrige sa copie : le câble, valeur exacte.',
      leoFixQ: '$SA = \\sqrt{3^2 + 6^2} = \\sqrt{\\;\\dots\\;}$',
      leo9: '9, c’est encore $3 + 6$ : sous la racine, on met la somme des CARRÉS.',
      leo81: '81, c’est $(3 + 6)^2$ : on élève chaque côté au carré, puis on ajoute.',
      leoOther: (v) =>
        `$\\sqrt{${v.replace(',', '{,}')}}$ : ce n’est pas le nombre de carreaux versés dans le carré du câble.`,
      leoOk: 'Copie corrigée : $SA = \\sqrt{45}$ m.',
      copy: 'À toi d’écrire, comme au brevet.',
    },
    decoupe: {
      hello:
        'Retour à l’atelier, devant la machine à couper le câble. La calculatrice affiche la longueur du hauban ; chaque bon demande une précision : glisse la lame, coupe.',
      orderQ: 'Glisse la lame où le bon le demande, puis coupe.',
      orderHow: 'La règle est graduée à la précision du bon ; glisse la lame.',
      cutTrunc: (v) =>
        `${v} m : le câble est trop court pour l’ancrage. Tu as gardé les chiffres sans regarder celui qui suit.`,
      cutShort: (v) => `Coupé à ${v} m : trop court pour ce que demande le bon.`,
      cutLong: (v) => `Coupé à ${v} m : trop long pour ce que demande le bon.`,
      thanks: 'Trois bons, trois coupes différentes pour le même câble. Merci !',
      dire: 'Le même câble, trois coupes. Comment as-tu choisi la graduation ?',
      direQ: 'Pour couper à la précision du bon, on…',
      named:
        'Oui : c’est ARRONDIR. La calculatrice n’affiche que le début de la valeur ; on arrondit à la précision demandée.',
      predict: 'Un nouveau bon : le mât du drapeau. Prévois avant le zoom.',
      predictQ: 'Le bon : le câble du drapeau, $7{,}2111\\ldots$ m, au dixième près',
      estimate: 'Avant le zoom : plutôt 7,2 m ou 7,3 m ?',
      estimateChoices: [
        ['a', 'Plutôt 7,2 m'],
        ['b', 'Plutôt 7,3 m'],
      ],
      estimated: 'La règle zoome au dixième. Donne ta coupe : la lame coupera à ton nombre.',
      cutQ: 'Où couper le câble de $7{,}2111\\ldots$ m, au dixième près ?',
      notTenth: (v) => `${v} m n’est pas au dixième : un seul chiffre après la virgule.`,
      offRuler: (v) => `${v} m est hors de cette règle : la calculatrice affiche 7,2111…`,
      cutOk: 'Coupé à ton nombre : le morceau correspond au bon.',
      why: 'Pourquoi cette coupe-là ?',
      whyQ: 'Pourquoi 7,2 et pas 7,3 ?',
      whyOk: 'C’est ça : on regarde le chiffre qui suit la précision demandée.',
      revSlip: 'Un morceau a été coupé à 6,7 m, au dixième près.',
      reverse: 'Dans l’autre sens : ce morceau a été coupé à 6,7 m au dixième près. On a perdu son bon.',
      reverseQ: 'Quelles longueurs commandées donnent ce morceau ?',
      reverseOk: 'Oui : de 6,65 m à 6,75 m, toutes s’arrondissent à 6,7 au dixième.',
      trap: 'Le bon de la girouette. Attention à l’écran de la calculatrice !',
      trapOk: 'Bien vu : 6,78… s’arrondit à 6,8. Couper les chiffres aurait fait 6,7, trop court.',
      ines: 'Inès a coupé le hauban de rechange. Regarde son bon et son morceau.',
      inesQ: 'Qu’est-ce qui ne va pas dans la coupe d’Inès ?',
      inesFix: 'Refais la coupe d’Inès, comme le demande le bon.',
      inesOk: 'Voilà le hauban de rechange, au centième.',
      copy: 'Dernière étape de l’atelier : écris-le comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
