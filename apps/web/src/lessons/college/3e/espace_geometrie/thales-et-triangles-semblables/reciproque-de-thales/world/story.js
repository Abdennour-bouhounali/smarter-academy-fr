/**
 * « La course de caisses à savon » — the STORY of `reciproque-de-thales` in its flat world `soapbox-race` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_RECIPROQUE_DE_THALES.md.
 * Every June the town holds « le Grand Prix des Tilleuls »: carts with no engine and no steering go down the côte des
 * Tilleuls, 24 m a lane. Its one rule: « une caisse sans direction doit rouler tout droit : ses deux essieux doivent
 * être parallèles ». The carts have an X CHASSIS — two planks bolted at O, the front wheel M and the rear wheel B on the
 * red plank, N and C on the blue one: the butterfly made physical. Zéro builds « La Boulonnée » with Maëlys and Ilan
 * (team « Les Boulons ») in the garage of M. Lefèvre; Mme Carvalho is the commissaire technique; Tiago (« Les
 * Comètes ») makes the mistakes discussed. One key a place:
 *   1 « Le garage »            (P1, meme-ordre)     the ORDER: on which side of the bolt a wheel goes;
 *   2 « Le contrôle »          (P2, rapports-egaux) the COMPARISON: two ratios, exactly equal or not;
 *   3 « La ligne de départ »   (P3 + P4, demonstration) the WRITING: the fiche « on sait que / or / donc ».
 * P4 (the contraposée) is BEYOND the 2020 programme: lived in place 2 (the Requin, the Hérisson), written in place 3,
 * named only in window 3 and place 3, always marked « Hors programme en 2020 · au programme en 2028 ».
 * The words « réciproque » and « contraposée » never appear before window 3 but on place 3's cards (story.test.js).
 * The opening question — will La Comète roll straight? — is proved at the end as a brevet copy. Every number is
 * computed again by `story.test.js` with its own oracle. A wrong answer is told by HIS value, never followed by the
 * right one; no clock; choices dealt anew. French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** The three keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { ordre: 'meme-ordre', rapports: 'rapports-egaux', preuve: 'demonstration' };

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
/** HIS number as a sentence writes it (a comma, thousands apart). */
export const his = (v, d = 4) => {
  const t = Math.round(v * 10 ** d) / 10 ** d;
  const [i, f] = String(Math.abs(t)).split('.');
  return `${t < 0 ? '−' : ''}${i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}${f ? `,${f}` : ''}`;
};

// ── the numbers of the story, re-computed by `story.test.js` ──
/** The opening question: Tiago's « La Comète », on the commissaire's board. */
export const HOOK = { OM: 44, OB: 64, ON: 66, OC: 96, r: 52 };
/** Place 1: La Boulonnée and the carts of the garage (lengths in cm; r: the rear wheels' distance to the bolt's line). */
export const GARAGE_SET = {
  team: { OM: 55, OB: 88, ON: 60, OC: 96, r: 70 },
  wrongHoles: [52, 66],
  seat: { red: 38.5, blue: 42 },
  predict: [
    { id: 'p1', red: 'M, O, B', blue: 'N, O, C', OM: 25.9, OB: 35, ON: 33.3, OC: 45, r: 28 },
    { id: 'p2', red: 'O, M, B', blue: 'N, O, C', OM: 13.6, OB: 32, ON: 18.7, OC: 44, r: 28 },
    { id: 'p3', red: 'O, M, B', blue: 'O, N, C', OM: 17.1, OB: 36, ON: 24.7, OC: 52, r: 28 },
    { id: 'p4', red: 'M, O, B', blue: 'O, N, C', OM: 30.6, OB: 36, ON: 28.9, OC: 34, r: 28 },
  ],
  /** VARIER, the reverse: another team's cart on the floor (the second prévoir cart, its order to write). */
  reverse: { OM: 13.6, OB: 32, ON: 18.7, OC: 44, r: 28, sideM: -1, red: 'O, M, B', blue: 'N, O, C' },
  patte: { OM: 41, OB: 50, ON: 61.5, OC: 75, r: 40, off: 8 },
  mini: { OM: 39.6, OB: 48, ON: 36.3, OC: 44, r: 36 },
};
/** Place 2: the carts of the control tent and of the test ramp. */
export const CONTROLE_SET = {
  banane: { OM: 42, OB: 66, ON: 49, OC: 77, r: 52, n: 11, mark: 7 },
  requin: { OM: 35, OB: 60, ON: 46, OC: 81, r: 48, n: 12, mark: 7 },
  fusee: { OM: 53.3, OB: 65, ON: 69.7, OC: 85, r: 52 },
  herisson: { OM: 37.7, OB: 65, ON: 43.3, OC: 76, r: 52 },
  tortue: { OM: 47.6, OB: 70, ON: 54.1, OC: 79, r: 56 },
  predict: [
    { id: 'q1', OM: 56.4, OB: 60, ON: 89.3, OC: 95, r: 50 },
    { id: 'q2', OM: 58.5, OB: 65, ON: 63, OC: 72, r: 50 },
    { id: 'q3', OM: 29.7, OB: 55, ON: 40.5, OC: 75, r: 50 },
    { id: 'q4', OM: 66.3, OB: 85, ON: 55.1, OC: 72, r: 50 },
  ],
  grillon: { OM: 46.2, OB: 55, OC: 95, r: 50, inverse: 26.75, difference: 86.2 },
};
/** Place 3: the carts of the start; the trap carts of the fiche. */
export const DEPART_SET = {
  team: GARAGE_SET.team,
  counter: { OM: 55, OB: 88, ON: 60, OC: 94, r: 70 },
};

const HOOK_SAYS =
  'Au pied de la côte, la commissaire montre la caisse de Tiago, « La Comète », vue de dessus : 44 cm et 64 cm sur la planche rouge, 66 cm et 96 cm sur la bleue.';

const STORY0 = {
  title: 'La course de caisses à savon',
  subtitle: 'Le Grand Prix des Tilleuls',
  lead: '🏁 La course de caisses à savon',
  hello:
    'Au Grand Prix des Tilleuls, les caisses à savon n’ont ni moteur ni volant. Le règlement : une caisse doit rouler tout droit, ses deux essieux parallèles.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `${HOOK_SAYS} Mme Carvalho : « Une caisse roule tout droit quand ses deux essieux sont parallèles. La Comète roulera-t-elle tout droit ? »`,
    answers: [
      ['oui', 'Oui, tout droit'],
      ['non', 'Non, elle tournera'],
      ['impossible', 'Impossible à savoir sans la lancer'],
    ],
    after: 'Réponse notée. On la prouvera ensemble avant le départ. En route pour le garage !',
    right: 'oui',
    key: K.preuve,
    // the cart drawn on the commissaire's board (the world's `art.hook`)
    cart: HOOK,
    proved: '$\\dfrac{44}{64} = 0{,}6875$ et $\\dfrac{66}{96} = 0{,}6875$',
    closeSay: 'Dernière étape : la Comète du début, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'La Comète : les planches $[MB]$ et $[NC]$ se croisent au boulon $O$ ; $M, O, B$ et $N, O, C$ sont alignés dans le même ordre. $OM = 44$ cm, $OB = 64$ cm, $ON = 66$ cm, $OC = 96$ cm. 1) Calcule $\\dfrac{OM}{OB}$ et $\\dfrac{ON}{OC}$. 2) Les essieux $(MN)$ et $(BC)$ sont-ils parallèles ? Justifie. 3) La Comète roulera-t-elle tout droit ?',
      lines: [
        '$\\dfrac{OM}{OB} =$ [[0,6875]] et $\\dfrac{ON}{OC} =$ [[0,6875]] : des rapports [[égaux|différents]].',
        'Même ordre : d’après [[la réciproque du théorème de Thalès|le théorème de Thalès]], les essieux [[sont parallèles|ne sont pas parallèles]] : la Comète [[roulera tout droit|tournera]].',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro: 'Avant le garage, un check-up : l’ordre de trois points, des quotients, le papillon.',
    topics: {
      alignes: { name: 'Points alignés (6e)' },
      division: { name: 'La division décimale (6e)' },
      quotients: { name: 'Égalité de deux quotients (4e)' },
      croix: { name: 'Le produit en croix (4e)' },
      papillon: {
        name: 'Thalès : la configuration papillon',
        path: '/courses/college/3e/espace_geometrie/thales-configuration-papillon',
      },
    },
    questions: [
      {
        topic: 'alignes',
        q: 'Sur une droite, le point $O$ est entre $M$ et $B$. Dans quel ordre sont-ils ?',
        right: '$M, O, B$',
        wrong: [
          ['$O, M, B$', 'Ici $M$ serait entre $O$ et $B$.'],
          ['$M, B, O$', 'Ici $B$ serait au milieu.'],
        ],
      },
      {
        topic: 'division',
        q: '$19 \\div 25 =$ ?',
        right: '$0{,}76$',
        wrong: [
          ['$1{,}32$', 'Le quotient est retourné : $25 \\div 19 \\approx 1{,}32$.'],
          ['$6$', '$25 - 19$ : on a soustrait.'],
        ],
      },
      {
        topic: 'quotients',
        q: '$\\dfrac{17}{20}$ et $\\dfrac{25{,}5}{30}$ sont-ils égaux ?',
        right: 'oui',
        wrong: [
          ['non : $20 - 17 = 3$ et $30 - 25{,}5 = 4{,}5$', 'On compare des quotients, pas des différences.'],
          [
            'on ne peut pas savoir',
            'Deux quotients se comparent toujours : par exemple $17 \\times 30$ et $20 \\times 25{,}5$.',
          ],
        ],
      },
      {
        topic: 'croix',
        q: '$\\dfrac{a}{b} = \\dfrac{c}{d}$ revient à…',
        right: '$a \\times d = b \\times c$',
        wrong: [
          ['$a \\times c = b \\times d$', 'On multiplie en croix : le haut de l’un par le bas de l’autre.'],
          ['$a + d = b + c$', 'Une égalité de quotients se vérifie avec des produits, pas avec des sommes.'],
        ],
      },
      {
        topic: 'papillon',
        q: 'Dans le papillon, $(MN) \\parallel (BC)$, $M, O, B$ et $N, O, C$ alignés : quelle égalité ?',
        right: '$\\dfrac{OM}{OB} = \\dfrac{ON}{OC}$',
        wrong: [
          ['$\\dfrac{OM}{OC} = \\dfrac{ON}{OB}$', 'Chaque rapport reste sur sa droite.'],
          ['$OM + OB = ON + OC$', 'Le théorème parle de quotients, pas de sommes.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'garage',
      name: 'Le garage',
      icon: '🔩',
      key: K.ordre,
      module: 1,
      set: {
        ...GARAGE_SET,
        dire1: [
          r('le boulon est entre les deux roues, sur les deux planches (ou sur aucune)'),
          w(
            'les roues sont à la même distance du boulon',
            'Sur la Boulonnée, 55 cm et 88 cm : pas la même distance, et elle roule droit.',
            'ordre',
          ),
          w(
            'les roues avant sont plus près du boulon que les roues arrière',
            'La roue d’Ilan était à 60 cm, plus près que 96 cm : la caisse a tourné.',
            'ordre',
          ),
        ],
        dire2: [r('non'), w('oui', 'Sur la bleue, $O$ n’est pas entre $N$ et $C$ : $N$ est de l’autre côté.', 'ordre')],
        why: [
          r('Sur chaque planche, il faut regarder de quel côté du boulon est la roue avant'),
          w(
            'Les roues avant sont plus près du boulon',
            'Les quatre caisses ont des roues avant plus près du boulon.',
            'ordre',
          ),
          w('Les rapports décident de tout', 'Les quatre caisses ont deux rapports égaux.', 'ordre'),
        ],
        sameList: [r('non'), w('oui', 'Compare tes deux rangées : le boulon n’est pas au même rang.', 'ordre')],
        miniList: [
          r('Il a mis la roue $M$ du côté de $B$ : les points ne sont pas dans le même ordre'),
          w(
            'Il a mal calculé',
            '$39{,}6 \\div 48 = 0{,}825$ et $36{,}3 \\div 44 = 0{,}825$ : ses divisions sont justes.',
            'ordre',
          ),
          w('Rien : la Mini n’est pas faite pour rouler droit', 'Sur ses plans, ses essieux sont parallèles.', 'ordre'),
        ],
        copy: {
          ask: 'La Mini de Tiago : ses planches $[MB]$ et $[NC]$ se croisent au boulon $O$, chaque roue avant d’un côté du boulon, chaque roue arrière de l’autre. $OM = 39{,}6$ cm, $OB = 48$ cm, $ON = 36{,}3$ cm, $OC = 44$ cm. 1) Dans quel ordre doivent être les points sur chaque planche ? 2) Calcule les rapports. 3) À quelle condition les essieux $(MN)$ et $(BC)$ sont-ils parallèles ?',
          lines: [
            'Rouge : [[$M, O, B$|$O, M, B$|$M, B, O$]] ; bleue : [[$N, O, C$|$O, N, C$|$N, C, O$]].',
            '$\\dfrac{OM}{OB} =$ [[0,825]] et $\\dfrac{ON}{OC} =$ [[0,825]].',
            'Les essieux sont parallèles si les points sont [[dans le même ordre|à la même distance de $O$]].',
          ],
        },
      },
    },
    {
      id: 'controle',
      name: 'Le contrôle',
      icon: '📏',
      key: K.rapports,
      module: 2,
      set: {
        ...CONTROLE_SET,
        dire1: [
          r('$\\dfrac{OM}{OB}$ et $\\dfrac{ON}{OC}$'),
          w(
            '$OB - OM$ et $OC - ON$',
            'La Banane : $66 - 42 = 24$ et $77 - 49 = 28$, différents, et elle roule droit.',
            'difference',
          ),
          w(
            '$\\dfrac{OM}{OC}$ et $\\dfrac{ON}{OB}$',
            'Chaque rapport reste sur sa planche : une longueur de la rouge sur une longueur de la rouge.',
            'melange',
          ),
        ],
        dire2: [
          r('ne suffisent pas : la caisse tourne'),
          w('suffisent : c’est presque droit', 'Le Hérisson est parti dans la paille avec 0,58 et 0,5697…', 'presque'),
        ],
        why: [
          r('On compare les deux rapports exactement : égaux, la caisse roule droit'),
          w(
            'On compare les différences des longueurs',
            'La Banane a deux différences de 24 et 28 cm, et elle roule droit.',
            'difference',
          ),
          w(
            'Deux rapports proches suffisent',
            'Le Hérisson avait 0,58 et 0,5697… : il a fini dans la paille.',
            'presque',
          ),
        ],
        tortueList: [
          r('À RÉGLER'),
          w('BON POUR LA COURSE', 'Deux arrondis égaux ne prouvent pas que les rapports sont égaux.', 'arrondi'),
        ],
        tiagoList: [
          r('Il a comparé des différences au lieu des rapports'),
          w(
            'Il s’est trompé dans les soustractions',
            '$66 - 42 = 24$ et $77 - 49 = 28$ : ses soustractions sont justes.',
            'difference',
          ),
          w('Rien : la Banane tourne', 'Tu l’as lâchée : elle a roulé droit.', 'difference'),
        ],
        copy: {
          ask: 'La Libellule : ses planches $[MB]$ et $[NC]$ se croisent en $O$, les points $M, O, B$ et $N, O, C$ sont alignés dans le même ordre. $OM = 40{,}6$ cm, $OB = 56$ cm, $ON = 49{,}3$ cm, $OC = 68$ cm. 1) Calcule $\\dfrac{OM}{OB}$ et $\\dfrac{ON}{OC}$. 2) Les essieux $(MN)$ et $(BC)$ sont-ils parallèles ? Justifie.',
          lines: [
            '$\\dfrac{OM}{OB} =$ [[0,725]] et $\\dfrac{ON}{OC} =$ [[0,725]].',
            'Les deux rapports sont [[égaux|différents]], et les points sont [[dans le même ordre|à la même distance de $O$]] : les essieux [[sont parallèles|ne sont pas parallèles]].',
          ],
        },
      },
    },
    {
      id: 'depart',
      name: 'La ligne de départ',
      icon: '🏁',
      key: K.preuve,
      module: 3,
      set: {
        ...DEPART_SET,
        dire1: [
          r('la réciproque du théorème de Thalès'),
          w('le théorème de Thalès', 'Il sert quand on SAIT que les droites sont parallèles.', 'sens'),
          w('le théorème de Pythagore', 'Il parle d’un triangle rectangle : il n’y en a pas sur la caisse.', 'sens'),
        ],
        dire2: [
          r('Que les points sont alignés dans le même ordre'),
          w('Que les droites sont parallèles', 'C’est ce que tu veux démontrer.', 'sens'),
          w(
            'Que $OM < OB$',
            'La Fusée a $OM = 53{,}3$ et $OB = 65$, la Libellule 40,6 et 56 : rien ne l’exige.',
            'ordre',
          ),
        ],
        predict: [
          {
            id: 'fusee',
            cart: CONTROLE_SET.fusee,
            hide: 'prop',
            list: [
              r('la réciproque du théorème de Thalès'),
              w('le théorème de Thalès', 'Il part de droites parallèles : la fiche veut y arriver.', 'sens'),
              w('le théorème de Pythagore', 'Il n’y a pas de triangle rectangle sur la caisse.', 'sens'),
            ],
          },
          {
            id: 'banane',
            cart: CONTROLE_SET.banane,
            hide: 'ordre',
            list: [
              r('$M, O, B$ et $N, O, C$ sont alignés dans le même ordre'),
              w(
                '$OM < OB$ et $ON < OC$',
                'Des roues avant plus près ne disent pas de quel côté du boulon elles sont.',
                'ordre',
              ),
              w('$(MN) \\parallel (BC)$', 'C’est ce que la fiche veut démontrer.', 'sens'),
            ],
          },
          {
            id: 'mini',
            cart: { ...GARAGE_SET.mini, sideM: -1 },
            hide: 'concl',
            list: [
              r('on ne peut pas conclure avec la réciproque'),
              w(
                '$(MN) \\parallel (BC)$',
                'Sur la Mini, $M$ est entre $O$ et $B$ : les points ne sont pas dans le même ordre.',
                'ordre',
              ),
              w(
                '$\\dfrac{OM}{OB} = \\dfrac{ON}{OC}$',
                'C’est une donnée de la fiche, pas sa conclusion.',
                'conclusion',
              ),
            ],
          },
        ],
        tiagoList: [
          r('Il a cité le théorème à l’envers : il part de ce qu’il veut prouver'),
          w('Il a mal calculé', 'Il n’a fait aucun calcul.', 'sens'),
          w('Rien', 'Lis sa première phrase : il suppose ce qu’il doit démontrer.', 'sens'),
        ],
        copy: {
          ask: 'Sur une caisse, les planches $[RT]$ et $[SU]$ se croisent au boulon $O$ ; $R, O, T$ et $S, O, U$ sont alignés dans le même ordre. $OR = 52{,}8$ cm, $OT = 55$ cm, $OS = 67{,}2$ cm, $OU = 70$ cm. 1) Calcule $\\dfrac{OR}{OT}$ et $\\dfrac{OS}{OU}$. 2) Démontre que les essieux $(RS)$ et $(TU)$ sont parallèles. 3) Hors programme : même question avec $OR = 62{,}9$ cm et $OT = 66$ cm, le quotient arrondi au millième.',
          lines: [
            '$\\dfrac{OR}{OT} =$ [[0,96]] et $\\dfrac{OS}{OU} =$ [[0,96]].',
            'Même ordre, rapports égaux : $(RS)$ [[est parallèle à|n’est pas parallèle à]] $(TU)$ d’après [[la réciproque du théorème de Thalès|le théorème de Thalès]].',
            'Hors programme : $\\dfrac{OR}{OT} \\approx$ [[0,953]] : $(RS)$ [[n’est pas parallèle à|est parallèle à]] $(TU)$ d’après [[la contraposée du théorème de Thalès|la réciproque du théorème de Thalès]].',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.ordre]: {
      icon: '🔩',
      title: 'Alignés dans le même ordre',
      idea: 'Deux droites $(MB)$ et $(NC)$ se coupent en $O$. Avant de comparer des rapports, on vérifie que $M, O, B$ sont alignés, que $N, O, C$ sont alignés, et dans le même ordre : $O$ entre $M$ et $B$ ET entre $N$ et $C$. Ou $O$ hors des deux : c’est l’autre même ordre, celui de la 4e.',
      formula: 'M, O, B \\quad \\text{et} \\quad N, O, C \\quad \\text{dans le même ordre}',
      method: [
        'Je lis l’ordre dans l’énoncé, pas sur le dessin.',
        'Je vérifie que chaque point est sur sa droite.',
        'Même ordre : je peux comparer les rapports.',
      ],
      trap: 'De bonnes longueurs du mauvais côté de $O$ : les droites ne sont pas parallèles. Un point hors de sa droite non plus.',
      exam: {
        ask: 'La Mini : $OM = 39{,}6$, $OB = 48$, $ON = 36{,}3$, $OC = 44$. Dans quel ordre doivent être les points ?',
        answer: [
          '$M, O, B$ et $N, O, C$ : le même ordre.',
          'Puis $\\dfrac{39{,}6}{48} = 0{,}825$ et $\\dfrac{36{,}3}{44} = 0{,}825$.',
        ],
      },
      short: 'le même ordre sur les deux droites',
      lab: { kind: 'chassis' },
    },
    [K.rapports]: {
      icon: '📏',
      title: 'Comparer les deux rapports',
      idea: 'Les points sont alignés dans le même ordre. Si $\\dfrac{OM}{OB} = \\dfrac{ON}{OC}$, alors $(MN)$ et $(BC)$ sont parallèles. On compare exactement : en fractions, en quotients exacts, ou par les produits en croix $OM \\times OC$ et $OB \\times ON$.',
      formula: '\\dfrac{42}{66} = \\dfrac{7}{11} = \\dfrac{49}{77}',
      method: [
        'Je vérifie l’ordre.',
        'Je calcule les deux rapports, chacun sur sa droite.',
        'Égaux exactement : parallèles.',
      ],
      trap: 'Deux quotients arrondis pareil ne sont pas forcément égaux (la Tortue : 0,68 et 0,6848…). Comparer des différences ne prouve rien.',
      exam: {
        ask: 'La Libellule : $OM = 40{,}6$, $OB = 56$, $ON = 49{,}3$, $OC = 68$, même ordre. Les essieux sont-ils parallèles ?',
        answer: [
          '$\\dfrac{40{,}6}{56} = 0{,}725$ et $\\dfrac{49{,}3}{68} = 0{,}725$',
          'Les rapports sont égaux : les essieux sont parallèles.',
        ],
      },
      short: 'deux rapports exactement égaux',
      lab: { kind: 'piste' },
    },
    [K.preuve]: {
      icon: '🏁',
      title: 'Rédiger la preuve',
      idea: 'La réciproque du théorème de Thalès : si $M, O, B$ et $N, O, C$ sont alignés dans le même ordre et si $\\dfrac{OM}{OB} = \\dfrac{ON}{OC}$, alors $(MN) \\parallel (BC)$.',
      formula: '\\text{On sait que… Or… Donc } (MN) \\parallel (BC)',
      method: [
        'On sait que : l’ordre, puis les deux rapports calculés.',
        'Or : la réciproque du théorème de Thalès.',
        'Donc : $(MN) \\parallel (BC)$.',
      ],
      trap: 'Le théorème de Thalès sert dans l’autre sens : il PART de droites parallèles. Sans le même ordre, la réciproque ne dit rien. Hors programme en 2020, au programme en 2028 : la contraposée. Même ordre et $\\dfrac{OM}{OB} \\neq \\dfrac{ON}{OC}$ : les droites ne sont pas parallèles.',
      exam: {
        ask: '$OR = 52{,}8$, $OT = 55$, $OS = 67{,}2$, $OU = 70$, même ordre. Démontre que $(RS) \\parallel (TU)$.',
        answer: [
          'On sait que $\\dfrac{OR}{OT} = 0{,}96$ et $\\dfrac{OS}{OU} = 0{,}96$, même ordre.',
          'Or, d’après la réciproque du théorème de Thalès, $(RS) \\parallel (TU)$.',
        ],
      },
      short: 'on sait que, or, donc',
      lab: { kind: 'fiche' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    ordre: { name: 'Une roue du mauvais côté du boulon : pas le même ordre' },
    difference: { name: 'Comparer des différences au lieu des rapports' },
    arrondi: { name: 'Comparer des quotients arrondis' },
    sens: { name: 'Citer le théorème de Thalès pour prouver un parallélisme' },
    aligne: { name: 'Un point hors de sa droite pris pour aligné' },
    melange: { name: 'Une longueur d’une droite sur une longueur de l’autre' },
    inverse: { name: 'Un rapport retourné' },
    presque: { name: 'Presque égal pris pour égal' },
    conclusion: { name: 'Une donnée écrite comme conclusion' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre croquis à trier, puis la Comète du début.',
    questions: [
      {
        key: K.preuve,
        q: 'Même ordre et $\\dfrac{OM}{OB} = \\dfrac{ON}{OC}$ : $(MN)$ et $(BC)$ sont…',
        right: 'parallèles',
        wrong: [
          ['sécantes', 'Des rapports égaux dans le même ordre ne laissent pas les droites se couper.'],
          ['on ne peut pas savoir', 'L’ordre et les rapports suffisent : la propriété conclut.'],
        ],
      },
      {
        key: K.rapports,
        q: '$\\dfrac{14{,}4}{30} = 0{,}48$ et $\\dfrac{18{,}5}{37} = 0{,}5$, même ordre : les droites sont…',
        right: 'pas parallèles',
        wrong: [
          ['parallèles', '0,48 n’est pas 0,5.'],
          ['on ne peut pas savoir', 'Deux rapports différents suffisent : les essieux se coupent.'],
        ],
      },
      {
        key: K.ordre,
        q: '$M, O, B$ dans cet ordre ; pour le même ordre, sur l’autre droite :',
        right: '$N, O, C$',
        wrong: [
          ['$O, N, C$', 'Ici $O$ n’est pas entre $N$ et $C$.'],
          ['$N, C, O$', 'Ici $C$ est au milieu, pas $O$.'],
        ],
      },
      {
        key: K.rapports,
        q: '$OM = 30{,}4$, $OB = 38$, $ON = 46$ : $OC$ pour que $(MN) \\parallel (BC)$ ?',
        right: '$57{,}5$',
        wrong: [
          ['$36{,}8$', 'Le rapport a été retourné : $\\dfrac{46}{36{,}8}$ n’est pas $\\dfrac{30{,}4}{38}$.'],
          ['$53{,}6$', 'La même différence ajoutée ne garde pas le rapport.'],
        ],
      },
      {
        key: K.preuve,
        q: 'Pour prouver que deux droites sont parallèles, on cite…',
        right: 'la réciproque du théorème de Thalès',
        wrong: [
          ['le théorème de Thalès', 'Il part de droites parallèles.'],
          ['le théorème de Pythagore', 'Il parle d’un triangle rectangle.'],
        ],
      },
    ],
    // four sketches « sans respecter l’échelle »: parallèles or not — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.rapports,
        text: '✏️ $\\dfrac{23}{40} = \\dfrac{29{,}9}{52}$, $M, O, B$ et $N, O, C$ dans cet ordre : les droites sont…',
        choices: [
          r('parallèles'),
          w('pas parallèles', 'Même ordre et rapports égaux : rien ne les fait se couper.', 'ordre'),
        ],
      },
      {
        key: K.ordre,
        text: '✏️ $\\dfrac{36{,}1}{38} = \\dfrac{39{,}9}{42}$, mais $M, O, B$ et $O, N, C$ : les droites sont…',
        choices: [r('pas parallèles'), w('parallèles', 'Les points ne sont pas dans le même ordre.', 'ordre')],
      },
      {
        key: K.rapports,
        text: '✏️ $\\dfrac{29{,}7}{44}$ et $\\dfrac{35{,}6}{52}$, même ordre : les droites sont…',
        choices: [
          r('pas parallèles'),
          w('parallèles', '$29{,}7 \\times 52$ et $44 \\times 35{,}6$ ne sont pas égaux.', 'arrondi'),
        ],
      },
      {
        key: K.ordre,
        text: '✏️ $\\dfrac{22}{40} = \\dfrac{20{,}9}{38}$, $O, M, B$ et $O, N, C$ : les droites sont…',
        choices: [r('parallèles'), w('pas parallèles', '$O, M, B$ et $O, N, C$ : c’est aussi le même ordre.', 'ordre')],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    garage: {
      hello: 'Voici le garage de M. Lefèvre. La Boulonnée est posée au sol, vue de dessus.',
      goalIlan: 'La roue d’Ilan',
      goalSeat: 'La barre du siège',
      ilan: 'Ilan : « J’ai pris les bonnes longueurs : 60 cm, comme sur le plan ! » Maëlys pousse la caisse.',
      ilanSpin: 'La caisse tourne sur place : ses deux essieux se coupent juste derrière le boulon.',
      ilanQ: 'Déplace la roue bleue avant d’Ilan, puis pousse la caisse.',
      ilanHow: 'Glisse la roue sur un trou de la planche bleue.',
      pushBtn: 'Pousser ▸',
      wrongSide: (t, far) =>
        `Ta roue est ${t < 0 ? 'devant' : 'derrière'} le boulon, à ${his(Math.abs(t))} cm : les deux essieux se coupent à ${his(far, 1)} m du boulon.`,
      ilanOk: 'Tout droit ! Les deux essieux ne se coupent jamais.',
      plankTap: 'Touche une planche : elle écrit l’ordre de ses points.',
      seat: 'M. Lefèvre : « Une barre de siège parallèle à l’essieu arrière, trou rouge 38,5 cm derrière le boulon. »',
      seatQ: 'Fixe le bout bleu de la barre sur un trou de la planche bleue.',
      seatHow: 'Glisse le bout de la barre sur un trou.',
      seatFront: 'Ta barre va du côté arrière de la planche rouge au côté avant de la planche bleue.',
      seatOff: (t) =>
        `Ton trou est à ${his(Math.abs(t))} cm ${t < 0 ? 'devant' : 'derrière'} le boulon : le siège penche.`,
      seatOk: 'Le siège est à plat : la barre est parallèle à l’essieu arrière.',
      nose: 'Maëlys essaie, pour rire, les deux roues avant sur les moitiés arrière.',
      noseDone: 'Parallèles, mais la caisse n’a plus de nez.',
      rule1: 'M. Lefèvre : « Le boulon doit être entre les deux roues de chaque planche, sur les deux planches. »',
      rule2: 'M. Lefèvre : « Ou bien aucune roue ne passe de l’autre côté : jamais l’une oui et l’autre non. »',
      dire1Q: 'Pour que les essieux soient parallèles, sur chaque planche…',
      named1: 'Oui : le boulon entre les roues sur les deux planches, ou sur aucune.',
      dire2: 'Une caisse dessinée sans respecter l’échelle, avec ses lettres seulement.',
      dire2Q: 'Sur la planche rouge, $O$ est entre $M$ et $B$ ; sur la bleue, $C$ est entre $O$ et $N$. Même ordre ?',
      named2: 'Oui : sur la bleue, $N$ est de l’autre côté. Les essieux prolongés se coupent.',
      predict: 'D’autres caisses du club. Lis l’ordre dans la phrase, et annonce AVANT de pousser.',
      estimateQ: 'Roulera-t-elle droit ?',
      estimate: [
        ['oui', 'oui, tout droit'],
        ['non', 'non, elle tournera'],
      ],
      predictBtn: 'La construire et la pousser ▸',
      predOk: 'Bien vu : la caisse fait ce que tu as annoncé.',
      predNo: 'La caisse ne fait pas ce que tu as annoncé. Regarde, puis une autre caisse arrive.',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : l’ordre des roues décide.',
      reverse: 'Une caisse d’une autre équipe est posée au sol. Écris l’ordre de chaque planche.',
      rowQ: (plank) => `Range les trois lettres de la planche ${plank} dans l’ordre où elles sont.`,
      rowHow: 'Glisse chaque lettre dans une case, ou clique dessus.',
      rowNo: (l) => `Ta lettre ${l} n’est pas à sa place sur la planche : regarde où elle est.`,
      rowOk: 'C’est l’ordre de la planche.',
      sameQ: 'Les deux planches sont-elles dans le même ordre ?',
      sameOk: 'Oui : pas le même ordre, et elle tourne.',
      patte: 'Une équipe a monté sa roue $M$ sur une patte coudée. Longueurs justes : 41 sur 50, 61,5 sur 75.',
      patteQ: 'Pousse la caisse.',
      patteTurn: 'Elle tourne ! Touche la patte de la roue rouge avant.',
      patteTapQ: 'Touche la patte de la roue $M$.',
      patteOk: '$M$ n’est pas sur la planche : $M$, $O$ et $B$ ne sont pas alignés.',
      mini: 'Tiago : « 39,6 sur 48 et 36,3 sur 44 : 0,825 les deux. Parfait. » Il pousse sa Mini.',
      miniTurn: 'La Mini tourne sur place.',
      miniQ: 'Qu’a fait Tiago ?',
      miniOk: 'Oui : sa roue $M$ est du côté de $B$.',
      miniFix: 'Remets la roue $M$ de Tiago à sa place, puis pousse.',
      miniFixHow: 'Glisse la roue sur un trou de la planche rouge.',
      miniFixed: 'La Mini roule droit.',
      copy: 'Dernière étape du garage : la Mini de Tiago, comme au brevet.',
    },
    controle: {
      hello: 'Voici la tente du contrôle technique, en haut de la côte. Derrière elle, la piste d’essai.',
      goalBanane: 'La Banane et le Requin',
      goalQuotients: 'Les quotients',
      carvalho: 'Mme Carvalho : « Ces caisses ont leurs roues dans le bon ordre. Mais roulent-elles droit ? »',
      gaugeQ: 'Pose la jauge de craie sur une planche, puis règle le nombre de parts.',
      gaugeHow: 'Glisse la jauge sur une planche. Tape le nombre de parts, de 2 à 12.',
      gaugeField: 'parts',
      gaugeOn: (n, mark) => `La roue avant tombe pile sur le trait ${mark} des ${n} parts.`,
      gaugeOff: (n, at) => `La roue avant tombe entre deux traits : à ${his(at, 2)} parts sur ${n}.`,
      bananeBlue: 'Sur la rouge, la roue tombe sur un trait. Essaie la planche bleue.',
      bananeBoth: 'Sur les deux planches, la roue avant tombe sur le trait 7 des 11 parts.',
      stampQ: 'Porte un tampon sur la fiche, puis lâche la caisse.',
      stampHow: 'Glisse un tampon sur la fiche de contrôle.',
      releaseBtn: 'Lâcher ▸',
      straight: 'Elle roule tout droit le long de la craie.',
      bales: (d) => `Elle tourne : à ${his(d, 1)} m de la craie au bout de la piste, elle finit dans la paille.`,
      stampBon: 'Ta fiche dit « bon pour la course », et la caisse a fini dans la paille.',
      stampRegler: 'Ta fiche dit « à régler », et la caisse a roulé droit.',
      stampOk: 'Mme Carvalho signe : ta fiche dit ce que la caisse a fait.',
      requin: 'Voici le Requin : 35 cm et 60 cm sur la rouge, 46 cm et 81 cm sur la bleue.',
      requinBlue:
        'Sur la planche bleue, la roue ne tombe jamais sur un trait quand celle de la rouge tombe sur le 7e des 12.',
      requinAside: 'Mme Carvalho hoche la tête : le Requin est mis de côté.',
      quotients: 'La jauge ne marche que si une roue tombe sur un trait. Ces caisses-là sont mesurées au millimètre.',
      fusee: 'La Fusée : 53,3 sur 65 et 69,7 sur 85.',
      herisson: 'Le Hérisson : 37,7 sur 65 et 43,3 sur 76.',
      quotQ: (a, b) => `Calcule $\\dfrac{${String(a).replace('.', '{,}')}}{${b}}$.`,
      quotSmall: 'tape le quotient, la calculatrice est permise',
      quotNo: (a, b, v) => `$${String(a).replace('.', '{,}')} \\div ${b}$ ne fait pas ${his(v)} : refais la division.`,
      quotDiff: (x, y) => `Tes deux quotients : ${his(x)} et ${his(y)}. Ils ne sont pas égaux.`,
      quotSame: 'Tes deux quotients sont égaux.',
      rule1: 'Mme Carvalho : « Même ordre et mêmes rapports : la caisse roule droit. »',
      rule2: 'Mme Carvalho : « Des rapports différents, même de très peu : elle tourne. »',
      dire1Q: 'Pour savoir si les essieux sont parallèles, on compare…',
      named1: 'Oui : chaque rapport sur sa planche.',
      dire2Q: 'Deux quotients presque égaux, comme 0,58 et 0,57…',
      named2: 'Oui : presque égaux, la caisse tourne quand même.',
      predict: 'D’autres caisses attendent. Annonce AVANT de les lâcher.',
      estimateQ: 'Roulera-t-elle droit ?',
      estimate: [
        ['oui', 'oui, tout droit'],
        ['non', 'non, elle tournera'],
      ],
      predOk: 'Bien vu : la caisse fait ce que tu as annoncé.',
      predNo: 'La caisse ne fait pas ce que tu as annoncé. Regarde, puis une autre caisse arrive.',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : on compare les deux rapports exactement.',
      grillon: 'Le Grillon a sa roue bleue avant desserrée. Rouge : 46,2 et 55. Bleue : la roue arrière à 95 cm.',
      grillonQ: 'À combien du boulon serrer la roue bleue avant ?',
      grillonSmall: 'tape la distance, en cm',
      grillonInverse: 'Ta roue est à 26,75 cm : 26,75 sur 95 est bien plus petit que 46,2 sur 55.',
      grillonDiff: 'Ta roue est à 86,2 cm : tu as gardé la même différence, pas le même rapport.',
      grillonNo: (v) => `Ta roue est à ${his(v)} cm : le Grillon tourne, ses deux rapports ne sont pas égaux.`,
      grillonOk: 'Le Grillon roule tout droit.',
      tortue: 'La Tortue : son équipe a écrit « 0,68 et 0,68 : BON » sur sa fiche.',
      tortueQ: 'Quel tampon pour la Tortue ?',
      tortueRun: 'La Tortue s’écarte de 1,2 m au bout des 24 m : ses essieux se coupent à 233 m.',
      tortueCard: '0,68 et 0,68, ce sont des arrondis. Calcule les produits en croix.',
      crossQ: (a, b) => `Calcule $${String(a).replace('.', '{,}')} \\times ${String(b).replace('.', '{,}')}$.`,
      crossSmall: 'tape le produit',
      crossNo: (v) => `${his(v)} : refais la multiplication.`,
      crossOk: '3 760,4 et 3 787 : les produits en croix ne sont pas égaux.',
      tiago: 'Tiago, sur la Banane : « 66 moins 42 égale 24, 77 moins 49 égale 28 : pas parallèles. »',
      tiagoQ: 'Qu’a fait Tiago ?',
      tiagoOk: 'Oui : il a comparé des différences.',
      copy: 'Dernière étape de la tente : la Libellule, comme au brevet.',
    },
    depart: {
      hello: 'Voici la ligne de départ. La Boulonnée attend sur sa ligne ; Mme Carvalho a la fiche à signer.',
      goalFiche: 'La fiche de la Boulonnée',
      goalHerisson: 'Le Hérisson refusé',
      fiche: 'Mme Carvalho : « Une fiche se signe sur une preuve. Remplis l’échelle : on sait que, or, donc. »',
      ficheQ: 'Touche les pièces de la caisse pour faire tes cartes, puis range-les sur l’échelle.',
      ficheHow: 'Touche une planche, ou le nombre d’une planche. Glisse une carte sur une case.',
      ratioQ: (a, b) => `Calcule $\\dfrac{${a}}{${b}}$ pour ta carte.`,
      ratioSmall: 'tape le quotient',
      ratioNo: (a, b, v) => `$${a} \\div ${b}$ ne fait pas ${his(v)} : refais la division.`,
      stampBtn: 'Faire tamponner ▸',
      roleData: 'Cette case attend ce qu’on sait.',
      roleProp: 'Cette case attend la propriété.',
      roleConcl: 'Cette case attend ce qu’on démontre.',
      empty: 'Ta fiche a encore une case vide.',
      sens: 'Ce théorème part de deux droites parallèles. Ta fiche veut arriver aux droites parallèles.',
      conclusion: 'Ta conclusion est une de tes données.',
      againstRec: 'Ta propriété conclut que les droites sont parallèles : ta conclusion dit le contraire.',
      noOrder: 'Ta fiche ne dit pas où sont les roues : cette caisse a tes longueurs et elle tourne.',
      noAlign: 'Ta fiche ne dit pas que $M$, $O$, $B$ sont sur une même planche.',
      oneRatio: 'Ta fiche ne donne qu’un rapport : celui-ci a le même, pas l’autre.',
      noRatio: 'Ta fiche ne donne aucun rapport : cette caisse a ton ordre, pas tes rapports.',
      trapCart: 'Mme Carvalho sort de sa remise une caisse qui a tout ce que dit ta fiche, et la lâche.',
      stamped: 'CONTRÔLÉ ! Mme Carvalho signe la fiche.',
      proof1: 'On sait que $M, O, B$ et $N, O, C$ sont alignés dans le même ordre.',
      proof2: 'Et que $\\dfrac{OM}{OB} = \\dfrac{55}{88} = 0{,}625$ et $\\dfrac{ON}{OC} = \\dfrac{60}{96} = 0{,}625$.',
      proof3: 'Or, d’après la réciproque du théorème de Thalès… Donc $(MN) \\parallel (BC)$.',
      herisson: 'Mme Carvalho : « Le Hérisson est refusé. Écris pourquoi sur sa fiche. »',
      herissonQ: 'Range la propriété et la conclusion sur la fiche du Hérisson.',
      herRec: 'La réciproque part de rapports égaux : les tiens sont différents.',
      herThales: 'Ce théorème part de droites parallèles : c’est ce que tu veux réfuter.',
      herPar: 'Tes rapports sont différents : ta conclusion ne peut pas dire parallèles.',
      herOk: 'Refusé, et c’est écrit : les essieux du Hérisson ne sont pas parallèles.',
      run: 'Zéro monte dans la Boulonnée. Ilan et Maëlys poussent, le sifflet retentit !',
      runQ: 'Clique pour passer la course.',
      runDone: 'La Boulonnée descend tout droit jusqu’à la banderole. Le Requin, réglé, aussi.',
      dire1Q: 'Pour démontrer que deux droites sont parallèles, on cite…',
      named1: 'Oui : la réciproque du théorème de Thalès.',
      dire2Q: 'Que faut-il vérifier AVANT de comparer les rapports ?',
      named2: 'Oui : l’ordre d’abord.',
      predict: 'Des fiches déjà écrites, avec une case cachée. Que doit-on y écrire ?',
      hiddenQ: 'Que doit-on écrire dans la case cachée ?',
      predStamp: 'Mme Carvalho lâche la caisse de la fiche.',
      predNo: 'Ta carte ne tient pas : regarde la caisse, puis une autre fiche arrive.',
      predOk: 'La fiche tient : la caisse fait ce qu’elle dit.',
      reverse: 'La conclusion est écrite : les essieux sont parallèles. Choisis les données qui la rendent vraie.',
      reverseQ: 'Range trois cartes dans « On sait que ».',
      reverseHow: 'Glisse une carte sur une case, ou clique dessus.',
      reverseMix: 'Tes cartes parlent de deux caisses différentes.',
      reverseRequin: 'Les rapports du Requin ne sont pas égaux : sa fiche ne peut pas conclure parallèles.',
      reverseOk: 'Les trois données de la Banane : la conclusion est vraie.',
      tiagoFiche: 'Tiago a rempli la fiche de sa Mini : deux rapports égaux à 0,825, la réciproque, et pas d’ordre.',
      tiagoTurn: 'Sa fiche oublie l’ordre : la réciproque ne s’applique pas à n’importe quelle caisse.',
      tiagoSens:
        'Tiago écrit : « Les droites sont parallèles d’après le théorème de Thalès, donc les rapports sont égaux. »',
      tiagoQ: 'Qu’a fait Tiago ?',
      tiagoOk: 'Oui : il part de ce qu’il veut prouver.',
      copy: 'Dernière étape de la ligne de départ : une fiche, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
