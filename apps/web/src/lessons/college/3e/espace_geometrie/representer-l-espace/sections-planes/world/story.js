/**
 * « Le totem au trempé » — the STORY of `sections-planes` in its flat world `dip-dye` (kit2d): everything the engine
 * plays, nothing it draws. Design: docs/reports/DESIGN_2D_SECTIONS_PLANES.md.
 * The collège's hall gets « le totem des solides », a column of wooden solids the 3e art class paints with Mme Vasseur
 * by DIPPING: the paint's level surface is the plane, the hole the solid makes in it — seen from above — the section in
 * its true shape. The ball goes to M. Lenoir, a ceramist, who glazes it. Marius and Maëlys help; Victor's mistakes are
 * discussed. Always forward, one key a place (`yard.js › K`):
 *   1 « Le bac de peinture »  (P1, nature) the pavé 11 × 7 × 5 dipped flat, standing, tipped about its 7 cm edge; the
 *                             cylinder upright, lying — the NATURE of the trace;
 *   2 « L'émaillage »         (P2, boule) the ball of 10 cut through its centre, M slid to the glaze, OHM — the RADIUS;
 *   3 « Les pointes »         (P3, red) the pyramid 8 / 12 and the cone 4,8 / 7,2 point down, the trace stamped on the
 *                             base — the COEFFICIENT;
 *   4 « L'affiche du totem »  (P4, dessin) the pavé of the poster, M and N slid, the hidden sides dashed — the DRAWING.
 * The opening question — the pyramid 15 / 25 dipped 10: the side of the trace? — is proved at the end as a brevet copy
 * (10/25 = 0,4 and 15 × 0,4 = 6). Every number is computed again by `story.test.js` with its own oracle. Rules: a wrong
 * answer is told by HIS value, never followed by the right one; no clock; choices dealt anew. The design's place 4 had no
 * key: the compiler proves each learning point by a key (`lessonGlue.mjs › glueErrors`), so P4 is the fourth key and
 * place 4 opens its window (the design's « a key can be APPENDED »).
 */
import { voiceOf } from './voice';

/** The four keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { nature: 'nature', boule: 'boule', red: 'red', dessin: 'dessin' };

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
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
/** HIS number as a sentence writes it (a comma, thousands apart by a narrow space). */
const his = (v) => {
  const t = Math.round(v * 100) / 100;
  const [i, d] = String(Math.abs(t)).split('.');
  return `${t < 0 ? '−' : ''}${i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}${d ? `,${d}` : ''}`;
};

// ── the numbers of the story, re-computed by `story.test.js` ──
// the opening question: the totem's top piece, a pyramid point down (base, height, the depth dipped)
export const HOOK = { a: 15, h: 25, t: 10 };
// place 1: the pavé (11 along x, 7 the hinge's edge, 5 up), the depths of goal 1, the cylinder (radius, length), the
// predictions, the square trace (the hinge's tilt tan = 3/4: marks 5,6 and 4,2), the cube (4), the copy
export const BAC = {
  pave: [11, 7, 5],
  first: 2,
  tiltDepth: 2,
  cyl: { r: 2, L: 10 },
  cube: 4,
  square: { tan: [3, 4], a: 5.6, b: 4.2, side: 7 },
  corner: 1,
};
// place 2: the ball (R), its first dip, the middle, deeper, the predictions, the reverse, the trap, Victor, the copy
export const EMAIL = {
  R: 10,
  first: 4,
  deeper: 15,
  predict: [
    { R: 12.5, d: 9, r: 12 },
    { R: 8.5, d: 4.5, r: 7.5 },
  ],
  want: 8,
  trap: 8,
  copy: { R: 34, d: 16 },
};
// place 3: the pyramid point (base side, height) and its dips, the cone point, the predictions, the reverse, the copy
export const POINTES = {
  pyr: { a: 8, h: 12 },
  dips: [6, 3, 9],
  cone: { r: 4.8, h: 7.2, t: 2.4 },
  predict: [
    { kind: 'pyr', a: 7.5, h: 10, t: 4, right: 3 },
    { kind: 'cone', a: 4.5, h: 10.5, t: 7, right: 3 },
  ],
  want: 2,
  copy: { a: 12, h: 18, t: 6 },
};
// place 4: the poster's pavé (AB, AD, AE), AM and AN, the predictions, the copy
export const TOTEM = { AB: 14, AD: 10, AE: 8, am: 8, an: 6 };

const STORY0 = {
  title: 'Le totem au trempé',
  subtitle: 'Couper un solide : les sections planes',
  lead: '🎨 Le totem au trempé',
  hello:
    'Le hall du collège reçoit un totem de solides en bois. La classe de 3e de Mme Vasseur va les peindre au trempé !',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `La pièce du haut du totem est une pyramide : base carrée de $${HOOK.a}$ cm de côté, hauteur $${HOOK.h}$ cm. Mme Vasseur la trempe pointe en bas sur $${HOOK.t}$ cm. La trace sur la peinture sera un carré de quel côté ?`,
    answers: [
      ['6', '$6$ cm'],
      ['10', '$10$ cm'],
      ['15', '$15$ cm'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin. En route pour la salle d’arts plastiques !',
    right: '6',
    key: K.red,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: '$\\tfrac{10}{25} = 0{,}4$ et $15 \\times 0{,}4 = 6$ : un carré de $6$ cm',
    closeSay: 'Dernière étape : la pointe du totem, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: `La pointe du totem est une pyramide de sommet S, de base un carré de $${HOOK.a}$ cm de côté et de hauteur $${HOOK.h}$ cm. On la trempe pointe en bas sur $${HOOK.t}$ cm, la surface de la peinture parallèle à la base. 1) Quelle est la nature de la section ? 2) Calcule le coefficient de réduction. 3) Calcule le côté de la trace.`,
      lines: [
        'Un [[carré|triangle|rectangle]], réduction de la base.',
        '$k = \\dfrac{10}{25} =$ [[0,4]].',
        'Côté : $15 \\times k =$ [[6]] cm.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. A lesson not built is a
  //    name alone ──
  check: {
    title: 'Le check-up',
    intro: 'Avant de peindre, un check-up : Pythagore, les réductions, la boule et les faces d’un pavé.',
    topics: {
      pythagore: { name: 'Le théorème de Pythagore' },
      reduction: { name: 'Agrandissement et réduction' },
      boule: {
        name: 'Sphère et boule',
        path: '/courses/college/3e/grandeurs_mesures/volume-boule-et-assemblages',
      },
      solides: { name: 'Les solides' },
      perspective: {
        name: 'Représentations des solides',
        path: '/courses/college/3e/espace_geometrie/representations-des-solides',
      },
    },
    questions: [
      {
        topic: 'boule',
        q: 'Une boule a un diamètre de $18$ cm. Son rayon ?',
        right: '$9$ cm',
        wrong: [
          ['$36$ cm', 'On a doublé le diamètre.'],
          ['$18$ cm', '$18$ cm, c’est le diamètre.'],
        ],
      },
      {
        topic: 'solides',
        q: 'Dans un pavé droit, deux faces opposées sont…',
        right: 'égales et parallèles',
        wrong: [
          ['perpendiculaires', 'Deux faces voisines le sont.'],
          ['de tailles différentes', 'Opposées, elles sont superposables.'],
        ],
      },
      {
        topic: 'perspective',
        q: 'En perspective cavalière, une arête cachée se dessine…',
        right: 'en pointillés',
        wrong: [
          ['en couleur', 'La couleur ne dit pas qu’une arête est cachée.'],
          ['pas du tout', 'Sans elle, le solide ne se lit plus.'],
        ],
      },
      {
        topic: 'reduction',
        q: 'On réduit un carré de $10$ cm de côté avec le coefficient $0{,}3$. Son côté ?',
        right: '$3$ cm',
        wrong: [
          ['$9{,}7$ cm', 'On a soustrait $0{,}3$.'],
          ['$30$ cm', 'Une réduction rend plus petit.'],
        ],
      },
      {
        topic: 'pythagore',
        q: 'Un triangle rectangle a des côtés de l’angle droit de $9$ cm et $12$ cm. Son hypoténuse ?',
        right: '$15$ cm',
        wrong: [
          ['$21$ cm', 'On a additionné les côtés.'],
          ['$225$ cm', '$225$, c’est le carré de l’hypoténuse.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'bac',
      name: 'Le bac de peinture',
      icon: '🎨',
      key: K.nature,
      module: 1,
      set: {
        ...BAC,
        dire1: [
          r('égale à la face du dessous'),
          w(
            'plus petite quand on trempe plus',
            'À $1$, $2$ et $4$ cm, ta trace mesurait toujours $11$ sur $7$.',
            'face-voisine',
          ),
          w('toujours carrée', 'Ton trou mesurait $11$ cm sur $7$ cm.'),
        ],
        dire2: [
          r('la peinture est parallèle à son axe'),
          w('il a des faces rectangulaires', 'Le cylindre n’a que deux faces planes : des disques.'),
          w('on l’a trempé jusqu’à l’axe', 'Trempé de $1$ cm, sa trace était aussi un rectangle.'),
        ],
        // the predictions: a solid, a position, a depth; the shape by eye, then (a rectangle, a disc) its measures
        predict: [
          {
            id: 'face',
            solid: 'pave',
            dims: [11, 5, 7],
            depth: 3,
            ask: 'Le pavé posé sur sa face de $11$ cm sur $5$ cm, trempé de $3$ cm. Le trou sera…',
            shape: 'rectangle',
            sides: [11, 5],
            why: [
              r('Il est parallèle à la face du dessous : il a sa taille'),
              w('La profondeur change ses mesures', 'À $1$, $2$ ou $4$ cm, le trou du pavé à plat restait le même.'),
              w('Il a la taille de la face de devant', 'La peinture touche la face du dessous, pas celle de devant.'),
            ],
          },
          {
            id: 'edge',
            solid: 'cube-edge',
            depth: 2 * Math.SQRT2,
            ask: 'Un cube de $4$ cm tenu par une arête, trempé jusqu’à son milieu. Le trou sera…',
            shape: 'rectangle',
            why: [
              r('Un côté de $4$ cm, l’autre est la diagonale d’une face'),
              w(
                'C’est un carré : le cube a des faces carrées',
                'Le plan coupe le cube en biais : il n’est parallèle à aucune face.',
              ),
              w('C’est une face du cube', 'Aucune face n’est parallèle à la peinture.'),
            ],
          },
          {
            id: 'upright',
            solid: 'cyl',
            depth: 7,
            ask: 'Le cylindre debout, trempé de $7$ cm. Le trou sera…',
            shape: 'disque',
            sides: [4],
            why: [
              r('La peinture est perpendiculaire à l’axe : un disque comme la base'),
              w('Plus on trempe, plus le disque est grand', 'Trempé de $2$ cm, ton disque mesurait déjà $4$ cm.'),
              w('Un rectangle de $7$ cm', 'Debout, la peinture coupe le cylindre comme sa base.'),
            ],
          },
        ],
        shapes: ['rectangle', 'carré', 'disque', 'triangle'],
        marius: [
          r('Pas toujours : ça dépend de la position du cube'),
          w('Il a raison', 'Un cube peut être tenu autrement que par une face ou une arête.'),
          w('Toujours un carré', 'Tenu par une arête, ton trou était un rectangle.', 'face-voisine'),
        ],
        victor: [
          r('Seul le côté de $7$ cm est sûr : l’autre dépend de l’inclinaison'),
          w('Il a raison', 'Penché autrement, ton trou n’avait plus $5$ cm de large.', 'face-voisine'),
          w('Il fallait $11 \\times 7$', '$11$ sur $7$, c’est le pavé à plat.', 'face-voisine'),
        ],
        copy: {
          ask: 'Un pavé droit mesure $11$ cm × $7$ cm × $5$ cm. 1) On le coupe par un plan parallèle à sa face de $11$ cm × $7$ cm : nature et dimensions de la section ? 2) Par un plan parallèle à l’arête de $7$ cm : que peut-on dire ? 3) Un cylindre est coupé par un plan parallèle à son axe : nature de la section ?',
          lines: [
            'Un [[rectangle|carré|triangle]] de $11$ cm sur [[7]] cm.',
            'Un rectangle dont un côté mesure [[7]] cm.',
            'Un [[rectangle|disque|cercle]].',
          ],
        },
      },
    },
    {
      id: 'email',
      name: 'L’émaillage',
      icon: '⚪',
      key: K.boule,
      module: 2,
      set: {
        ...EMAIL,
        dire1: [
          r('du rayon de la boule et de la distance du centre au plan'),
          w(
            'de la profondeur seulement',
            'Trempées de $4$ cm, une boule de $12{,}5$ cm et une de $10$ cm n’ont pas le même cercle.',
            'profondeur',
          ),
          w('du diamètre de la boule seulement', 'Le cercle change quand tu trempes plus.'),
        ],
        dire2: [
          r('OH est perpendiculaire au plan de l’émail, et HM est dans ce plan'),
          w(
            'Parce que OM est un rayon',
            'Tous les points du bord sont à $10$ cm de O : ça ne dit rien de l’angle en H.',
          ),
          w('Parce que la boule est ronde', 'L’angle droit vient de OH, qui tombe tout droit sur le plan.'),
        ],
        trapList: [
          r('Non : le rayon ne double pas'),
          w('Il a raison : deux fois plus profond', 'Trempe-la de $8$ cm et lis le ruban.', 'double'),
          w('Le cercle sera plus petit', 'Trempée plus profond mais au-dessus de O, le cercle grandit.'),
        ],
        victor: [
          r('Il a pris la profondeur, $4$, au lieu de OH, $6$'),
          w('Il fallait additionner', '$10^2 + 4^2$ donnerait un cercle plus grand que la boule.'),
          w('Il fallait $10 - 4$', '$6$, c’est OH, pas le rayon du cercle.', 'profondeur'),
        ],
        copy: {
          ask: 'Une boule de centre O et de rayon $34$ cm est coupée par un plan situé à $16$ cm de O. On note H le pied de la perpendiculaire à ce plan passant par O, et M un point du cercle de section. 1) Quelle est la nature du triangle OHM ? 2) Calcule HM. 3) Conclure.',
          lines: [
            'OHM est rectangle en [[H|O|M]], et $OM =$ [[34]] cm.',
            '$HM^2 = OM^2 - OH^2 =$ [[900]], donc $HM =$ [[30]] cm.',
            'La section est un cercle de centre H et de rayon [[30]] cm.',
          ],
        },
      },
    },
    {
      id: 'pointes',
      name: 'Les pointes',
      icon: '🔺',
      key: K.red,
      module: 3,
      set: {
        ...POINTES,
        dire1: [
          r('la base en plus petit, de même forme'),
          w('un triangle', 'De dessus, ta trace de pyramide était un carré.'),
          w('la base, en même taille', 'Ta trace de $4$ cm se posait $4$ fois sur la base.', 'aire-k'),
        ],
        dire2: [
          r('Les longueurs sont réduites dans le rapport de la profondeur à la hauteur'),
          w('Parce que $12 - 6 = 6$', 'Trempée de $3$ cm, la trace mesurait $2$ cm, pas $12 - 3 = 9$.', 'soustrait'),
          w('Parce que la base mesure $8$', 'La base seule ne dit pas où on coupe.'),
        ],
        estimates: {
          pyr: ['environ $1$ cm', 'environ $3$ cm', 'environ $6$ cm'],
          cone: ['environ $1$ cm', 'environ $3$ cm', 'environ $4$ cm'],
        },
        trapList: [
          r('Non : elle en couvre le quart'),
          w('Il a raison', 'Regarde combien de traces couvrent la base.', 'aire-k'),
          w('Elle couvre toute la base', 'Ta trace de $4$ cm est plus petite que la base de $8$ cm.'),
        ],
        victor: [
          r('Il a soustrait au lieu de multiplier par $\\dfrac{6}{12}$'),
          w('Il a pris la hauteur', 'Il a bien pris la profondeur, $6$.'),
          w('Rien', '$16$ traces de $2$ cm couvrent la base : c’était la pointe trempée de $3$.', 'soustrait'),
        ],
        copy: {
          ask: 'SABCD est une pyramide de sommet S, de base le carré ABCD de côté $12$ cm, et de hauteur $SO = 18$ cm. On la coupe par un plan parallèle à la base, à $6$ cm de S. 1) Quelle est la nature de la section ? 2) Calcule le coefficient de réduction. 3) Calcule le côté de la section.',
          lines: [
            'La section est un [[carré|triangle|rectangle]], réduction de la base.',
            '$k = \\dfrac{6}{18} =$ [[1/3|1/2|3]].',
            'Côté : $12 \\times k =$ [[4]] cm.',
          ],
        },
      },
    },
    {
      id: 'totem',
      name: 'L’affiche du totem',
      icon: '🖼️',
      key: K.dessin,
      module: 4,
      set: {
        ...TOTEM,
        dire1: [
          r('le plan est parallèle à [AB] : [MM’] et [NN’] sont parallèles à [AB] et de même longueur'),
          w('elle a quatre sommets', 'Un losange aussi en a quatre.'),
          w(
            'elle est dessinée avec des angles droits',
            'Sur l’affiche, ses angles ne sont pas droits : c’est la perspective.',
          ),
        ],
        dire2: [
          r('Il est sur la face de gauche, qui est cachée'),
          w('Il est plus court', '[MN] mesure $10$ cm en vrai, pas moins que d’autres côtés pleins.', 'pointilles'),
          w('Il est à l’intérieur du pavé', '[MN] est sur une face, au bord du pavé.', 'pointilles'),
        ],
        // the predictions: N at E, then M at D and N at E — the poster draws them, nothing is typed
        predict: [
          {
            id: 'ne',
            am: 8,
            an: 8,
            ask: 'N est en E, M toujours à $8$ cm de A. La trace sera…',
            cards: [r('un rectangle de $14$ cm sur plus de $10$ cm'), w('un carré', ''), w('un triangle', '')],
          },
          {
            id: 'de',
            am: 10,
            an: 8,
            ask: 'M est en D et N en E. La trace sera…',
            cards: [
              r('le rectangle DCFE'),
              w('un parallélogramme qui n’est pas un rectangle', ''),
              w('la face ADHE', ''),
            ],
          },
        ],
        trapList: [
          r('Non : sur l’affiche, elle est plus étroite'),
          w('Il a raison', 'Pose la règle sur [MN] dessiné.', 'fuyante-vraie'),
          w('Elle est plus large', 'Sur la fuyante, les longueurs se dessinent plus courtes.'),
        ],
        victor: [
          r('Il n’a pas tenu compte du coefficient $0{,}5$ de la fuyante'),
          w('Il a pris la mauvaise arête', 'Il est bien sur [AD].'),
          w('Rien', 'Son point est au-delà de D.', 'fuyante-vraie'),
        ],
        copy: {
          ask: 'ABCDEFGH est un pavé droit avec $AB = 14$ cm, $AD = 10$ cm, $AE = 8$ cm. M est sur [AD] avec $AM = 8$ cm, N sur [AE] avec $AN = 6$ cm. On coupe le pavé par le plan passant par M et N parallèle à (AB). 1) Quelle est la nature de la section ? 2) Calcule MN. 3) Donne les dimensions de la section.',
          lines: [
            'La section est un [[rectangle|carré|triangle]], car le plan est parallèle à l’arête [AB].',
            'Le triangle AMN est rectangle en A : $MN^2 = 8^2 + 6^2 =$ [[100]], $MN =$ [[10]] cm.',
            'La section mesure [[14]] cm sur $MN$.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.nature]: {
      icon: '🎨',
      title: 'La section d’un pavé, d’un cylindre',
      idea: 'La section d’un solide par un plan est la figure que le plan découpe dans le solide. Pavé droit : parallèle à une face, un rectangle égal à cette face ; parallèle à une arête, un rectangle dont un côté est cette arête. Cylindre : perpendiculaire à l’axe, un disque égal à la base ; parallèle à l’axe, un rectangle.',
      formula:
        '\\parallel \\text{face} : \\text{la face} \\quad \\parallel \\text{arête} : \\text{un côté} = \\text{l’arête}',
      method: [
        'À quoi le plan est-il parallèle ?',
        'Ce qui est parallèle au plan garde sa longueur.',
        'Calcule le côté qui manque, souvent avec Pythagore.',
      ],
      trap: 'Un pavé penché sur une arête donne bien un rectangle, mais pas la face voisine : seul le côté de l’arête est sûr.',
      exam: {
        ask: 'Un pavé de $11$ cm × $7$ cm × $5$ cm est coupé par un plan parallèle à sa face de $11$ cm × $7$ cm. Nature et dimensions de la section ?',
        answer: ['Le plan est parallèle à une face.', 'La section est un rectangle de $11$ cm sur $7$ cm.'],
      },
      short: 'parallèle à une face : la face ; à une arête : un côté',
      lab: { kind: 'bac', first: 'flat' },
    },
    [K.boule]: {
      icon: '⚪',
      title: 'La section d’une boule',
      idea: 'La section d’une sphère par un plan est un cercle (d’une boule, un disque), de centre H, le pied de la perpendiculaire au plan passant par O. Si $OH = d$ et R le rayon : $r^2 = R^2 - d^2$. Si le plan passe par O, c’est un grand cercle, de rayon R.',
      formula: 'r^2 = R^2 - OH^2',
      method: ['Trouve OH, pas la profondeur.', 'OHM est rectangle en H.', 'Pythagore donne le rayon $r$.'],
      trap: 'Prendre la profondeur pour OH ; et deux fois plus profond ne donne pas un cercle deux fois plus grand.',
      exam: {
        ask: 'Une boule de rayon $34$ cm est coupée par un plan à $16$ cm de son centre. Rayon de la section ?',
        answer: ['OHM est rectangle en H : $HM^2 = 34^2 - 16^2 = 900$.', '$HM = 30$ : un cercle de rayon $30$ cm.'],
      },
      short: 'un cercle de centre H, $r^2 = R^2 - OH^2$',
      lab: { kind: 'boule', first: 10 },
    },
    [K.red]: {
      icon: '🔺',
      title: 'Pyramide et cône coupés parallèlement à la base',
      idea: 'Coupée par un plan parallèle à la base, une pyramide (un cône) donne une section qui est une réduction de la base, de coefficient $k = \\dfrac{SH’}{SH}$ (S le sommet, H et H’ les pieds de la hauteur). Les longueurs sont multipliées par $k$, les aires par $k^2$.',
      formula: 'k = \\dfrac{SH’}{SH} \\qquad \\text{longueurs} \\times k \\qquad \\text{aires} \\times k^2',
      method: [
        'Mesure depuis le sommet, pas depuis la base.',
        'Le coefficient $k$ : la distance au sommet divisée par la hauteur.',
        'Multiplie les longueurs de la base par $k$.',
      ],
      trap: 'Soustraire au lieu de multiplier ; et à mi-hauteur, la trace couvre le quart de la base, pas la moitié.',
      exam: {
        ask: 'Une pyramide de base carrée de $12$ cm et de hauteur $18$ cm est coupée parallèlement à la base, à $6$ cm du sommet. Côté de la section ?',
        answer: ['$k = \\dfrac{6}{18} = \\dfrac{1}{3}$.', '$12 \\times \\dfrac{1}{3} = 4$ : un carré de $4$ cm.'],
      },
      short: 'une réduction de la base, de coefficient $k$',
      lab: { kind: 'pointe', first: [8, 12, 6] },
    },
    [K.dessin]: {
      icon: '🖼️',
      title: 'Dessiner une section en perspective',
      idea: 'Pour dessiner la section d’un pavé en perspective cavalière, on place ses sommets sur les arêtes : sur une fuyante, une longueur se dessine réduite (ici de moitié). Les côtés parallèles à l’arête coupée se dessinent parallèles à elle ; les côtés posés sur une face cachée, en pointillés.',
      formula: '\\text{fuyante} : \\text{longueur dessinée} = 0{,}5 \\times \\text{longueur vraie}',
      method: [
        'Place chaque sommet : sur une fuyante, la moitié de la longueur vraie.',
        'Trace les côtés parallèles à l’arête coupée.',
        'En pointillés, les côtés posés sur une face cachée.',
      ],
      trap: 'Poser une longueur vraie sur une fuyante : le point part trop loin, parfois au-delà du sommet.',
      exam: {
        ask: 'Dans le pavé ABCDEFGH, $AM = 8$ cm sur [AD] et $AN = 6$ cm sur [AE]. Calcule MN.',
        answer: ['AMN est rectangle en A : $MN^2 = 8^2 + 6^2 = 100$.', '$MN = 10$ cm.'],
      },
      short: 'les sommets sur les arêtes, les côtés cachés en pointillés',
      lab: { kind: 'affiche', first: [8, 6] },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    'face-voisine': { name: 'La trace d’un pavé penché prise pour la face voisine' },
    profondeur: { name: 'La profondeur prise pour la distance OH' },
    double: { name: 'Le rayon qui grandirait comme la profondeur' },
    soustrait: { name: 'La profondeur soustraite au lieu de multiplier par $k$' },
    'aire-k': { name: 'Une aire multipliée par $k$ au lieu de $k^2$' },
    'fuyante-vraie': { name: 'Une longueur vraie posée sur une fuyante' },
    pointilles: { name: 'Un côté caché tracé en trait plein' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre carnets à trier, puis la pointe du totem.',
    questions: [
      {
        key: K.boule,
        q: 'Une boule de rayon $26$ cm est coupée à $10$ cm du centre. Rayon du cercle ?',
        right: '$24$ cm',
        wrong: [
          ['$16$ cm', '$26 - 10$ : une soustraction des longueurs.'],
          ['$36$ cm', 'Le cercle serait plus grand que la boule.'],
        ],
      },
      {
        key: K.red,
        q: 'Une pyramide de base carrée de $16$ cm est coupée parallèlement à la base, aux trois quarts de sa hauteur depuis le sommet. Côté de la section ?',
        right: '$12$ cm',
        wrong: [
          ['$4$ cm', 'C’est le quart de $16$ : la coupe est aux trois quarts.'],
          ['$13$ cm', 'On a soustrait $3$ : il faut multiplier.'],
        ],
      },
      {
        key: K.red,
        q: 'Un cône de rayon $7$ cm est réduit avec $k = \\dfrac{2}{7}$. Rayon de la section ?',
        right: '$2$ cm',
        wrong: [
          ['$5$ cm', 'On a soustrait $2$ : il faut multiplier par $k$.'],
          ['$24{,}5$ cm', 'Une réduction rend plus petit.'],
        ],
      },
      {
        key: K.nature,
        q: 'Un cylindre coupé parallèlement à son axe donne…',
        right: 'un rectangle',
        wrong: [
          ['un disque', 'Un disque vient d’un plan perpendiculaire à l’axe.'],
          ['un triangle', 'Les génératrices restent parallèles : pas de pointe.'],
        ],
      },
      {
        key: K.boule,
        q: 'Une sphère coupée par un plan passant par son centre donne…',
        right: 'un grand cercle',
        wrong: [
          ['un point', 'Un point, c’est un plan qui touche la sphère sans la couper.'],
          ['un petit cercle', 'Par le centre, le cercle a le rayon de la sphère.'],
        ],
      },
    ],
    // four notebooks, three trays: « un rectangle », « un disque », « un carré, réduction de la base »
    sort: [
      {
        key: K.nature,
        text: '📓 Un pavé droit coupé parallèlement à une face : la section est…',
        choices: [
          r('un rectangle'),
          w('un disque', 'Un pavé n’a pas de face ronde.'),
          w('un carré, réduction de la base', 'Le pavé n’a pas de sommet : la section ne rétrécit pas.'),
        ],
      },
      {
        key: K.nature,
        text: '📓 Un cylindre coupé parallèlement à son axe : la section est…',
        choices: [
          r('un rectangle'),
          w('un disque', 'Un disque vient d’un plan perpendiculaire à l’axe.'),
          w('un carré, réduction de la base', 'Le cylindre n’a pas de base carrée.'),
        ],
      },
      {
        key: K.boule,
        text: '📓 Une boule coupée par un plan : la section est…',
        choices: [
          r('un disque'),
          w('un rectangle', 'La boule n’a ni face ni arête.'),
          w('un carré, réduction de la base', 'La boule n’a pas de base.'),
        ],
      },
      {
        key: K.red,
        text: '📓 Une pyramide à base carrée coupée parallèlement à sa base : la section est…',
        choices: [
          r('un carré, réduction de la base'),
          w('un rectangle', 'Elle a la forme de la base : un carré.'),
          w('un disque', 'La base est carrée, pas ronde.'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    bac: {
      hello: 'Voici la salle d’arts plastiques. Mme Vasseur : « Le totem se peint au trempé ! »',
      tray: 'Le bac, la pince, les solides de bois. À droite, la peinture vue de dessus, en vrai.',
      goalFlat: 'Le pavé à plat',
      goalTilt: 'Le pavé penché',
      goalCyl: 'Le cylindre',
      flat: 'Maëlys a serré le pavé à plat dans la pince. Trempe-le de $2$ cm : quelle forme a le trou ?',
      dipQ: 'Appuie sur « Tremper ».',
      dipBtn: 'Tremper',
      flatHole: 'Un trou de $11$ cm sur $7$ cm. Sur le pavé, une ligne de peinture fait le tour, à $2$ cm du bas.',
      depthQ: 'Règle une autre profondeur avec la poignée de la pince, puis trempe.',
      depthHow: 'Glisse la poignée le long de la règle.',
      depthSame: 'Le pavé vient d’être trempé à cette profondeur : choisis-en une autre.',
      depthLog: (d, a, b) => `à ${his(d)} cm : ${a} cm × ${b} cm`,
      flatSame: 'À chaque profondeur, le même trou : $11$ sur $7$, comme la face du dessous.',
      stand: 'Maëlys pose le pavé debout, sur sa face de $7$ cm sur $5$ cm.',
      standHole: 'Le trou mesure $7$ cm sur $5$ cm : encore la face du dessous.',
      tilt: 'Marius : « Et si on le penche ? » La pince tourne autour de l’arête de $7$ cm.',
      tiltQ: 'Penche le pavé avec la poignée, puis trempe-le.',
      tiltHow: 'Fais tourner la poignée autour de la charnière.',
      tiltFlat: 'À plat, c’est le trou de tout à l’heure : penche-le.',
      tiltSame: 'Tu l’as déjà trempé penché ainsi : choisis une autre inclinaison.',
      tiltLog: (k, w2) => `essai ${k} : 7 cm × ${w2} cm`,
      tiltMore: 'Encore un côté de $7$ cm. Essaie une autre inclinaison.',
      tiltNamed:
        'Mme Vasseur : « La peinture reste parallèle à l’arête de $7$ cm : la trace garde un côté de $7$ cm. »',
      cyl: 'Voici le cylindre : $4$ cm de diamètre, $10$ cm de long. Il est debout dans la pince.',
      cylQ: 'Trempe le cylindre debout.',
      cylDisc: 'Un disque de $4$ cm de diamètre : le même que la base.',
      layQ: 'Couche le cylindre : tourne la poignée jusqu’en bas, puis trempe.',
      layHow: 'Fais tourner la poignée autour de la charnière.',
      layNot: 'Le cylindre est encore debout : couche-le.',
      layHole: 'Couché, trempé de $2$ cm : un rectangle de $10$ cm sur $4$ cm.',
      lowQ: 'Règle la pince à $1$ cm, puis trempe.',
      lowNot: 'Le ruban attend une trempe de $1$ cm.',
      lowHole: 'Trempé de $1$ cm : encore un rectangle de $10$ cm de long, moins large. Le ruban lit $3{,}46$ cm.',
      cylNamed: 'Debout, un disque comme la base ; couché, un rectangle de la longueur du cylindre.',
      dire1Q: 'Un pavé trempé à plat donne une trace…',
      named1: 'Oui : le trou a la forme et la taille de la face parallèle à la peinture.',
      dire2Q: 'Le cylindre couché donne un rectangle parce que…',
      named2: 'Oui : la peinture est parallèle à l’axe du cylindre.',
      predict: 'À toi de prévoir AVANT de tremper : la forme du trou, puis ses mesures.',
      bigQ: 'Son grand côté, en cm ?',
      smallQ: 'Son petit côté, en cm ?',
      diamQ: 'Son diamètre, en cm ?',
      predSmall: 'tape le nombre',
      predNo: (s) => `Ton trou : ${s}. Regarde celui de la peinture.`,
      predSizeNo: 'Ton dessin, en orange, à côté du trou de la peinture.',
      predOk: 'Bien vu : le trou est exactement ton dessin.',
      whyQ: 'Pourquoi ?',
      predNext: 'Un autre solide arrive.',
      square: 'Mme Vasseur veut une trace CARRÉE avec ce pavé. Marius l’a penché.',
      squareQ: 'Descends la pince jusqu’à ce que le trou soit un carré.',
      squareHow: 'Glisse la poignée : le ruban mesure le trou.',
      squareNo: (x) => `Ton trou mesure $7$ cm sur $${his(x).replace(',', '{,}')}$ cm : ce n’est pas un carré.`,
      squareOk: 'Un carré de $7$ cm ! Les traits de peinture sont à $5{,}6$ cm et à $4{,}2$ cm de l’arête.',
      marius: 'Marius : « Avec un cube, la trace est toujours un carré ou un rectangle. »',
      mariusQ: 'Qu’en penses-tu ?',
      corner: 'Mme Vasseur tient un cube de $4$ cm par un coin et le trempe de $1$ cm.',
      cornerOk: 'Un triangle ! Le plan n’est parallèle ni à une face ni à une arête : la trace change de forme.',
      victor: 'Victor : « Le pavé penché sur son arête de $7$ cm donne une trace de $7$ sur $5$, la face voisine. »',
      victorQ: 'Qu’a dit Victor ?',
      victorOk: 'Oui : seul le côté de $7$ cm est sûr.',
      copy: 'Dernière étape du bac : les mesures du pavé, comme au brevet.',
    },
    email: {
      hello: 'Voici l’atelier de M. Lenoir, céramiste. Il émaille la boule du totem.',
      board: 'Sur sa planche, la boule coupée par son milieu : un disque de $10$ cm de rayon et son centre O.',
      goalTwo: 'Quatre centimètres',
      goalMid: 'Jusqu’au milieu',
      dip: 'M. Lenoir : « Trempe-la de $4$ cm. Quel rayon aura le cercle de la trace ? »',
      dipQ: 'Appuie sur « Émailler ».',
      dipBtn: 'Émailler',
      hole: 'Vu de dessus, le trou dans l’émail est un cercle. Son rayon ? On ne le voit pas encore.',
      slideQ: 'Fais glisser le point M sur le bord, jusqu’à l’émail.',
      slideHow: 'Glisse le point M.',
      slideNo: 'M n’est pas encore sur la ligne de l’émail.',
      ohm: 'Le triangle OHM : OM est un rayon, $10$ cm. La boule plonge de $4$ cm : $OH = 10 - 4 = 6$.',
      rQ: 'Le rayon $r$ du cercle, en cm ?',
      rSmall: 'tape le nombre',
      rNo: (v) =>
        `Ton cercle de rayon ${his(v)} cm, en orange : il ${v > 8 ? 'dépasse du' : 'ne remplit pas le'} trou.`,
      rDepth: 'Ton cercle prend $4$, la profondeur, pour OH : il est presque aussi grand que la boule.',
      rOk: '$r^2 = 10^2 - 6^2 = 64$, donc $r = 8$ : ton cercle tombe pile sur le trou.',
      mid: 'Maëlys : « Et si on la trempe jusqu’au milieu, de $10$ cm ? »',
      midQ: 'Descends la tige jusqu’à $10$ cm.',
      midHow: 'Glisse la poignée de la tige.',
      midShort: (d) => `Trempée de ${his(d)} cm : le milieu est à $10$ cm.`,
      midSlideQ: 'Fais glisser M jusqu’à l’émail.',
      midOk: 'H est en O : $OH = 0$ et $r = 10$. Le plan passe par le centre : c’est un grand cercle.',
      deeper: 'Plus profond, à $15$ cm : le trou rétrécit de nouveau.',
      dire1Q: 'Pour trouver le rayon du cercle, on a besoin…',
      named1: 'Oui : le rayon de la boule, et OH.',
      dire2Q: 'Pourquoi OHM est-il rectangle en H ?',
      named2: 'Oui : OH tombe tout droit sur le plan de l’émail.',
      predict: 'D’autres boules pour le totem. Prévois le rayon AVANT de les tremper.',
      estQ: (c) => `Une boule de ${his(c.R)} cm de rayon, trempée de ${his(c.d)} cm. Son cercle sera…`,
      estBigBtn: 'plus grand que celui de $8$ cm',
      estSmallBtn: 'plus petit que celui de $8$ cm',
      predQ: (c) => `Boule de ${his(c.R)} cm, trempée de ${his(c.d)} cm : le rayon du cercle, en cm ?`,
      predNo: (v) => `Ton cercle de rayon ${his(v)} cm, en orange, à côté du trou. Une autre boule arrive.`,
      predOk: 'Bien vu : ton cercle tombe pile sur le trou.',
      reverse: 'M. Lenoir veut un cercle de rayon $8$ cm sur la boule de $10$. À quelle profondeur la tremper ?',
      reverseQ: 'Descends la tige : la boule se trempe à TA profondeur.',
      revNo: (d, x) => `Trempée de ${his(d)} cm : un cercle de rayon ${his(x)} cm.`,
      revOne: 'Un cercle de $8$ cm ! Marius : « Et si on la trempe beaucoup plus ? »',
      revAgainQ: 'Trouve l’autre profondeur.',
      revSame: 'C’est la profondeur que tu as déjà trouvée.',
      revTwo: 'Deux réponses : à $4$ cm, H est au-dessus de O ; à $16$ cm, H est en dessous.',
      trap: 'Marius : « Trempée de $8$ cm au lieu de $4$, le cercle aura un rayon de $16$ cm. »',
      trapQ: 'Qu’en penses-tu ?',
      trapDip: 'La boule trempée de $8$ cm : le ruban lit $9{,}8$ cm.',
      trapOk: 'Le rayon ne grandit pas comme la profondeur.',
      victor: 'Victor écrit : « $r^2 = 10^2 - 4^2$, donc $r \\approx 9{,}17$. »',
      victorQ: 'Qu’a fait Victor ?',
      victorOk: 'Oui : OH n’est pas la profondeur. Ici, $OH = 6$.',
      copy: 'Dernière étape de l’atelier : une boule de $34$ cm, comme au brevet.',
    },
    pointes: {
      hello: 'Retour au hall du collège. Les pointes du totem attendent leur peinture.',
      table: 'La pointe de la pyramide, tête en bas : base carrée de $8$ cm, hauteur $12$ cm.',
      goalPyr: 'La pyramide',
      goalCone: 'Le cône',
      dip: 'Mme Vasseur : « Trempe la pointe de $6$ cm. »',
      dipQ: 'Appuie sur « Tremper ».',
      dipBtn: 'Tremper',
      traceSq: 'La trace est un carré. Le ruban lit $4$ cm.',
      stampQ: 'Combien de traces pour couvrir la base ? Pose des tampons sur la base.',
      stampHow: 'Glisse le tampon sur la base, ou clique dessus.',
      stampOver: 'Cette case de la base a déjà sa trace.',
      covered: '$4$ traces couvrent la base : côté $4 = 8 \\times \\dfrac{6}{12}$.',
      three: 'Maintenant, trempe la pointe de $3$ cm.',
      threeQ: 'Règle la pince à $3$ cm, puis trempe.',
      depthHow: 'Glisse la poignée le long de la règle.',
      notThree: 'Le ruban attend une trempe de $3$ cm.',
      traceTwo: 'Trempée de $3$ cm : une trace de $2$ cm de côté.',
      rowQ: 'Pose une rangée de tampons le long du bord de la base.',
      rows: 'Une rangée de $4$, et $4$ rangées : $16$ traces couvrent la base.',
      nine: 'Et trempée de $9$ cm ?',
      nineQ: 'Règle la pince à $9$ cm, puis trempe.',
      notNine: 'Le ruban attend une trempe de $9$ cm.',
      traceSix: 'Une trace de $6$ cm : posée sur la base, elle laisse une bande. $\\dfrac{9}{12} = \\dfrac{3}{4}$.',
      cone: 'Voici la pointe du cône : rayon de la base $4{,}8$ cm, hauteur $7{,}2$ cm. Trempe-la de $2{,}4$ cm.',
      coneCut: 'La trace est un disque. À côté, le cône coupé par son axe : deux triangles de même forme.',
      coneRQ: 'Le rayon de la trace, en cm ?',
      coneSmall: 'tape le nombre',
      coneNo: (v) => `Ton disque de rayon ${his(v)} cm, en orange, sur la trace.`,
      coneSub: 'Tu as soustrait $2{,}4$ : la trace ne garderait pas la forme de la base.',
      coneOk: 'Maëlys : « $2{,}4$, c’est le tiers de $7{,}2$ : le cercle a le tiers du rayon, $1{,}6$ cm. »',
      dire1Q: 'La trace d’une pointe trempée est…',
      named1: 'Oui : la base en plus petit.',
      dire2Q: 'Pourquoi le côté de la trace est-il $8 \\times \\dfrac{6}{12}$ ?',
      named2: 'Oui : profondeur divisée par hauteur.',
      predict: 'D’autres pointes. Prévois la taille de la trace AVANT de tremper.',
      estQ: (c) =>
        c.kind === 'pyr'
          ? `Pyramide : base de ${his(c.a)} cm, hauteur ${his(c.h)} cm, trempée de ${his(c.t)} cm. La trace aura…`
          : `Cône : rayon ${his(c.a)} cm, hauteur ${his(c.h)} cm, trempé de ${his(c.t)} cm. La trace aura…`,
      predQ: (c) => (c.kind === 'pyr' ? 'Le côté de la trace, en cm ?' : 'Le rayon de la trace, en cm ?'),
      predNo: (v) => `Ta trace de ${his(v)} cm, en orange, sur celle de la peinture. Une autre pointe arrive.`,
      predOk: 'Bien vu : ta trace tombe pile sur celle de la peinture.',
      reverse: 'Une trace de $2$ cm de côté avec la pyramide de $8$ et $12$ : à quelle profondeur la tremper ?',
      reverseQ: 'Règle la profondeur, puis trempe.',
      revNo: (t, x) => `Trempée de ${his(t)} cm : une trace de ${his(x)} cm.`,
      revOk: 'Trempée de $3$ cm : une trace de $2$ cm. $8 \\times \\dfrac{3}{12} = 2$.',
      trap: 'Marius : « Trempée de $6$ sur $12$, la trace couvre la moitié de la base. »',
      trapQ: 'Qu’en penses-tu ?',
      trapShow: '$4$ traces couvrent la base : chacune en couvre le quart.',
      trapOk: 'Les côtés sont divisés par $2$, l’aire par $4$.',
      victor: 'Victor : « Trempée de $6$, la trace a pour côté $8 - 6 = 2$. »',
      victorQ: 'Qu’a fait Victor ?',
      victorOk: 'Oui : il fallait multiplier par $\\dfrac{6}{12}$.',
      copy: 'Dernière étape du hall : une pyramide d’exercice, comme au brevet.',
    },
    totem: {
      hello: 'Retour en arts plastiques. Sur le mur, l’affiche du totem : le pavé du pied, en perspective.',
      goalDraw: 'La trace sur l’affiche',
      goalWidth: 'La largeur de la trace',
      ask1: 'Mme Vasseur : « La trace du pavé penché le long de [AB] passe à $8$ cm de A sur [AD]… »',
      ask2: '« … et à $6$ cm de A sur [AE]. Dessine-la sur l’affiche. »',
      mnQ: 'Place M sur [AD] et N sur [AE].',
      mnHow: 'Glisse les points M et N le long des arêtes.',
      past: (cm) =>
        `Sur le dessin, [AD] est réduite de moitié : ${his(cm)} cm dessinés, ce serait ${his(2 * cm)} cm en vrai, plus loin que D.`,
      parQ: 'M et N sont placés ? Trace le plan parallèle à [AB].',
      parBtn: 'Parallèle à [AB]',
      mNo: (am, an) => `Ton M est à ${his(am)} cm de A et ton N à ${his(an)} cm : relis la consigne de Mme Vasseur.`,
      drawn: 'Le plan coupe [BC] en M’ et [BF] en N’ : la trace est MNN’M’.',
      dashQ: 'Mets en pointillés les côtés cachés : touche-les, puis valide.',
      dashHow: 'Touche un côté pour le mettre en pointillés, ou le remettre en trait plein.',
      dashBtn: 'C’est fait',
      dashSeen: (name, face) => `${name} est sur la face ${face}, qu’on voit.`,
      dashMissing: 'Un côté posé sur une face cachée est encore en trait plein.',
      dashOk: 'Oui : [MM’] est sur la face du dessous, [MN] sur la face de gauche ; elles sont cachées.',
      width: 'Maëlys : « Quelles dimensions aura la bande de peinture ? »',
      mnTypeQ: 'MN est dans la face ADHE, rectangle en A. Calcule MN, en cm.',
      mnSmall: 'tape le nombre',
      mnNo: (v) => `Avec $MN = ${his(v).replace(',', '{,}')}$, le triangle AMN de la face ne se referme pas.`,
      mnSum: 'Tu as additionné $8$ et $6$ : MN est l’hypoténuse du triangle AMN.',
      mnOk: '$MN^2 = 8^2 + 6^2 = 100$, $MN = 10$. La trace : un rectangle de $14$ cm sur $10$ cm.',
      dire1Q: 'La trace MNN’M’ est un rectangle parce que…',
      named1: 'Oui : le plan est parallèle à l’arête [AB].',
      dire2Q: 'Pourquoi [MN] est-il en pointillés ?',
      named2: 'Oui : la face de gauche est cachée.',
      predict: 'Deux autres traces. Prévois-les, puis l’affiche les dessine.',
      predSeen: 'Voici la trace dessinée.',
      predNe: 'N en E : un rectangle de $14$ cm sur $\\sqrt{128}$, environ $11{,}3$ cm.',
      predDe: 'M en D, N en E : le rectangle DCFE, de $14$ cm sur $\\sqrt{164}$, environ $12{,}8$ cm.',
      reverse: 'Sur une autre affiche, la trace mesure $14$ cm sur $10$ cm, avec $AN = 6$. Où est M ?',
      reverseQ: 'Glisse M jusqu’à ce que MN mesure $10$ cm.',
      revNo: (am, mn) => `M à ${his(am)} cm de A : MN mesure ${his(mn)} cm.`,
      revOk: 'M est à $8$ cm de A : $\\sqrt{8^2 + 6^2} = 10$.',
      trap: 'Marius : « Sur l’affiche, la bande mesure $10$ cm de large, comme en vrai. »',
      trapQ: 'Qu’en penses-tu ?',
      trapRuler: 'La règle posée sur [MN] dessiné lit environ $4{,}2$ cm.',
      trapOk: 'Une figure en perspective ne garde pas toutes les longueurs.',
      victor: 'Victor a placé M à $8$ cm DESSINÉS de A, le long de [AD].',
      victorQ: 'Qu’a fait Victor ?',
      victorOk: 'Oui : sur la fuyante, une longueur se dessine à moitié.',
      copy: 'Dernière étape de l’affiche : la trace dans le pavé, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
