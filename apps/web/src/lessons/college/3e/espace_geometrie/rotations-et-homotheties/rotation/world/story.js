/**
 * « La fête foraine » — the STORY of `rotation` in its flat world `fun-fair` (kit2d): everything the engine plays,
 * nothing it draws. Design: docs/reports/DESIGN_2D_ROTATION.md.
 * The Monday of the spring fair: the fair is being SET UP on the esplanade by the river; Maëlle and Sofiane help the
 * town's festival service for the day, with Zéro (Mme Roussel runs the big wheel, M. Ferrand the crane, M. Diallo is
 * the arch's electrician; Jules's mistakes are discussed), always forward, one key a place (`yard.js › K`):
 *   1 « La grande roue »     (P1, image-point) the wheel turned by its rim; the technician's rope tied at the hub, laid
 *                            on a lamp then swung: the basket waits where the lamp will stop — the same distance, the
 *                            angle in the sens given;
 *   2 « Le camion-grue »     (P2, image-figure) the crane turns a stand about its turret; the plywood template is laid
 *                            where the stand will land — it must TURN too; three chalk crosses are enough;
 *   3 « L’arche lumineuse »  (P3, conservation) the sun sign: one ray measured, its tags laid on another ray that the
 *                            turned ray covers; the order of strip and plexiglas; the garland between two tips.
 * The opening question — the garland between two neighbouring nacelles of the little wheel — is proved at the end as a
 * brevet copy (360 ÷ 6 = 60°: an isosceles triangle with a 60° apex is equilateral, 5,2 m). Every number is computed
 * again by `story.test.js` with its own oracle. Rules: a wrong answer is told by HIS value, never followed by the right
 * one; no clock; choices dealt anew. French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** The three keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { point: 'image-point', figure: 'image-figure', garde: 'conservation' };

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
  const t = Math.round(v * 1000) / 1000;
  const [i, d] = String(Math.abs(t)).split('.');
  return `${t < 0 ? '−' : ''}${i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}${d ? `,${d}` : ''}`;
};
const ARROW = { cw: '↻', ccw: '↺' };
const SENS = { cw: 'dans le sens des aiguilles d’une montre', ccw: 'dans le sens inverse des aiguilles d’une montre' };
const s = (n) => (Math.abs(n) >= 2 ? 's' : '');

// ── the numbers of the story, re-computed by `story.test.js` ──
// place 1: the wheel (17 m, 12 crans of 30°), the green nacelle (from 210° to the quai at 270°), the lamps (r m, a°)
export const ROUE = {
  R: 17,
  cran: 30,
  green: { from: 210, to: 270 },
  lampA: { r: 9, a: 60, alpha: 90, sens: 'ccw' },
  lampB: { r: 12, a: 150, alpha: 95, sens: 'cw' },
  predict: [
    { r: 6, a: 50, alpha: 80, sens: 'cw' },
    { r: 13, a: 300, alpha: 75, sens: 'ccw' },
    { r: 5, a: 100, alpha: 55, sens: 'cw' },
    { r: 10, a: 200, alpha: 85, sens: 'ccw' },
  ],
  reverse: { r: 11, a: 20, to: 315 },
  trap: { E: 13, F: 6.5, a: 30, turn: 60 },
  jules: { r: 8, a: 180, alpha: 90, sens: 'ccw' },
  copy: { A: [12.5, 4.5] },
};
// place 2: the car park (1 m squares), the footprints (metres from the turret), each with the corner the template is
// pinned by (`pin`: the corner of the counter or of the door) and the template's place beside the truck (`park`)
export const GRUE = {
  crate: {
    poly: [
      [2, 1],
      [6, 1],
      [6, 4],
      [4, 6],
      [2, 4],
    ],
    alpha: 90,
    sens: 'cw',
  },
  stand: {
    poly: [
      [-6, 1],
      [-3, 1],
      [-3, 3],
      [-5, 4],
    ],
    pin: 1,
    alpha: 90,
    sens: 'ccw',
    park: [10, 3],
  },
  booth: {
    poly: [
      [-7, -1],
      [-4, -1],
      [-4, -3],
      [-7, -3],
    ],
    pin: 0,
    alpha: 60,
    sens: 'cw',
    park: [9, -6],
  },
  predict: [
    {
      name: 'Le guichet',
      poly: [
        [5, -3],
        [7, -3],
        [7, -1],
        [5, -1],
      ],
      pin: 0,
      alpha: 90,
      sens: 'cw',
      park: [10, -7],
    },
    {
      name: 'Le groupe électrogène',
      poly: [
        [3, 3],
        [6, 3],
        [6, 5],
        [3, 5],
      ],
      pin: 0,
      alpha: 180,
      sens: 'ccw',
      park: [9, -7],
    },
    {
      name: 'Le kiosque',
      poly: [
        [6, -2],
        [8, -2],
        [8, -4],
        [6, -4],
      ],
      pin: 0,
      alpha: 45,
      sens: 'ccw',
      park: [10, -6],
    },
    {
      name: 'La caisse du carrousel',
      poly: [
        [1, -2],
        [1, -6],
        [4, -6],
        [6, -4],
        [4, -2],
      ],
      pin: 0,
      alpha: 90,
      sens: 'ccw',
      park: [7, 3],
    },
  ],
  churros: {
    poly: [
      [-2, 4],
      [1, 4],
      [1, 6],
      [-2, 6],
    ],
    alpha: 90,
    sens: 'cw',
  },
  copy: { A: [1, 2], B: [4, 2], C: [4, 5] },
};
// place 3: the sun (one ray: base 1,8 m, slanted sides 1,5 m, height 1,2 m, its middle 1,7 m from O, tips at 2,9 m)
export const ARCHE = {
  n: 6,
  base: 1.8,
  side: 1.5,
  height: 1.2,
  mid: 1.7,
  tip: 2.9,
  area: 1.08,
  tipAngle: 74,
  predict: [
    { n: 5, base: 0.9, side: 0.75, height: 0.6, area: 0.27 },
    { n: 8, base: 0.5, side: 0.65, height: 0.6, area: 0.15 },
  ],
  reverse: { n: 9, total: 3.15 },
  buvette: { odd: 4, side: 1.6 },
  copy: { AB: 2.4, BC: 4.5 },
};

const STORY0 = {
  title: 'La fête foraine',
  subtitle: 'Le jour du montage, sur l’esplanade',
  lead: '🎡 La fête foraine',
  hello:
    'Lundi, la foire de printemps se monte sur l’esplanade. Maëlle et Sofiane aident le service des fêtes de la ville : rien n’est encore ouvert.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'À l’entrée, la petite roue des enfants est déjà montée : six nacelles régulièrement réparties, accrochées à $5{,}2$ m du moyeu. Mme Roussel tend une guirlande droite entre deux nacelles voisines. Combien mesure la guirlande ?',
    answers: [
      ['diametre', '$10{,}4$ m'],
      ['arc', 'environ $5{,}45$ m'],
      ['rayon', '$5{,}2$ m'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin du montage. En route pour la grande roue !',
    right: 'rayon',
    key: K.garde,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: '$N_1N_2 = ON_1 = 5{,}2$ m',
    closeSay: 'Dernière étape : la guirlande de la petite roue, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'La petite roue a six nacelles régulièrement réparties, accrochées à $5{,}2$ m du moyeu $O$. $N_2$ est l’image de $N_1$ par la rotation de centre $O$ qui amène chaque nacelle à la place de la suivante. 1) Quel est l’angle de cette rotation ? 2) Justifie que le triangle $ON_1N_2$ est équilatéral. 3) Quelle longueur de guirlande entre $N_1$ et $N_2$ ?',
      lines: [
        '$360^\\circ \\div 6 =$ [[60]]° : c’est l’angle $\\widehat{N_1ON_2}$.',
        '$ON_2 = ON_1$ car [[la rotation garde les distances|les nacelles se suivent|l’angle est droit]].',
        'Isocèle avec cet angle au sommet, $ON_1N_2$ est [[équilatéral|rectangle]].',
        'La guirlande mesure [[5,2]] m.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. No lesson behind these
  //    topics is built: their names alone ──
  check: {
    title: 'Le check-up',
    intro: 'Avant le montage, un check-up : des angles, un cercle, un triangle.',
    topics: {
      angle: { name: 'Mesurer et construire un angle au rapporteur' },
      cercle: { name: 'Le cercle' },
      translation: { name: 'Ce qu’une translation conserve' },
      equilateral: { name: 'Le triangle équilatéral' },
    },
    questions: [
      {
        topic: 'angle',
        q: 'Un angle droit mesure…',
        right: '$90^\\circ$',
        wrong: [
          ['$180^\\circ$', 'C’est un angle plat.'],
          ['$45^\\circ$', 'C’est la moitié d’un angle droit.'],
        ],
      },
      {
        topic: 'cercle',
        q: '$M$ est sur le cercle de centre $O$ et de rayon $5$ cm. $OM$ mesure…',
        right: '$5$ cm',
        wrong: [
          ['$10$ cm', 'C’est le diamètre.'],
          ['on ne peut pas savoir', 'Tous les points du cercle sont à $5$ cm de $O$.'],
        ],
      },
      {
        topic: 'translation',
        q: "$[A'B']$ est l’image de $[AB]$ par une translation, $AB = 4{,}7$ cm. $A'B'$ mesure…",
        right: '$4{,}7$ cm',
        wrong: [
          ['plus que $4{,}7$ cm', 'Une translation fait glisser sans déformer.'],
          ['on ne peut pas savoir', 'Une translation fait glisser sans déformer : la longueur reste.'],
        ],
      },
      {
        topic: 'angle',
        q: 'Un tour complet mesure…',
        right: '$360^\\circ$',
        wrong: [
          ['$180^\\circ$', 'C’est un demi-tour.'],
          ['$100^\\circ$', 'Les degrés ne comptent pas par cent.'],
        ],
      },
      {
        topic: 'equilateral',
        q: 'Un triangle isocèle a un angle de $60^\\circ$ entre ses deux côtés égaux. Il est…',
        right: 'équilatéral',
        wrong: [
          ['rectangle', 'Aucun angle ne mesure $90^\\circ$ : il reste $120^\\circ$ pour les deux autres, égaux.'],
          ['seulement isocèle', 'Ses deux autres angles mesurent $60^\\circ$ chacun.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'roue',
      name: 'La grande roue',
      icon: '🎡',
      key: K.point,
      module: 1,
      set: {
        ...ROUE,
        dire1: [
          r('reste à la même distance du moyeu et tourne du même angle que la roue'),
          w(
            'avance de la même longueur que les nacelles',
            'L’ampoule près du moyeu a laissé une trace plus courte que les nacelles, pour le même angle.',
            'arc',
          ),
          w(
            's’éloigne du moyeu',
            'Ta corde mesurait $9$ m avant et après : l’ampoule est restée sur son cercle.',
            'distance',
          ),
        ],
        dire2: [
          r('le centre, l’angle et le sens'),
          w(
            'l’angle seulement',
            '$90^\\circ$ dans un sens ou dans l’autre : l’ampoule ne s’arrête pas au même endroit.',
            'sens',
          ),
          w(
            'la longueur du chemin de l’ampoule',
            'Deux ampoules sur le même rayon font des chemins différents pour le même angle.',
            'arc',
          ),
        ],
        whyList: [
          r('La corde garde la distance au moyeu, et l’angle se lit au moyeu, dans le sens donné'),
          w('La corde suit le chemin de l’ampoule', 'La corde ne se courbe pas : elle va du moyeu à l’ampoule.', 'arc'),
          w('Le panier va toujours en haut de la roue', 'Certaines ampoules se sont arrêtées sous le moyeu.'),
        ],
        trapList: [
          r('Non : les deux ont tourné de $60^\\circ$ ; $E$ est plus loin du moyeu'),
          w(
            'Oui, deux fois plus',
            'Pose la corde sur $E$ puis sur $F$ : l’anneau lit $60^\\circ$ les deux fois.',
            'arc',
          ),
          w('Oui, un peu plus', 'L’angle se lit au moyeu, pas sur la trace.', 'arc'),
        ],
        julesList: [
          r('Il a tourné dans l’autre sens'),
          w('Il s’est trompé d’angle', 'Son panier est bien à $90^\\circ$ de la lampe.'),
          w('Il a pris la mauvaise longueur', 'Son panier est à $8$ m du moyeu, comme la lampe.', 'distance'),
        ],
        copy: {
          ask: "Mme Roussel repère la roue dans un repère d’origine le moyeu $O$, unité : le mètre. L’accroche de la lampe $A$ a pour coordonnées $(12{,}5 ; 4{,}5)$. La roue tourne de $90^\\circ$ dans le sens inverse des aiguilles d’une montre. 1) Où arrive l’accroche ? On note $A'$ ce point. 2) Donne les coordonnées de $A'$. 3) Le panier doit-il monter plus haut que pour $A$ ? Justifie.",
          lines: [
            "$A'$ a pour coordonnées ( [[−4,5]] ; [[12,5]] ).",
            "$OA'$ [[$= OA$|$= 2 \\times OA$|$= OA + 90$]] : $A'$ est sur le cercle de centre $O$ qui passe par $A$.",
            "$A'$ est à [[12,5]] m au-dessus du moyeu, $A$ à $4{,}5$ m : le panier monte [[plus haut|moins haut]].",
          ],
        },
      },
    },
    {
      id: 'grue',
      name: 'Le camion-grue',
      icon: '🏗️',
      key: K.figure,
      module: 2,
      set: {
        ...GRUE,
        dire1: [
          r('de construire les images de ses sommets, puis de les relier'),
          w(
            'de déplacer le stand jusqu’à l’image d’un coin',
            'Le gabarit glissé jusqu’au bon coin était tourné comme sur la palette : le stand ne l’a pas couvert.',
            'glisse',
          ),
          w('de construire l’image de son centre', 'Le centre ne dit pas comment le stand est tourné.', 'glisse'),
        ],
        dire2: [
          r('$90^\\circ$, l’angle de la rotation'),
          w(
            '$0^\\circ$ : ils sont parallèles',
            'Le comptoir regardait vers le bas ; après la grue, il regarde vers la droite.',
            'glisse',
          ),
          w('$180^\\circ$', 'Un demi-tour l’aurait mis tête en bas.'),
        ],
        whyList: [
          r('Chaque coin a tourné du même angle autour de la tourelle : le stand a tourné avec eux'),
          w('Le gabarit glisse jusqu’au stand', 'Un gabarit glissé garde la direction de son comptoir.', 'glisse'),
          w(
            'Le gabarit tourne autour de son propre coin',
            'La grue tourne autour de sa tourelle, pas autour d’un coin du stand.',
            'centre',
          ),
        ],
        trapList: [
          r('Non : son crochet a tourné, mais la nacelle pend toujours droite ; l’image serait tête en bas'),
          w('Oui, elle a fait un demi-tour autour du moyeu', 'Regarde son toit : il est toujours en haut.'),
          w('Oui, puisqu’elle est en face', 'En face, oui ; mais une figure image est tournée aussi.', 'glisse'),
        ],
        julesList: [
          r('Il a tourné autour du mauvais point : la grue tourne autour de sa tourelle'),
          w('Il a tourné dans le mauvais sens', 'Son gabarit a bien tourné ↺.', 'sens'),
          w('Il a pris le mauvais angle', 'Son gabarit a bien tourné de $90^\\circ$.'),
        ],
        copy: {
          ask: "Sur le quadrillage du parking (unité : le mètre), la tourelle est en $O(0 ; 0)$ et le triangle $ABC$ trace le pied d’un mât : $A(1 ; 2)$, $B(4 ; 2)$, $C(4 ; 5)$. La grue le tourne de $90^\\circ$ dans le sens des aiguilles d’une montre. 1) Construis l’image $A'B'C'$. 2) Donne les coordonnées de $B'$ et $C'$. 3) Quel angle forment les droites $(AB)$ et $(A'B')$ ?",
          lines: [
            "$B'$ ( [[2]] ; [[−4]] ) et $C'$ ( [[5]] ; [[−4]] ).",
            "Pour construire $A'B'C'$, je construis [[les images des trois sommets|l’image du centre seulement|l’image de A seulement]] puis je les relie.",
            "$(AB)$ et $(A'B')$ forment un angle de [[90]]° : l’angle de la rotation.",
          ],
        },
      },
    },
    {
      id: 'arche',
      name: 'L’arche lumineuse',
      icon: '☀️',
      key: K.garde,
      module: 3,
      set: {
        ...ARCHE,
        dire1: [
          r('il est l’image du rayon $1$ par une rotation : ses longueurs, ses angles et son aire sont les mêmes'),
          w(
            'on tourne aussi les mesures : $74^\\circ + 120^\\circ$',
            'Le rayon tourne, son angle au bout reste le même : le film l’a montré.',
            'angle-tourne',
          ),
          w('on ne peut pas savoir', 'Le rayon $1$ tourné s’est posé exactement sur le rayon du haut.'),
        ],
        dire2: [
          r('équilatéral : deux côtés égaux et un angle de $60^\\circ$ entre eux'),
          w('rectangle', 'L’angle au centre mesure $60^\\circ$.'),
          w('quelconque', 'Les deux tiges de $2{,}9$ m ont la même longueur.'),
        ],
        whyList: [
          r('Chaque rayon est l’image du précédent : un rayon, puis le nombre de rayons'),
          w(
            'Plus de rayons font toujours plus de ruban',
            'Les rayons des autres soleils sont plus petits : compare un rayon.',
          ),
          w(
            'Le ruban dépend de l’angle entre les rayons',
            'Un rayon tourné garde son tour de ruban, quel que soit l’angle.',
            'angle-tourne',
          ),
        ],
        trapList: [
          r('Non : on ne sait pas que c’est une rotation ; le rayon $1$ tourné ne se pose pas sur le rayon $4$'),
          w('Oui, six rayons, c’est une rosace', 'Le rayon $1$ tourné de $180^\\circ$ ne couvre pas le rayon $4$.'),
          w(
            'Oui, les angles entre rayons font $60^\\circ$',
            'Des angles égaux entre rayons ne suffisent pas : les rayons doivent être les mêmes.',
          ),
        ],
        julesList: [
          r('Il a pris l’angle de la rotation pour l’angle du rayon'),
          w(
            'Il a oublié d’ajouter $74^\\circ$',
            'Le rayon $2$ est le rayon $1$ tourné : son angle au bout est celui du rayon $1$.',
            'angle-tourne',
          ),
          w('Rien', 'Le film du rayon $2$ montre environ $74^\\circ$.', 'angle-tourne'),
        ],
        copy: {
          ask: "Le triangle $ABC$ est rectangle en $B$, $AB = 2{,}4$ m, $BC = 4{,}5$ m. Le triangle $A'B'C'$ est son image par la rotation de centre $O$ et d’angle $60^\\circ$. 1) Donne $A'B'$. 2) Donne la mesure de l’angle $\\widehat{A'B'C'}$. 3) Calcule l’aire de $A'B'C'$. Justifie.",
          lines: [
            'L’aire de $ABC$ : $AB \\times BC \\div 2 =$ [[5,4]] m².',
            "$A'B' =$ [[2,4]] m et $\\widehat{A'B'C'} =$ [[90]]°.",
            "Une rotation [[conserve les longueurs, les angles et les aires|conserve seulement les longueurs|multiplie les aires par 60]] : l’aire de $A'B'C'$ est la même que celle de $ABC$.",
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.point]: {
      icon: '🎡',
      title: 'L’image d’un point par une rotation',
      idea: "La rotation de centre $O$, d’angle $\\alpha$, dans un sens donné, envoie le point $M$ sur le point $M'$ tel que $OM' = OM$ et $\\widehat{MOM'} = \\alpha$, dans ce sens. $M'$ est l’image de $M$ par cette rotation.",
      formula: "OM' = OM \\qquad \\widehat{MOM'} = \\alpha",
      method: [
        'Trace le cercle de centre $O$ qui passe par $M$, au compas.',
        'Rapporteur centré en $O$ : mesure $\\alpha$ à partir de $[OM)$, dans le sens donné.',
        "$M'$ est où ce côté coupe le cercle.",
      ],
      trap: 'Tourner de $65^\\circ$ dans un sens, c’est tourner de $295^\\circ$ dans l’autre : le sens fait partie de la rotation.',
      exam: {
        ask: 'Construis l’image du point $A$ par la rotation de centre $O$, d’angle $90^\\circ$, dans le sens inverse des aiguilles d’une montre.',
        answer: [
          "Le cercle de centre $O$ passant par $A$ : $OA' = OA$.",
          "L’angle $\\widehat{AOA'} = 90^\\circ$, mesuré dans le sens inverse des aiguilles d’une montre.",
        ],
      },
      short: 'la même distance, l’angle dans le sens donné',
      lab: { kind: 'roue' },
    },
    [K.figure]: {
      icon: '🏗️',
      title: 'L’image d’une figure',
      idea: 'L’image d’une figure par une rotation s’obtient en construisant les images de ses sommets, puis en les reliant. La figure image est la même figure, tournée de l’angle de la rotation : un segment et son image forment cet angle.',
      formula: "A \\mapsto A' \\quad B \\mapsto B' \\quad C \\mapsto C' \\qquad \\big((AB), (A'B')\\big) = \\alpha",
      method: [
        'Construis l’image de chaque sommet, comme pour un point.',
        'Relie-les dans le même ordre.',
        'Vérifie : un côté et son image forment l’angle $\\alpha$.',
      ],
      trap: 'Faire glisser la figure jusqu’à l’image d’un seul sommet ne suffit pas : elle doit tourner aussi.',
      exam: {
        ask: "La grue tourne le triangle $A(1 ; 2)$, $B(4 ; 2)$, $C(4 ; 5)$ de $90^\\circ$ dans le sens des aiguilles d’une montre autour de $O$. Les coordonnées de $B'$ ?",
        answer: [
          'Chaque sommet tourne autour de $O$ : $(x ; y)$ arrive en $(y ; -x)$.',
          "$B'(2 ; -4)$, et le triangle a tourné de $90^\\circ$.",
        ],
      },
      short: 'les images des sommets, reliées',
      lab: { kind: 'plaque' },
    },
    [K.garde]: {
      icon: '☀️',
      title: 'Ce que la rotation garde',
      idea: 'Une rotation conserve les longueurs, les angles et les aires : l’image d’un segment a la même longueur, l’image d’un angle la même mesure, l’image d’une figure la même aire.',
      formula:
        "A'B' = AB \\quad \\widehat{A'B'C'} = \\widehat{ABC} \\quad \\mathcal{A}' = \\mathcal{A} \\quad 360^\\circ \\div n",
      method: [
        'Reconnais que la figure est l’image d’une autre par une rotation : son centre, son angle.',
        'Associe chaque élément à son homologue.',
        'Reporte la mesure, puis calcule. Entre $n$ figures identiques autour d’un centre : $360^\\circ \\div n$.',
      ],
      trap: 'L’angle de la rotation n’est pas un angle de la figure : un rayon tourné de $60^\\circ$ garde son angle de $74^\\circ$.',
      exam: {
        ask: "$A'B'C'$ est l’image de $ABC$, rectangle en $B$ avec $AB = 2{,}4$ m et $BC = 4{,}5$ m, par une rotation. L’aire de $A'B'C'$ ?",
        answer: [
          'L’aire de $ABC$ : $2{,}4 \\times 4{,}5 \\div 2 = 5{,}4$ m².',
          'Une rotation conserve les aires : $5{,}4$ m².',
        ],
      },
      short: 'longueurs, angles et aires gardés',
      lab: { kind: 'soleil' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    sens: { name: 'Tourner dans l’autre sens' },
    distance: { name: 'L’image n’est pas à la même distance du centre' },
    glisse: { name: 'Faire glisser la figure sans la tourner' },
    centre: { name: 'Tourner autour d’un autre point que le centre' },
    'angle-tourne': { name: 'Prendre l’angle de la rotation pour un angle de la figure' },
    arc: { name: 'Lire la longueur de la trace comme l’angle' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre carnets à trier, puis la guirlande de la petite roue.',
    questions: [
      {
        key: K.point,
        q: "Rotation de centre $O$ : $OM = 7{,}5$ cm. $OM'$ mesure…",
        right: '$7{,}5$ cm',
        wrong: [
          ['$15$ cm', 'Le point ne s’éloigne pas du centre en tournant.'],
          ['$3{,}75$ cm', 'Le point ne se rapproche pas du centre en tournant.'],
        ],
      },
      {
        key: K.point,
        q: "$A'$ est l’image de $A$ par la rotation de centre $O$ d’angle $85^\\circ$. $\\widehat{AOA'}$ mesure…",
        right: '$85^\\circ$',
        wrong: [
          ['$170^\\circ$', 'Le point a tourné une seule fois.'],
          ['$42{,}5^\\circ$', 'L’angle n’est pas partagé en deux.'],
        ],
      },
      {
        key: K.point,
        q: 'Tourner de $25^\\circ$ dans le sens des aiguilles d’une montre, c’est tourner dans l’autre sens de…',
        right: '$335^\\circ$',
        wrong: [
          ['$25^\\circ$', 'Dans l’autre sens, le point arriverait de l’autre côté.'],
          ['$155^\\circ$', 'C’est le reste d’un demi-tour, pas d’un tour complet.'],
        ],
      },
      {
        key: K.garde,
        q: 'Une figure d’aire $17$ cm² tourne autour d’un point. L’aire de son image…',
        right: '$17$ cm²',
        wrong: [
          ['$34$ cm²', 'La figure ne se dédouble pas en tournant.'],
          ['$8{,}5$ cm²', 'La figure ne rétrécit pas en tournant.'],
        ],
      },
      {
        key: K.figure,
        q: 'Un carré tourne de $90^\\circ$ autour de son centre. Son image…',
        right: 'est le carré lui-même',
        wrong: [
          ['est plus grande', 'Une rotation ne change pas les longueurs.'],
          ['est à côté', 'Le centre du carré ne bouge pas : le carré reste en place.'],
        ],
      },
    ],
    // four notebooks, two trays: « image par la rotation », « pas une image »
    sort: [
      {
        key: K.garde,
        text: '📓 Un segment de $3$ cm, et un segment de $3$ cm tourné de $50^\\circ$ autour de $O$ : …',
        choices: [
          r('image par la rotation'),
          w('pas une image', 'Le second est le premier tourné de $50^\\circ$ : même longueur.'),
        ],
      },
      {
        key: K.garde,
        text: '📓 Un segment de $3$ cm, et un segment de $3{,}5$ cm : …',
        choices: [
          r('pas une image'),
          w('image par la rotation', 'Une rotation garde les longueurs : $3{,}5$ cm n’est pas $3$ cm.'),
        ],
      },
      {
        key: K.figure,
        text: '📓 Un triangle et son reflet dans un miroir : …',
        choices: [
          r('pas une image'),
          w(
            'image par la rotation',
            'Dans le reflet, l’ordre des sommets tourne dans l’autre sens : la figure est retournée.',
            'glisse',
          ),
        ],
      },
      {
        key: K.point,
        text: "📓 $M$ et $M'$ avec $OM = OM' = 5$ cm et $\\widehat{MOM'} = 90^\\circ$ : …",
        choices: [
          r('image par la rotation'),
          w('pas une image', 'Même distance au centre, un angle de $90^\\circ$ : c’est un quart de tour.'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    roue: {
      hello: 'Voici la grande roue, au bout de l’esplanade. Mme Roussel la fait tourner pour les essais.',
      words: 'Le moyeu, douze rayons, douze nacelles. D’une nacelle à la suivante : un cran.',
      goalDock: 'La nacelle de Maëlle',
      goalLamp: 'Les ampoules à changer',
      maelle: 'Mme Roussel : « Maëlle est dans la nacelle verte. Amène-la au quai. »',
      rimQ: 'Fais tourner la roue par son bord.',
      rimHow: 'Glisse le long du cercle : la roue avance dans le sens de son moteur ↺.',
      motor: 'La roue ne tourne que dans le sens de son moteur : le sens inverse des aiguilles d’une montre ↺.',
      docked: 'La nacelle verte est au quai : deux crans de $30^\\circ$, $60^\\circ$.',
      trails: 'Regarde les traces : longues au bord, courtes près du moyeu. Pour le même tour de roue.',
      tech: 'Le technicien : « Une ampoule est grillée. Mets mon panier là où elle va s’arrêter. »',
      turnA: 'Mme Roussel va faire tourner la roue de $90^\\circ$ dans le sens inverse des aiguilles d’une montre ↺.',
      rope: 'La corde du technicien est attachée au moyeu. L’anneau du moyeu lit l’angle et le sens.',
      ropeQ: 'Pose le bout de la corde sur l’ampoule, puis fais-la tourner.',
      ropeHow: 'Lâche-la : le panier vient sous son bout.',
      locked: 'La corde est posée sur l’ampoule : sa longueur est bloquée. Fais-la tourner.',
      goQ: 'Le panier attend sous le bout de la corde.',
      goHow: 'Tu peux encore déplacer la corde.',
      runBtn: 'Tourner la roue ▶',
      lampOk: 'L’ampoule s’arrête dans le panier : le technicien la change.',
      turnB: 'Une ampoule à $12$ m du moyeu. La roue tourne de $95^\\circ$ dans le sens des aiguilles d’une montre ↻.',
      brake: 'La roue s’arrête entre deux crans : Mme Roussel la freine à la main.',
      three: 'Mme Roussel : « Il me faut trois choses : autour de quoi, de combien, dans quel sens. »',
      noDistance: (len, rr) =>
        `Ton panier est à ${his(len)} m du moyeu ; l’ampoule tourne sur son cercle, à ${his(rr)} m.`,
      noAngle: (a, alpha) => `Ton panier est à ${his(a)}° de l’ampoule : la roue a tourné de ${his(alpha)}°.`,
      noSens: (o) => `Ton panier est tourné ${SENS[o.sens]} ; la roue tourne dans l’autre sens.`,
      dire1Q: 'Quand la roue tourne, une ampoule…',
      named1: 'Exact : elle reste sur son cercle, et tourne du même angle que la roue.',
      dire2Q: 'Pour placer le panier, il faut connaître…',
      named2: 'Exact : autour de quoi, de combien, dans quel sens.',
      predict: 'D’autres ampoules à vérifier. Annonce où elles s’arrêteront, AVANT que la roue tourne.',
      estimateQ: (c) =>
        `Ampoule à ${his(c.r)} m, la roue tourne de ${his(c.alpha)}° ${ARROW[c.sens]}. Elle s’arrêtera…`,
      estUp: 'au-dessus du moyeu',
      estDown: 'au-dessous du moyeu',
      predictQ: (c) => `Place le panier : la roue tourne de ${his(c.alpha)}° ${SENS[c.sens]} ${ARROW[c.sens]}.`,
      predOk: 'Bien vu : l’ampoule tombe dans ton panier.',
      next: 'Une autre ampoule arrive.',
      whyQ: 'Pourquoi ton panier était-il au bon endroit ?',
      whyOk: 'Exact : la même distance au moyeu, l’angle dans le sens donné.',
      reverse:
        'Sofiane a photographié la lampe $C$ avant et après un essai de la roue. Les deux places sont dessinées.',
      reverseRopeQ: 'Pose la corde sur $C$, puis fais-la tourner jusqu’à la photo.',
      reverseQ: 'De quel angle, et dans quel sens, la roue a-t-elle tourné ?',
      reverseSmall: 'tape les degrés, puis choisis le sens',
      reverseOk: '$65^\\circ$ ↻ ou $295^\\circ$ ↺ : le même arrêt.',
      pickSens: 'Choisis aussi le sens : ↻ ou ↺.',
      reverseNo: (o) =>
        `Avec ${his(o.v)}° ${ARROW[o.sens]}, l’ampoule s’arrête ${o.early ? 'avant' : 'après'} la photo.`,
      trap: 'Jules : « La lampe $E$ du bord a fait plus de chemin que la lampe $F$ : elle a tourné plus. »',
      trapQ: '$E$ a-t-elle tourné plus que $F$ ?',
      trapOk: 'Exact : l’angle se lit au moyeu, pas sur la trace.',
      jules: 'Jules : « La roue tourne de $90^\\circ$ ↺. Mon panier est à $90^\\circ$ de la lampe $G$, mais ↻. »',
      julesQ: 'Qu’a fait Jules ?',
      julesOk: 'Exact : il a tourné dans l’autre sens. À toi de placer le panier.',
      julesRopeQ: 'Pose la corde sur $G$ et place le panier : $90^\\circ$ ↺.',
      julesDone: 'L’ampoule $G$ tombe dans ton panier, sous le moyeu.',
      copy: 'Dernière étape de la roue : l’ampoule $A$, comme au brevet.',
    },
    grue: {
      hello: 'Voici le parking derrière la halle : le camion-grue y décharge les stands.',
      words: 'Au centre, la tourelle : le bras de la grue tourne autour. Au sol, des carrés de $1$ m.',
      goalCrate: 'La caisse du carrousel',
      goalStand: 'Le stand de barbe à papa',
      goalBooth: 'La guérite',
      crate: 'M. Ferrand : « La caisse du carrousel doit être posée sur le contour tracé à la craie. Tourne la grue. »',
      jibQ: 'Fais tourner le bras de la grue par son bout.',
      jibHow: 'La caisse pend sous le crochet.',
      crateOk: 'La caisse est posée : $90^\\circ$ ↻. Chaque coin a tourné de $90^\\circ$ autour de la tourelle.',
      crateDoor: 'Regarde sa porte : elle a tourné, elle aussi.',
      stand: 'M. Ferrand : « Le stand de barbe à papa va tourner de $90^\\circ$ ↺. »',
      stand2: 'Pose le gabarit au sol, là où le stand arrivera : on doit vider la place avant.',
      tplQ: 'Porte le gabarit, et tourne-le avec sa poignée ⟳.',
      tplHow: 'Il s’accroche aux nœuds du quadrillage. Tu peux aussi le toucher, puis toucher un nœud.',
      runBtn: 'Tourner la grue ▶',
      flipBtn: '⤒ Retourner',
      standOk: 'Le stand couvre ton gabarit : il a tourné de $90^\\circ$ ↺, ses côtés aussi.',
      noSlid: 'Ton gabarit est posé comme sur la palette : en tournant, la grue fait tourner le stand aussi.',
      noFlip: 'Ton gabarit est retourné : le comptoir est passé de l’autre côté.',
      noSens: (o) => `Ton gabarit a tourné ${SENS[o.sens]} ; la grue tourne dans l’autre sens.`,
      noAngle: (a, alpha) => `Ton gabarit a tourné de ${his(a)}° : la grue tourne le stand de ${his(alpha)}°.`,
      noPlace: (alpha, d, d0) =>
        `Ton gabarit a bien tourné de ${his(alpha)}°, mais son coin du comptoir est à ${his(Math.round(d * 10) / 10)} m de la tourelle : sur la palette, il en est à ${his(Math.round(d0 * 10) / 10)} m.`,
      chalk: 'Sofiane : « Avec la corde de la roue, je trouve l’image d’un coin. Trois coins, et le reste suit. »',
      chalkQ: 'Trace à la craie les images de trois coins du stand.',
      chalkHow: 'Touche un nœud du quadrillage.',
      chalkFar: (d) => `Ta croix est à ${his(d)} m de la tourelle : aucun coin du stand n’en est à cette distance.`,
      chalkTurn: 'Ta croix est à la distance d’un coin, mais pas tournée de $90^\\circ$ ↺ depuis lui.',
      chalkDone:
        'Maëlle : « Trois coins, et je trace le reste à la règle. » Le quatrième coin tombe sur celui du gabarit.',
      booth: 'La guérite des autos tamponneuses va tourner de $60^\\circ$ dans le sens des aiguilles d’une montre ↻.',
      boothHow: 'Ses coins n’arrivent pas sur des nœuds : pose le gabarit au plus près, il s’aimante.',
      boothOk: 'La guérite couvre ton gabarit : elle a tourné de $60^\\circ$ ↻, ses côtés aussi.',
      dire1Q: 'Pour construire l’image du stand, il suffit…',
      named1: 'Exact : les images des sommets, reliées dans le même ordre.',
      dire2Q: 'Le côté du comptoir et son image font un angle de…',
      named2: 'Exact : toute la figure a tourné de l’angle de la rotation.',
      predict: 'D’autres stands à poser. Annonce leur place AVANT que la grue tourne.',
      estimateQ: (c) => `${c.name} va tourner. Son côté épais regardera plutôt…`,
      estUp: 'vers le haut',
      estDown: 'vers le bas',
      estLeft: 'vers la gauche',
      estRight: 'vers la droite',
      predictQ: (c) =>
        c.alpha === 180
          ? `Pose le gabarit : ${c.name.toLowerCase()} fait un demi-tour, $180^\\circ$.`
          : `Pose le gabarit : ${c.name.toLowerCase()} tourne de ${his(c.alpha)}° ${ARROW[c.sens]}.`,
      halfTurn: 'Un demi-tour : dans un sens ou dans l’autre, le stand arrive au même endroit.',
      predOk: 'Bien vu : le stand couvre ton gabarit.',
      next: 'Un autre stand arrive.',
      whyQ: 'Pourquoi ton gabarit était-il au bon endroit ?',
      whyOk: 'Exact : chaque coin a tourné autour de la tourelle.',
      reverse: 'Le stand de churros est déjà posé ; sa palette est vide, mais marquée.',
      reverseJibQ: 'Fais tourner le bras de la grue de la palette jusqu’au stand.',
      reverseQ: 'De quel angle, et dans quel sens, la grue l’a-t-elle tourné ?',
      reverseSmall: 'tape les degrés, puis choisis le sens',
      reverseOk: '$90^\\circ$ ↻ ou $270^\\circ$ ↺ : la même place.',
      pickSens: 'Choisis aussi le sens : ↻ ou ↺.',
      reverseNo: (o) => `Avec ${his(o.v)}° ${ARROW[o.sens]}, le stand n’arrive pas sur sa place.`,
      trap: 'La photo de Maëlle : la nacelle verte en bas, puis en haut, après un demi-tour de la roue.',
      trapQ:
        'La nacelle du haut est-elle l’image de la nacelle du bas par la rotation de centre le moyeu et d’angle $180^\\circ$ ?',
      trapOk: 'Exact : l’image serait tête en bas. La nacelle, elle, pend toujours droite.',
      jules: 'Jules a tourné le gabarit du stand de $90^\\circ$ ↺ autour de son propre coin du comptoir.',
      julesQ: 'Qu’a fait Jules ?',
      julesOk: 'Exact : la grue tourne autour de sa tourelle. À toi de poser le gabarit.',
      julesDone: 'Le stand couvre ton gabarit : centre, angle et sens.',
      copy: 'Dernière étape du parking : le pied d’un mât, comme au brevet.',
    },
    arche: {
      hello: 'Voici l’entrée de la foire : le soleil de l’arche est posé sur une bâche, avant d’être hissé.',
      words:
        'Un disque et six rayons identiques. M. Diallo n’a mesuré que le rayon $1$ ; les autres sont sous un film.',
      goalTags: 'Les mesures d’un rayon',
      goalOrder: 'La commande',
      goalGarland: 'La guirlande des pointes',
      diallo: 'M. Diallo : « Je ne veux pas abîmer le film. Où vont mes mesures sur le rayon du haut ? »',
      tagQ: 'Glisse chaque étiquette sur la partie du rayon $3$ qui lui correspond.',
      tagHow: 'Le rayon $1$ tourné vient se poser dessus. Tu peux aussi toucher l’étiquette, puis la partie.',
      tagNo: 'Le rayon $1$ tourné de $120^\\circ$ ne pose pas cette mesure sur cette partie-là.',
      tagOk: 'Le rayon $1$ tourné se pose exactement sur le rayon $3$ : la mesure va sur la même partie.',
      peelQ: 'Décolle le film du rayon $3$ : touche-le.',
      peeled: 'Sous le film, le rapporteur et le mètre trouvent les mêmes mesures.',
      order: 'M. Diallo : « Il me faut du ruban lumineux autour de chaque rayon, et du plexiglas pour les six. »',
      stripQ: 'Le ruban autour d’un rayon, en m ?',
      stripAllQ: 'Le ruban pour les six rayons, en m ?',
      plexiQ: 'Le plexiglas pour les six rayons, en m² ?',
      unitSmall: 'tape le nombre',
      stripNo: (v) => `Ton ruban de ${his(v)} m ne fait pas exactement le tour d’un rayon.`,
      stripAllNo: (v, k) =>
        Number.isInteger(k) && k > 0
          ? `Ton ruban de ${his(v)} m fait le tour de ${his(k)} rayon${s(k)}.`
          : `Ton ruban de ${his(v)} m ne fait pas un nombre entier de tours de rayon.`,
      plexiNo: (v, k) =>
        Number.isInteger(k) && k > 0
          ? `Ton plexiglas de ${his(v)} m² couvre ${his(k)} rayon${s(k)}.`
          : `Ton plexiglas de ${his(v)} m² ne couvre pas un nombre entier de rayons.`,
      stripOk: '$1{,}5 + 1{,}5 + 1{,}8 = 4{,}8$ m autour d’un rayon.',
      stripAllOk: '$6 \\times 4{,}8 = 28{,}8$ m de ruban.',
      plexiOk: '$6 \\times 1{,}08 = 6{,}48$ m² de plexiglas.',
      garland: 'Maëlle : « On tend une guirlande droite d’une pointe à la pointe voisine. Combien mesure-t-elle ? »',
      rodsQ: 'Pose deux tiges de $2{,}9$ m, du centre aux pointes $T_1$ et $T_2$.',
      rodsHow: 'Glisse une tige, ou touche-la.',
      rodsOn: 'Entre les deux tiges, l’anneau lit $60^\\circ$.',
      thirdQ: 'Ferme le triangle avec la troisième tige.',
      closed: 'Trois tiges égales : le triangle se ferme exactement. Trois angles égaux.',
      garlandQ: 'La guirlande entre deux pointes voisines, en m ?',
      garlandNo: (v, over) => `Ta guirlande de ${his(v)} m ${over ? 'dépasse la pointe' : 's’arrête avant la pointe'}.`,
      garlandOk: 'La guirlande mesure $2{,}9$ m, comme les tiges.',
      allQ: 'La guirlande pour faire le tour des six pointes, en m ?',
      allNo: (v) => `Ta guirlande de ${his(v)} m ne fait pas exactement le tour des six pointes.`,
      allOk: '$6 \\times 2{,}9 = 17{,}4$ m de guirlande.',
      dire1Q: 'Pour connaître les mesures du rayon du haut sans le mesurer…',
      named1: 'Exact : le rayon du haut est le rayon $1$ tourné ; il en garde toutes les mesures.',
      dire2Q: 'Deux pointes voisines et le centre forment un triangle…',
      named2: 'Exact : deux côtés égaux, un angle de $60^\\circ$ entre eux.',
      predict: 'Le catalogue de M. Diallo : d’autres soleils. Annonce leurs mesures AVANT qu’ils soient montés.',
      estimateQ: (c) => `Un soleil de ${c.n} rayons. Faudra-t-il plus de ruban que pour celui de l’arche ?`,
      estMore: 'plus de ruban',
      estLess: 'moins de ruban',
      angleQ: (c) => `Le soleil de ${c.n} rayons : l’angle entre deux rayons voisins ?`,
      stripNQ: (c) => `Le ruban autour des ${c.n} rayons, en m ?`,
      plexiNQ: (c) => `Le plexiglas des ${c.n} rayons, en m² ?`,
      predAngleNo: (v, n) => `Avec ${his(v)}° entre deux rayons, ${n} rayons ne font pas un tour complet.`,
      predStripNo: (v) => `Ton ruban de ${his(v)} m ne fait pas le tour de tous les rayons.`,
      predPlexiNo: (v) => `Ton plexiglas de ${his(v)} m² ne couvre pas tous les rayons.`,
      predOk: 'Bien vu : le soleil est monté avec tes mesures.',
      next: 'Un autre soleil arrive.',
      whyQ: 'Pourquoi ces calculs suffisent-ils ?',
      whyOk: 'Exact : un rayon mesuré, puis le nombre de rayons.',
      reverse: 'Un soleil de $9$ rayons a $3{,}15$ m² de plexiglas en tout.',
      revAreaQ: 'L’aire d’un rayon, en m² ?',
      revAngleQ: 'L’angle entre deux rayons voisins ?',
      revAreaNo: (v) => `Neuf feuilles de ${his(v)} m² ne font pas $3{,}15$ m².`,
      revAngleNo: (v) => `Neuf angles de ${his(v)}° ne font pas un tour complet.`,
      revOk: 'Exact : $3{,}15 \\div 9 = 0{,}35$ m² et $360 \\div 9 = 40^\\circ$.',
      trap: 'Sofiane, à la buvette : « Le rayon $4$ est l’image du rayon $1$ : ses côtés font $1{,}5$ m. »',
      trapQ: 'Sofiane a-t-il raison ?',
      trapOk: 'Exact : le rayon $1$ tourné ne couvre pas le rayon $4$. Ses côtés mesurent $1{,}6$ m.',
      jules: 'Jules : « Le rayon $2$ a tourné de $60^\\circ$ : son angle au bout mesure $60^\\circ$. »',
      julesQ: 'Qu’a fait Jules ?',
      julesOk: 'Exact : l’angle de la rotation n’est pas un angle du rayon.',
      julesTagQ: 'Glisse l’étiquette de l’angle au bout du rayon $2$.',
      julesDone: 'Le rayon $2$ garde son angle d’environ $74^\\circ$.',
      copy: 'Dernière étape de l’arche : un triangle tourné, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
