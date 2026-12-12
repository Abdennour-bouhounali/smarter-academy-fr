/**
 * « La course d'orientation » — the STORY of `thales-configuration-papillon` in its flat world `orienteering-race`
 * (kit2d): everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_THALES_CONFIGURATION_PAPILLON.md.
 * The 3e class runs an orienteering race in the town's big park; Mme Garnier sets the balises and prints the lengths of
 * the legs on the control sheet — some she cannot measure, and the class computes them. Zéro runs on foot from one
 * crossing of the park to the next, always forward (one unknown per place):
 *   1 « Le kiosque »          (P1, K.papillon)  the tracing paper turned about its pin: the RATIO the three pairs share;
 *   2 « Le vieux chêne »      (P2, `partenaire`) length tags laid on their partners, the start tape slid through the oak;
 *   3 « La prairie fermée »   (P3, K.calcul)    the measuring wheel: the LENGTH no one can walk.
 * The opening question — 70 m of tape for [EF]? — is proved at the end as a brevet copy (EF = 80 m: 10 m are missing).
 * Every number is computed again by `story.test.js` with its own oracle. Rules: a wrong answer is told by HIS value, never
 * followed by the right one; no clock; choices dealt anew. « Papillon » is born at the end of place 1, « partenaire »
 * at the end of place 2. French typography is set by `deep()` below.
 */
import { K } from './keys';
import { voiceOf } from './voice';

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part.replace(/′/g, "'") // KaTeX draws a prime from « ' », not from « ′ »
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
const F = (a, b) => `\\dfrac{${a}}{${b}}`;

/** The story's third window: P2, a window of the story only (not a key of the lesson). */
export const PARTNER = 'partenaire';

/** The numbers of the story, re-computed by `story.test.js`. A map is { OA, OB, AB, OE, OF, EF }. */
// the opening question: the wood's sign O; [EF] to mark with 70 m of tape
export const HOOK = { OA: 51, OB: 39, AB: 48, OE: 85, OF: 65, EF: 80, tape: 70 };
// place 1: the kiosk, the bench I's crossings, the 6e's balises, the hazel path, the copy
export const KIOSK = { OA: 36, OB: 48, AB: 30, OE: 90, OF: 120, EF: 75 };
export const BENCH_I = [
  { IK: 21, IP: 35, IL: 18, IQ: 30, ask: 'L' },
  { IK: 18, IP: 72, IL: 15, IQ: 60, ask: 'K' },
  { IK: 35, IP: 50, IL: 28, IQ: 40, ask: 'L' },
  { IK: 42, IP: 56, IL: 39, IQ: 52, ask: 'K' },
];
// the 6e's map: four balises without letters, their distance from O (beyond the kiosk, and on the side of A / B)
export const BALISES = { a: { far: 90, near: 48 }, b: { far: 120, near: 64 } };
export const HAZEL = { OC: 90, OD: 110 };
export const COPY_1 = { OR: 27, OU: 45, OS: 30, OV: 50, RS: 21 };
// place 2: the oak, the start tape, the 6e's start, the predictions, the elbow, the copy
export const OAK = { OA: 48, OB: 78, AB: 51, OE: 80, OF: 130, EF: 85 };
export const TAPE = { OM: 40, ON: 65, MN: 42.5 };
/** Where Mme Garnier puts the start: [metres from the oak, 'n' north (beyond the oak) | 's' on the road's side]. */
export const OAK_PREDICT = [
  [24, 'n'],
  [64, 's'],
  [36, 'n'],
  [72, 's'],
];
export const OAK_REVERSE = [78, 130];
export const ELBOW = { OA: 48, OB: 78, AB: 51, OF: 130, EF: 60, bend: 10 };
export const COPY_2 = { OA: 34, OM: 51, OE: 85 };
// place 3: the well, the lamp post's thicket, the predictions, the reverse, the little wood, Timéo, the copy
export const WELL = { OA: 68, OB: 64, AB: 40, OE: 85, OF: 80, EF: 50 };
export const POST = { OK: 36, KP: 108, OL: 46, OQ: 92, KL: 30 };
export const WELL_PREDICT = [
  { OR: 28, OU: 42, RS: 16 },
  { OR: 24, OU: 42, RS: 20 },
  { OR: 40, OU: 30, RS: 28 },
  { OR: 25, OU: 60, RS: 20 },
];
export const WELL_REVERSE = { leg: 70 };
export const WOOD = { OG: 24, OH: 30, GH: 21, KL: 35 };
export const COPY_3 = { GK: 98, OG: 35, GH: 30 };

const STORY0 = {
  title: 'La course d’orientation',
  subtitle: 'Les balises du grand parc',
  lead: '🧭 La course d’orientation',
  hello:
    'Mercredi, course d’orientation au grand parc. Mme Garnier a posé les balises ; certaines longueurs se calculent.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `Mme Garnier balise le chemin $[EF]$, dans le bois. Les allées $(AE)$ et $(BF)$ se croisent au grand panneau $O$, et $[AB]$ et $[EF]$ sont parallèles. Il lui reste ${HOOK.tape} m de rubalise. Est-ce assez ?`,
    answers: [
      ['oui', 'Oui, ça suffit'],
      ['non', 'Non, c’est trop court'],
      ['nsp', 'Je ne sais pas encore'],
    ],
    after: 'Réponse notée. La preuve viendra à la fin, devant la carte du bois. En route pour le parc !',
    right: 'non',
    key: K.calcul,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: `Non : il manque ${HOOK.EF - HOOK.tape} m`,
    // what the question's picture draws (the world's `art.hook`): the map of the wood, its lengths — not EF
    map: HOOK,
    closeSay: 'Dernière étape : le chemin du bois et ses 70 m de rubalise, comme au brevet.',
    problem: {
      ask: `Les allées $(AE)$ et $(BF)$ se croisent au panneau $O$ et $(AB) \\parallel (EF)$. $OA = ${HOOK.OA}$ m, $OE = ${HOOK.OE}$ m, $AB = ${HOOK.AB}$ m. Mme Garnier a ${HOOK.tape} m de rubalise pour baliser $[EF]$. 1) Justifie que l’on peut utiliser le théorème de Thalès. 2) Calcule $EF$. 3) La rubalise suffit-elle ?`,
      lines: [
        '$A$, $O$, $E$ sont [[alignés|parallèles]], $B$, $O$, $F$ aussi, $(AB) \\parallel (EF)$ : configuration [[en papillon|emboîtée]].',
        `$${F('OA', 'OE')} = ${F('AB', 'EF')}$, donc $EF = ${F(`${HOOK.AB} \\times ${HOOK.OE}`, HOOK.OA)} =$ [[80]] m.`,
        'La rubalise est [[trop courte|assez longue]] : il manque [[10]] m.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro: 'Avant le départ, on vérifie ce que tu sais : quotients, demi-tour, triangles emboîtés.',
    topics: {
      agrandir: { name: 'Agrandir ou réduire une figure' },
      demitour: { name: 'Du pliage au demi-tour' },
      emboites: { name: 'Le théorème de Thalès dans des triangles emboîtés' },
    },
    questions: [
      {
        topic: 'agrandir',
        q: `$${F(18, 24)}$ s’écrit aussi…`,
        right: '$0{,}75$',
        wrong: [
          ['$1{,}33$', '$24 \\div 18$ : le quotient est retourné.'],
          ['$0{,}6$', '$0{,}6 \\times 24 = 14{,}4$, pas 18.'],
        ],
      },
      {
        topic: 'demitour',
        q: 'Un demi-tour de centre $O$ envoie $A$ sur $A′$. Le point $O$ est…',
        right: 'le milieu de $[AA′]$',
        wrong: [
          ['un point quelconque de $[AA′]$', 'Un demi-tour garde la distance au centre : $OA′ = OA$.'],
          ['une extrémité de $[AA′]$', '$A$ et $A′$ sont les extrémités : $O$ est entre les deux.'],
        ],
      },
      {
        topic: 'demitour',
        q: 'Un demi-tour change une droite en…',
        right: 'une droite parallèle',
        wrong: [
          ['une droite perpendiculaire', 'Un demi-tour tourne de 180° : la direction ne change pas.'],
          ['une droite qui passe par le centre', 'Seule une droite qui passe déjà par le centre reste sur elle-même.'],
        ],
      },
      {
        topic: 'agrandir',
        q: `Si $${F('x', 25)} = ${F(32, 40)}$, alors $x =$…`,
        right: '$20$',
        wrong: [
          ['$31{,}25$', `$31{,}25 = ${F('25 \\times 40', 32)}$ : le produit en croix est retourné.`, 'inverse'],
          ['$17$', '$25 - 8$ : on a enlevé l’écart entre 40 et 32 au lieu de multiplier.', 'additif'],
        ],
      },
      {
        topic: 'emboites',
        q: '$M$ est sur $[OB]$, $N$ sur $[OC]$ et $(MN) \\parallel (BC)$. Quelle égalité ?',
        right: `$${F('OM', 'OB')} = ${F('ON', 'OC')} = ${F('MN', 'BC')}$`,
        wrong: [
          [
            `$${F('OM', 'MB')} = ${F('ON', 'NC')} = ${F('MN', 'BC')}$`,
            '$MB$ ne part pas de $O$ : chaque longueur part du sommet.',
            'sommet',
          ],
          [
            `$${F('OB', 'OM')} = ${F('ON', 'OC')} = ${F('MN', 'BC')}$`,
            'Le premier rapport est retourné : grand sur petit, puis petit sur grand.',
            'inverse',
          ],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'kiosque',
      name: 'Le kiosque',
      icon: '🎪',
      key: K.papillon,
      module: 1,
      set: {
        map: KIOSK,
        predict: BENCH_I,
        balises: BALISES,
        hazel: HAZEL,
        why: [
          r(
            'Un demi-tour change une droite en une droite parallèle : $(A′B′) \\parallel (AB)$, et $(AB) \\parallel (EF)$',
          ),
          w(
            'Parce que $A′B′ = AB$',
            'Sur le calque tourné d’un quart de tour, $A′B′ = AB$ aussi, et il n’est pas parallèle à $[EF]$.',
          ),
          w(
            'Parce que les deux triangles ont le même sommet',
            'Tourné d’un quart de tour, le calque garde aussi le sommet $O$, et $[A′B′]$ n’est pas parallèle à $[EF]$.',
          ),
        ],
        partner: [
          r('$OE$ : sur la même allée, de l’autre côté du kiosque'),
          w(
            '$OF$ : celle qui lui fait face sur la carte',
            'Tourne le calque : $A$ ne tombe pas sur l’allée de $F$.',
            'face',
          ),
          w(
            '$AE$ : toute l’allée',
            '$AE$ traverse le kiosque : le calque tourné ne couvre qu’un côté de l’allée.',
            'traverse',
          ),
        ],
        hazelWhy: [
          r('Non : les chemins ne sont pas parallèles'),
          w(
            'Oui, les allées se croisent en $O$',
            `$${F(36, 90)} = 0{,}4$ et $${F(48, 110)} \\approx 0{,}44$ : les deux rapports ne sont même pas égaux.`,
            'parallele',
          ),
          w('Oui, si on tourne le calque', 'Tourné, $[A′B′]$ n’est pas parallèle à $[CD]$ : regarde le calque.'),
        ],
        timeo: [
          r('Il a mis $OA$ avec la longueur d’en face : $A$ tombe sur l’allée de $E$'),
          w(
            'Il a inversé le rapport',
            'Les petites longueurs sont bien en haut : regarde sur quelle allée est chaque longueur.',
          ),
          w('Rien', `$${F(36, 120)} = 0{,}3$ et $${F(30, 75)} = 0{,}4$.`, 'face'),
        ],
        copy: {
          ask: `Sur le plan du parc, les allées $(RU)$ et $(SV)$ se croisent au banc $O$, et les chemins $(RS)$ et $(UV)$ sont parallèles. $OR = ${COPY_1.OR}$ m, $OU = ${COPY_1.OU}$ m, $OS = ${COPY_1.OS}$ m, $OV = ${COPY_1.OV}$ m, $RS = ${COPY_1.RS}$ m. 1) Justifie que l’on peut utiliser le théorème de Thalès. 2) Écris l’égalité des trois rapports. 3) Calcule leur valeur commune.`,
          lines: [
            'Les points $R$, $O$, $U$ sont [[alignés|parallèles]], ainsi que $S$, $O$, $V$ ; $(RS)$ et $(UV)$ sont [[parallèles|sécantes]].',
            'D’après le théorème de Thalès, $OS$ va avec [[OV|OU|SV]] et $RS$ avec [[UV|OV|RU]].',
            `La valeur commune est $${F(COPY_1.OR, COPY_1.OU)} =$ [[0,6]].`,
          ],
        },
      },
    },
    {
      id: 'chene',
      name: 'Le vieux chêne',
      icon: '🌳',
      key: PARTNER,
      module: 2,
      set: {
        map: OAK,
        tape: TAPE,
        predict: OAK_PREDICT,
        reverse: OAK_REVERSE,
        elbow: ELBOW,
        from: [
          r('Du chêne, là où les allées se croisent'),
          w(
            'D’un bout du chemin parallèle',
            '$ME$ part de $M$ : posée sur l’allée, elle ne touche pas le chêne.',
            'sommet',
          ),
          w(
            'De n’importe quelle balise de l’allée',
            '$AE$ va de $A$ à $E$ : posée sur $OE$, elle dépasse de 48 m.',
            'traverse',
          ),
        ],
        side: [
          r('Rien : $OM$ va toujours avec $OE$, $ON$ avec $OF$'),
          w(
            'On prend la longueur qui traverse le chêne',
            '$AE$ va de $A$ à $E$ : posée sur $OE$, elle dépasse de 48 m.',
            'traverse',
          ),
          w(
            'On retourne les rapports',
            `Au nord aussi, le petit triangle reste en haut : $${F('OA', 'OE')} = 0{,}6$.`,
            'inverse',
          ),
        ],
        elbowWhy: [
          r('Non : $A$, $O$ et $E$ ne sont pas alignés'),
          w(
            'Oui, les chemins sont parallèles',
            '$\\frac{OB}{OF} = 0{,}6$ mais $\\frac{AB}{EF} = 0{,}85$ : les rapports diffèrent.',
            'parallele',
          ),
          w(
            'Oui, c’est un papillon',
            'Suis l’allée des chênes de $A$ à $E$ sur la carte : est-ce une seule ligne droite ?',
          ),
        ],
        timeo: [
          r('Il a pris des longueurs qui traversent le chêne'),
          w('Il a mis la longueur d’en face', '$A$ et $E$ sont bien sur la même allée.'),
          w(
            'Rien : 48 sur 128 et 78 sur 208 sont égaux',
            `Égaux, oui, mais ils ne disent rien de $AB$ et $EF$ : $${F(51, 85)} = 0{,}6$.`,
            'traverse',
          ),
        ],
        copy: {
          ask: `Sur le plan, les allées $(AE)$ et $(BF)$ se coupent au chêne $O$. Les chemins $(AB)$, $(MN)$ et $(EF)$ sont parallèles ; $M$ est sur $[OE]$ et $N$ sur $[OF]$ ; $A$ et $B$ sont de l’autre côté de $O$. $OA = ${COPY_2.OA}$ m, $OM = ${COPY_2.OM}$ m, $OE = ${COPY_2.OE}$ m. 1) Dans les triangles $OMN$ et $OEF$, avec quelles longueurs vont $OM$ et $MN$ ? 2) Dans les triangles $OAB$ et $OEF$, avec quelles longueurs vont $OA$ et $OB$ ? 3) Calcule les deux rapports.`,
          lines: [
            'Emboîtés : $OM$ va avec [[OE|ME|OF]], $MN$ avec [[EF|OF|ME]].',
            'Papillon : $OA$ va avec [[OE|AE|OF]], $OB$ avec [[OF|BF|OE]].',
            'Dans $OMN$ et $OEF$, le rapport vaut [[0,6]] ; dans $OAB$ et $OEF$, il vaut [[0,4]].',
          ],
        },
      },
    },
    {
      id: 'prairie',
      name: 'La prairie',
      icon: '🚜',
      key: K.calcul,
      module: 3,
      set: {
        map: WELL,
        post: POST,
        predict: WELL_PREDICT,
        reverse: WELL_REVERSE,
        wood: WOOD,
        start: [
          r('$OE = 153 - 68 = 85$ : la longueur part du puits'),
          w('153, la longueur de l’allée', 'Elle traverse le puits : avec 153, ta roue passait la balise.', 'traverse'),
          w('68, la longueur jusqu’au puits', '68 est $OA$, l’autre côté du puits.', 'face'),
        ],
        how: [
          r(`Par les produits en croix : $EF = ${F('AB \\times OE', 'OA')}$`),
          w(
            'On ajoute la différence $OE - OA$ à $AB$',
            '$57 = 40 + 17$ : tu as ajouté à $AB$ ce que $OE$ a de plus que $OA$. Ta roue s’arrête à côté de la balise $F$.',
            'additif',
          ),
          w(`$EF = ${F('AB \\times OA', 'OE')}$`, 'Le grand chemin serait plus court que le petit.', 'inverse'),
        ],
        timeo: [
          r('Il a inversé : le grand côté va en haut avec $OE$'),
          w('Il a oublié d’enlever $OA$', '85 est déjà $OE$.'),
          w(
            'Il s’est trompé de calcul',
            `$${F('40 \\times 68', 85)} = 32$ : le calcul est juste. Regarde plutôt l’égalité qu’il a écrite.`,
          ),
        ],
        copy: {
          ask: `Les allées $(GK)$ et $(HL)$ se croisent au puits $O$ ; les chemins $[GH]$ et $[KL]$ sont parallèles. Mme Garnier a mesuré toute l’allée : $GK = ${COPY_3.GK}$ m. On sait aussi $OG = ${COPY_3.OG}$ m et $GH = ${COPY_3.GH}$ m. 1) Calcule $OK$. 2) Justifie que l’on peut utiliser le théorème de Thalès, puis calcule $KL$.`,
          lines: [
            '$O$ est sur $[GK]$, donc $OK = GK - OG =$ [[63]] m.',
            `$G$, $O$, $K$ sont alignés, $H$, $O$, $L$ aussi, et $(GH) \\parallel (KL)$ : d’après le théorème de [[Thalès|Pythagore]], $${F('OG', 'OK')} = ${F('GH', 'KL')}$.`,
            `$KL = ${F('GH \\times OK', 'OG')} =$ [[54]] m.`,
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the places ──
  windows: {
    [K.papillon]: {
      icon: '🦋',
      title: 'Le théorème de Thalès dans le papillon',
      idea: 'Si les droites $(AE)$ et $(BF)$ se coupent en $O$ et si $(AB) \\parallel (EF)$, les trois rapports sont égaux : un demi-tour de centre $O$ ramène le papillon aux triangles emboîtés.',
      formula: `${F('OA', 'OE')} = ${F('OB', 'OF')} = ${F('AB', 'EF')}`,
      method: [
        'Je vérifie : $A$, $O$, $E$ alignés ; $B$, $O$, $F$ alignés ; $(AB) \\parallel (EF)$.',
        'J’écris chaque longueur avec celle de la même droite, de l’autre côté de $O$.',
        'Les trois rapports sont égaux.',
      ],
      trap: 'Écrire $OA$ avec $OF$, la longueur d’en face ; ou écrire l’égalité sans chemins parallèles.',
      exam: {
        ask: 'Les droites $(AE)$ et $(BF)$ se coupent en $O$ et $(AB) \\parallel (EF)$. Écris l’égalité de Thalès.',
        answer: [
          '$A$, $O$, $E$ sont alignés, $B$, $O$, $F$ aussi, et $(AB) \\parallel (EF)$.',
          `D’après le théorème de Thalès, $${F('OA', 'OE')} = ${F('OB', 'OF')} = ${F('AB', 'EF')}$.`,
        ],
      },
      short: 'trois rapports égaux, de part et d’autre de $O$',
      lab: { kind: 'calque', first: { oe: 90 } },
    },
    [PARTNER]: {
      icon: '🤝',
      title: 'Chaque longueur a sa partenaire',
      idea: 'Dans un rapport, chaque longueur part du sommet $O$ et va avec celle de la même droite : emboîtés ou en papillon, l’écriture est la même.',
      formula: `${F('OM', 'OE')} = ${F('ON', 'OF')} = ${F('MN', 'EF')}`,
      method: [
        'Je pars du sommet $O$, là où les droites se croisent.',
        'Chaque longueur du petit triangle va avec celle de la même droite.',
        'Le côté parallèle va avec le côté parallèle.',
      ],
      trap: 'Une longueur qui traverse $O$, comme $AE$, ou qui ne part pas de $O$, comme $ME$.',
      exam: {
        ask: `$M$ est sur $[OE]$ et $N$ sur $[OF]$ ; $A$ et $B$ sont de l’autre côté de $O$ ; $(AB)$, $(MN)$ et $(EF)$ sont parallèles. Complète $${F('OM', '\\ldots')} = ${F('ON', '\\ldots')}$ et $${F('OA', '\\ldots')} = ${F('OB', '\\ldots')}$.`,
        answer: [
          `Emboîtés : $${F('OM', 'OE')} = ${F('ON', 'OF')}$.`,
          `Papillon : $${F('OA', 'OE')} = ${F('OB', 'OF')}$, les mêmes partenaires.`,
        ],
      },
      short: 'chaque longueur part du sommet',
      lab: { kind: 'ruban', first: { s: 40 } },
    },
    [K.calcul]: {
      icon: '📏',
      title: 'Calculer une longueur dans le papillon',
      idea: 'Chaque longueur du rapport part du sommet : une longueur qui traverse $O$ se coupe d’abord ; puis le produit en croix donne la longueur cherchée.',
      formula: `OE = 153 - 68 = 85 \\qquad EF = ${F('40 \\times 85', 68)} = 50`,
      method: [
        'Je coupe ce qui traverse $O$ : $OE = AE - OA$.',
        `J’écris deux rapports avec l’inconnue : $${F('OA', 'OE')} = ${F('AB', 'EF')}$.`,
        `Produit en croix : $EF = ${F('AB \\times OE', 'OA')}$.`,
      ],
      trap: 'Mettre $AE$, qui traverse le sommet, dans le rapport ; ou retourner le produit en croix.',
      exam: {
        ask: '$OA = 14$ m, $OE = 35$ m, $AB = 12$ m, $(AB) \\parallel (EF)$, $A$ et $E$ de part et d’autre de $O$ : calcule $EF$.',
        answer: [`$${F('OA', 'OE')} = ${F('AB', 'EF')}$, donc $EF = ${F('12 \\times 35', 14)}$.`, '$EF = 30$ m.'],
      },
      short: 'depuis le sommet, puis le produit en croix',
      lab: { kind: 'roue', first: { oa: 68, oe: 85 } },
    },
  },
  // ── the mistake families (A8): one repair sentence each ──
  families: {
    face: { name: 'Une longueur mise avec celle d’en face' },
    traverse: { name: 'Une longueur qui traverse le sommet' },
    sommet: { name: 'Une longueur qui ne part pas du sommet' },
    inverse: { name: 'Le grand sur le petit, ou le produit en croix retourné' },
    additif: { name: 'L’écart ajouté au lieu de multiplier' },
    parallele: { name: 'L’égalité écrite sans parallèles ou sans alignement' },
    recoller: { name: 'Le morceau depuis le sommet donné pour toute la longueur' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre plans à trier, puis le chemin du bois, comme au brevet.',
    questions: [
      {
        key: K.papillon,
        q: 'Dans un papillon de sommet $O$, avec quelle longueur va $OA$ ?',
        right: '$OE$',
        wrong: [
          ['$OF$', '$OF$ est sur l’autre droite : après le demi-tour, $A$ n’y tombe pas.'],
          ['$AE$', '$AE$ traverse $O$ : une longueur du rapport part de $O$.'],
        ],
      },
      {
        key: K.calcul,
        q: '$OA = 16$, $OE = 40$, $AB = 14$ et $(AB) \\parallel (EF)$. $EF =$…',
        right: '$35$',
        wrong: [
          ['$5{,}6$', `$5{,}6 = ${F('14 \\times 16', 40)}$ : le produit en croix est retourné.`],
          ['$38$', '$14 + 24$ : on a ajouté l’écart au lieu de multiplier.'],
        ],
      },
      {
        key: K.calcul,
        q: '$O$ est sur $[AE]$, $AE = 33$ et $OA = 9$. $OE =$…',
        right: '$24$',
        wrong: [
          ['$42$', '$33 + 9$ : $O$ est entre $A$ et $E$, on enlève $OA$.'],
          ['$33$', '33 est toute la longueur $AE$, qui traverse $O$.'],
        ],
      },
      {
        key: K.calcul,
        q: `$${F('OM', 'OE')} = 0{,}6$ et $EF = 45$. $MN =$…`,
        right: '$27$',
        wrong: [
          ['$75$', '$45 \\div 0{,}6$ : $MN$ serait plus long que $EF$.'],
          ['$44{,}4$', '$45 - 0{,}6$ : on a soustrait le rapport au lieu de multiplier.'],
        ],
      },
      {
        key: K.papillon,
        q: '$(AE)$ et $(BF)$ se coupent en $O$, mais $(AB)$ et $(EF)$ ne sont pas parallèles. L’égalité des rapports est…',
        right: 'pas garantie',
        wrong: [
          ['toujours vraie', 'Sans parallèles, le théorème de Thalès ne dit rien.'],
          ['vraie si $OA = OB$', 'Même alors, sans parallèles, les rapports peuvent être différents.'],
        ],
      },
    ],
    // four map sketches: emboîtés or papillon — each choice a reason
    sort: [
      {
        key: PARTNER,
        text: '🗺️ Le ruban du départ, entre le chêne et la route. La configuration est…',
        choices: [
          r('emboîtée'),
          w('en papillon', 'Le ruban et la route sont du même côté du chêne.'),
          w('sans Thalès', 'Le ruban est parallèle à la route, et les allées se coupent au chêne.'),
        ],
      },
      {
        key: PARTNER,
        text: '🗺️ Le départ des 6e, au-delà du chêne. La configuration est…',
        choices: [
          r('en papillon'),
          w('emboîtée', 'Le départ des 6e et la route sont de part et d’autre du chêne.'),
          w('sans Thalès', 'Le chemin des 6e est parallèle à la route, et les allées se coupent au chêne.'),
        ],
      },
      {
        key: PARTNER,
        text: '🗺️ $M$ sur $[OE]$, $N$ sur $[OF]$ et $(MN) \\parallel (EF)$. La configuration est…',
        choices: [
          r('emboîtée'),
          w('en papillon', '$M$ et $E$ sont du même côté de $O$.'),
          w('sans Thalès', '$(MN)$ est parallèle à $(EF)$, et $M$, $N$ sont sur les deux droites.'),
        ],
      },
      {
        key: PARTNER,
        text: '🗺️ $A$ et $E$ de part et d’autre de $O$, $B$ et $F$ aussi, $(AB) \\parallel (EF)$. La configuration est…',
        choices: [
          r('en papillon'),
          w('emboîtée', '$A$ et $E$ ne sont pas du même côté de $O$.'),
          w('sans Thalès', '$(AB)$ est parallèle à $(EF)$, et les points sont alignés deux à deux avec $O$.'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    kiosque: {
      hello: 'Le kiosque, au milieu du parc : le chemin des érables et celui des tilleuls s’y croisent.',
      goalTurn: 'Le demi-tour',
      goalPart: 'Combien de fois ?',
      chloe: 'Chloé : « Les deux triangles se touchent par la pointe. Tourne le calque autour de la punaise. »',
      turnQ: 'Fais tourner le calque autour de la punaise.',
      turnHow: 'Attrape le calque et tourne-le, ou clique sur « ↻ Un demi-tour ».',
      turnBtn: '↻ Un demi-tour',
      floats: '$A$ n’est sur aucune allée.',
      landed: 'Le calque pose $A′$ sur l’allée de $E$, $B′$ sur celle de $F$ : des triangles emboîtés, comme en 4e.',
      garnier: 'Mme Garnier : « Sur chaque allée, quelle part de la grande longueur le calque couvre-t-il ? »',
      pairQ: 'Touche une paire : un côté du calque et la grande longueur.',
      pairHow: 'Clique sur un côté bleu du calque.',
      partQ: (s, b) => `Quelle part de $${b}$ le calque couvre-t-il avec $${s}$ ?`,
      partSmall: 'tape un décimal ou une fraction, comme 3/4',
      typeRatio: 'Tape un nombre ou une fraction, comme 3/4 : le clavier écrit dans la case.',
      partInverse: (v, s, b, B) => `${v} fois $${s}$ ferait ${B} m : tu as divisé la grande longueur par la petite.`,
      partAdd: (v) => `${v} m, c’est ce qui dépasse du calque, pas la part qu’il couvre.`,
      partNo: (v, S, B) => `${v} fois ${B} m ne donne pas les ${S} m du calque.`,
      partOk: 'Bien vu : cette part est écrite en haut.',
      three: 'Les trois paires couvrent la même part. Et comme $OA′ = OA$, on l’écrit avec les lettres.',
      dire: 'Regarde le calque tourné et les deux flèches bleues.',
      dire1Q: 'Après le demi-tour, pourquoi $[A′B′]$ est-il parallèle à $[EF]$ ?',
      named1: 'Oui. Le demi-tour ramène le petit triangle dans le grand.',
      dire2Q: 'Dans un rapport, avec quelle longueur va $OA$ ?',
      named2: 'Oui. Chaque longueur va avec celle de la même allée, de l’autre côté du kiosque.',
      predict: 'Au banc $I$, deux allées se croisent et $(KL) \\parallel (PQ)$. Annonce la part AVANT de tourner.',
      predictQ: (s, b, P) => `Le calque tourné posera $${P}′$ sur $[${b}]$. Quelle part de $${b}$ couvrira $${s}$ ?`,
      predOk: 'Le calque tourné couvre exactement ta part : bien vu !',
      predNo: (v) => `Le calque tourné ne couvre pas ${v} de l’allée. Un autre croisement arrive.`,
      reverse: 'La carte des 6e a perdu les lettres $E$ et $F$. Timéo dit : les trois rapports valent 0,4.',
      reverseQ: 'Pose les étiquettes $E$ et $F$ sur les bonnes balises.',
      reverseHow: 'Glisse une étiquette sur une balise.',
      revOther: 'Avec cette balise, le rapport vaut 0,75, pas 0,4.',
      revFaceA: 'Cette balise n’est pas sur l’allée de $A$.',
      revFaceB: 'Cette balise n’est pas sur l’allée de $B$.',
      revOk: '$E$ et $F$ sont posées : les trois rapports valent bien 0,4.',
      hazel: 'Au sud, le chemin des noisetiers $[CD]$ n’a pas de flèches sur la carte. Le calque est tourné.',
      hazelQ: `Peut-on écrire $${F('OA', 'OC')} = ${F('OB', 'OD')} = ${F('AB', 'CD')}$ ?`,
      hazelOk: 'Oui : sans chemins parallèles, pas d’égalité des rapports.',
      timeo: `Pour le kiosque, Timéo a écrit $${F('OA', 'OF')} = ${F('OB', 'OE')}$.`,
      timeoQ: 'Qu’a fait Timéo ?',
      fix: 'Corrige sa feuille : échange les deux longueurs du bas qui se sont trompées d’allée.',
      fixQ: 'Glisse $OE$ sur $OF$, sur la feuille de Timéo.',
      fixHow: 'Glisse une longueur du bas sur l’autre.',
      fixOk: 'Chaque longueur va maintenant avec celle de sa propre allée.',
      word: 'Deux triangles opposés par le sommet, deux côtés parallèles : on dit une configuration en papillon.',
      copy: 'Dernière étape : le plan du parc, comme au brevet.',
    },
    chene: {
      hello: 'Le vieux chêne : l’allée des chênes et celle des pins s’y croisent. Au sud, le ruban du départ.',
      goalPair: 'Pose chaque longueur sur celle qui lui répond',
      goalSixth: 'Le départ des 6e',
      goalSlide: 'Glisser le départ',
      garnier: 'Mme Garnier : « Pose chaque longueur du petit triangle sur celle qui lui répond dans le grand. »',
      pairQ: 'Pose chaque étiquette sur la longueur qui va avec elle.',
      pairHow: 'Glisse une étiquette sur un crochet.',
      face: (s, t, as, at) => `$${s}$ est sur l’allée ${as} ; $${t}$ sur l’allée ${at}.`,
      sommet: (t, p) => `$${t}$ ne part pas du chêne : elle part de $${p}$.`,
      traverse: (t) => `$${t}$ traverse le chêne : une longueur du rapport part du chêne.`,
      cross: (s, t) =>
        `$${s}$ et $${t}$ ne vont pas ensemble : l’une est sur une allée, l’autre est un chemin parallèle.`,
      pairOk: 'Posée : cette paire est écrite en haut.',
      threeOk: 'Les trois rapports valent 0,5 : le départ est prêt.',
      sixth: 'Mme Garnier : « Les 6e partent du chemin $[AB]$, de l’autre côté du chêne. »',
      sixthOk: 'Les trois rapports valent 0,6 : les mêmes paires, de l’autre côté du chêne.',
      slide: 'Mme Garnier : « Le départ des 4e est entre les deux. »',
      slideQ: 'Fais glisser le ruban, d’un côté puis de l’autre du chêne.',
      slideHow: 'Attrape la poignée du ruban.',
      slideOk: 'D’un côté ou de l’autre du chêne, la même écriture.',
      atOak: 'Au chêne, le triangle n’est plus qu’un point : pas de rapport.',
      dire: 'Regarde les trois barres : chacune part du chêne.',
      dire1Q: 'Dans un rapport, d’où part chaque longueur ?',
      named1: 'Oui. Chaque longueur part du point où les allées se croisent.',
      dire2Q: 'Le départ passe de l’autre côté du chêne. Qu’est-ce qui change dans l’écriture ?',
      named2: 'Oui. Emboîtés ou en papillon, chaque longueur va avec celle de sa propre allée.',
      predict: 'Mme Garnier déplace le départ. Annonce le rapport AVANT que le ruban glisse.',
      predictQ: (d, s) =>
        `Le départ est à ${d} m du chêne, ${s === 'n' ? 'côté nord' : 'côté route'}. Que vaut $${F('OM', 'OE')}$ ?`,
      predictSmall: 'tape un décimal ou une fraction',
      predOk: 'Le ruban glisse et le parc donne ton rapport : bien vu !',
      predNo: (v) => `Le ruban est posé, et le rapport n’est pas ${v}. Un autre départ arrive.`,
      reverse: `Sur la feuille de contrôle, Mme Garnier a écrit $${F(78, 130)}$.`,
      reverseQ: 'Touche les deux balises de ce rapport.',
      reverseHow: 'Clique sur une balise.',
      revFace: (d) => `Cette balise est à ${d} m du chêne, sur l’allée des chênes.`,
      revOk: `$B$ et $F$ : $${F('OB', 'OF')} = ${F(78, 130)}$.`,
      elbow: 'Au croisement suivant, l’allée des chênes tourne au chêne. Les chemins sont parallèles.',
      elbowQ: `Peut-on écrire $${F('OA', 'OE')} = ${F('AB', 'EF')}$ ?`,
      elbowOk: 'Oui : sans alignement, pas de théorème de Thalès.',
      timeo: `Pour le départ des 6e, Timéo a écrit $${F('OA', 'AE')} = ${F('OB', 'BF')}$.`,
      timeoQ: 'Qu’a fait Timéo ?',
      fix: 'Corrige sa feuille : des longueurs qui partent du chêne.',
      fixQ: 'Glisse $OE$ et $OF$ sur les longueurs du bas.',
      fixHow: 'Glisse une étiquette sur un dénominateur.',
      fixFace: 'Cette longueur n’est pas sur la même allée que celle du haut.',
      fixOk: 'Chaque longueur part maintenant du chêne.',
      word: 'Sur la même allée, en partant du sommet : chaque longueur a sa partenaire.',
      copy: 'Dernière étape : le plan du chêne, comme au brevet.',
    },
    prairie: {
      hello: 'Le vieux puits : l’allée du puits et celle des saules s’y croisent. Au sud, on fauche la prairie.',
      goalRoll: 'La roue',
      goalLeg: 'La longueur de la prairie',
      goalThicket: 'Le bosquet',
      garnier: 'Mme Garnier : « Mesure ce que tu peux : les allées sont ouvertes, la prairie non. »',
      rollAQ: 'Pousse la roue de $A$ à $E$, le long de l’allée du puits.',
      rollBQ: 'Pousse la roue de $B$ à $F$, le long de l’allée des saules.',
      rollABQ: 'Pousse la roue le long du chemin $[AB]$.',
      rollHow: 'Attrape la roue et pousse-la le long du chemin.',
      rolledA: 'Au puits, la roue lisait 68 ; en $E$, elle lit 153.',
      rolledB: 'Au puits, 64 ; en $F$, 144.',
      rolledAB: 'Le chemin $[AB]$ mesure 40 m. Tout ce qui est écrit sur la carte, tu l’as roulé.',
      legQ: 'Quelle longueur imprimer pour $[EF]$ ?',
      legSmall: 'la roue roulera ta longueur sur la prairie',
      legTraverse: 'Ta roue a dépassé la balise $F$. Tu as mis $AE$, qui traverse le puits, dans le rapport.',
      legInverse: 'Ta roue s’arrête avant la balise $F$ : le grand chemin est au sud, il doit être plus long que $AB$.',
      legAdd:
        '$57 = 40 + 17$ : tu as ajouté à $AB$ ce que $OE$ a de plus que $OA$. Ta roue s’arrête à côté de la balise $F$.',
      legLong: (v) => `Ta roue a roulé ${v} m : elle a dépassé la balise $F$.`,
      legShort: (v) => `Ta roue a roulé ${v} m : elle s’arrête avant la balise $F$.`,
      legOk: 'Ta roue s’arrête pile sur la balise $F$.',
      thicket: 'Au vieux réverbère, un autre chemin traverse un bosquet. Le panneau donne $OK = 36$ m.',
      thicketQ: 'Pousse la roue de $K$ à $P$, à travers le réverbère.',
      thicketRolled: 'De $K$ à $P$, la roue lit 108.',
      thicketLegQ: 'Quelle longueur imprimer pour $[PQ]$ ?',
      thTraverse: 'Ta roue a dépassé la balise $Q$ : $KP$ traverse le réverbère.',
      thInverse: 'Ta roue s’arrête avant la balise $Q$ : le grand chemin doit être plus long que $KL$.',
      thLong: (v) => `Ta roue a roulé ${v} m : elle a dépassé la balise $Q$.`,
      thShort: (v) => `Ta roue a roulé ${v} m : elle s’arrête avant la balise $Q$.`,
      thOk: 'Pile sur la balise $Q$.',
      dire: 'Regarde les nombres de la roue sur la carte.',
      dire1Q: 'La roue a donné $AE = 153$. Que met-on dans le rapport ?',
      named1: 'Oui. On enlève ce qui est de l’autre côté du puits.',
      dire2Q: 'Une fois l’égalité écrite, comment trouve-t-on $EF$ ?',
      named2: 'Oui. Le produit en croix donne la longueur que personne ne peut mesurer.',
      predict: 'D’autres chemins à imprimer. Annonce d’abord à l’œil, puis le nombre.',
      eyeQ: 'Le chemin $[UV]$ sera-t-il plus long ou plus court que $[RS]$ ?',
      eyeLongBtn: 'Plus long',
      eyeShortBtn: 'Plus court',
      predictQ: (or, ou, rs) => `$OR = ${or}$, $OU = ${ou}$, $RS = ${rs}$ : combien imprimer pour $[UV]$ ?`,
      predOk: 'La roue lit ta longueur : bien vu !',
      predNo: (v) => `La roue ne lit pas ${v}. Un autre chemin arrive.`,
      reverse: 'Mme Garnier veut un chemin de 70 m exactement, parallèle à $[AB]$, au sud du puits.',
      reverseQ: 'À quelle distance du puits poser la balise $E$ ?',
      reverseSmall: 'tape $OE$, en mètres',
      revNo: (v, len) => `Avec $OE = ${v}$, le chemin mesure ${len} m, pas 70.`,
      revOk: 'Le chemin mesure 70 m : la roue le confirme.',
      trap: 'Sur la carte des 4e, Mme Garnier demande toute l’allée $[GK]$, à travers le puits.',
      trapQ: 'Combien mesure toute l’allée $[GK]$ ?',
      trapRecoller: 'Ta roue part de $G$ et s’arrête avant $K$ : 40 m ne couvre pas toute l’allée.',
      trapLong: (v) => `Ta roue part de $G$ et roule ${v} m : elle dépasse la balise $K$.`,
      trapShort: (v) => `Ta roue part de $G$ et roule ${v} m : elle s’arrête avant la balise $K$.`,
      trapOk: 'Toute l’allée : $24 + 40 = 64$ m.',
      timeo: `Sur la feuille de Timéo : $EF = ${F('40 \\times 68', 85)}$, soit 32 m.`,
      timeoQ: 'Qu’a fait Timéo ?',
      fix: 'Corrige sa feuille : échange 68 et 85.',
      fixQ: 'Glisse 68 sur 85, sur la feuille de Timéo.',
      fixHow: 'Glisse un nombre sur l’autre.',
      fixOk: 'Corrigé : la roue roule 50 m, jusqu’à la balise $F$.',
      copy: 'Dernière étape : toute une allée, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
