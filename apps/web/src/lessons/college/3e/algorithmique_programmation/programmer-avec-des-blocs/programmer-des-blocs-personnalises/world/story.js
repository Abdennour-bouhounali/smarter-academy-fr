/**
 * « Le robot traceur » — the STORY of `programmer-des-blocs-personnalises` in its flat world `marking-robot` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_PROGRAMMER_DES_BLOCS_PERSONNALISES.md.
 * The town has bought a line-marking robot that paints sports lines from a programme of blocks; on Wednesday, Mme
 * Ferrand of the technical services lends it to the collège's coding club. Zéro walks with the club's tablet; Romane,
 * Victor, Inès and Léon write programmes, Léon's mistakes are discussed. One key a place (the pack's coach):
 *   1 « Le city-stade »        (P1, decouper-en-sous-problemes) a 27-block ribbon cut where a job ends; twin pieces
 *                              stacked; the main programme as their names;
 *   2 « La cour de l'école »   (P2, bloc-personnalise) the marelle: six blocks under « définir », « case » called eight
 *                              times; then 0,6 pulled out as an input: « carré (côté) »;
 *   3 « La piste cyclable »    (P3, motif-et-boucle) the teeth of a crossing: a motif in « répéter ☐ fois », the count
 *                              that fills the width; the roundabout's rosace: six turns make a whole turn.
 * The opening question — how many metres of crenels on a 9,1 m border — is proved at the end as a brevet copy
 * (a motif of 1,4 m that moves 0,7 m, 13 motifs, 18,2 m). Every number is computed again by `story.test.js` with its
 * own turtle. Rules: a wrong answer is told by HIS value, never followed by the right one; no clock; choices dealt anew.
 */
import { voiceOf } from './voice';

/** The three keys, in the order of the pack's coach. */
export const K = {
  decoupe: 'decouper-en-sous-problemes',
  bloc: 'bloc-personnalise',
  boucle: 'motif-et-boucle',
};

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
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
/** HIS number as a sentence writes it (« 0,85 »). */
const his = (v) => {
  const t = Math.round(v * 1000) / 1000;
  const [i, d] = String(Math.abs(t)).split('.');
  return `${t < 0 ? '−' : ''}${i}${d ? `,${d}` : ''}`;
};
/** HIS number inside a formula (`6{,}5`). */
const tx = (v) => his(v).replace(',', '{,}');
const ORD = [
  'première',
  'deuxième',
  'troisième',
  'quatrième',
  'cinquième',
  'sixième',
  'septième',
  'huitième',
  'neuvième',
  'dixième',
  'onzième',
  'douzième',
];

// ── the numbers of the story, re-computed by `story.test.js` ──
/** The opening question: crenels of 0,35 m along the boulodrome's 9,1 m border. */
export const HOOK = { border: 9.1, c: 0.35 };
const HOOK_SAYS =
  'Le robot doit peindre des créneaux le long de la bordure du boulodrome, longue de 9,1 m. Le motif d’un créneau : stylo baissé, avancer de 0,35, tourner à gauche de 90°, avancer de 0,35, tourner à droite de 90°, avancer de 0,35, tourner à droite de 90°, avancer de 0,35, tourner à gauche de 90°, relever le stylo.';
/** Place 1: the pitch, its zones, the ways, the predictions, the reverse, the copy. */
export const CITY_SET = {
  pitch: { L: 29, D: 13.5 },
  zone: [3.5, 5.5],
  ways: [18.5, 24],
  centre: 13.5,
  painted: 38.5,
  rolled: 42.5,
  good: [
    [7, 12, 15, 20],
    [6, 11, 15, 20, 26],
  ],
  leon: { every: 6, piece: [19, 24], paints: 9 },
  victor: 14.5,
  long: { L: 34, way: 17 },
  predict: [2, 3, 3],
  copy: { zone: [4, 2.5], centre: 10.5 },
};
/** Place 2: the case, the marelle, the target, the predictions, the slabs, the plots, Victor, the copy. */
export const COUR_SET = {
  side: 0.6,
  calls: 8,
  marelle: { h: 3.6, w: 1.2, painted: 19.2 },
  cible: [0.7, 1.3, 1.9],
  predict: [
    [0.9, 1.3],
    [0.7, 0.7, 0.7],
    [1.25, 0.5],
  ],
  slab: 0.4,
  slabs: [2, 4, 6],
  plot: { side: 0.4, move: 1.1, stray: 0.7 },
  victor: { side: 0.6, call: 1.6 },
  copy: { side: 1.5, move: 1.5, other: 2.2 },
};
/** Place 3: the teeth, the crossings, the rosace, the predictions, the reverse, the copy. */
export const PISTE_SET = {
  tooth: 0.5,
  gap: 0.35,
  crossings: [5.95, 7.65],
  rosace: { n: 6, c: 1.2 },
  predict: [
    { L: 3.6, c: 0.5, g: 0.4 },
    { L: 7.7, c: 0.5, g: 0.2 },
    { L: 6.5, c: 0.4, g: 0.25 },
  ],
  reverse: { L: 6.3, n: 9, c: 0.5 },
  copy: { L: 4.55, c: 0.5, g: 0.15 },
};

const STORY0 = {
  title: 'Le robot traceur',
  subtitle: 'Un mercredi au club de programmation',
  lead: '🤖 Le robot traceur',
  hello:
    'La ville a acheté un robot traceur : il peint les lignes des terrains à partir d’un programme de blocs. Ce mercredi, Mme Ferrand le prête au club de programmation du collège !',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `${HOOK_SAYS} Combien de mètres de ligne le robot va-t-il peindre sur toute la bordure ?`,
    answers: [
      ['dixhuit', '18,2 m'],
      ['bordure', '9,1 m'],
      ['motif', '1,4 m'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de l’après-midi. En route pour le city-stade !',
    right: 'dixhuit',
    key: K.boucle,
    proved: '$9{,}1 \\div 0{,}7 = 13$ et $13 \\times 1{,}4 = 18{,}2$ m',
    closeSay: 'Dernière étape : les créneaux du boulodrome, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: `${HOOK_SAYS} 1) Quelle longueur de ligne le motif peint-il ? De combien fait-il avancer le robot ? 2) Combien de fois faut-il répéter le bloc « créneau » ? 3) Combien de mètres de ligne le robot peint-il ?`,
      lines: [
        'Le motif peint [[1,4]] m et fait avancer le robot de [[0,7]] m.',
        'Il faut répéter le bloc [[13]] fois.',
        'Le robot peint [[18,2]] m de ligne.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. No lesson built: names only ──
  check: {
    title: 'Le check-up',
    intro: 'Avant le city-stade, un check-up : une boucle, un triangle, une division, un périmètre, une variable.',
    topics: {
      boucle: { name: 'Une boucle « répéter … fois » (5e)' },
      triangles: { name: 'Les triangles particuliers (5e)' },
      diviser: { name: 'Diviser par un décimal (6e)' },
      perimetre: { name: 'Le périmètre (6e)' },
      variables: { name: 'Les variables dans un script (4e)' },
    },
    questions: [
      {
        topic: 'boucle',
        q: 'Que dessine : répéter 4 fois [avancer de 30 ; tourner à droite de 90°] ?',
        right: 'un carré',
        wrong: [
          ['un rectangle', 'Les quatre côtés font 30 : ils sont égaux.'],
          ['un triangle', 'Le lutin tourne quatre fois.'],
        ],
      },
      {
        topic: 'triangles',
        q: 'Chaque angle d’un triangle équilatéral mesure…',
        right: '$60^\\circ$',
        wrong: [
          ['$120^\\circ$', 'C’est l’angle dont on tourne au bout d’un côté.'],
          ['$90^\\circ$', 'C’est un angle droit.'],
        ],
      },
      {
        topic: 'diviser',
        q: '$7{,}2 \\div 0{,}9 =$ ?',
        right: '$8$',
        wrong: [
          ['$0{,}8$', '$0{,}9 \\times 0{,}8 = 0{,}72$.'],
          ['$80$', '$0{,}9 \\times 80 = 72$.'],
        ],
      },
      {
        topic: 'perimetre',
        q: 'Le périmètre d’un carré de 1,7 m de côté ?',
        right: '6,8 m',
        wrong: [
          ['3,4 m', 'Deux côtés seulement.'],
          ['2,89 m', 'C’est son aire, en m².'],
        ],
      },
      {
        topic: 'variables',
        q: 'mettre score à 35 ; répéter 2 fois [ajouter 12 à score]. score vaut ?',
        right: '59',
        wrong: [
          ['47', 'La boucle tourne deux fois.'],
          ['24', 'score ne repart pas de 0.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'city',
      name: 'Le city-stade',
      icon: '⚽',
      key: K.decoupe,
      module: 1,
      set: {
        ...CITY_SET,
        dire1: [
          r('fait un seul travail du robot, en entier'),
          w(
            'a le même nombre de blocs que les autres',
            'Léon a coupé tous les 6 blocs : son morceau 19–24 peint deux côtés d’une zone après un virage.',
            'coupe-reguliere',
          ),
          w(
            'commence toujours par « stylo baissé »',
            'Les trajets ne peignent rien : ils ne baissent jamais le stylo, et ce sont des morceaux.',
            'coupe-reguliere',
          ),
        ],
        dire2: [
          r('Les deux zones sont faites des mêmes blocs, avec les mêmes nombres.'),
          w(
            'Parce qu’elles ont la même aire.',
            'Une zone de 5,5 m sur 3,5 m a la même aire, et ses blocs ne sont pas les mêmes.',
            'meme-dessin',
          ),
          w(
            'Parce que le robot les peint au même endroit.',
            'L’une est à gauche, l’autre à droite du terrain.',
            'meme-dessin',
          ),
        ],
        why: [
          r('On compte les morceaux qui ne sont pas faits des mêmes blocs'),
          w('On compte tous les morceaux du ruban', 'Deux morceaux jumeaux ne s’écrivent qu’une fois.', 'meme-dessin'),
          w('On compte les blocs du ruban', 'Un morceau contient plusieurs blocs.', 'coupe-reguliere'),
        ],
        leonList: [
          r('Il a coupé au nombre de blocs, sans regarder ce que fait chaque morceau.'),
          w('Il a oublié des blocs.', 'Ses cinq morceaux remis bout à bout redonnent les 27 blocs.', 'coupe-reguliere'),
          w('Rien : ses morceaux sont justes.', 'Son morceau 19–24 peint la moitié d’une zone.', 'coupe-reguliere'),
        ],
        copy: {
          ask: 'Le city-stade du quartier nord a deux zones de 4 m de large et 2,5 m de profondeur, et une ligne centrale de 10,5 m. Le robot peint la zone de gauche, va au centre, peint la ligne, va à droite, peint la zone de droite. 1) Écris le programme principal avec des noms de morceaux. 2) Combien de morceaux différents faut-il écrire ? 3) Combien de mètres de ligne le robot peint-il ?',
          lines: [
            'Programme principal : [[zone|ligne|trajet]] ; vers le centre ; [[ligne|zone|trajet]] ; vers la zone ; [[zone|ligne|trajet]].',
            'Morceaux différents à écrire : [[4]].',
            'Une zone : $2{,}5 + 4 + 2{,}5 =$ [[9]] m ; en tout [[28,5]] m.',
          ],
        },
      },
    },
    {
      id: 'cour',
      name: 'La cour de l’école',
      icon: '🏫',
      key: K.bloc,
      module: 2,
      set: {
        ...COUR_SET,
        dire1: [
          r('se définit une fois, puis s’appelle autant de fois qu’il faut'),
          w(
            'se recopie à chaque case',
            'La marelle a huit appels de « case » et une seule définition.',
            'tout-recopier',
          ),
          w(
            'peint toujours la même chose',
            '« carré (côté) » a peint trois carrés de tailles différentes.',
            'entree-mal-placee',
          ),
        ],
        dire2: [
          r('l’appel du bloc, à chaque fois'),
          w('la définition du bloc', 'La définition n’a écrit que le mot « côté ».', 'entree-mal-placee'),
          w('le robot, tout seul', 'Le robot a peint 0,7 m parce que l’appel disait 0,7.', 'entree-mal-placee'),
        ],
        why: [
          r('Chaque appel exécute toute la définition, avec son propre côté'),
          w('Le robot ne peint que le premier appel', 'Chaque appel exécute toute la définition.', 'tout-recopier'),
          w('On additionne seulement les côtés', 'Un carré a quatre côtés : chacun est peint.', 'entree-mal-placee'),
        ],
        victorList: [
          r('Il a mis l’entrée à la place de l’angle.'),
          w(
            'Il a mal tapé 1,6.',
            'Avec 1,6 à cette place, le robot tourne de 1,6° à chaque coin.',
            'entree-mal-placee',
          ),
          w('Le robot est en panne.', 'Le robot a fait exactement les blocs de Victor.', 'entree-mal-placee'),
        ],
        copy: {
          ask: 'Le robot exécute : carré (1,5) ; avancer de 1,5 ; carré (1,5). Le bloc « carré (côté) » est celui de la cour : il relève le stylo à la fin. Le robot part vers le nord. 1) Combien de mètres de ligne peint chaque appel ? 2) Combien en tout ? Où le robot s’arrête-t-il ? 3) Quel appel peint un carré de 2,2 m de côté ?',
          lines: [
            'Un appel peint [[6]] m.',
            'En tout : [[12]] m ; le robot s’arrête [[1,5]] m plus au nord que son départ.',
            'L’appel : carré ( [[2,2]] ).',
          ],
        },
      },
    },
    {
      id: 'piste',
      name: 'La piste cyclable',
      icon: '🚲',
      key: K.boucle,
      module: 3,
      set: {
        ...PISTE_SET,
        dire1: [
          r('le nombre de tours fois l’avancée d’un motif donne la largeur'),
          w(
            'on compte les dents sur le dessin de Mme Ferrand',
            'Le deuxième passage n’avait pas de dessin : 9 se calcule.',
            'sans-espace',
          ),
          w(
            'on divise la largeur par la taille d’une dent',
            '$5{,}95 \\div 0{,}5 = 11{,}9$ : tu oublies l’espace entre deux dents.',
            'sans-espace',
          ),
        ],
        dire2: [
          r('fait un tour complet en 6 fois : $360^\\circ \\div 6$'),
          w(
            'est l’angle d’un triangle équilatéral',
            'À 60° ici, c’est vrai pour 6 dents ; avec 8 dents, ta rosace ne fermerait pas.',
            'angle-interieur',
          ),
          w('est toujours 90°', 'Quatre fois 90° font le tour : six fois, non.', 'tour-incomplet'),
        ],
        why: [
          r('Chaque tour de boucle fait avancer le robot d’une dent et d’un espace'),
          w('On divise par la taille d’une dent', 'L’espace entre deux dents compte aussi.', 'sans-espace'),
          w('On compte les dents à l’œil', 'Ce passage n’a pas de dessin : le nombre se calcule.', 'sans-espace'),
        ],
        inesList: [
          r('L’avancée est sortie de la boucle : le motif ne bouge plus.'),
          w('Elle a mis un mauvais nombre de tours.', 'Sept tours, c’est le bon nombre pour 5,95 m.', 'hors-boucle'),
          w('Le robot n’a peint qu’une dent.', 'Il en a peint sept, au même endroit.', 'hors-boucle'),
        ],
        copy: {
          ask: 'Un passage de 4,55 m reçoit des dents de 0,5 m espacées de 0,15 m. Programme : répéter ☐ fois [dent (0,5) ; avancer de ☐]. 1) Quelle avancée met-on dans la boucle ? 2) Combien de tours ? 3) Combien de mètres de ligne le robot peint-il ?',
          lines: [
            'Avancée : [[0,65]] m.',
            'Nombre de tours : [[7]].',
            'Une dent peint $3 \\times 0{,}5 = 1{,}5$ m ; en tout [[10,5]] m.',
          ],
        },
      },
    },
  ],
  // ── the rule windows, in the order of the pack's coach ──
  windows: {
    [K.decoupe]: {
      icon: '✂️',
      title: 'Découper en sous-problèmes',
      idea: 'Un long programme se découpe en sous-problèmes : chacun fait un seul travail. Le programme principal les appelle dans l’ordre ; un sous-problème qui revient s’écrit une seule fois.',
      formula: '\\text{zone ; vers le centre ; ligne ; vers la zone ; zone}',
      method: [
        'Je repère ce que fait le robot, travail par travail.',
        'Je coupe là où un travail finit.',
        'Je range les morceaux jumeaux ensemble et j’écris le programme principal avec leurs noms.',
      ],
      trap: 'Couper au nombre de blocs, sans regarder les travaux. Et un même dessin n’est pas un même morceau : les blocs doivent être les mêmes.',
      exam: {
        ask: 'Deux zones, deux trajets et une ligne : combien de morceaux différents écrire ?',
        answer: [
          'Programme principal : zone ; vers le centre ; ligne ; vers la zone ; zone.',
          '5 appels, 4 morceaux différents.',
        ],
      },
      short: 'un morceau, un travail',
      lab: { kind: 'decoupe', first: 'city' },
    },
    [K.bloc]: {
      icon: '🧩',
      title: 'Un bloc personnalisé',
      idea: 'Un bloc personnalisé se définit une fois, sous le chapeau « définir », et s’appelle autant de fois qu’il faut. Une entrée laisse un nombre libre : chaque appel le choisit.',
      formula: '\\text{carré}(1{,}5) : 4 \\times 1{,}5 = 6 \\text{ m}',
      method: [
        'Je mets sous « définir » les blocs d’un sous-problème.',
        'Je sors en entrée le nombre qui change d’un appel à l’autre.',
        'Je termine le bloc comme il a commencé : le stylo relevé.',
      ],
      trap: 'Un bloc qui laisse le stylo baissé peint ses trajets ; une entrée mise au mauvais endroit change l’angle au lieu du côté. Le robot avance en mètres, un lutin de Scratch en pas.',
      exam: {
        ask: 'Combien de mètres de ligne peint carré (1,5) ?',
        answer: ['$4 \\times 1{,}5 = 6$ m.', 'L’appel choisit la valeur de l’entrée « côté ».'],
      },
      short: 'définir une fois, appeler',
      lab: { kind: 'atelier', first: 1.3 },
    },
    [K.boucle]: {
      icon: '🔁',
      title: 'Un motif et une boucle',
      idea: 'Une frise ou une rosace répète un motif. La boucle « répéter n fois » contient le motif ET le déplacement vers le suivant. Frise : n fois l’avancée égale la longueur. Rosace : n fois l’angle égale 360°.',
      formula: '7 \\times 0{,}85 = 5{,}95 \\qquad 6 \\times 60^\\circ = 360^\\circ',
      method: [
        'J’écris le motif une fois.',
        'Je le mets dans « répéter », avec l’avancée ou la rotation.',
        'Je calcule n : la longueur divisée par l’avancée, ou 360° divisé par l’angle.',
      ],
      trap: 'Une avancée sortie de la boucle empile tous les motifs au même endroit ; une dent seule n’est pas l’avancée : il faut compter l’espace.',
      exam: {
        ask: 'Des dents de 0,5 m espacées de 0,35 m sur 5,95 m : combien de tours ?',
        answer: ['Avancée : $0{,}5 + 0{,}35 = 0{,}85$ m.', '$5{,}95 \\div 0{,}85 = 7$ tours.'],
      },
      short: 'n × avancée = longueur',
      lab: { kind: 'frise', first: 'dents' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    'coupe-reguliere': { name: 'Couper au nombre de blocs, sans regarder les travaux' },
    'meme-dessin': { name: 'Un même dessin pris pour les mêmes blocs' },
    'tout-recopier': { name: 'Recopier les blocs au lieu d’appeler le bloc' },
    'stylo-baisse': { name: 'Un bloc qui laisse le stylo baissé' },
    'entree-mal-placee': { name: 'L’entrée mise sur un autre nombre' },
    'hors-boucle': { name: 'Le déplacement sorti de la boucle' },
    'sans-espace': { name: 'Diviser par la dent sans compter l’espace' },
    'angle-interieur': { name: 'Tourner de l’angle du triangle au lieu de l’angle extérieur' },
    'tour-incomplet': { name: 'Des rotations qui ne font pas un tour complet' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre programmes à trier, puis les créneaux du début.',
    questions: [
      {
        key: K.boucle,
        q: 'répéter 6 fois [avancer de 85 ; tourner de 60°] dessine…',
        right: 'un hexagone',
        wrong: [
          ['un triangle', 'Six tours, six côtés : pas trois.'],
          ['six triangles', 'La boucle ne contient qu’un côté et une rotation.'],
        ],
      },
      {
        key: K.bloc,
        q: 'carré (2,3) peint combien de mètres ?',
        right: '9,2 m',
        wrong: [
          ['4,6 m', 'Deux côtés seulement.'],
          ['5,29 m', 'C’est l’aire du carré, pas la ligne peinte.'],
        ],
      },
      {
        key: K.boucle,
        q: '7 dents, avancée de 0,9 m : la frise mesure ?',
        right: '6,3 m',
        wrong: [
          ['7,9 m', 'Les deux nombres ont été ajoutés.'],
          ['0,9 m', 'C’est l’avancée d’un seul motif.'],
        ],
      },
      {
        key: K.boucle,
        q: 'De combien de degrés le robot tourne-t-il dans une dent équilatérale ?',
        right: '$120^\\circ$',
        wrong: [
          ['$60^\\circ$', 'C’est l’angle du triangle : la dent ne se fermerait pas.'],
          ['$180^\\circ$', 'Le robot ferait demi-tour.'],
        ],
      },
      {
        key: K.bloc,
        q: 'Un bloc personnalisé se définit…',
        right: 'une fois',
        wrong: [
          ['à chaque appel', 'L’appel exécute la définition : il ne la réécrit pas.'],
          ['deux fois', 'Une seule définition suffit, quel que soit le nombre d’appels.'],
        ],
      },
    ],
    // four programmes: a frieze or a rosace — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.boucle,
        text: '📓 répéter 5 fois [dent ; avancer de 0,8] : c’est…',
        choices: [
          r('une frise'),
          w('une rosace', 'Le robot avance après chaque dent : il ne tourne pas.', 'hors-boucle'),
        ],
      },
      {
        key: K.boucle,
        text: '📓 répéter 8 fois [carré (1) ; tourner de 45°] : c’est…',
        choices: [
          r('une rosace'),
          w('une frise', 'Le robot tourne sur place après chaque carré : il n’avance pas.', 'tour-incomplet'),
        ],
      },
      {
        key: K.boucle,
        text: '📓 répéter 10 fois [triangle ; tourner de 36°] : c’est…',
        choices: [
          r('une rosace'),
          w('une frise', 'Dix rotations de 36° font un tour complet autour d’un point.', 'tour-incomplet'),
        ],
      },
      {
        key: K.boucle,
        text: '📓 répéter 3 fois [carré (0,5) ; avancer de 0,5] : c’est…',
        choices: [
          r('une frise'),
          w('une rosace', 'Aucune rotation dans la boucle : les carrés s’alignent.', 'hors-boucle'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    city: {
      hello: 'Voici le city-stade derrière le collège. Le robot attend sur la ligne de but.',
      goalCut: 'Le ruban coupé',
      goalTwins: 'Les morceaux jumeaux',
      run: 'Mme Ferrand : « Regardez : le robot peint tout le terrain avec ce ruban de 27 blocs. »',
      runBtn: 'Peindre le terrain ▶',
      ask: 'Léon doit changer la ligne du centre. Où est-elle dans ces 27 blocs ?',
      cutQ: 'Coupe le ruban en morceaux : chaque morceau, un seul travail du robot.',
      cutHow:
        'Glisse les ciseaux le long du ruban et lâche entre deux blocs, ou clique entre deux blocs. Clique sur un morceau : le robot le peint seul.',
      cutBtn: 'Mon découpage est prêt ✓',
      noCut: 'Le ruban n’est pas encore coupé : un seul morceau fait tout le terrain.',
      two: (p) => `Ton morceau ${p.from}–${p.to} finit un travail et en commence un autre : il a deux travaux.`,
      split: (name) => `Ton découpage coupe « ${name} » en plusieurs morceaux : ce travail n’est plus en entier.`,
      cutOk: 'Chaque morceau fait un seul travail du robot.',
      piece: (p, len) => `Le morceau ${p.from}–${p.to} peint ${his(len)} m.`,
      pieceRoll: (p) => `Le morceau ${p.from}–${p.to} ne peint rien : le robot roule, stylo relevé.`,
      stackQ: 'Deux morceaux font le même travail. Pose l’un sur l’autre.',
      stackHow: 'Glisse une carte sur sa jumelle, ou clique sur l’une puis sur l’autre.',
      wayNo: 'Le trajet vers le centre tourne à droite et avance de 4 puis de 14,5 : celui-ci tourne à gauche.',
      twinNo: (a, b) => `« ${a} » et « ${b} » ne sont pas faits des mêmes blocs.`,
      stackOk: 'Les deux zones : mêmes blocs, mêmes nombres. Une seule carte, deux appels.',
      main: 'Le programme principal : les noms des morceaux, dans l’ordre.',
      mainBtn: 'Lancer le programme principal ▶',
      mainDone:
        'Mme Ferrand : « Même dessin que le ruban. Pour changer la ligne du centre, Léon n’a plus qu’un morceau à ouvrir. »',
      dire1Q: 'Un bon morceau du ruban…',
      named1: 'Oui : un morceau, un seul travail, en entier.',
      dire2Q: 'Pourquoi la zone n’est-elle écrite qu’une fois dans « Mes morceaux » ?',
      named2: 'Oui : deux morceaux jumeaux, bloc pour bloc.',
      predict: 'D’autres rubans du club. Annonce combien de morceaux différents AVANT que le robot les range.',
      predictQ: (c) => `${c.name[0].toUpperCase()}${c.name.slice(1)} : combien de morceaux différents faut-il écrire ?`,
      predictSmall: 'tape le nombre',
      predNo: (v) => `Tu as annoncé ${his(v)}. Regarde les morceaux rangés, puis un autre ruban arrive.`,
      predOk: 'Bien vu : le robot range autant de cartes que tu l’as annoncé.',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : un morceau jumeau ne s’écrit qu’une fois.',
      reverse: 'Le city-stade de la ville voisine mesure 34 m de long, la même largeur. Quels morceaux changent ?',
      reverseQ: 'Clique sur une carte pour l’ouvrir.',
      reverseHow: 'Une carte qui change : tape son nouveau nombre.',
      openZone: 'La zone a la même taille sur ce terrain : ses blocs ne changent pas.',
      openLine: 'La ligne du centre traverse la même largeur : ses blocs ne changent pas.',
      wayQ: (name) => `Dans « ${name} », quel nombre remplace 14,5 ?`,
      waySmall: 'tape le nombre, en m',
      wayNo2: (v) => `Avec avancer de ${his(v)}, le robot ne s’arrête pas au milieu du terrain de 34 m.`,
      wayOk: 'Ce trajet mène au bon endroit.',
      reverseBtn: 'Lancer sur le terrain de 34 m ▶',
      reverseOk: 'Le robot finit au bout du terrain de 34 m : seuls les trajets ont changé.',
      romane: 'Romane a réécrit la zone de droite : elle part du coin du bas et la peint dans l’autre sens.',
      romaneQ: 'Pose sa carte sur la carte « zone ».',
      romaneHow: 'Glisse la carte de Romane, ou clique sur elle puis sur la zone.',
      romaneNo: 'Mêmes traits sur le terrain, mais pas les mêmes blocs : le robot n’y arrive pas par le même coin.',
      victor: 'Victor : « Ma zone de gauche a les mêmes nombres. »',
      victorBtn: 'Lancer la zone de Victor ▶',
      victorDone: 'Les mêmes nombres dans un autre ordre : un autre rectangle, 14,5 m de peinture.',
      leon: 'Léon a coupé son ruban tous les 6 blocs. Clique sur son morceau 19–24.',
      leonHow: 'Clique sur le morceau, dans le ruban.',
      leonPiece: 'Son morceau 19–24 peint deux côtés d’une zone après un virage : 9 m.',
      leonQ: 'Qu’a fait Léon ?',
      leonOk: 'Oui : il a coupé sans regarder les travaux.',
      copy: 'Dernière étape du city-stade : celui du quartier nord, comme au brevet.',
    },
    cour: {
      hello: 'Voici la cour de l’école du Parc. M. Garnier a dessiné sa marelle à la craie.',
      goalDefine: 'Le bloc « case »',
      goalInput: 'L’entrée « côté »',
      garnier: 'M. Garnier : « Huit cases de 60 cm. Votre robot peut-il la peindre ? »',
      romane: 'Romane a écrit le script qui peint une case.',
      romaneBtn: 'Peindre une case ▶',
      copies: 'Il en faut huit. Recopier ces six blocs huit fois ?',
      defineQ: 'Glisse le script de Romane sous le chapeau « définir ».',
      defineHow: 'Attrape le script par son premier bloc, ou clique sur lui.',
      defineNo: 'La pile se pose sous le chapeau rose « définir ».',
      defined: 'Un nouveau bloc rose : « case ». Sa définition est écrite une seule fois.',
      callsQ: 'Glisse le bloc « case » dans chaque trou du programme principal.',
      callsHow: 'Glisse le bloc rose sur un trou, ou clique sur lui puis sur le trou.',
      slotFull: 'Ce trou a déjà son appel.',
      runBtn: 'Peindre la marelle ▶',
      marelleOk: 'La marelle : 3,6 m de haut, huit appels, une seule définition.',
      cible: 'M. Garnier : « Un jeu de cible : trois carrés du même coin, de 0,7 m, 1,3 m et 1,9 m. »',
      caseOnly: 'Ton bloc « case » ne fait que des cases de 0,6 m.',
      pullQ: 'Tire du corps du bloc le nombre qui doit changer, jusqu’au chapeau.',
      pullHow: 'Glisse un nombre du bloc sur le chapeau, ou clique sur lui puis sur le chapeau.',
      pull90: 'Avec 90 en entrée, chaque appel changerait l’angle : les cases ne seraient plus des carrés.',
      pull4: 'Avec 4 en entrée, chaque appel changerait le nombre de côtés.',
      pulled: 'Le bloc devient « carré (côté) » : chaque appel choisit son côté.',
      callQ: (i) => `Appel n° ${i} : carré (☐). Tape son côté.`,
      callSmall: 'tape le nombre, en m',
      callNo: (v) => `Ton carré de ${his(v)} m n’est pas un des carrés de M. Garnier.`,
      callUsed: (v) => `Le carré de ${his(v)} m est déjà appelé.`,
      cibleOk: 'Trois carrés du même coin, peints par un seul bloc.',
      dire1Q: 'Un bloc personnalisé…',
      named1: 'Oui : défini une fois, appelé autant de fois qu’il faut.',
      dire2Q: 'Dans « carré (côté) », qui choisit la valeur de « côté » ?',
      named2: 'Oui : l’appel, à chaque fois.',
      predict: 'D’autres appels de « carré ». Annonce la longueur de ligne AVANT que le robot peigne.',
      predictQ: (sides) => `${sides.map((s) => `carré (${his(s)})`).join(' ; ')} : combien de mètres de ligne ?`,
      predictSmall: 'tape le nombre, en m',
      predNo: (v) => `Tu as annoncé ${his(v)} m. Regarde le robot peindre, puis d’autres appels arrivent.`,
      predOk: 'Bien vu : le robot a peint ce que tu as annoncé.',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : chaque appel peint les quatre côtés de son carré.',
      slabs: 'La cour est pavée de dalles de 0,4 m. M. Garnier veut une cible de 2, 4 et 6 dalles de côté.',
      slabQ: (n) => `Le carré de ${n} dalles de côté : carré (☐). Tape son côté.`,
      slabSmall: 'tape le nombre, en m',
      slabNo: (v) => `Ton carré de ${his(v)} m ne tombe pas sur ce coin de dalle.`,
      slabOk: 'Les coins tombent sur les coins des dalles.',
      plot: 'Romane a fabriqué le bloc « plot (côté) ». Son programme : plot (0,4) ; avancer de 1,1 ; plot (0,4).',
      plotBtn: 'Lancer le programme de Romane ▶',
      plotStray: 'Une ligne de 0,7 m traverse la cour entre les deux plots !',
      fixQ: 'Où corriger ? Glisse « relever le stylo » à la bonne place.',
      fixHow: 'Dans la définition du bloc, ou dans le programme principal.',
      fixMain: 'Tu as réparé cet appel : le prochain plot laissera encore le stylo baissé.',
      fixOk: 'Réparé dans la définition : les deux appels sont réparés d’un coup.',
      victor: 'Victor a sorti un autre nombre en entrée. Son appel : carré (1,6).',
      victorBtn: 'Lancer l’appel de Victor ▶',
      victorDone: '2,4 m d’une ligne presque droite : le robot a tourné de 1,6° à chaque coin.',
      victorQ: 'Qu’a fait Victor ?',
      victorOk: 'Oui : son entrée a pris la place de l’angle.',
      copy: 'Dernière étape de la cour : deux carrés et une avancée, comme au brevet.',
    },
    piste: {
      hello: 'Voici la nouvelle piste cyclable, près du rond-point. Le passage piéton attend ses dents de requin.',
      goalTeeth: 'Les dents de requin',
      goalRosace: 'La rosace du rond-point',
      ferrand: 'Mme Ferrand : « Des dents de 0,5 m, espacées de 0,35 m, d’un bord à l’autre : 5,95 m. »',
      one: 'Une dent, un espace : le robot peint une dent et s’arrête 0,85 m plus loin.',
      oneBtn: 'Lancer le motif ▶',
      wrapQ: 'Glisse la boucle « répéter ☐ fois » autour des deux blocs.',
      wrapHow: 'Attrape la boucle orange, ou clique sur elle puis sur les blocs.',
      wrapped: 'La boucle contient le motif.',
      countQ: 'Combien de tours ? Tape le nombre de la boucle.',
      countSmall: 'tape le nombre',
      short: (n, end, rest) => `Tes ${n} dents s’arrêtent à ${his(end)} m : il reste ${his(rest)} m jusqu’au trottoir.`,
      over: (k) => `Ta ${ORD[k - 1] ?? `${k}e`} dent est peinte sur le trottoir.`,
      ok1: 'Le robot finit pile au bord du trottoir.',
      second: 'Le deuxième passage mesure 7,65 m. Mêmes dents, même espace.',
      rosace: 'Au rond-point, l’îlot reçoit une rosace : six dents autour d’un point, un tour complet.',
      angleQ: 'Tape l’angle dont le robot tourne après chaque dent.',
      angleSmall: 'tape l’angle, en degrés',
      angleLess: (a) =>
        `Tes six dents ont tourné de $6 \\times ${tx(a)}^\\circ = ${tx(6 * a)}^\\circ$ : il manque un morceau du tour.`,
      angleMore: (a) =>
        `Tes six dents ont tourné de $6 \\times ${tx(a)}^\\circ = ${tx(6 * a)}^\\circ$ : plus d’un tour, des dents se chevauchent.`,
      angleOk: 'Six dents, un tour complet : le robot regarde de nouveau vers l’est.',
      dire1Q: 'Pour remplir la largeur d’un passage avec des dents…',
      named1: 'Oui : le nombre de tours fois l’avancée d’un motif.',
      dire2Q: 'Pour une rosace de 6 dents, la rotation dans la boucle…',
      named2: 'Oui : six rotations égales font 360°.',
      predict: 'D’autres passages de la piste. Annonce le nombre de dents AVANT que le robot peigne.',
      predictQ: (c) =>
        `Un passage de ${his(c.L)} m, des dents de ${his(c.c)} m espacées de ${his(c.g)} m : combien de dents ?`,
      predictSmall: 'tape le nombre',
      predNo: (v) => `Tu as annoncé ${his(v)} dents. Regarde le robot, puis un autre passage arrive.`,
      predOk: 'Bien vu : la dernière dent touche le trottoir.',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : un tour, une dent et un espace.',
      reverse: 'Un passage de 6,3 m doit avoir 9 dents de 0,5 m. Règle l’avancée dans la boucle.',
      stepQ: 'Tape l’avancée du bloc « avancer de ☐ » dans la boucle.',
      stepSmall: 'tape le nombre, en m',
      stepNo: (v, end) => `Avec une avancée de ${his(v)} m, la neuvième dent finit à ${his(end)} m.`,
      stepOk: 'La neuvième dent finit pile au bord du trottoir.',
      ines60: 'Inès a écrit sa dent avec « tourner à gauche de 60° ».',
      ines60Btn: 'Lancer la dent d’Inès ▶',
      ines60Done: 'La dent ne se ferme pas : le robot finit à 1 m de son départ.',
      ines60Named:
        'Pour revenir au départ, le robot fait un tour complet en 3 virages : $3 \\times 120^\\circ = 360^\\circ$.',
      ines: 'Inès a aussi mis « avancer de 0,85 » après la boucle, et non dedans.',
      inesBtn: 'Lancer le programme d’Inès ▶',
      inesDone: 'Sept dents peintes au même endroit, puis une seule avancée.',
      inesQ: 'Qu’a fait Inès ?',
      inesOk: 'Oui : l’avancée doit être dans la boucle, avec le motif.',
      copy: 'Dernière étape de la piste : un passage de 4,55 m, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
