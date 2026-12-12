/**
 * « La maquette du parc » — the STORY of `representations-des-solides` in its flat world `park-model` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_REPRESENTATIONS_DES_SOLIDES.md.
 * The town builds a small park on the empty lot beside the collège: a play tunnel, a tipi, a rope pyramid, a shelter
 * (« l’abri »), a dome, foam blocks. Mme Roussel, the town's architect, asked the 3e class for a cardboard MODEL at 1/50
 * and a POSTER of the modules in perspective. Zéro helps, on foot; M. Caron (technology), Lila and Noham (3e), Arthur
 * (whose mistakes are discussed). One key a place (`yard.js › K`):
 *   1 « Les blocs du parc »       (P1, vues) foam cubes stacked on the site's grid, a phone on a stick that sees the
 *                                  face, top, left views; two views that fit 15 murets; the coupe sheets;
 *   2 « La table de découpe »     (P2, patron) the abri's net folded, the pyramid's missing face hung, the tipi and the
 *                                  tunnel rolled; nets that close or bump;
 *   3 « L’affiche de la mairie »  (P3, cavaliere) receding edges pulled at 45° and half their length, hidden edges
 *                                  dashed — the abri's left roof turns its back.
 * The opening question — the cabane's front and top views: which solid? — is proved at the end as a brevet copy (a
 * prism with a pentagonal base, 7 faces, 4 m → 8 cm → 4 cm). Every number is computed again by `story.test.js` with
 * its own oracle. Rules: a wrong answer is told by HIS value, never followed by the right one; no clock; choices dealt
 * anew. French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** The three keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { vues: 'vues', patron: 'patron', cavaliere: 'cavaliere' };

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/(\d) (?=\d{3}(?!\d))/g, '$1 ')
            .replace(/ ([?!;])/g, '\u202f$1')
            .replace(/ :/g, '\u00a0:')
            .replace(/« /g, '«\u00a0')
            .replace(/ »/g, '\u00a0»'),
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
/** HIS number as a sentence writes it (a comma, thousands apart, a minus sign « − »). */
const his = (v) => {
  const t = Math.round(v * 100) / 100;
  const [i, d] = String(Math.abs(t)).split('.');
  return `${t < 0 ? '−' : ''}${i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}${d ? `,${d}` : ''}`;
};
const ordinal = (c) => ['première', 'deuxième', 'troisième'][c] ?? `${c + 1}e`;

// ── the numbers of the story, re-computed by `story.test.js` ──
/** The model's scale: 1 m on the site is 2 cm on the model (1/50). */
export const SCALE = 50;
/** The opening question: the cabane's front view (a house 3 m wide, walls 2 m, ridge 4 m) and its top view (3 m × 4 m). */
export const HOOK = { w: 3, wall: 2, top: 4, depth: 4 };
const HOOK_SAYS = `Sur le plan du parc, l’architecte a dessiné la cabane de deux côtés. De face : une maison de ${HOOK.w} m de large, aux murs de ${HOOK.wall} m, au faîte à ${HOOK.top} m. De dessus : un rectangle de ${HOOK.w} m sur ${HOOK.depth} m, coupé par une ligne au milieu.`;
/** Place 1: the stacks of 1 m foam cubes — `rows[r][c]`, row 0 in front, file 0 on the left. */
export const BLOCS_SET = {
  stair: { face: [1, 2, 3] },
  muret: {
    face: [2, 3, 1],
    top: [
      [1, 1, 1],
      [1, 1, 0],
    ],
    least: 8,
    most: 11,
    builds: 15,
    noham: [
      [2, 3, 1],
      [2, 3, 0],
    ],
  },
  coupes: ['abri', 'tunnel', 'dome'],
  modules: ['tunnel', 'tipi', 'pyramide', 'abri', 'dome'],
  predict: [
    {
      id: 'l',
      rows: [
        [1, 1, 0],
        [2, 0, 0],
      ],
      wrong: [
        [1, 2],
        [1, 1],
      ],
    },
    {
      id: 'marche',
      rows: [
        [2, 2, 0],
        [1, 1, 0],
      ],
      wrong: [
        [2, 1],
        [2, 2],
      ],
    },
    {
      id: 'colonne',
      rows: [
        [3, 0, 0],
        [1, 0, 0],
      ],
      wrong: [
        [3, 1],
        [3, 3],
      ],
    },
    {
      id: 'dalle',
      rows: [
        [1, 1, 0],
        [2, 1, 0],
      ],
      wrong: [
        [1, 2],
        [2, 2],
      ],
    },
  ],
  reverse: {
    rows: [
      [1, 0, 2],
      [3, 1, 1],
    ],
  },
  arthur: {
    rows: [
      [1, 1, 1],
      [1, 1, 0],
    ],
  },
};
/** Place 2: the model at 1/50 — the abri (gable 6-5-5, height 4, length 13), the pyramid (10, 11, apothem √146), tipi, tunnel. */
export const PATRONS_SET = {
  abri: { b: 6, s: 5, h: 4, L: 13, faces: 5, arthur: 4 },
  pyr: { c: 10, h: 11, a: Math.hypot(5, 11), missing: 'W' },
  tipi: { r: 2, g: 5, angle: 144 },
  tunnel: { r: 1.5, L: 6, round: 9.42 },
  predict: [
    {
      id: 'croix',
      cells: [
        [1, 0],
        [0, 1],
        [1, 1],
        [2, 1],
        [3, 1],
        [1, 2],
      ],
    },
    {
      id: 'bande',
      cells: [
        [0, 0],
        [1, 0],
        [2, 0],
        [3, 0],
        [1, 1],
        [2, 1],
      ],
    },
    {
      id: 'te',
      cells: [
        [0, 0],
        [1, 0],
        [2, 0],
        [1, 1],
        [1, 2],
        [1, 3],
      ],
    },
    { id: 'pyramide', sides: ['S', 'E', 'N'], hung: [['E', 1]] },
  ],
  noham: [5, 5, 4],
  flat: { w: 16, l: 21, sheet: [21, 29.7] },
};
/** Place 3: the poster, cavalier 45°, k = 0,5 — the estrade 6 × 2 × 4, the abri, the pyramid; the predictions. */
export const AFFICHE_SET = {
  k: 0.5,
  angle: 45,
  estrade: { w: 6, h: 2, d: 4, hidden: 3 },
  abri: { b: 6, h: 4, L: 13, drawn: 6.5 },
  pyr: { c: 10, h: 11 },
  predict: [
    { id: 'banc', name: 'le banc', w: 8, h: 1, d: 3 },
    { id: 'cube', name: 'le cube de mousse', w: 4, h: 4, d: 4 },
    { id: 'jardiniere', name: 'la jardinière', w: 7, h: 2, d: 5 },
  ],
  reverse: { drawn: 3.5, real: 7 },
  box: { w: 6, h: 2, d: 4 },
};

const STORY0 = {
  title: 'La maquette du parc',
  subtitle: 'Les blocs, les patrons, l’affiche',
  lead: '🏗️ La maquette du parc',
  hello:
    'La ville construit un petit parc à côté du collège. L’architecte demande à la classe une maquette au cinquantième et une affiche en perspective !',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `${HOOK_SAYS} Quel solide l’architecte a-t-elle dessiné ?`,
    // Zéro's card holds four lines at most: the plan is on the screen, he says only the question
    say: 'L’architecte a dessiné la cabane de face et de dessus. Quel solide a-t-elle dessiné ?',
    answers: [
      ['prisme', 'un prisme droit à base pentagonale'],
      ['pyramide', 'une pyramide'],
      ['toit', 'un pavé surmonté d’une pyramide'],
    ],
    after: 'Réponse notée. On la prouvera à la fin, sur l’affiche. En route pour le terrain !',
    right: 'prisme',
    key: K.vues,
    proved: 'Deux pentagones et cinq rectangles : un prisme droit à base pentagonale',
    closeSay: 'Dernière étape : la cabane du début, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: `${HOOK_SAYS} 1) Quelle est la nature de la cabane ? 2) Combien a-t-elle de faces ? 3) Sur la maquette au 1/${SCALE}, dessinée en perspective cavalière (45°, coefficient 0,5), quelle longueur pour ses fuyantes ?`,
      lines: [
        'C’est un [[prisme droit à base pentagonale|pavé surmonté d’une pyramide|pyramide]].',
        'Elle a 2 pentagones et [[5]] rectangles : [[7]] faces.',
        'Ses 4 m font [[8]] cm sur la maquette : ses fuyantes mesurent [[4]] cm.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. No lesson built: names only ──
  check: {
    title: 'Le check-up',
    intro: 'Avant le terrain, un check-up : solides, échelle, patrons.',
    topics: {
      solides: { name: 'Les solides (6e)' },
      echelles: { name: 'Échelles' },
      patrons: { name: 'Patrons (5e)' },
      pyramides: { name: 'Pyramides et cônes (4e)' },
    },
    questions: [
      {
        topic: 'solides',
        q: 'Un cube a combien d’arêtes ?',
        right: '12',
        wrong: [
          ['6', '6, ce sont ses faces.'],
          ['8', '8, ce sont ses sommets.'],
        ],
      },
      {
        topic: 'solides',
        q: 'Un pavé droit a des faces…',
        right: 'rectangulaires',
        wrong: [
          ['triangulaires', 'Un pavé n’a pas de pointe.'],
          ['rondes', 'Ses faces sont planes.'],
        ],
      },
      {
        topic: 'echelles',
        q: 'À l’échelle 1/50, un mur de 3 m mesure sur la maquette…',
        right: '6 cm',
        wrong: [
          ['150 cm', 'On a multiplié au lieu de diviser.'],
          ['0,6 cm', '3 m, c’est 300 cm, pas 30.'],
        ],
      },
      {
        topic: 'patrons',
        q: 'Le patron d’un cube a combien de faces ?',
        right: '6',
        wrong: [
          ['4', 'Il manquerait le dessus et le dessous.'],
          ['8', 'Un cube a 6 faces, pas 8.'],
        ],
      },
      {
        topic: 'pyramides',
        q: 'Une pyramide à base carrée a combien de faces ?',
        right: '5',
        wrong: [
          ['4', 'Tu as oublié la base.'],
          ['6', 'C’est un cube qui en a 6.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'blocs',
      name: 'Les blocs du parc',
      icon: '🧱',
      key: K.vues,
      module: 1,
      set: {
        ...BLOCS_SET,
        dire1: [
          r('les cases où il y a au moins un bloc'),
          w(
            'la hauteur de chaque colonne',
            'De dessus, une colonne de 3 et une colonne de 1 se voient pareil : un carré.',
            'dessus-face',
          ),
          w('les blocs de devant seulement', 'De dessus, on voit aussi la rangée du fond.', 'cache'),
        ],
        dire2: [
          r('Des blocs peuvent être cachés derrière d’autres : ni la face ni le dessus ne les montrent'),
          w('L’un des deux s’est trompé', 'Les deux feuilles restent vertes sur les deux murets.', 'cache'),
          w('La vue de dessus est mal dessinée', 'Elle colle aux deux murets.', 'cache'),
        ],
        why: [
          r('De gauche, la rangée du fond est à gauche et celle de devant à droite'),
          w('C’est la vue de face retournée', 'La vue de face montre les files, pas les rangées.', 'dessus-face'),
          w(
            'On compte les blocs de chaque rangée',
            'Une vue montre la plus haute colonne, pas le nombre de blocs.',
            'cache',
          ),
        ],
        trapList: [
          r('Non : de dessus, le tipi est un disque et la pyramide un carré'),
          w(
            'Oui : même vue de face, même solide',
            'Une seule vue ne dit pas tout : regarde-les d’un autre côté.',
            'cache',
          ),
          w(
            'Oui : ce sont deux pyramides',
            'La base d’une pyramide a des côtés droits : regarde la base du tipi.',
            'cache',
          ),
        ],
        arthurList: [
          r('La hauteur : de face, ses colonnes font 1-1-1'),
          w('Il a oublié une rangée', 'Ses deux rangées sont là : sa vue de dessus colle.', 'cache'),
          w('Rien', 'Le téléphone, de face, montre 1-1-1.', 'dessus-face'),
        ],
        copy: {
          ask: 'L’architecte donne la vue de face d’un muret de blocs de 1 m (des colonnes de 2, 3 et 1 carrés) et sa vue de dessus (deux rangées de 3 et 2 cases). 1) Combien de blocs au moins ? 2) Au plus ? 3) Les deux vues suffisent-elles à connaître le muret ?',
          lines: [
            'Au moins [[8]] blocs : une colonne par case du dessus, une seule colonne haute par file.',
            'Au plus [[11]] blocs : chaque colonne aussi haute que sa file.',
            'Non : [[plusieurs|un seul]] murets ont ces deux vues.',
          ],
        },
      },
    },
    {
      id: 'patrons',
      name: 'La table de découpe',
      icon: '✂️',
      key: K.patron,
      module: 2,
      set: {
        ...PATRONS_SET,
        dire1: [
          r('on peut le plier en ce solide sans que deux faces se recouvrent'),
          w(
            'il a le bon nombre de faces',
            'Un carton de six carrés peut se recouvrir sans fermer le cube.',
            'recouvrement',
          ),
          w('toutes ses faces sont des carrés', 'L’abri se plie avec des rectangles et des triangles.'),
        ],
        dire2: [
          r('Ses côtés en biais mesurent environ 13,1 cm : ils ne se recollent qu’à un côté de même longueur'),
          w(
            'Un triangle ne se colle jamais à un carré',
            'Les trois autres triangles sont collés au carré.',
            'longueur',
          ),
          w('Il faut le retourner', 'Retourné, son côté en biais mesure toujours 13,1 cm.', 'longueur'),
        ],
        whyYes: [
          r('Chaque face vient à sa place, sans en recouvrir une autre'),
          w('Il a six faces', 'Un carton de six faces peut aussi se recouvrir.', 'recouvrement'),
          w('Ses faces sont en ligne', 'Ce carton n’est pas une seule ligne de faces.'),
        ],
        whyNo: [
          r('Deux faces arrivent au même endroit, et une place reste vide'),
          w('Il a trop de faces', 'Il a autant de faces que le solide.', 'recouvrement'),
          w('Une face est trop petite', 'Toutes ses faces ont la bonne taille.', 'longueur'),
        ],
        trapList: [
          r('Non : la face d’un cône se déroule en morceau de disque'),
          w('Oui, si on serre bien', 'Le bord du triangle est droit : il ne suit pas le rond de la base.', 'longueur'),
          w('Oui : un tipi a des côtés de 5 cm', 'La génératrice fait 5 cm, mais le bas du tipi est un cercle.'),
        ],
        arthurList: [
          r('Il a pris la hauteur du pignon, 4 cm, au lieu du côté en pente, 5 cm'),
          w('Il a pris la mauvaise longueur, 13', '13, c’est bien la longueur de l’abri.', 'longueur'),
          w('Ses pignons sont trop grands', 'Ses pignons 6-5-5 sont ceux de l’abri.', 'longueur'),
        ],
        copy: {
          ask: 'La maquette de l’abri est un prisme droit de longueur 13 cm dont la base est un triangle isocèle de côtés 6 cm, 5 cm et 5 cm (hauteur 4 cm). 1) Combien de faces a son patron ? 2) Quelles sont les dimensions des toits ? 3) Le patron tient-il sur une feuille de 21 cm sur 29,7 cm ?',
          lines: [
            'Le patron a [[5]] faces : [[3]] rectangles et 2 triangles.',
            'Chaque toit est un rectangle de [[13]] cm sur [[5]] cm.',
            'Le patron mesure 16 cm sur [[21]] cm : il [[tient|ne tient pas]] sur la feuille.',
          ],
        },
      },
    },
    {
      id: 'affiche',
      name: 'L’affiche en mairie',
      icon: '📐',
      key: K.cavaliere,
      module: 3,
      set: {
        ...AFFICHE_SET,
        dire1: [
          r('en biais à 45°, de la moitié de sa longueur'),
          w('de sa vraie longueur', 'Ton estrade paraîtrait deux fois trop profonde.', 'pleine-longueur'),
          w('verticale', 'Une fuyante verticale se confondrait avec une hauteur.'),
        ],
        dire2: [
          r('Pour les arêtes cachées par le solide : on sait qu’elles sont là'),
          w(
            'Pour les arêtes plus courtes',
            'L’arête cachée du fond de l’estrade mesure 6 cm, comme celle de devant.',
            'pointilles',
          ),
          w('Pour les fuyantes', 'Deux fuyantes de l’estrade sont vues, en trait plein.', 'pointilles'),
        ],
        why: [
          r('La fuyante est la moitié de la profondeur, tracée à 45°'),
          w('On recopie la profondeur', 'Sur l’affiche, la profondeur est réduite de moitié.', 'pleine-longueur'),
          w('On prend la largeur', 'La fuyante part vers le fond : c’est la profondeur.', 'pleine-longueur'),
        ],
        trapList: [
          r('Non : seule la face de devant garde ses angles droits'),
          w('Oui : un carré reste un carré', 'Sur le dessin, la face de dessus est penchée.', 'angle-droit'),
          w('Oui, si on trace bien', 'Une fuyante part à 45° : l’angle n’est plus droit.', 'angle-droit'),
        ],
        arthurList: [
          r('Il n’a pas divisé par deux la longueur qui part vers le fond'),
          w('Il n’a pas mis 45°', 'Ses fuyantes sont bien à 45°.', 'pleine-longueur'),
          w(
            'Il a dessiné le pignon trop grand',
            'Son pignon, de côtés 6, 5 et 5 cm, est en vraie grandeur.',
            'pleine-longueur',
          ),
        ],
        copy: {
          ask: 'On dessine en perspective cavalière (angle 45°, coefficient 0,5) un pavé droit de 6 cm de large, 2 cm de haut et 4 cm de profondeur, la face de 6 cm sur 2 cm en vraie grandeur. 1) Quelle longueur pour les fuyantes ? 2) Combien d’arêtes sont cachées ? 3) Les angles de la face de dessus sont-ils droits sur le dessin ?',
          lines: [
            'Les fuyantes mesurent $4 \\times 0{,}5 =$ [[2]] cm.',
            '[[3]] arêtes sont cachées : on les dessine en [[pointillés|trait plein]].',
            'Non : sur le dessin, la face de dessus a des angles de [[45]]° et 135°.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.vues]: {
      icon: '👁️',
      title: 'Les vues d’un solide',
      idea: 'Une vue est le dessin à plat de ce qu’on voit d’un solide depuis un côté : de face, de dessus, de gauche. Une coupe montre la face obtenue en le coupant. Deux vues ne suffisent pas toujours.',
      formula: '\\text{face} \\cdot \\text{dessus} \\cdot \\text{gauche} \\cdot \\text{coupe}',
      method: [
        'Je me place du côté demandé.',
        'Je dessine la plus haute colonne de chaque file.',
        'Je compare avec les autres vues.',
      ],
      trap: 'Une vue de dessus ne montre aucune hauteur, et deux vues peuvent aller à plusieurs solides : le muret 2-3-1 compte de 8 à 11 blocs.',
      exam: {
        ask: 'Vue de face : colonnes 2, 3, 1. Vue de dessus : deux rangées de 3 et 2 cases. Combien de blocs au moins ?',
        answer: ['Une colonne haute par file, les autres cases à 1 bloc.', '$3 + 4 + 1 = 8$ blocs au moins.'],
      },
      short: 'ce qu’on voit d’un côté',
      lab: { kind: 'vues', first: 0 },
    },
    [K.patron]: {
      icon: '✂️',
      title: 'Le patron d’un solide',
      idea: 'Un patron est un morceau de carton plat qui, plié, donne le solide sans que deux faces se recouvrent. Deux arêtes recollées ont la même longueur. Un solide a souvent plusieurs patrons.',
      formula: '\\text{arêtes recollées : même longueur}',
      method: [
        'Je compte les faces et leurs formes.',
        'Je colle chaque face par une arête de même longueur.',
        'Je plie en pensée : aucune face ne se recouvre.',
      ],
      trap: 'Deux faces qui se recouvrent une fois pliées. Et la face d’un cône se déroule en secteur de disque, pas en triangle.',
      exam: {
        ask: 'L’abri : un prisme de 13 cm, son pignon 6-5-5. Les toits de son patron ?',
        answer: ['Deux rectangles de 13 cm sur 5 cm,', 'le côté en pente du pignon, pas sa hauteur.'],
      },
      short: 'le carton qui se plie',
      lab: { kind: 'patron', first: 0 },
    },
    [K.cavaliere]: {
      icon: '📐',
      title: 'La perspective cavalière',
      idea: 'La face de devant est dessinée en vraie grandeur. Les fuyantes partent en biais, souvent à 45°, réduites, souvent de moitié. Les arêtes parallèles restent parallèles, les cachées sont en pointillés.',
      formula: '\\text{fuyante} = 0{,}5 \\times \\text{profondeur}, \\text{ à } 45^\\circ',
      method: [
        'Je dessine la face de devant en vraie grandeur.',
        'Je trace les fuyantes à 45°, multipliées par 0,5.',
        'Je ferme la face du fond, puis je mets les cachées en pointillés.',
      ],
      trap: 'Garder la profondeur entière, ou dessiner droits les angles d’une face qui part vers le fond.',
      exam: {
        ask: 'Un pavé de 4 cm de profondeur, en cavalière à 45°, coefficient 0,5 : ses fuyantes ?',
        answer: ['$4 \\times 0{,}5 = 2$ cm,', 'tracées à 45°.'],
      },
      short: 'la face de devant, puis les fuyantes',
      lab: { kind: 'cavaliere', first: 0 },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    'dessus-face': { name: 'Une vue de dessus prise pour des hauteurs' },
    cache: { name: 'Les blocs cachés oubliés' },
    recouvrement: { name: 'Un patron dont deux faces se recouvrent' },
    longueur: { name: 'Deux arêtes recollées de longueurs différentes' },
    'pleine-longueur': { name: 'Une fuyante gardée en vraie longueur' },
    'angle-droit': { name: 'Un angle droit dessiné droit sur une face fuyante' },
    pointilles: { name: 'Une arête vue en pointillés, ou une cachée en trait plein' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre cartons à trier, puis la cabane du début.',
    questions: [
      {
        key: K.cavaliere,
        q: 'À 45°, coefficient 0,5, une profondeur de 7 cm se dessine…',
        right: '3,5 cm',
        wrong: [
          ['7 cm', 'C’est la vraie longueur : la fuyante est réduite.'],
          ['14 cm', 'On a multiplié par 2 au lieu de prendre la moitié.'],
        ],
      },
      {
        key: K.vues,
        q: 'La vue de dessus d’un cylindre debout est…',
        right: 'un disque',
        wrong: [
          ['un rectangle', 'Un rectangle, c’est sa vue de face.'],
          ['un ovale', 'De dessus, on voit le disque en vraie grandeur.'],
        ],
      },
      {
        key: K.patron,
        q: 'Un cône de rayon 3 cm et de génératrice 8 cm : l’angle de son secteur ?',
        right: '135°',
        wrong: [
          ['3°', 'Le secteur est la part $\\frac{3}{8}$ d’un tour de 360°.'],
          ['8°', 'Le secteur est la part $\\frac{3}{8}$ d’un tour de 360°.'],
        ],
      },
      {
        key: K.cavaliere,
        q: 'Une arête cachée se dessine…',
        right: 'en pointillés',
        wrong: [
          ['en rouge', 'Une couleur ne dit pas qu’elle est cachée.'],
          ['pas du tout', 'On sait qu’elle est là : on la montre.'],
        ],
      },
      {
        key: K.patron,
        q: 'Deux arêtes recollées d’un patron ont…',
        right: 'la même longueur',
        wrong: [
          ['la même direction', 'À plat, elles partent souvent dans deux directions.'],
          ['un angle droit', 'Elles se recollent bout à bout, sans angle.'],
        ],
      },
    ],
    // four cartons: a net of the cube or not — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.patron,
        text: '📦 Six carrés en croix : une ligne de quatre, un carré au-dessus et un au-dessous du deuxième. C’est…',
        choices: [
          r('un patron du cube'),
          w('pas un patron', 'Plie-le : chaque carré trouve sa face, aucun ne se recouvre.', 'recouvrement'),
        ],
      },
      {
        key: K.patron,
        text: '📦 Six carrés en T : une ligne de trois, et trois carrés sous celui du milieu. C’est…',
        choices: [
          r('un patron du cube'),
          w('pas un patron', 'Plie-le : la ligne de trois fait le haut et deux côtés, le reste ferme.', 'recouvrement'),
        ],
      },
      {
        key: K.patron,
        text: '📦 Une ligne de quatre carrés, et deux carrés côte à côte sous le deuxième et le troisième. C’est…',
        choices: [
          r('pas un patron'),
          w('un patron du cube', 'Plié, les deux carrés du bas tombent au même endroit.', 'recouvrement'),
        ],
      },
      {
        key: K.patron,
        text: '📦 Un rectangle de deux rangées de trois carrés. C’est…',
        choices: [
          r('pas un patron'),
          w('un patron du cube', 'Quatre carrés en carré ne se plient pas : ils restent à plat.', 'recouvrement'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    blocs: {
      hello: 'Voici le terrain du futur parc. Une grille de cases d’un mètre est peinte sur le gravier.',
      goalStair: 'L’escalier',
      goalMuret: 'Le muret',
      goalCoupe: 'Les coupes',
      stair: 'Mme Roussel : « Ma première feuille : la vue de face d’un escalier de blocs. »',
      stairQ: 'Empile les blocs pour que le téléphone, de face, voie le dessin de la feuille.',
      carryHow: 'Glisse un bloc de la palette sur une case ou sur un bloc. Clique un bloc du haut pour le rendre.',
      stairOk: 'Le téléphone voit le dessin de la feuille : épingle verte !',
      muret: 'Deux feuilles pour le muret : sa vue de face et sa vue de dessus.',
      lila: 'Lila : « Avec deux vues, on sait combien de blocs il faut ? »',
      muretQ: 'Construis un muret qui colle aux deux feuilles. Change la vue du téléphone quand tu veux.',
      phoneHow: 'Glisse le téléphone vers une borne, ou touche une borne.',
      muretOk: (n) => `Les deux feuilles sont vertes. Ton muret : ${n} blocs.`,
      noham: 'Noham construit le sien : 11 blocs, et les deux mêmes feuilles vertes !',
      leastQ: 'Le moins de blocs possible ? Enlève des blocs tant que les deux feuilles restent vertes.',
      leastBtn: 'C’est le moins ✓',
      leastNo: 'Un bloc peut encore partir sans qu’une feuille rougisse.',
      leastOk: 'Huit blocs : une colonne par case, une seule colonne haute par file.',
      mostQ: 'Le plus ? Ajoute des blocs tant que les deux feuilles restent vertes.',
      mostBtn: 'C’est le plus ✓',
      mostNo: 'Un bloc peut encore venir sans qu’une feuille rougisse.',
      mostOk: 'Onze blocs : chaque colonne aussi haute que sa file.',
      red: 'Une feuille est rouge : ce muret ne colle plus à son dessin.',
      caron1: 'M. Caron : « De face, on voit la plus haute colonne de chaque file. »',
      caron2:
        'M. Caron : « Deux vues ne disent pas tout ce qui est caché : quinze murets différents ont ces deux vues. »',
      coupe: 'Mme Roussel : « Une coupe : on coupe le module par le milieu et on regarde la face coupée. »',
      coupeQ: 'Accroche chaque feuille de coupe au module qu’elle montre.',
      coupeHow: 'Glisse une feuille sur un module, ou clique la feuille puis le module.',
      coupeNo: (name, words) => `Coupé par le milieu, ${name} montre ${words}.`,
      coupeOk: 'Le module s’ouvre : sa face coupée est celle de la feuille.',
      coupeDone: 'Les trois feuilles de coupe ont trouvé leur module.',
      dire1Q: 'La vue de dessus du muret montre…',
      named1: 'Oui : les cases où il y a au moins un bloc.',
      dire2Q: 'Pourquoi Noham et toi avez deux murets différents avec les mêmes vues ?',
      named2: 'Oui : des blocs peuvent se cacher derrière d’autres.',
      predict: 'Le téléphone va regarder de gauche. Devine AVANT ce qu’il verra.',
      predictQ: 'Laquelle est la vue de gauche de ce tas ?',
      turnQ: 'Tourne le téléphone vers la borne « gauche ».',
      turnTopQ: 'Tourne le téléphone vers la borne « dessus ».',
      predOk: 'Bien vu : le téléphone voit ton dessin.',
      predNo: 'Le téléphone ne voit pas ton dessin. Un autre tas arrive.',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : de gauche, le fond est à gauche, l’avant à droite.',
      reverse: 'Mme Roussel : « J’ai perdu la vue de face de ce tas de blocs. Dessine-la. »',
      reverseQ: 'Touche les carrés de la feuille vide pour dessiner la vue de face.',
      reverseHow: 'Touche un carré : la colonne monte jusqu’à lui. Touche son haut : elle descend.',
      reverseBtn: 'Mon dessin est fini ✓',
      reverseHigh: (c) => `Ta ${ordinal(c)} colonne dépasse : aucun bloc de cette file n’est si haut.`,
      reverseLow: (c) => `Ta ${ordinal(c)} colonne est trop basse : un bloc de cette file la dépasse.`,
      reverseOk: 'Le téléphone voit ton dessin : la plus haute colonne de chaque file.',
      trap: 'Lila : « Le tipi et la pyramide de cordes sont un triangle vu de face : c’est le même solide. »',
      trapQ: 'Qu’en dis-tu ?',
      trapLook: 'Le téléphone les regarde de dessus : un disque et un carré.',
      trapOk: 'Oui : une seule vue ne suffit pas.',
      arthur: 'Arthur : « Ma vue de dessus colle, donc ma vue de face est 2-3-1. »',
      arthurQ: 'Qu’a-t-il oublié ?',
      arthurOk: 'Oui : de face, ses colonnes font 1-1-1.',
      fixQ: 'Monte les colonnes d’Arthur pour que sa vue de face soit 2-3-1.',
      fixOk: 'Les deux feuilles sont vertes sur le muret d’Arthur.',
      copy: 'Dernière étape du terrain : compter les blocs du muret, comme au brevet.',
    },
    patrons: {
      hello: 'Voici la salle de technologie. M. Caron a posé le carton de l’abri sur la table de découpe.',
      goalAbri: 'L’abri se plie',
      goalPyr: 'La face qui manque',
      goalRoll: 'Le tipi et le tunnel',
      abri: 'Le carton de l’abri : une base, deux toits, deux pignons.',
      abriQ: 'Plie le carton : lève chaque face par sa poignée.',
      foldHow: 'Tire la poignée vers le haut, ou clique dessus.',
      abriOk: 'Les toits se rejoignent au faîte, les pignons ferment les bouts : c’est l’abri !',
      pyr: 'Noham : « On a coupé trop vite : un triangle de la pyramide est tombé. Où le coller ? »',
      pyrQ: 'Colle le triangle sur un côté libre du carton.',
      pyrHow: 'Glisse le triangle sur un côté. Touche-le pour changer le côté qui se colle.',
      lenNo: (a, b) =>
        `Ce côté du triangle mesure ${his(a)} cm, celui du carton ${his(b)} cm : ils ne se recollent pas.`,
      flatNo: 'Ton triangle couvre déjà celui d’à côté : le carton ne s’étale plus à plat.',
      bumpNo: 'Plié, ton triangle tombe sur une face déjà là : une place reste vide.',
      hungOk: 'Plié, le carton se ferme : la pyramide est complète !',
      again: 'Noham : « Et ailleurs ? » Décolle-le et trouve une autre place qui ferme aussi.',
      againBtn: 'Décoller le triangle ↩',
      sameNo: 'C’est la place que tu as déjà trouvée : cherche-en une autre.',
      twoOk: 'Deux places, deux patrons : un solide a souvent plusieurs patrons.',
      caron: 'M. Caron : « Deux arêtes qui se recollent ont la même longueur. »',
      roll: 'Le tipi et le tunnel ont une face courbe. Leurs cartons sont sur la table.',
      rollQ: 'Enroule chaque face courbe : tire sa poignée.',
      tipiOk: 'L’arc du secteur fait juste le tour du disque : le tipi se ferme.',
      tunnelOk: 'Lila : « 9,42 cm, c’est le tour du disque ! »',
      dire1Q: 'Un carton découpé est un patron d’un solide quand…',
      named1: 'Oui : plié, sans que deux faces se recouvrent.',
      dire2Q: 'Pourquoi le triangle ne se colle-t-il pas au côté du carré de 10 cm ?',
      named2: 'Oui : deux arêtes recollées ont la même longueur.',
      predict: 'D’autres cartons. Devine AVANT de plier : se fermera-t-il ?',
      estimateQ: 'Ce carton se fermera-t-il ?',
      estimate: [
        ['oui', 'oui, il se fermera'],
        ['non', 'non, il ne se fermera pas'],
      ],
      foldRunQ: 'Plie le carton pour voir.',
      foldBtn: 'Plier le carton ▸',
      predYes: 'Bien vu : il se ferme.',
      predNoBump: 'Bien vu : deux faces se recouvrent, en rouge.',
      predMissClose: 'Tu avais dit non : il se ferme. Un autre carton arrive.',
      predMissBump: 'Tu avais dit oui : deux faces se recouvrent, en rouge. Un autre carton arrive.',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : chaque face à sa place, une seule fois.',
      reverse: 'Voici l’abri en perspective. Pour refaire son patron, quelles mesures pour un toit ?',
      reverseLQ: 'La longueur d’un toit, en cm ?',
      reverseWQ: 'La largeur d’un toit, en cm ?',
      reverseSmall: 'tape le nombre, en cm',
      reverseL: (v) => `Un toit de ${his(v)} cm ne va pas d’un pignon à l’autre.`,
      reverseW: (v) =>
        `Avec des toits de ${his(v)} cm de large, ils ${v < 5 ? 's’arrêtent avant' : 'dépassent'} le faîte.`,
      reverseOk: 'Tes toits de 13 cm sur 5 cm se rejoignent juste au faîte.',
      trap: 'Noham : « Le tipi, c’est un triangle de côtés 5, 5 et 4 qu’on enroule. »',
      trapQ: 'Qu’en dis-tu ?',
      trapLook: 'Enroulé, le triangle laisse un trou : son bord est droit, la base est ronde.',
      trapOk: 'Oui : la face d’un cône se déroule en morceau de disque.',
      arthur: 'Arthur a fait des toits de 13 cm sur 4 cm. Plié, son abri ne se ferme pas.',
      arthurQ: 'Qu’a fait Arthur ?',
      arthurOk: 'Oui : le côté en pente du pignon, 5 cm, pas sa hauteur.',
      copy: 'Dernière étape de la salle : le patron de l’abri, comme au brevet.',
    },
    affiche: {
      hello: 'Voici la salle du conseil de la mairie. L’affiche attend ses dessins.',
      goalStage: 'L’estrade',
      goalAbri: 'L’abri',
      goalPyr: 'La pyramide',
      stage:
        'L’estrade sur la maquette : 6 cm de large, 2 cm de haut, 4 cm de profondeur. Sa face de devant est dessinée.',
      pullQ: 'Tire la fuyante du coin : à 45°, et la moitié de la vraie profondeur.',
      pullHow: 'Tire la poignée depuis le coin. Les aimants tiennent 45° et la moitié.',
      pullNo: (l, a) =>
        `Ta fuyante : ${his(l)} cm, à ${Math.round(a)}°. Mme Roussel veut 45° et la moitié de la vraie profondeur.`,
      pullOk: 'Ta fuyante : à 45°, la moitié de la profondeur.',
      cornersQ: 'Les autres coins suivent : clique chacun pour tirer sa fuyante.',
      cornersHow: 'Clique un coin qui brille.',
      drawn: 'La face du fond se raccorde : le dessin est fermé.',
      hideQ: 'Quelles arêtes ne voit-on pas ? Touche-les pour les mettre en pointillés.',
      hideHow: 'Touche une arête : pointillés ou trait plein. Puis « J’ai fini ».',
      hideBtn: 'J’ai fini ✓',
      seenNo: (face) => `Cette arête borde ${face}, qu’on voit : elle reste en trait plein.`,
      missing: 'Une arête cachée est encore en trait plein.',
      hideOk: 'Les arêtes cachées sont en pointillés.',
      abri: 'L’abri : son pignon 6-5-5 en vraie grandeur, sa longueur de 13 cm part vers le fond.',
      tilt: 'Penche-toi comme la perspective : le pan de gauche du toit tourne le dos.',
      pyr: 'La pyramide de cordes : sa base carrée de 10 cm, son sommet 11 cm au-dessus du centre.',
      pyrQ: 'Tire les quatre arêtes des coins de la base jusqu’au sommet.',
      pyrHow: 'Tire une poignée de coin jusqu’au sommet, ou clique-la.',
      pyrOk: 'Les quatre arêtes se rejoignent au sommet.',
      dire1Q: 'En perspective cavalière, une arête qui part vers le fond se dessine…',
      named1: 'Oui : à 45°, la moitié de sa longueur.',
      dire2Q: 'Pourquoi dessine-t-on des pointillés ?',
      named2: 'Oui : pour les arêtes cachées.',
      predict: 'D’autres modules pour l’affiche. Devine AVANT de tirer : de combien la fuyante ?',
      estimateQ: (name) => `Pour ${name}, à vue d’œil, la fuyante mesure…`,
      pullAgainQ: 'Tire la fuyante du coin.',
      predOk: 'Ton dessin colle au vrai module !',
      predNo: (l) => `Ta fuyante de ${his(l)} cm : ton dessin ne colle pas au vrai module. Un autre module arrive.`,
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : la moitié de la profondeur, à 45°.',
      reverse: 'Sur l’affiche, une fuyante de l’estrade du kiosque mesure 3,5 cm.',
      reverseQ: 'Quelle est sa vraie profondeur sur la maquette ?',
      reverseSmall: 'tape le nombre, en cm',
      reverseNo: (v) => `Une profondeur de ${his(v)} cm se dessinerait ${his(v / 2)} cm, pas 3,5 cm.`,
      reverseOk: 'Sept centimètres de profondeur : la moitié, 3,5 cm, sur l’affiche.',
      trap: 'Lila : « Sur la face de dessus de l’estrade, les angles sont droits sur le dessin aussi. »',
      trapQ: 'Qu’en dis-tu ?',
      squareQ: 'Pose l’équerre sur un coin de la face de dessus.',
      squareHow: 'Clique un coin de la face de dessus.',
      trapLook: 'L’équerre ne colle pas : 45° et 135° sur le dessin.',
      trapOk: 'Oui : seule la face de devant garde ses angles et ses longueurs.',
      arthur: 'Arthur a dessiné l’abri avec ses 13 cm entiers, à 45°.',
      arthurQ: 'Qu’a fait Arthur ?',
      arthurOk: 'Oui : il fallait 6,5 cm, la moitié de 13 cm.',
      copy: 'Dernière étape de la mairie : l’estrade, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
