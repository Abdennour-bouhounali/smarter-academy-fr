/**
 * « Le globe des correspondants » — the STORY of `se-reperer-sur-une-sphere` in its flat world `pen-pal-globe` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_SE_REPERER_SUR_UNE_SPHERE.md.
 * The 3e class runs « la semaine des correspondants »: each pupil writes to a pupil of a French collège far away. On
 * Friday the médiathèque opens their exhibition « Nos correspondants autour du globe »; before it, everything must be
 * placed exactly. Zéro helps Anouk and Sohan; Mme Kervella (the CDI), M. Dufresne (the médiathèque) set the goals;
 * Basile's mistakes are discussed. One key a place (`yard.js › K`):
 *   1 « Le fil tendu »          (P1, grand) the CDI's globe muet: a string pulled taut between two pins leaves the
 *                                parallel; two hoops laid on the drawn circles: which are as big as the globe;
 *   2 « Le méridien de laiton » (P2, coord) the desk globe turned under its graduated brass ring: two numbers read for
 *                                each town, N or S, E or O;
 *   3 « L’expo »                 (P3, placer) the inflatable globe: the meridian arch swung, the parallel ring slid, the
 *                                pin pushed where they cross.
 * The opening question — which of three pins is at 21° S and 55° E — is proved at the end as a brevet copy (A: the
 * parallel 21° S and the meridian 55° E cross there). Real places, rounded to the degree. « O » is « Ouest ». Every
 * number is computed again by `story.test.js` with its own oracle. A word of a window (« grand cercle », « latitude »,
 * « longitude ») is never said or shown before that window (`story.test.js`, the words guard).
 */
import { voiceOf } from './voice';

/** The three keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { grand: 'grand', coord: 'coord', placer: 'placer' };

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/(\d) (?=\d{3}(?!\d))/g, '$1 ')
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
/** A coordinate said in a sentence: « 21° S », « 166° E », « 0° ». */
const la = (v) => (v === 0 ? '0°' : `${Math.abs(v)}° ${v < 0 ? 'S' : 'N'}`);
const lo = (v) => (v === 0 || v === 180 ? `${Math.abs(v)}°` : `${Math.abs(v)}° ${v < 0 ? 'O' : 'E'}`);
const pair = (a, b) => `(${la(a)} ; ${lo(b)})`;

// ── the numbers of the story, re-computed by `story.test.js` ──
/** The real places, rounded to the degree: [latitude, longitude] (+ = N / E). */
export const TOWNS = {
  'Saint-Denis': [-21, 55],
  Cayenne: [5, -52],
  Kinshasa: [-4, 15],
  'Saint-Pierre': [47, -56],
  Pondichéry: [12, 80],
  Nouméa: [-22, 166],
  Papeete: [-18, -150],
  Dakar: [15, -17],
  Québec: [47, -71],
  'Fort-de-France': [15, -61],
  Antananarivo: [-19, 48],
  Lima: [-12, -77],
  'Le Caire': [30, 31],
  Ushuaïa: [-55, -68],
  Reykjavik: [64, -22],
  Nairobi: [-1, 37],
  'cap des Aiguilles': [-35, 20],
  Greenwich: [51, 0],
};
// the opening question: three pins; A is the letter's (21° S ; 55° E), B swaps N and S, C swaps the two numbers
export const HOOK = { letter: TOWNS['Saint-Denis'], pins: { A: [-21, 55], B: [21, 55], C: [-55, 21] } };
// place 1: the globe muet (R = 20 cm), the pins on 60° N 120° apart, the string and the ribbon, the hoops
export const FIL_SET = {
  R: 20,
  pins: [
    [60, 0],
    [60, 120],
  ],
  string: 17.9,
  ribbon: 20.9,
  hoops: { big: 40, small: 20 },
  circles: ['equateur', 'tableau', 'n60', 's60', 'fil'],
  predict: [
    { id: 's30', kind: 'parallel', lat: -30, great: false },
    { id: 'm45', kind: 'meridian', lon: 45, great: true },
    { id: 'fil2', kind: 'great', A: [-10, -20], B: [40, 70], great: true },
    { id: 'compas', kind: 'cap', P: [10, 75], rho: 50, great: false },
  ],
  copy: { R: 20, lat: 60, radius: 10 },
};
// place 2: the desk globe (R = 15 cm); the four towns read, the four predicted, the reverse, the trap, Basile
export const LAITON_SET = {
  R: 15,
  start: 0,
  towns: ['Cayenne', 'Kinshasa', 'Saint-Pierre', 'Pondichéry'],
  predict: ['Fort-de-France', 'Antananarivo', 'Lima', 'Le Caire'],
  reverse: { lon: 15, town: 'Kinshasa' },
  greenwich: 51,
  basile: { lat: -15, lon: 4 },
  copy: { lat: -35, lon: 20 },
};
// place 3: the inflatable globe (R = 50 cm); the letters pinned, predicted, the ship, the trap, Basile's 16
export const EXPO_SET = {
  R: 50,
  start: 0,
  letters: ['Nouméa', 'Papeete', 'Dakar', 'Québec'],
  predict: ['Ushuaïa', 'Reykjavik', 'Nairobi'],
  ship: { lat: 47, lon: -17 },
  trap: { lat: -22, lon: 166 },
  basile: { a: 166, b: 150, wrong: 16, sum: 316 },
  copy: { lat: 30, lon: -40 },
};

const STORY0 = {
  title: 'Le globe des correspondants',
  subtitle: 'La semaine des correspondants',
  lead: '🌍 Le globe des correspondants',
  hello: 'La classe écrit à des correspondants très loin. Vendredi, leur expo ouvre autour d’un globe !',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Anouk lit la lettre de sa correspondante : « Mon collège est à 21° S et 55° E. » Laquelle des trois punaises est chez elle ?',
    answers: [
      ['a', 'A'],
      ['b', 'B'],
      ['c', 'C'],
    ],
    after: 'Réponse notée. On la prouvera à la fin de la semaine. En route pour le CDI !',
    right: 'a',
    key: K.placer,
    proved: '$(21^\\circ\\,\\text{S} ; 55^\\circ\\,\\text{E})$ : A, Saint-Denis de La Réunion',
    closeSay: 'Dernière étape : la lettre d’Anouk du début, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'Anouk reçoit une lettre : « Mon collège est à 21° S et 55° E. » Sur un globe, A est au croisement du parallèle 21° S et du méridien 55° E, B de 21° N et 55° E, C de 55° S et 21° E. 1) Dans quel hémisphère et de quel côté de Greenwich est le collège ? 2) Quel point est le collège ? Justifie. 3) À combien de degrés du pôle Sud est-il, le long de son méridien ?',
      lines: [
        '21° S : l’hémisphère [[sud|nord]] ; 55° E : à l’[[est|ouest]] de Greenwich.',
        'Le parallèle 21° S et le méridien 55° E se croisent en [[A|B|C]].',
        'Du pôle Sud à l’équateur, il y a 90° : le collège est à [[69]]° du pôle Sud.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. No lesson built: names only ──
  check: {
    title: 'Le check-up',
    intro: 'Avant le CDI, un check-up : un angle, un cercle, des coordonnées, une sphère.',
    topics: {
      angles: { name: 'Les angles (6e)' },
      cercle: { name: 'Le cercle (6e)' },
      plan: { name: 'Se repérer dans le plan (5e)' },
      pave: { name: 'Se repérer dans un pavé droit (4e)' },
      sphere: { name: 'Sphère et boule' },
    },
    questions: [
      {
        topic: 'angles',
        q: 'Un angle droit mesure…',
        right: '90°',
        wrong: [
          ['180°', 'C’est un angle plat.'],
          ['45°', 'C’est la moitié d’un angle droit.'],
        ],
      },
      {
        topic: 'cercle',
        q: 'Un cercle a un rayon de 7 cm. Son diamètre ?',
        right: '14 cm',
        wrong: [
          ['3,5 cm', 'On a divisé : le diamètre est le double du rayon.'],
          ['21 cm', 'Trois rayons, c’est trop.'],
        ],
      },
      {
        topic: 'plan',
        q: 'Dans le plan, le point d’abscisse $-4$ et d’ordonnée $3$ s’écrit…',
        right: '$(-4 ; 3)$',
        wrong: [
          ['$(3 ; -4)$', 'L’abscisse s’écrit en premier.'],
          ['$(4 ; 3)$', 'Le signe de l’abscisse compte.'],
        ],
      },
      {
        topic: 'pave',
        q: 'Dans le pavé droit $ABCDEFGH$ : $A(0 ; 0 ; 0)$, $B(5 ; 0 ; 0)$, $D(0 ; 3 ; 0)$, $E(0 ; 0 ; 2)$. Les coordonnées de $G$ ?',
        right: '$(5 ; 3 ; 2)$',
        wrong: [
          ['$(5 ; 0 ; 2)$', 'Ce sont celles de $F$.'],
          ['$(3 ; 5 ; 2)$', 'L’abscisse et l’ordonnée sont échangées.'],
        ],
      },
      {
        topic: 'sphere',
        q: 'Tous les points d’une sphère de centre $O$ sont…',
        right: 'à la même distance de $O$',
        wrong: [
          ['sur un même cercle', 'Une sphère porte une infinité de cercles.'],
          ['à l’intérieur', 'L’intérieur, c’est la boule.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'fil',
      name: 'Le fil tendu',
      icon: '🧵',
      key: K.grand,
      module: 1,
      set: {
        ...FIL_SET,
        dire1: [
          r('ce cercle a le même centre que le globe'),
          w(
            'ce cercle passe par un pôle',
            'Le cercle à 60° N tourne autour du pôle Nord, et seul le petit cerceau y colle.',
            'petit-cercle',
          ),
          w(
            'ce cercle est horizontal',
            'Le parallèle à 60° N est horizontal aussi, et le grand cerceau n’y colle pas.',
            'petit-cercle',
          ),
        ],
        dire2: [
          r('Un fil tendu suit le plus court chemin : un cercle qui a le centre du globe'),
          w(
            'Il glisse vers le pôle à cause de son poids',
            'Tenu à plat sur une table, le globe couché, le fil prend le même chemin.',
            'parallele-court',
          ),
          w(
            'Le parallèle est plus court, le fil se trompe',
            'Le ruban d’Anouk mesure 20,9 cm, le fil 17,9 cm.',
            'parallele-court',
          ),
        ],
        why: [
          r('Le grand cerceau colle quand le cercle a le centre du globe'),
          w(
            'Le grand cerceau colle quand le cercle est tracé en couleur',
            'Le parallèle à 60° N est tracé aussi, et le grand cerceau n’y colle pas.',
            'petit-cercle',
          ),
          w(
            'Le grand cerceau colle quand le cercle passe près d’un pôle',
            'Le parallèle à 60° N passe près du pôle Nord, et le grand cerceau n’y colle pas.',
            'petit-cercle',
          ),
        ],
        basileList: [
          r('Le parallèle à 60° N n’a pas le centre du globe : il est plus petit'),
          w(
            'Il a raison : ce parallèle fait le tour du globe',
            'Le grand cerceau ne colle pas sur ce parallèle.',
            'petit-cercle',
          ),
          w(
            'Seul l’équateur est aussi grand que le globe',
            'Le grand cerceau colle aussi sur le méridien du tableau et sur le fil.',
            'petit-cercle',
          ),
        ],
        copy: {
          ask: 'Sur un globe de centre O et de rayon 20 cm, on a tracé l’équateur, le parallèle à 60° N et un méridien. Anouk tend un fil entre deux punaises du parallèle. 1) Quels cercles tracés ont pour centre O ? 2) Quel est le rayon du parallèle ? 3) Quel chemin est le plus court ?',
          lines: [
            'L’équateur et le méridien ont pour centre [[O|le pôle Nord]] : ils sont [[aussi grands que le globe|plus petits que le globe]].',
            'Le parallèle à 60° N a pour rayon [[10]] cm : il est plus petit.',
            'Le fil tendu mesure 17,9 cm, le chemin le long du parallèle [[20,9]] cm : le plus court est [[le fil tendu|le parallèle]].',
          ],
        },
      },
    },
    {
      id: 'laiton',
      name: 'Méridien de laiton',
      icon: '🧭',
      key: K.coord,
      module: 2,
      set: {
        ...LAITON_SET,
        towns: LAITON_SET.towns.map((n) => ({ name: n, at: TOWNS[n] })),
        predict: LAITON_SET.predict.map((n) => ({ name: n, at: TOWNS[n] })),
        greenwichAt: TOWNS.Greenwich,
        dire1: [
          r('de combien de degrés la ville est au nord ou au sud de l’équateur'),
          w(
            'de combien de degrés elle est du pôle Nord',
            'Kinshasa est au sud : compté du pôle Nord, ce serait plus de 90.',
            'pole',
          ),
          w('à combien de kilomètres elle est de l’équateur', 'L’anneau est gradué en degrés, de 0 à 90.'),
        ],
        dire2: [
          r('Le même nombre sert de chaque côté de l’équateur et de chaque côté du méridien 0'),
          w(
            'Pour savoir si la ville est sur terre ou sur mer',
            '4° S et 4° N sont tous deux sur terre ici, à deux endroits différents.',
            'hemisphere',
          ),
          w('Ce n’est pas obligé', 'Sans S, Kinshasa serait dans l’autre hémisphère.', 'hemisphere'),
        ],
        why: [
          r('L’anneau donne les degrés depuis l’équateur, l’équateur les degrés depuis Greenwich'),
          w(
            'L’anneau et l’équateur donnent le même nombre',
            'Pour Cayenne, l’anneau dit 5 et l’équateur 52.',
            'inverse',
          ),
          w(
            'On compte l’anneau depuis le pôle le plus proche',
            'Une ville sur l’équateur serait alors à 90 : elle est à 0.',
            'pole',
          ),
        ],
        basileList: [
          r('Il a échangé les deux nombres : 15 se lit sur l’équateur, 4 sur l’anneau'),
          w('Il s’est trompé d’hémisphère', 'S est juste : Kinshasa est au sud de l’équateur.', 'hemisphere'),
          w('Rien : les deux nombres sont les bons', 'Basile met Kinshasa en pleine mer, loin au sud.', 'inverse'),
        ],
        copy: {
          ask: 'Sur un globe, on a tracé l’équateur et le méridien de Greenwich. Le point M est à la pointe sud de l’Afrique : le méridien de M coupe l’équateur 20° à l’est du méridien de Greenwich, et M est 35° au sud de l’équateur le long de ce méridien. 1) M est-il au nord ou au sud de l’équateur, et de combien de degrés ? 2) À l’est ou à l’ouest du méridien de Greenwich, et de combien de degrés ? 3) Quel nombre écrit-on en premier dans ses coordonnées ?',
          lines: [
            'M est à [[35]]° au [[sud|nord]] de l’équateur.',
            'M est à [[20]]° à l’[[est|ouest]] du méridien de Greenwich.',
            'Le nombre lu sur l’anneau s’écrit [[en premier|en second]] dans les coordonnées.',
          ],
        },
      },
    },
    {
      id: 'expo',
      name: 'L’expo',
      icon: '📍',
      key: K.placer,
      module: 3,
      set: {
        ...EXPO_SET,
        letters: EXPO_SET.letters.map((n) => ({ name: n, at: TOWNS[n] })),
        predict: EXPO_SET.predict.map((n) => ({ name: n, at: TOWNS[n] })),
        dire1: [
          r('on prend le parallèle de sa latitude et le méridien de sa longitude : le point est où ils se croisent'),
          w(
            'on compte la latitude le long de l’équateur',
            'Le long de l’équateur, on compte la longitude ; la latitude se compte le long d’un méridien.',
            'inverse',
          ),
          w('on part du pôle Nord', 'Une latitude de 0°, c’est l’équateur, pas le pôle.', 'pole'),
        ],
        dire2: [
          r('le même parallèle'),
          w('le même méridien', '56° O et 71° O : deux méridiens différents.', 'est-ouest'),
          w('le même point', 'Leurs longitudes sont différentes : deux points du même parallèle.'),
        ],
        why: [
          r('Le parallèle de la latitude et le méridien de la longitude se croisent en un seul point'),
          w(
            'Un seul nombre suffit à placer un point',
            'Sur le parallèle 47° N, il y a Québec et Saint-Pierre : il faut aussi la longitude.',
            'inverse',
          ),
          w(
            'L’ordre des deux nombres ne compte pas',
            'En échangeant 22 et 166, on demande un parallèle à 166 : il n’existe pas.',
            'latitude-90',
          ),
        ],
        basileList: [
          r('Il a oublié que l’une est à l’est et l’autre à l’ouest'),
          w(
            'Il a soustrait au lieu d’additionner',
            '$166 + 150 = 316$ : plus que la moitié du tour, l’anneau du sol le montre.',
            'est-ouest',
          ),
          w('Rien', 'Sur le globe, entre les deux punaises, l’arche passe 180.', 'est-ouest'),
        ],
        copy: {
          ask: 'Une balise météo flotte à 30° N et 40° O. 1) Sur quel parallèle se trouve-t-elle ? 2) Sur quel méridien ? 3) Dans quel hémisphère est-elle, et de quel côté du méridien de Greenwich ?',
          lines: [
            'Le parallèle à [[30]]° [[N|S]].',
            'Le méridien [[40]]° [[O|E]].',
            'Elle est dans l’hémisphère [[nord|sud]], à l’[[ouest|est]] de Greenwich.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.grand]: {
      icon: '🌐',
      title: 'Les grands cercles d’une sphère',
      idea: 'Un grand cercle d’une sphère a le même centre et le même rayon qu’elle. L’équateur et les méridiens prolongés en cercles sont des grands cercles ; les autres parallèles sont des petits cercles. Le plus court chemin entre deux points d’une sphère suit un grand cercle.',
      formula: '\\text{grand cercle : centre } O,\\ \\text{rayon } R',
      method: [
        'Je cherche le centre du cercle.',
        'C’est le centre de la sphère : grand cercle.',
        'Sinon : petit cercle, plus petit que la sphère.',
      ],
      trap: 'Un parallèle (sauf l’équateur) est un petit cercle : un parallèle de la Terre est un cercle parallèle à l’équateur, son centre est sur l’axe, pas au centre $O$.',
      exam: {
        ask: 'Sur un globe de rayon 20 cm, le parallèle à 60° N est-il un grand cercle ?',
        answer: ['Son rayon est 10 cm, pas 20 cm.', 'Son centre n’est pas le point O : c’est un petit cercle.'],
      },
      short: 'le centre de la sphère',
      lab: { kind: 'grand', first: [60, 0, 60, 120] },
    },
    [K.coord]: {
      icon: '🧭',
      title: 'Latitude et longitude',
      idea: 'Sur la Terre, un point est repéré par deux angles : sa latitude, de 0° à 90° au nord (N) ou au sud (S) de l’équateur, lue le long de son méridien ; sa longitude, de 0° à 180° à l’est (E) ou à l’ouest (O) du méridien de Greenwich, lue le long de l’équateur.',
      formula: '(21^\\circ\\,\\text{S} ; 55^\\circ\\,\\text{E}) = (\\text{latitude} ; \\text{longitude})',
      method: [
        'Le méridien du point coupe l’équateur : ce nombre et E ou O, c’est la longitude.',
        'Le long du méridien, de l’équateur au point : ce nombre et N ou S, c’est la latitude.',
        'On écrit la latitude en premier : (latitude ; longitude).',
      ],
      trap: 'Échanger les deux nombres, oublier N ou S, E ou O, ou compter la latitude depuis le pôle : elle part de l’équateur.',
      exam: {
        ask: 'Cayenne est 5° au nord de l’équateur, et son méridien coupe l’équateur 52° à l’ouest de Greenwich. Ses coordonnées ?',
        answer: ['Latitude 5° N, longitude 52° O.', '$(5^\\circ\\,\\text{N} ; 52^\\circ\\,\\text{O})$'],
      },
      short: 'deux angles, deux sens',
      lab: { kind: 'coord', first: [5, -52] },
    },
    [K.placer]: {
      icon: '📍',
      title: 'Placer un point',
      idea: 'Pour placer un point dont on connaît la latitude et la longitude : on prend le parallèle de sa latitude et le méridien de sa longitude. Le point est où ils se croisent. Les longitudes E et O se rejoignent au méridien 180°.',
      formula: 'M\\,(\\text{latitude} ; \\text{longitude}) = \\text{parallèle} \\cap \\text{méridien}',
      method: [
        'Je trace le parallèle de la latitude : N ou S de l’équateur.',
        'Je trace le méridien de la longitude : E ou O de Greenwich.',
        'Le point est à leur croisement.',
      ],
      trap: 'Une latitude ne dépasse jamais 90°. Entre 166° E et 166° O, il n’y a que 28° : on passe par 180°.',
      exam: {
        ask: 'Une balise est à 30° N et 40° O. Où la placer ?',
        answer: ['Sur le parallèle 30° N.', 'Sur le méridien 40° O : au croisement des deux.'],
      },
      short: 'parallèle et méridien se croisent',
      lab: { kind: 'placer', first: [-22, 166] },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    'petit-cercle': { name: 'Un parallèle pris pour un grand cercle' },
    'parallele-court': { name: 'Le plus court chemin pris le long d’un parallèle' },
    inverse: { name: 'Les deux nombres échangés' },
    pole: { name: 'Le nombre de l’anneau compté depuis le pôle' },
    hemisphere: { name: 'N et S, ou E et O, confondus' },
    'est-ouest': { name: 'E et O mêlés de part et d’autre de 180°' },
    'latitude-90': { name: 'Une latitude au-delà de 90°' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre cahiers à trier, puis la lettre d’Anouk du début.',
    questions: [
      {
        key: K.grand,
        q: 'L’équateur est-il un grand cercle ?',
        right: 'oui',
        wrong: [
          ['non, c’est un parallèle', 'L’équateur est le seul parallèle qui a le centre de la sphère.'],
          ['seulement sur la Terre', 'Sur toute sphère, l’équateur a le centre et le rayon de la sphère.'],
        ],
      },
      {
        key: K.coord,
        q: 'La latitude du pôle Nord ?',
        right: '90° N',
        wrong: [
          ['0°', 'Une latitude de 0°, c’est l’équateur.'],
          ['180° N', 'Une latitude va de 0° à 90°.'],
        ],
      },
      {
        key: K.coord,
        q: 'Le point $(0^\\circ ; 0^\\circ)$ est sur…',
        right: 'l’équateur et le méridien de Greenwich',
        wrong: [
          ['Greenwich', 'Greenwich est à 51° N : pas sur l’équateur.'],
          ['le pôle Nord', 'Le pôle Nord est à 90° N.'],
        ],
      },
      {
        key: K.placer,
        q: 'Deux villes de même longitude sont sur le même…',
        right: 'méridien',
        wrong: [
          ['parallèle', 'Un parallèle réunit les points de même latitude.'],
          ['équateur', 'L’équateur est le parallèle 0° : une seule latitude.'],
        ],
      },
      {
        key: K.coord,
        q: 'Un point à 35° S est à combien de degrés du pôle Sud ?',
        right: '55°',
        wrong: [
          ['35°', 'Ce sont les degrés depuis l’équateur.'],
          ['125°', 'Du pôle à l’équateur, il n’y a que 90°.'],
        ],
      },
    ],
    // four notebooks: a great circle or a small one — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.grand,
        text: '📓 L’équateur : un cercle…',
        choices: [r('grand'), w('petit', 'L’équateur a le centre de la sphère.', 'petit-cercle')],
      },
      {
        key: K.grand,
        text: '📓 Le parallèle à 45° N : un cercle…',
        choices: [
          r('petit'),
          w('grand', 'Son centre est sur l’axe, au-dessus du centre de la sphère.', 'petit-cercle'),
        ],
      },
      {
        key: K.grand,
        text: '📓 Le méridien de Greenwich prolongé en cercle : un cercle…',
        choices: [r('grand'), w('petit', 'Un méridien passe par les deux pôles : son centre est celui de la sphère.')],
      },
      {
        key: K.grand,
        text: '📓 Le cercle où se pose un fil tendu entre deux punaises : un cercle…',
        choices: [
          r('grand'),
          w('petit', 'Le fil tendu suit le plus court chemin : un cercle de centre O.', 'parallele-court'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    fil: {
      hello: 'Voici le CDI. Mme Kervella a posé son globe muet : pas de pays, seulement des cercles tracés au feutre.',
      words: 'En haut, le pôle Nord ; au milieu, l’équateur. Les cercles parallèles à lui sont des parallèles.',
      tableau: 'Le cercle qui passe par les deux pôles, Mme Kervella l’appelle « le méridien du tableau ».',
      goalString: 'Le plus court chemin',
      goalHoops: 'Les deux cerceaux',
      pins: 'Mme Kervella : « Les lettres partent en avion. Le plus court chemin entre les deux punaises ? »',
      stringQ: 'Tends le fil : porte son bout de la punaise rouge à la punaise bleue.',
      stringHow: 'Glisse le bout du fil, ou clique dessus.',
      taut: 'Le fil est tendu. Il ne suit pas le parallèle : il monte vers le pôle.',
      measureQ: 'Touche le fil : le mètre ruban le mesure.',
      measureHow: 'Clique sur le fil.',
      measured: 'Le fil tendu mesure 17,9 cm.',
      ribbon: 'Anouk pose son ruban le long du parallèle, entre les mêmes punaises.',
      ribbonQ: 'Touche le ruban d’Anouk pour le mesurer.',
      ribbonHow: 'Clique sur le ruban orange.',
      ribboned: 'Le ruban mesure 20,9 cm : plus long que le fil.',
      bendQ: 'Tire le milieu du fil, si tu veux : peut-il être plus court ?',
      bendHow: 'Glisse la poignée au milieu du fil, puis lâche-la.',
      bendBtn: 'J’ai vu ✓',
      bent: (len) => `Plié, le fil mesure ${len} cm : plus long. Lâché, il se tend de nouveau.`,
      hoops: 'Sohan : « Prolongé, le fil fait un cercle du globe. Quels cercles sont aussi grands que lui ? »',
      hoopsQ: 'Pose un cerceau sur chaque cercle tracé, et sur le fil.',
      hoopsHow: 'Glisse un cerceau du crochet sur un cercle, ou clique dessus puis sur le cercle.',
      bigFit: 'Le grand cerceau colle au globe tout autour : il a le même centre que le globe.',
      bigOff: 'Le grand cerceau ne touche pas le globe sur ce cercle : il est plus grand que lui.',
      smallFit: 'Le petit cerceau colle : ce cercle est aussi petit que lui.',
      smallNo: 'Le petit cerceau ne passe pas : ce cercle est plus grand que lui. Il glisse jusqu’au parallèle à 60°.',
      already: 'Ce cercle a déjà son cerceau.',
      hoopsDone: 'Mme Kervella : « Équateur, méridiens, fil : le grand cerceau y colle, il a le centre du globe. »',
      hoopsDone2: 'Mme Kervella : « Les parallèles, eux, rapetissent vers le pôle Nord et vers le pôle Sud. »',
      dire1Q: 'Le grand cerceau colle à un cercle du globe quand…',
      named1: 'Oui : le même centre que le globe.',
      dire2Q: 'Pourquoi le fil tendu ne suit-il pas le parallèle ?',
      named2: 'Oui : le plus court chemin passe par un cercle de centre O.',
      predict: 'Mme Kervella trace d’autres cercles en orange. Annonce AVANT de poser le grand cerceau.',
      estimateQ: 'Le grand cerceau collera-t-il à ce cercle orange ?',
      estimate: [
        ['oui', 'oui'],
        ['non', 'non'],
      ],
      layQ: 'Pose le grand cerceau sur le cercle orange.',
      layHow: 'Glisse le grand cerceau sur le cercle orange, ou clique dessus.',
      predOk: 'Bien vu : le cerceau fait ce que tu avais annoncé.',
      predNoFit:
        'Tu avais dit non, et le grand cerceau colle : ce cercle a le centre du globe. Un autre cercle arrive.',
      predNoOff: 'Tu avais dit oui, et le grand cerceau reste à distance : ce cercle est plus petit. Un autre arrive.',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : le centre du cercle, c’est le centre du globe.',
      reverse: 'Mme Kervella : « Je veux un cercle où le grand cerceau colle, passant par la punaise rouge. »',
      turnQ: 'Fais tourner le grand cerceau autour de la punaise rouge, puis marque deux de ses positions.',
      turnHow: 'Glisse la poignée du cerceau à gauche ou à droite.',
      markBtn: 'Je marque ce cercle ✓',
      marked: 'Marqué : ce cercle passe par la punaise rouge et colle au globe.',
      infinite: 'Mme Kervella : « On pourrait continuer : une infinité de ces cercles passent par une punaise. »',
      bothQ: 'Tourne-le pour qu’il passe aussi par la punaise bleue.',
      bothHow: 'Glisse la poignée jusqu’à la punaise bleue.',
      both: 'Une seule position passe par les deux punaises : celle du fil tendu.',
      trap: 'Sohan : « Ces deux punaises sont sur le même parallèle : le chemin le plus court suit le parallèle. »',
      trapEstimateQ: 'Sohan a-t-il raison ?',
      trapEstimate: [
        ['oui', 'oui'],
        ['non', 'non'],
      ],
      trapStringQ: 'Vérifie : tends de nouveau le fil entre les deux punaises.',
      trapSay:
        'Le fil quitte le parallèle. Le parallèle n’a pas le centre du globe : ce n’est pas le plus court chemin.',
      basile: 'Basile : « Un cercle qui fait le tour du globe est aussi grand que lui, même le parallèle à 60° N. »',
      basileQ: 'Où Basile se trompe-t-il ?',
      basileOk: 'Oui : son centre est sur l’axe, plus haut que le centre du globe.',
      basileHoopQ: 'Montre-le à Basile : pose le petit cerceau sur son parallèle.',
      basileHoopHow: 'Glisse le petit cerceau sur le parallèle à 60° N.',
      basileDone: 'Le petit cerceau colle : le parallèle à 60° N est plus petit que le globe.',
      copy: 'Dernière étape du CDI : le globe de Mme Kervella, comme au brevet.',
    },
    laiton: {
      hello: 'Voici la salle des cartes. M. Dufresne y garde un vieux globe dans son méridien de laiton.',
      round: 'Pour l’expo, on arrondit chaque nombre au degré.',
      goalCayenne: 'Cayenne',
      goalThree: 'Trois fiches',
      cayenne: 'M. Dufresne : « Chaque ville a deux nombres. Amène Cayenne sous le méridien de laiton. »',
      turnQ: (name) => `Tourne le globe jusqu’à ce que ${name} soit sous l’anneau de laiton.`,
      turnHow: 'Glisse le globe à gauche ou à droite.',
      under: 'La ville est sous l’anneau. Lis l’anneau depuis l’équateur, et l’équateur sous l’anneau.',
      cardQ: (name) => `La fiche de ${name}`,
      cardHow: 'Tape les deux nombres, puis choisis N ou S, E ou O. La loupe se glisse le long de l’anneau.',
      latField: 'nombre lu sur l’anneau',
      lonField: 'nombre lu sur l’équateur',
      cardGo: 'Remplir la fiche ✓',
      chipsFirst: 'Choisis N ou S, puis E ou O.',
      ruleLat: 'L’anneau est gradué de 0 à 90.',
      ruleLon: 'L’équateur est gradué de 0 à 180.',
      poleNo: (v) => `${v} sur l’anneau, en partant de l’équateur : ta perle ne s’arrête pas sur la ville.`,
      nsNo: (chip, name) =>
        `${chip} : le point serait ${chip === 'N' ? 'au-dessus' : 'en dessous'} de l’équateur ; ${name} est de l’autre côté.`,
      eoNo: (chip, name) =>
        `${chip} : le point serait à ${chip === 'E' ? 'l’est' : 'l’ouest'} de Greenwich ; ${name} est de l’autre côté.`,
      swapNo: (pt, name) => `Tes deux nombres placent le point en ${pt} : loin de ${name}.`,
      otherNo: (pt, name) => `Tes nombres placent le point en ${pt} : ce n’est pas ${name}.`,
      cardOk: 'Fiche remplie : les deux nombres et leurs deux lettres.',
      three: 'Anouk : « Et Kinshasa, Saint-Pierre, Pondichéry ? »',
      ringNamed: 'M. Dufresne : « Le nombre de l’anneau part toujours de l’équateur : 0 à l’équateur, 90 au pôle. »',
      eqNamed: 'M. Dufresne : « Celui de l’équateur part du méridien de Greenwich, est ou ouest, jusqu’à 180. »',
      dire1Q: 'Le nombre lu sur l’anneau dit…',
      named1: 'Oui : des degrés depuis l’équateur, au nord ou au sud.',
      dire2Q: 'Pourquoi faut-il écrire N ou S, et E ou O ?',
      named2: 'Oui : un nombre seul ne dit pas de quel côté.',
      predict: 'M. Dufresne cache le nom de quatre villes sous un onglet. Annonce AVANT de lire.',
      estimateQ: 'Au nord ou au sud de l’équateur ? À l’est ou à l’ouest de Greenwich ?',
      estimate: [
        ['ne', 'nord et est'],
        ['no', 'nord et ouest'],
        ['se', 'sud et est'],
        ['so', 'sud et ouest'],
      ],
      predCardQ: 'La fiche de la ville cachée',
      predOk: 'L’onglet se lève : tes deux nombres tombent sur la ville.',
      predNo: (pt) => `Tes nombres tombent en ${pt}, pas sur le point. Une autre ville cachée arrive.`,
      whyQ: 'Pourquoi tes deux nombres tombent-ils juste ?',
      whyOk: 'Oui : l’anneau depuis l’équateur, l’équateur depuis Greenwich.',
      reverse: 'M. Dufresne : « Amène 15° E de l’équateur sous le laiton. Quelle ville de nos fiches est là ? »',
      reverseQ: 'Tourne le globe : le laiton doit couper l’équateur à 15° E.',
      reverseHow: 'Glisse le globe, puis appuie sur « C’est réglé ».',
      setBtn: 'C’est réglé ✓',
      reverseNo: (v) => `Le laiton coupe l’équateur à ${v} : aucune ville de nos fiches n’est dessous.`,
      reverseOk: 'Kinshasa est sous le laiton : le méridien 15° E.',
      trap: 'Sohan : « Le point (0° ; 0°), c’est Greenwich, l’origine ! »',
      trapEstimateQ: 'Sohan a-t-il raison ?',
      trapEstimate: [
        ['oui', 'oui'],
        ['non', 'non'],
      ],
      trapTurnQ: 'Vérifie : tourne le globe jusqu’au méridien 0, la perle descend à 0 sur l’anneau.',
      trapSay:
        'Le point (0° ; 0°) est sur l’équateur, en mer au large de l’Afrique. Greenwich est 51 graduations plus haut.',
      trapOk: 'Greenwich est sur le méridien 0, pas sur l’équateur.',
      basile: 'Basile écrit : « Kinshasa : (15° S ; 4° E). »',
      basileQ: 'Qu’a fait Basile ?',
      basileOk: 'Oui : il a échangé l’anneau et l’équateur.',
      fixQ: 'Corrige la fiche de Kinshasa.',
      fixOk: 'La fiche de Kinshasa est juste : (4° S ; 15° E).',
      copy: 'Dernière étape de la médiathèque : le point M, comme au brevet.',
    },
    expo: {
      hello: 'Voici le hall de l’expo. Le grand globe gonflable pend dans son cadre : une arche et un anneau.',
      frame: 'L’arche tourne sur l’anneau du sol, gradué depuis Greenwich. L’anneau glisse sur l’arche.',
      goalNoumea: 'Nouméa',
      goalThree: 'Trois lettres',
      noumea: 'La première lettre : « Je suis à 22° S et 166° E. »',
      either: 'M. Dufresne : « Le méridien d’abord, ou le parallèle d’abord : ça ne change rien. »',
      pinQ: (letter) => `La lettre dit : « Je suis à ${letter}. »`,
      pinHow: 'Glisse l’arche et l’anneau, ou tape la latitude et la longitude, puis épingle.',
      latField: 'latitude',
      lonField: 'longitude',
      pinGo: 'Épingler 📍',
      chipsFirst: 'Choisis N ou S, puis E ou O.',
      ruleLat: 'Un parallèle va de 0 à 90.',
      ruleLon: 'Une longitude va de 0 à 180.',
      nsNo: (chip) =>
        `Ton épingle est ${chip === 'N' ? 'au nord' : 'au sud'} de l’équateur ; la lettre dit ${chip === 'N' ? 'S' : 'N'}.`,
      eoNo: (chip) =>
        `Ton arche est à ${chip === 'E' ? 'l’est' : 'l’ouest'} du méridien 0 ; la lettre dit ${chip === 'E' ? 'O' : 'E'}.`,
      otherNo: (pt) => `Ton épingle est en ${pt} : ce n’est pas le point de la lettre.`,
      pinOk: (name) => `${name} ! La photo se pose sur l’épingle.`,
      three: 'Trois autres lettres arrivent : Papeete, Dakar, Québec.',
      neighbours: 'Anouk : « Nouméa et Papeete sont voisines, et pourtant l’une est à l’est, l’autre à l’ouest. »',
      dire1Q: 'Pour épingler un point dont on connaît les coordonnées…',
      named1: 'Oui : le parallèle et le méridien se croisent au point.',
      dire2Q: 'Saint-Pierre et Québec ont la même latitude, 47° N. Que partagent-elles ?',
      named2: 'Oui : le même parallèle.',
      predict: 'Trois lettres sans signature. Annonce AVANT d’épingler.',
      estimateQ: 'Dans quel quart du globe ?',
      estimate: [
        ['ne', 'nord-est'],
        ['no', 'nord-ouest'],
        ['se', 'sud-est'],
        ['so', 'sud-ouest'],
      ],
      predOk: (name) => `Bien vu : c’est ${name}. La photo se pose sur ton épingle.`,
      predNo: (pt) => `Ton épingle est en ${pt} : la ville de la lettre n’y est pas. Une autre lettre arrive.`,
      whyQ: 'Pourquoi ton épingle tombe-t-elle juste ?',
      whyOk: 'Oui : un parallèle et un méridien se croisent en un seul point.',
      ship: 'Anouk : « Le bateau-école d’une amie est sur le parallèle de Québec et le méridien de Dakar. »',
      shipQ: 'Épingle le bateau-école.',
      shipNo: (pt) => `Ton épingle est en ${pt} : ce n’est pas le parallèle de Québec et le méridien de Dakar.`,
      shipOk: 'Le bateau-école est en plein Atlantique : (47° N ; 17° O).',
      trap: 'Sohan : « Un point à 166° E et un autre à 166° O, même parallèle : ils sont aux deux bouts du globe. »',
      trapEstimateQ: 'Sohan a-t-il raison ?',
      trapEstimate: [
        ['oui', 'oui'],
        ['non', 'non'],
      ],
      trapPinQ: 'Vérifie : épingle le point (22° S ; 166° O), sur le parallèle de Nouméa.',
      trapSay:
        'Les deux épingles ne sont qu’à 28 degrés l’une de l’autre : les longitudes E et O se rejoignent à 180°.',
      basile: 'Basile : « Nouméa à 166°, Papeete à 150° : 166 moins 150, seulement 16 degrés entre elles. »',
      basileQ: 'Qu’a fait Basile ?',
      basileOk: 'Oui : l’une est à l’est, l’autre à l’ouest.',
      swing: 'L’arche va de Nouméa à Papeete : 14 degrés jusqu’à 180, puis 30 de l’autre côté. 44 en tout.',
      copy: 'Dernière étape de l’expo : la balise météo, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
/** Exported for the places and the test: a pair written as a sentence. */
export const pairText = pair;
