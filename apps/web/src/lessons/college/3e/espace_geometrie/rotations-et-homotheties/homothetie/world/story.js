/**
 * « Ombres et lumière » — the STORY of `homothetie` in its flat world `shadow-light` (kit2d): everything the engine
 * plays, nothing it draws. Design: docs/reports/DESIGN_2D_HOMOTHETIE.md.
 * The spring holidays at the MJC of the town: a week « Ombres et lumière ». Mme Lefort, the animatrice, prepares a
 * shadow show with the young; M. Kessler, of the photo club, lends his darkroom. Nour and Basile take part; Hugo's
 * mistakes are discussed. Zéro is with them, on foot, indoors. One key a place (`yard.js › K`):
 *   1 « La table d’ombres »  (P1, rapport-positif) a lamp hangs 84 cm above a light table; a glass plate raised on its
 *                             stand casts a shadow k = 84 ÷ (84 − h) times as far from the lamp's foot, on the ray;
 *   2 « Le labo photo »      (P2, rapport-negatif) the enlarger's light crosses the lens: the image is on the other side,
 *                             5 times as far — the ratio −5, never printed on the dial;
 *   3 « Le spectacle »       (P3, rapport-longueurs) the shadow theatre: the ratio read on two lengths, the shadow's and
 *                             the puppet's, or the lamp–drap and lamp–puppet distances; the pinhole box upside down.
 * The opening question — a puppet of 23 cm at 1,6 m of a lamp 6,4 m from the drap — is proved at the end as a brevet
 * copy (k = 4, then 92 cm). Every number is computed again by `story.test.js` with its own oracle. Rules: a wrong
 * answer is told by HIS value, never followed by the right one; no clock; choices dealt anew. French typography is
 * set by `deep()` below.
 */
import { voiceOf } from './voice';

/** The three keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { positif: 'rapport-positif', negatif: 'rapport-negatif', longueurs: 'rapport-longueurs' };

const BASE = '/courses/college';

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
/** HIS number as a sentence writes it (a comma, a minus sign « − »). */
const his = (v) => {
  const t = Math.round(v * 1000) / 1000;
  const [i, d] = String(Math.abs(t)).split('.');
  return `${t < 0 ? '−' : ''}${i}${d ? `,${d}` : ''}`;
};

// ── the numbers of the story, re-computed by `story.test.js` ──
// the opening question: the lamp 6,4 m from the drap, a puppet of 23 cm at 1,6 m from the lamp
export const HOOK = { drap: 6.4, puppet: 1.6, h: 23 };
const HOOK_SAYS = `Pour le spectacle, la lampe est à ${his(HOOK.drap)} m du drap. Basile tient une marionnette de ${HOOK.h} cm, parallèle au drap, à ${his(HOOK.puppet)} m de la lampe.`;
// place 1: the lamp 84 cm above the table, the plate's four heights, the bird, the hedgehog, the predictions, the star
export const TABLE_SET = {
  lamp: 84,
  heights: [28, 36, 49, 56],
  bird: [
    [40, 9],
    [28, 21],
    [21, 20],
    [35, 12],
  ],
  hog: { h: 28, nose: { d: 18, a: 50 }, tail: { d: 46, a: 20 } },
  hugo: 55,
  predict: [
    { h: 49, d: 15, a: 36 },
    { h: 36, d: 28, a: 26 },
    { h: 56, d: 17, a: 42 },
    { h: 28, d: 27, a: 14 },
  ],
  star: { h: 28, shadow: 66, a: 9 },
  copy: { k: 1.75, OA: 26, side: 6.4 },
};
// place 2: the enlarger (ratio −5), the cat's eye and tail on the negative (mm), the predictions, the print
export const LABO_SET = {
  k: -5,
  eye: [12, 5],
  tail: [-8, -15],
  hugo: [60, 25],
  predict: [
    { k: -3, d: 23, a: 45 },
    { k: -2.5, d: 22, a: 135 },
    { k: -6, d: 19, a: 225 },
  ],
  reverse: { print: 70, a: 160 },
  copy: { k: -3, OA: 2.3, BC: 1.7 },
};
// place 3: the shadow theatre (cm), the dragon, the cat, the pinhole box, the predictions, the reverse, Hugo's ratio
export const SHOW_SET = {
  dragon: { h: 28, shadow: 98, drap: 385, d: 110 },
  cat: { h: 19, shadow: 85.5, drap: 405, d: 90 },
  pinhole: { candle: 15, d: 38, screen: 9.5 },
  predict: [
    { kind: 'drap', h: 64, s: 352 },
    { kind: 'drap', h: 17, s: 55.25 },
    { kind: 'trou', d: 27, screen: 10.8 },
  ],
  reverse: { k: 2.8, h: 16 },
  hugo: { drap: 385, d: 110 },
  copy: { OA: 1.7, OA2: 5.1, AB: 19 },
};

const STORY0 = {
  title: 'Ombres et lumière',
  subtitle: 'Une semaine d’atelier à la MJC',
  lead: '🔦 Ombres et lumière',
  hello: 'Vacances de printemps : à la MJC, c’est la semaine « Ombres et lumière ». Trois ateliers : on y va !',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `${HOOK_SAYS} Combien mesure l’ombre de la marionnette sur le drap ?`,
    answers: [
      ['quatre', '92 cm'],
      ['ajoute', '27 cm'],
      ['multiplie', '147,2 cm'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de la semaine. En route pour la MJC !',
    right: 'quatre',
    key: K.longueurs,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: '$k = 6{,}4 \\div 1{,}6 = 4$, puis $23 \\times 4 = 92$ cm',
    closeSay: 'Dernière étape : la marionnette du début, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: `La lampe $O$ est à 6,4 m du drap. La marionnette $[AB]$, haute de 23 cm, est à 1,6 m de la lampe, parallèle au drap ; son ombre sur le drap est $[A'B']$. 1) Quel est le rapport de l’homothétie de centre $O$ qui envoie la marionnette sur son ombre ? 2) Calcule la hauteur de l’ombre.`,
      lines: [
        "$k = \\dfrac{OA'}{OA} = 6{,}4 \\div 1{,}6 =$ [[4]]",
        "$A'B' = k \\times AB = 4 \\times 23 =$ [[92]] cm",
        'L’ombre mesure [[92]] cm : la marionnette est agrandie [[4]] fois.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro: 'Avant l’atelier, un check-up : proportions, produit en croix, demi-tour, Thalès.',
    topics: {
      propor: { name: 'Proportionnalité' },
      quatrieme: { name: 'Quatrième proportionnelle' },
      symetrie: { name: 'Symétrie centrale (5e)' },
      thales: {
        name: 'Thalès : la configuration papillon',
        path: `${BASE}/3e/espace_geometrie/thales-et-triangles-semblables/thales-configuration-papillon`,
      },
    },
    questions: [
      {
        topic: 'propor',
        q: 'Avec le coefficient de proportionnalité $1{,}6$, l’image de $5{,}5$ est…',
        right: '$8{,}8$',
        wrong: [
          ['$7{,}1$', '$7{,}1$, c’est $5{,}5 + 1{,}6$ : le coefficient multiplie.'],
          ['$3{,}4$', 'Ce nombre est plus petit que $5{,}5$ : le coefficient $1{,}6$ agrandit.'],
        ],
      },
      {
        topic: 'quatrieme',
        q: '$\\dfrac{6}{3{,}5} = \\dfrac{x}{9{,}1}$. Combien vaut $x$ ?',
        right: '$15{,}6$',
        wrong: [
          ['$5{,}3$', 'Le produit en croix a été fait de travers : $3{,}5 \\times 9{,}1 \\div 6 \\approx 5{,}3$.'],
          ['$11{,}6$', '$11{,}6$, c’est $6 + 9{,}1 - 3{,}5$ : les nombres ont été ajoutés.'],
        ],
      },
      {
        topic: 'symetrie',
        q: "$O$ est le milieu de $[MM']$. Alors $M'$ est l’image de $M$ par…",
        right: 'la symétrie de centre $O$',
        wrong: [
          ['une symétrie d’axe', 'Une symétrie d’axe retourne la figure comme un miroir, sans centre.'],
          ['une translation', 'Une translation fait glisser la figure : aucun point n’est le milieu.'],
        ],
      },
      {
        topic: 'thales',
        q: "Dans la configuration papillon de Thalès, les droites $(AB)$ et $(A'B')$ sont…",
        right: 'parallèles',
        wrong: [
          ['perpendiculaires', 'Des droites perpendiculaires forment un angle droit : Thalès ne le demande pas.'],
          ['sécantes en $O$', "Ce sont les droites $(AA')$ et $(BB')$ qui se coupent en $O$."],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'table',
      name: 'La table d’ombres',
      icon: '💡',
      key: K.positif,
      module: 1,
      set: {
        ...TABLE_SET,
        dire1: [
          r('est sur la demi-droite du pied de la lampe vers ce point, $k$ fois plus loin'),
          w(
            'est plus loin du même nombre de centimètres',
            'Le nez s’est éloigné de 9 cm, la queue de 23 cm : pas du même nombre de centimètres.',
            'ajoute',
          ),
          w('est n’importe où autour du point', 'Chaque ombre est tombée sur son rayon, qui part du pied de la lampe.'),
        ],
        dire2: [
          r('3 fois plus loin du pied que le point'),
          w(
            '56 cm plus loin que le point',
            'La jauge lit « × 3 » : la hauteur de la plaque n’est pas ajoutée.',
            'ajoute',
          ),
          w('2 fois plus loin que le point', 'La jauge lit « × 3 » à 56 cm : l’ombre est plus loin que le double.'),
        ],
        trapList: [
          r('Non : les rayons du soleil sont parallèles, l’ombre garde la taille'),
          w('Oui, comme avec la lampe', 'Les rayons du soleil ne se croisent pas au pied d’une lampe.'),
          w('Elle est plus petite', 'Des rayons parallèles ne rétrécissent pas l’ombre.'),
        ],
        hugoList: [
          r('Il a ajouté 9 au lieu de multiplier par 1,5'),
          w(
            'Il s’est trompé de demi-droite',
            'Sa marque est bien sur le rayon de la queue : c’est sa distance qui ne va pas.',
          ),
          w('Il a multiplié par 9', '$46 \\times 9 = 414$ : la marque serait hors de la table.', 'ajoute'),
        ],
        copy: {
          ask: "$A'$ est l’image de $A$ par l’homothétie de centre $O$ et de rapport $1{,}75$, avec $OA = 26$ cm. Un côté d’un motif mesure $6{,}4$ cm. 1) Où est le point $A'$ ? 2) Calcule $OA'$. 3) Calcule la longueur de l’image du côté.",
          lines: [
            "$A'$ est sur la demi-droite [[$[OA)$|$[AO)$|$(OA)$ de l’autre côté de $O$]].",
            "$OA' = 1{,}75 \\times 26 =$ [[45,5]] cm",
            'L’image du côté mesure $1{,}75 \\times 6{,}4 =$ [[11,2]] cm.',
          ],
        },
      },
    },
    {
      id: 'labo',
      name: 'Le labo photo',
      icon: '📷',
      key: K.negatif,
      module: 2,
      set: {
        ...LABO_SET,
        dire1: [
          r('est sur la droite qui passe par la lentille, de l’autre côté, 5 fois plus loin'),
          w(
            'est du même côté, 5 fois plus loin',
            'La lumière traverse la lentille : l’œil du chat est arrivé de l’autre côté.',
            'meme-cote',
          ),
          w(
            'est de l’autre côté, à la même distance',
            'L’agrandisseur lit « × 5 » : la photo est plus grande que le négatif.',
          ),
        ],
        trapList: [
          r('Non : l’image est retournée comme dans un miroir, une homothétie garde le sens des figures'),
          w(
            'Oui, c’est toujours un agrandissement',
            'Agrandie, oui, mais la queue du chat a changé de côté comme dans un miroir.',
          ),
          w(
            'Oui, de rapport 5',
            'Avec un rapport, chaque point serait sur sa droite par la lentille : ici, l’image est retournée.',
          ),
        ],
        hugoList: [
          r('Il a oublié que l’image passe de l’autre côté de la lentille'),
          w('Il s’est trompé de distance', 'Son épingle est bien 5 fois plus loin : c’est le côté qui ne va pas.'),
          w('Rien : son épingle est juste', 'Son épingle est du même côté que l’œil du négatif.', 'meme-cote'),
        ],
        copy: {
          ask: "On considère l’homothétie de centre $O$ et de rapport $-3$. On a $OA = 2{,}3$ cm et $BC = 1{,}7$ cm ; $A'$, $B'$, $C'$ sont les images de $A$, $B$, $C$. 1) Où est le point $A'$ ? 2) Calcule $OA'$. 3) Calcule $B'C'$.",
          lines: [
            "$A'$ est sur la droite $(OA)$, [[de l’autre côté de $O$|du même côté que $A$]].",
            "$OA' = 3 \\times 2{,}3 =$ [[6,9]] cm",
            "$B'C' = 3 \\times 1{,}7 =$ [[5,1]] cm",
          ],
        },
      },
    },
    {
      id: 'spectacle',
      name: 'Le spectacle',
      icon: '🎭',
      key: K.longueurs,
      module: 3,
      set: {
        ...SHOW_SET,
        dire1: [
          r(
            'diviser une longueur de l’ombre par la longueur de la marionnette, ou la distance lampe-drap par la distance lampe-marionnette',
          ),
          w(
            'soustraire la hauteur de la marionnette à celle de l’ombre',
            '$98 - 28 = 70$ : l’ombre n’est pas 70 fois plus grande.',
            'ajoute',
          ),
          w(
            'diviser par la distance marionnette-drap',
            'Les distances se mesurent depuis la lampe, le centre : $3{,}85 \\div 2{,}75$ ne donne pas $3{,}5$.',
            'depuis-centre',
          ),
        ],
        trapList: [
          r('Non : la marionnette n’est plus parallèle au drap, Thalès ne s’applique pas'),
          w(
            'Oui, de rapport 3,5',
            'Mesure le haut et le bas : l’ombre penchée n’est pas 3,5 fois la marionnette partout.',
          ),
          w('Oui, une réduction', 'L’ombre est plus grande que la marionnette : ce ne serait pas une réduction.'),
        ],
        hugoList: [
          r('Il a mesuré depuis le drap au lieu de mesurer depuis la lampe'),
          w(
            'Il a divisé à l’envers',
            '$2{,}75 \\div 1{,}1 = 2{,}5$ : le sens de la division est bon, c’est la distance qui ne va pas.',
            'inverse',
          ),
          w(
            'Rien : 2,5 est juste',
            'Avec $2{,}5$, l’ombre du dragon mesurerait $70$ cm, pas $98$ cm.',
            'depuis-centre',
          ),
        ],
        copy: {
          ask: "Dans des triangles emboîtés de sommet $O$, on a $OA = 1{,}7$ m, $OA' = 5{,}1$ m, $AB = 19$ cm, et les droites $(AB)$ et $(A'B')$ sont parallèles. 1) Calcule le rapport de l’homothétie de centre $O$ qui envoie $A$ sur $A'$. 2) Calcule $A'B'$. 3) Quelle propriété justifie ce calcul ?",
          lines: [
            "$k = \\dfrac{OA'}{OA} = 5{,}1 \\div 1{,}7 =$ [[3]]",
            "$A'B' = 3 \\times 19 =$ [[57]] cm",
            'C’est la propriété de [[Thalès|Pythagore]] dans les triangles emboîtés.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.positif]: {
      icon: '💡',
      title: 'L’homothétie de rapport positif',
      idea: "La lampe est le centre $O$. L’ombre d’un point $M$ est son image $M'$ par l’homothétie de centre $O$ et de rapport $k$ : sur la demi-droite $[OM)$, $k$ fois plus loin. Si $k > 1$, c’est un agrandissement ; si $0 < k < 1$, une réduction.",
      formula: "M' \\in [OM) \\qquad OM' = k \\times OM",
      method: [
        'Je trace la demi-droite qui part du centre $O$ et passe par le point $M$ choisi.',
        'Je multiplie la distance $OM$ par le rapport $k$.',
        "Je place $M'$ sur cette demi-droite, à cette distance de $O$.",
      ],
      trap: 'Ajouter au lieu de multiplier : $18 + 9 = 27$ mais $46 + 9 = 55$, alors que l’ombre de la queue est à $1{,}5 \\times 46 = 69$ cm.',
      exam: {
        ask: 'Rapport $1{,}5$, le nez du hérisson à 18 cm du pied de la lampe : où est son ombre ?',
        answer: ["$OM' = 1{,}5 \\times 18 = 27$ cm", 'sur la demi-droite qui part du pied de la lampe vers le nez.'],
      },
      short: 'la même demi-droite, × k',
      lab: { kind: 'lampe', first: 1.5 },
    },
    [K.negatif]: {
      icon: '📷',
      title: 'L’homothétie de rapport négatif',
      idea: "Dans l’agrandisseur, l’image passe de l’autre côté de la lentille : c’est une homothétie de rapport négatif. L’image $M'$ est sur la droite $(OM)$, de l’autre côté de $O$, et sa distance au centre est multipliée par le rapport sans son signe. Le rapport $-1$ est la symétrie de centre $O$.",
      formula: "k < 0 : \\; OM' = (-k) \\times OM",
      method: [
        'Je regarde le signe du rapport : négatif, l’image change de côté.',
        'Je trace la droite qui passe par $M$ et le centre $O$.',
        "Je place $M'$ de l’autre côté de $O$, à $(-k) \\times OM$.",
      ],
      trap: 'Placer l’image du même côté que le point : avec $k = -5$, l’œil du chat ne reste pas du côté de l’œil du négatif.',
      exam: {
        ask: 'Rapport $-5$, l’œil du chat à 13 mm de la lentille : où est son image ?',
        answer: ["$OM' = 5 \\times 13 = 65$ mm", 'sur la droite qui passe par l’œil et la lentille, de l’autre côté.'],
      },
      short: 'de l’autre côté de O',
      lab: { kind: 'agrandisseur', first: -2 },
    },
    [K.longueurs]: {
      icon: '🎭',
      title: 'Le rapport par les longueurs',
      idea: 'Le rapport se lit sur deux longueurs qui se correspondent : la longueur de l’ombre divisée par celle de la marionnette, ou la distance lampe-drap divisée par la distance lampe-marionnette. C’est la propriété de Thalès. Le côté donne le signe.',
      formula: "k = \\dfrac{OA'}{OA} = \\dfrac{A'B'}{AB}",
      method: [
        'Je repère deux longueurs qui se correspondent, mesurées depuis le centre.',
        'Je divise la longueur de l’image par celle de la figure.',
        'Je mets le signe moins si l’image est de l’autre côté du centre.',
      ],
      trap: 'Mesurer depuis le mauvais point : $2{,}75 \\div 1{,}1 = 2{,}5$ prend la distance marionnette-drap, alors que $3{,}85 \\div 1{,}1 = 3{,}5$.',
      exam: {
        ask: 'Le dragon mesure 28 cm, son ombre 98 cm. Quel est le rapport ?',
        answer: [
          '$k = \\dfrac{98}{28} = 3{,}5$',
          'et aussi $\\dfrac{3{,}85}{1{,}1} = 3{,}5$ avec les distances depuis la lampe.',
        ],
      },
      short: 'k = OA’ ÷ OA',
      lab: { kind: 'theatre', first: 110 },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    ajoute: { name: 'Ajouter la différence au lieu de multiplier par le rapport' },
    'meme-cote': { name: 'Un rapport négatif placé du même côté' },
    inverse: { name: 'Le rapport divisé dans le mauvais sens' },
    'depuis-centre': { name: 'Une distance mesurée depuis un autre point que le centre' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre images à trier, puis la marionnette du début.',
    questions: [
      {
        key: K.positif,
        q: 'Rapport $2{,}5$, un côté de $6{,}2$ cm : son image mesure…',
        right: '15,5 cm',
        wrong: [
          ['8,7 cm', '$8{,}7$, c’est $6{,}2 + 2{,}5$ : le rapport multiplie.'],
          ['2,48 cm', 'Ce côté a été divisé par le rapport : l’image est plus grande.'],
        ],
      },
      {
        key: K.longueurs,
        q: "$AB = 8$ cm, $A'B' = 28$ cm, l’image du même côté : le rapport est…",
        right: '3,5',
        wrong: [
          ['20', '$20$, c’est $28 - 8$ : le rapport est un quotient.'],
          ['0,29', 'Ce quotient est pris à l’envers : $8 \\div 28$.'],
        ],
      },
      {
        key: K.negatif,
        q: 'Rapport $-2$ : l’image d’un point est…',
        right: 'de l’autre côté de $O$',
        wrong: [
          ['du même côté que le point', 'Un rapport négatif fait passer l’image de l’autre côté.'],
          ['confondue avec $O$', 'Seul le rapport $0$ enverrait tout sur le centre.'],
        ],
      },
      {
        key: K.positif,
        q: 'Une homothétie de rapport $0{,}4$ est…',
        right: 'une réduction',
        wrong: [
          ['un agrandissement', '$0{,}4$ est entre $0$ et $1$ : chaque point se rapproche du centre.'],
          ['une symétrie centrale', 'La symétrie centrale a pour rapport $-1$.'],
        ],
      },
      {
        key: K.longueurs,
        q: "$OA = 3{,}4$ cm, $OA' = 8{,}5$ cm, $A'$ de l’autre côté de $O$ : le rapport est…",
        right: '−2,5',
        wrong: [
          ['2,5', 'L’image est de l’autre côté du centre : le rapport est négatif.'],
          ['−0,4', 'Ce quotient est pris à l’envers : $3{,}4 \\div 8{,}5$.'],
        ],
      },
    ],
    // four pictures: a homothety or not — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.positif,
        text: '💡 L’ombre d’une plaque sous une lampe : c’est…',
        choices: [
          r('une homothétie'),
          w('pas une homothétie', 'Les rayons partent tous du pied de la lampe : c’est un centre.'),
        ],
      },
      {
        key: K.positif,
        text: '☀️ L’ombre d’une plaque au soleil : c’est…',
        choices: [
          r('pas une homothétie'),
          w('une homothétie', 'Les rayons du soleil sont parallèles : ils ne partent pas d’un centre.'),
        ],
      },
      {
        key: K.negatif,
        text: '📷 La photo sortie de l’agrandisseur : c’est…',
        choices: [
          r('une homothétie'),
          w(
            'pas une homothétie',
            'Chaque point passe par la lentille, de l’autre côté : un rapport négatif.',
            'meme-cote',
          ),
        ],
      },
      {
        key: K.negatif,
        text: '🔁 La photo du négatif posé à l’envers : c’est…',
        choices: [
          r('pas une homothétie'),
          w('une homothétie', 'L’image est retournée comme dans un miroir : une homothétie garde le sens.'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    table: {
      hello: 'Voici la salle d’activités. Une lampe pend à 84 cm au-dessus de la table de lumière.',
      goalBird: 'L’oiseau de verre',
      goalHog: 'Le hérisson',
      bird: 'Mme Lefort : « Sur la plaque de verre, un oiseau peint. Monte la plaque : que fait l’ombre ? »',
      birdQ: 'Fais glisser le support de la plaque le long de la jauge.',
      birdHow: 'Tire la poignée bleue de la jauge, vers le haut ou vers le bas.',
      birdTop: 'Plaque à 56 cm : l’ombre est trois fois plus loin du pied de la lampe que l’oiseau.',
      birdDone: 'Chaque coin de l’ombre glisse sur son rayon, en s’éloignant du pied de la lampe.',
      hog: 'Mme Lefort : « Un hérisson à 28 cm. Marque à la craie l’ombre de son nez et de sa queue. »',
      hogQ: 'Glisse les deux marques de craie le long de leurs rayons, puis allume.',
      hogHow: 'Tire chaque marque blanche sur son rayon.',
      lightBtn: 'Allumer 💡',
      hogOk: 'Les deux ombres tombent sur tes marques !',
      hogNear: (name) =>
        `Ta marque ${name} est entre le pied de la lampe et le hérisson : l’ombre s’éloigne de la lampe.`,
      hogAdd: 'Ta marque de la queue est à 55 cm : l’ombre de la queue s’éloigne plus que celle du nez.',
      hogOff: (name, v) => `Ta marque ${name} est à ${his(v)} cm du pied : l’ombre n’y tombe pas.`,
      hogCard: 'Chaque ombre est sur la demi-droite issue du pied de la lampe, 1,5 fois plus loin.',
      dire1Q: 'L’ombre d’un point…',
      named1: 'Oui : sur la demi-droite, k fois plus loin.',
      dire2Q: 'Plaque à 56 cm, l’ombre est…',
      named2: 'Oui : la jauge lit fois 3.',
      predict: 'Mme Lefort règle la plaque et pose un point. Annonce l’ombre AVANT d’allumer.',
      estimateQ: 'À vue d’œil, l’ombre sera…',
      estimate: [
        ['loin', 'plus loin du pied que le point'],
        ['pres', 'plus près du pied que le point'],
      ],
      predictQ: (c, k) =>
        `Plaque à ${c.h} cm, la jauge lit « × ${his(k)} ». Le point est à ${c.d} cm du pied : à quelle distance du pied tombe son ombre ?`,
      predictSmall: 'tape le nombre, en cm',
      predNo: (v) => `Ta marque à ${his(v)} cm reste seule : l’ombre tombe ailleurs. Un autre point arrive.`,
      predOk: 'Bien vu : l’ombre tombe sur ta marque.',
      star: 'L’ombre d’une étoile est peinte sur la table, plaque à 28 cm. Sa pointe est à 66 cm du pied de la lampe.',
      starQ: 'Où est la pointe de l’étoile sur la plaque ? Glisse la marque sur le rayon, puis allume.',
      starHow: 'Tire la marque blanche le long du rayon.',
      starNo: (v) => `Une pointe à ${his(v)} cm aurait son ombre à ${his(1.5 * v)} cm : la pointe peinte est à 66 cm.`,
      starOk: 'L’ombre de ta pointe tombe sur la pointe peinte.',
      starLine: 'De l’ombre à l’étoile, les distances sont multipliées par deux tiers : une réduction.',
      trap: 'Nour, près de la fenêtre : « Au soleil, l’ombre de la plaque est aussi 1,5 fois plus grande ? »',
      trapQ: 'Qu’en dis-tu ?',
      trapOk: 'Exact : des rayons parallèles, la même taille.',
      hugo: 'Hugo : « Le nez : de 18 à 27, on ajoute 9. La queue : 46 plus 9, 55. »',
      hugoQ: 'Qu’a fait Hugo ?',
      hugoOk: 'Oui : il a ajouté au lieu de multiplier.',
      fixQ: 'Déplace la marque de Hugo là où tombera l’ombre de la queue, puis allume.',
      fixHow: 'Tire la marque de Hugo le long du rayon.',
      fixNo: (v) => `La marque à ${his(v)} cm reste seule : l’ombre de la queue tombe ailleurs.`,
      fixOk: 'L’ombre de la queue tombe sur la marque.',
      copy: 'Dernière étape de la salle : un motif et son image, comme au brevet.',
    },
    labo: {
      hello: 'Voici le labo du club photo, sous la lumière rouge. M. Kessler allume l’agrandisseur.',
      goalTurn: 'La photo droite',
      goalPins: 'Les épingles',
      expose: 'M. Kessler expose un premier négatif, une maison : sur la photo, le toit est en bas.',
      turnQ: 'Tourne le négatif pour que la photo soit droite, puis expose.',
      turnHow: 'Touche le porte-négatif pour lui faire faire un demi-tour.',
      turnBtn: 'Exposer 📷',
      turnNo: 'Le toit est encore en bas : le négatif n’a pas fait son demi-tour.',
      turnOk: 'La photo est droite : l’image passe de l’autre côté de la lentille.',
      pins: 'M. Kessler glisse le négatif d’un chat : « Pique une épingle là où arrivera l’œil du chat. »',
      pinQ: (what) => `Pique l’épingle où arrivera ${what}, puis expose.`,
      pinHow: 'Pose l’épingle rouge sur le papier : touche, puis glisse.',
      pinBtn: 'Exposer 📷',
      pinSame: (what) => `Ton épingle est du même côté que ${what} sur le négatif : la lumière traverse la lentille.`,
      pinNear: (what) =>
        `Ton épingle est aussi près de la lentille que ${what} du négatif : l’agrandisseur lit « × 5 ».`,
      pinLine: (what) => `Ton épingle n’est pas sur la droite qui va de ${what} à la lentille.`,
      pinFar: (v) => `Ton épingle est à ${his(v)} mm de la lentille : l’image n’y arrive pas.`,
      pinOk: 'L’image arrive sur ton épingle !',
      tail: 'Et maintenant, la pointe de la queue.',
      pinsDone: 'Sur la droite par la lentille, de l’autre côté, 5 fois plus loin.',
      dire1Q: 'Dans l’agrandisseur, l’image d’un point…',
      named1: 'Oui : de l’autre côté de la lentille.',
      predict: 'M. Kessler change le réglage du cadran. Annonce l’image AVANT d’exposer.',
      estimateQ: 'À vue d’œil, l’image sera…',
      estimate: [
        ['autre', 'de l’autre côté de la lentille'],
        ['meme', 'du même côté que le point'],
      ],
      predictQ: (c) =>
        `Le cadran lit « × ${his(-c.k)} ». Le point du négatif est à ${c.d} mm de la lentille : à quelle distance de la lentille arrive son image ?`,
      predictSmall: 'tape le nombre, en mm',
      predNo: (v) => `Tu as annoncé ${his(v)} mm : l’image arrive ailleurs. Un autre réglage arrive.`,
      predOk: 'Bien vu : l’image arrive à ta distance.',
      reverse: 'Sur une photo finie, un point est à 70 mm de la lentille. Le cadran lit « × 5 ».',
      reverseQ: 'À quelle distance de la lentille était ce point sur le négatif ?',
      reverseSmall: 'tape le nombre, en mm',
      reverseNo: (v) => `Un point à ${his(v)} mm sur le négatif arriverait à ${his(5 * v)} mm sur la photo.`,
      reverseOk: '14 mm, de l’autre côté de la lentille.',
      trap: 'Basile pose le négatif face en bas et expose : la photo est retournée comme dans un miroir.',
      trapBtn: 'Retourner le négatif ⤒',
      trapQ: 'Est-ce encore une homothétie ?',
      trapOk: 'Exact : une homothétie garde le sens des figures.',
      hugo: 'Hugo a piqué son épingle pour l’œil du chat, 5 fois plus loin, mais du même côté.',
      hugoQ: 'Qu’a fait Hugo ?',
      hugoOk: 'Oui : il a oublié de changer de côté.',
      copy: 'Dernière étape du labo : un rapport négatif, comme au brevet.',
    },
    spectacle: {
      hello: 'Voici la petite salle. Le théâtre d’ombres est monté : une lampe, un rail, un drap.',
      goalDragon: 'Le dragon',
      goalCat: 'Le chat',
      goalBox: 'La boîte à trou',
      dragon: 'Mme Lefort : « L’ombre du dragon doit mesurer 98 cm. Le dragon mesure 28 cm. Place-le sur le rail. »',
      dragonQ: 'Glisse le dragon sur le rail, puis valide sa place.',
      dragonHow: 'Tire le dragon vers la lampe ou vers le drap.',
      catHow: 'Tire le chat vers la lampe ou vers le drap.',
      placeBtn: 'Il est bien placé ✓',
      shadowBig: (v) => `Ton ombre mesure ${his(v)} cm : plus grande que 98 cm.`,
      shadowSmall: (v) => `Ton ombre mesure ${his(v)} cm : plus petite que 98 cm.`,
      dragonOk: 'L’ombre mesure 98 cm ! Les rubans mesurent depuis la lampe.',
      ratioQ: 'Quel est le rapport de cette homothétie de centre la lampe ?',
      ratioSmall: 'tape le nombre',
      ratioField: 'rapport',
      ratioInverse: 'Ton rapport est plus petit que 1 : l’ombre est pourtant plus grande que le dragon.',
      ratioGap: 'Ton rapport vient de la distance dragon-drap : les distances se mesurent depuis la lampe.',
      ratioNo: (v) => `Avec le rapport ${his(v)}, l’ombre du dragon ne mesurerait pas 98 cm.`,
      ratioOk: 'Les deux quotients donnent 3,5.',
      cat: 'Mme Lefort : « Chat de 19 cm, ombre voulue : 85,5 cm. Drap à 4,05 m. »',
      catKQ: 'Quel rapport faut-il ?',
      catKNo: (v) => `Avec le rapport ${his(v)}, l’ombre du chat ne mesurerait pas 85,5 cm.`,
      catPlaceQ: 'Place le chat sur le rail pour ce rapport, puis valide.',
      catBig: (v) => `Ton ombre mesure ${his(v)} cm : trop grande.`,
      catSmall: (v) => `Ton ombre mesure ${his(v)} cm : trop petite.`,
      catOk: 'L’ombre du chat mesure 85,5 cm : le chat est à 0,9 m de la lampe.',
      box: 'Nour apporte une boîte à trou : une bougie de 15 cm à 38 cm du trou, l’écran à 9,5 cm derrière.',
      boxBtn: 'Ouvrir le trou 🕯️',
      boxSeen: 'Sur l’écran, la flamme a la tête en bas : l’image est de l’autre côté du trou.',
      boxKQ: 'Quel est le rapport de cette homothétie de centre le trou ?',
      boxPositive: 'Ton rapport est positif : l’image de la flamme est de l’autre côté du trou, la tête en bas.',
      boxInverse: 'Ton rapport dépasse 1 : l’image sur l’écran est plus petite que la bougie.',
      boxKNo: (v) => `Avec le rapport ${his(v)}, l’écran ne serait pas à 9,5 cm du trou.`,
      boxHQ: 'Quelle est la hauteur de l’image de la bougie ?',
      boxHSmall: 'tape le nombre, en cm',
      boxHNo: (v) => `Une image de ${his(v)} cm ne correspond pas au rapport de la boîte.`,
      boxOk: 'Une image de 3,75 cm, la tête en bas.',
      dire1Q: 'Pour connaître le rapport, on peut…',
      named1: 'Oui : deux longueurs qui se correspondent, depuis le centre.',
      predict: 'D’autres marionnettes, d’autres boîtes. Annonce le rapport AVANT d’allumer.',
      estimateQ: 'À vue d’œil, le rapport est…',
      estimate: [
        ['grand', 'plus grand que 1'],
        ['petit', 'entre 0 et 1'],
        ['negatif', 'négatif'],
      ],
      predictQ: (c) =>
        c.kind === 'drap'
          ? `Une marionnette de ${his(c.h)} cm donne une ombre de ${his(c.s)} cm. Quel est le rapport ?`
          : `Dans une boîte à trou, un objet est à ${his(c.d)} cm du trou, l’écran à ${his(c.screen)} cm derrière. Quel est le rapport ?`,
      predictSmall: 'tape le nombre',
      predNo: (v) => `Avec ton rapport ${his(v)}, l’ombre ne tombe pas où tu l’annonces. Un autre essai arrive.`,
      predOk: 'Bien vu : ton rapport tombe juste.',
      reverse: 'Mme Lefort règle la lampe sur le rapport 2,8. La marionnette mesure 16 cm.',
      reverseQ: 'Quelle sera la hauteur de son ombre ?',
      reverseSmall: 'tape le nombre, en cm',
      reverseNo: (v) => `Une ombre de ${his(v)} cm, ce n’est pas 2,8 fois la marionnette.`,
      reverseOk: '44,8 cm : 2,8 fois 16.',
      trap: 'Basile penche sa marionnette : le haut vers la lampe, le bas vers le drap.',
      trapQ: 'Son ombre est-elle l’image de la marionnette par une homothétie ?',
      trapOk: 'Exact : sans parallèles, pas de Thalès.',
      hugo: 'Hugo a mesuré 2,75 m entre le dragon et le drap. Il écrit : « rapport : 2,75 divisé par 1,1, soit 2,5 ».',
      hugoQ: 'Qu’a fait Hugo ?',
      hugoOk: 'Oui : il faut mesurer depuis la lampe.',
      fixQ: 'Corrige : le rapport avec les distances depuis la lampe ?',
      fixSmall: 'tape le nombre',
      fixNo: (v) => `Avec ${his(v)}, l’ombre du dragon ne mesurerait pas 98 cm.`,
      fixOk: '3,85 divisé par 1,1 : 3,5.',
      copy: 'Dernière étape du spectacle : des triangles emboîtés, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
