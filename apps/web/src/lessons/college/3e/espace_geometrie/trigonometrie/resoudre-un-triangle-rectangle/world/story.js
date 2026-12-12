/**
 * « Le chantier du préau » — the STORY of `resoudre-un-triangle-rectangle` in its flat world `preau-site` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_RESOUDRE_UN_TRIANGLE_RECTANGLE.md.
 * The primary school beside the collège gets a new wooden préau, built in the yard by M. Garnier, the carpenter, helped
 * by Inès and Tom (Malo's mistakes are discussed). Every piece of a frame is a right triangle of timber: the traverse
 * (horizontal), the montant (vertical), the chevron (sloping). Zéro walks on the site, a helmet on, one key a place
 * (`yard.js › K`):
 *   1 « Les gabarits »  (P1, outil)    jigs laid on a frame grip some of its parts: a jig locks with all its parts known
 *                                       but one asked — Pythagoras for three lengths, a quotient for an angle in play;
 *   2 « L’établi »      (P2, resoudre) a side panel and its build sheet: the next measure, one at a time, cut by the saw
 *                                       at HIS value; the second angle from two corners torn off; a rounded value reused;
 *   3 « La ferme »      (P3, accoles)  the préau's truss: the montant [SH] found in ASH, carried into SHB; the clock of
 *                                       the school seen from P, the 12 m carried into both triangles.
 * The opening question — the petit pan of the préau's roof — is proved at the end as a brevet copy (SH ≈ 1,27 m, then
 * SB ≈ 2,2 m). Every number is computed again by `story.test.js` with its own oracle. Rules: a wrong answer is told by
 * HIS value, never followed by the right one; no clock; choices dealt anew. French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** The three keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { outil: 'outil', resoudre: 'resoudre', accoles: 'accoles' };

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
/** HIS number as a sentence writes it back (a comma). */
const his = (v) => String(Math.round(v * 10000) / 10000).replace('.', ',');

// ── the numbers of the story, re-computed by `story.test.js` ──
// the opening question: the préau's grand pan 3 m at 25°, the petit pan at 35° (metres)
export const OPEN = { grand: 3, a: 25, b: 35 };
// place 1 (metres): each frame's data, the part asked, the jig that locks, the answer at its precision
export const GAB = {
  demo: { AB: 2.4, BC: 1.1 },
  auvent: { data: { AC: 2.8, AB: 2.5 }, ask: 'BC', right: 1.3, gap: 0.3, root: 1.6 },
  appentis: { data: { AC: 3, A: 20 }, ask: 'BC', right: 1 },
  pignon: { data: { AB: 4, BC: 1.4 }, ask: 'A', right: 19 },
  predict: [
    { data: { AC: 5, A: 15 }, ask: 'AB', jig: 'cos', right: 4.8, k: 120 },
    { data: { AB: 2, BC: 0.9 }, ask: 'AC', jig: 'pyth', right: 2.2 },
    { data: { BC: 1.2, A: 28 }, ask: 'AB', jig: 'tan', right: 2.3 },
    { data: { BC: 0.8, AC: 2 }, ask: 'A', jig: 'sin', right: 24 },
  ],
  reverse: { data: { AB: 2.6, BC: 1.2 } },
  trap: { A: 30, C: 60, data: { AB: 1.6, A: 30 } },
  malo: { data: { AB: 1.6, AC: 2 }, ask: 'BC', right: 1.2 },
  copy: { AC: 1.7, AB: 1.5 },
};
// place 2 (cm): the two goals, the predictions, the reverse, the trap of a rounded value, Malo, the copy
export const DEC = {
  g1: { AC: 300, A: 18 },
  g2: { AB: 180, BC: 80 },
  predict: [
    { data: { AC: 250, AB: 230 }, ask: 'A', right: 23 },
    { data: { AB: 200, A: 35 }, ask: 'BC', right: 140 },
    { data: { BC: 60, A: 14 }, ask: 'AC', right: 248 },
    { data: { AC: 220, BC: 90 }, ask: 'C', right: 66 },
  ],
  reverse: { AC: 270, BC: 95, right: 21 },
  trap: { AC: 190, A: 54, BC: 154, AB: 112, malo: 111 },
  malo: { AC: 300, A: 18, wrong: 285 },
  copy: { AC: 280, A: 22 },
};
// place 3 (cm, and metres for the clock): the first truss, the clock, the predictions, the reverse, the trap, Malo
export const FER = {
  g1: { AS: 260, A: 30, B: 40, SH: 130, SB: 202 },
  clock: { PF: 12, m: 28, n: 33, FM: 6.4, FN: 7.8, MN: 1.4 },
  predict: [
    { data: { AH: 180, A: 35, B: 55 }, ask: 'SB', SH: 126, right: 154 },
    { data: { AS: 240, A: 25, B: 45 }, ask: 'HB', SH: 101, right: 101 },
    { data: { AH: 140, A: 42, SB: 200 }, ask: 'B', SH: 126, right: 39 },
  ],
  reverse: { SH: 110, A: 27, right: 242 },
  trap: { SB: 210, HB: 160, AS: 250, A: 33, right: 40, SH: 136 },
  malo: { wrong: 339 },
  copy: { PF: 16, m: 23, n: 29 },
};

const STORY0 = {
  title: 'Le chantier du préau',
  subtitle: 'Une charpente en bois au-dessus de la cour de l’école',
  lead: '🏗️ Le chantier du préau',
  hello:
    'L’école voisine construit un préau en bois. M. Garnier, le charpentier, monte la charpente dans la cour : aujourd’hui, tu l’aides !',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `Sur le préau, le grand pan du toit mesure ${OPEN.grand} m et fait un angle de ${OPEN.a}° avec l’horizontale. De l’autre côté du montant central, le petit pan est plus raide : ${OPEN.b}°. Combien mesure le petit pan ?`,
    answers: [
      ['deux', 'Environ 2,2 m'],
      ['trois', '3 m, comme le grand pan'],
      ['quatre', 'Environ 4,1 m'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de la journée. En route pour le chantier !',
    right: 'deux',
    key: K.accoles,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: `$SH = ${OPEN.grand} \\times \\sin ${OPEN.a}^\\circ$, puis $SB = SH \\div \\sin ${OPEN.b}^\\circ \\approx 2{,}2$ m`,
    closeSay: 'Dernière étape : le toit du préau, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'Le toit du préau : $[AS] = 3$ m à 25° de l’horizontale, $[SH]$ vertical, $[SB]$ à 35°. 1) Dans le triangle $ASH$ rectangle en $H$, calcule $SH$ au cm près. 2) Explique pourquoi $SH$ sert dans le triangle $SHB$. 3) Calcule la longueur $SB$ du petit pan au dixième de m et conclus.',
      lines: [
        'Dans $ASH$ rectangle en $H$ : $SH = 3 \\times$ [[sin|cos|tan]] $25^\\circ \\approx$ [[1,27]] m.',
        '$[SH]$ est [[un côté commun aux deux triangles|l’hypoténuse de SHB|le grand pan]].',
        'Dans $SHB$ rectangle en $H$ : $SB = SH \\div$ [[sin|cos|tan]] $35^\\circ \\approx$ [[2,2]] m.',
        'Le petit pan mesure environ [[2,2]] m.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. « Le théorème de Pythagore »
  //    (4e) is not built: its name alone ──
  check: {
    title: 'Le check-up',
    intro: 'Avant le chantier, un check-up : des carrés, une racine, et les trois quotients du chapitre.',
    topics: {
      pythagore: { name: 'Le théorème de Pythagore' },
      trigo: {
        name: 'Cosinus, sinus et tangente d’un angle',
        path: '/courses/college/3e/espace_geometrie/cosinus-sinus-tangente',
      },
      angle: {
        name: 'Calculer un angle dans un triangle rectangle',
        path: '/courses/college/3e/espace_geometrie/calculer-un-angle',
      },
    },
    questions: [
      {
        topic: 'pythagore',
        q: '$3^2 + 8^2$ vaut…',
        right: '$73$',
        wrong: [
          ['$22$', '$22$, c’est le double de $3 + 8$ : un carré n’est pas un double.'],
          ['$121$', '$121$, c’est $(3 + 8)^2$ : on ajoute les carrés, pas les nombres.'],
        ],
      },
      {
        topic: 'pythagore',
        q: '$\\sqrt{144}$ vaut…',
        right: '$12$',
        wrong: [
          ['$72$', '$72$, c’est la moitié de 144.'],
          ['$14$', '$14^2 = 196$, pas 144.'],
        ],
      },
      {
        topic: 'trigo',
        q: 'Dans $ABC$ rectangle en $B$, l’hypoténuse est…',
        right: '$[AC]$',
        wrong: [
          ['$[AB]$', '$[AB]$ touche l’angle droit en $B$.'],
          ['$[BC]$', '$[BC]$ touche l’angle droit en $B$.'],
        ],
      },
      {
        topic: 'trigo',
        q: '$\\cos \\widehat{A}$ est égal à…',
        right: '$\\dfrac{\\text{adjacent}}{\\text{hypoténuse}}$',
        wrong: [
          ['$\\dfrac{\\text{opposé}}{\\text{hypoténuse}}$', 'Opposé sur hypoténuse, c’est le sinus.'],
          ['$\\dfrac{\\text{opposé}}{\\text{adjacent}}$', 'Opposé sur adjacent, c’est la tangente.'],
        ],
      },
      {
        topic: 'angle',
        q: '$\\cos \\widehat{A} = 0{,}5$, donc $\\widehat{A}$ mesure…',
        right: '$60^\\circ$',
        wrong: [
          ['$30^\\circ$', 'Le cosinus de $30^\\circ$ vaut environ $0{,}87$.'],
          ['$0{,}5^\\circ$', '$0{,}5$ est un cosinus, pas un angle : la touche arccos remonte à l’angle.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'gabarits',
      name: 'Les gabarits',
      icon: '📐',
      key: K.outil,
      module: 1,
      set: {
        ...GAB,
        dire1: [
          r('On connaissait deux longueurs et on cherchait la troisième'),
          w(
            'Le triangle est rectangle',
            'L’appentis aussi est rectangle, et Pythagore ne s’y est pas verrouillé.',
            'outil-manquant',
          ),
          w('On cherchait une hauteur', 'Sur l’appentis aussi, et Pythagore n’a pas verrouillé.', 'outil-manquant'),
        ],
        dire2: [
          r('Le quotient qui tient cet angle et les deux côtés en jeu'),
          w('Toujours le cosinus', 'Sur l’appentis, le cosinus tenait $[AB]$, ni connu ni cherché.', 'outil-manquant'),
          w('Pythagore, avec l’angle en plus', 'Pythagore ne tient aucun angle.', 'outil-manquant'),
        ],
        maloList: [
          r('L’angle $\\widehat{A}$ n’est pas connu : ce calcul ne peut pas se faire'),
          w('Il fallait le cosinus', 'Le cosinus aussi a besoin de $\\widehat{A}$.', 'outil-manquant'),
          w('C’est juste', 'Pose son gabarit sur le cadre et regarde ce que tient son arc.', 'outil-manquant'),
        ],
        copy: {
          ask: 'Tom monte un auvent. Son côté est un triangle $ABC$ rectangle en $B$ : le chevron $[AC]$ mesure 1,7 m et la traverse $[AB]$ mesure 1,5 m. 1) Quel outil permet de calculer la hauteur $BC$ ? Justifie. 2) Calcule $BC$ et conclus.',
          lines: [
            'On connaît deux longueurs et on cherche la troisième : on utilise [[le théorème de Pythagore|le cosinus|la tangente]].',
            'Dans $ABC$ rectangle en $B$ : $BC^2 = 1{,}7^2 - 1{,}5^2 =$ [[0,64]].',
            'Donc la hauteur de l’auvent est $BC =$ [[0,8]] m.',
          ],
        },
      },
    },
    {
      id: 'decoupe',
      name: 'L’établi',
      icon: '🪚',
      key: K.resoudre,
      module: 2,
      set: {
        ...DEC,
        dire1: [
          r('Les deux angles aigus font 90° à eux deux'),
          w(
            '$\\widehat{C} = \\widehat{A}$, les deux coins sont pareils',
            'Posés côte à côte, 18° et 18° ne remplissent pas l’angle droit.',
            'complement',
          ),
          w('$\\widehat{C} = 180^\\circ - 18^\\circ$', '162° ne tient pas dans un triangle rectangle.', 'complement'),
        ],
        dire2: [
          r('Deux, dont au moins une longueur'),
          w('Trois', 'Le chevron de 3 m a été coupé avec deux.'),
          w('Deux angles suffisent', 'Avec deux angles, la scie ne sait pas où mettre sa butée.', 'sans-longueur'),
        ],
        maloList: [
          r('$[BC]$ est opposé à l’angle de 18° : c’est le sinus'),
          w('Il fallait diviser', '$300 \\div \\cos 18^\\circ$ dépasse 300 cm, plus long que le chevron.', 'operation'),
          w('Rien', 'Son montant de 285 cm dépasse le chevron.', 'role'),
        ],
        copy: {
          ask: 'Le côté d’un appentis est un triangle $ABC$ rectangle en $B$. Le chevron $[AC]$ mesure 280 cm et fait un angle de 22° avec la traverse $[AB]$. 1) Calcule la hauteur $BC$, au cm près. 2) Calcule la traverse $AB$ à partir des données de l’énoncé, au cm près. 3) Donne la mesure de l’angle $\\widehat{ACB}$.',
          lines: [
            'Dans $ABC$ rectangle en $B$ : $BC = 280 \\times$ [[sin|cos|tan]] $22^\\circ \\approx$ [[105]] cm.',
            '$AB = 280 \\times$ [[cos|sin|tan]] $22^\\circ \\approx$ [[260]] cm.',
            '$\\widehat{ACB} = 90^\\circ - 22^\\circ =$ [[68]] degrés.',
          ],
        },
      },
    },
    {
      id: 'ferme',
      name: 'La ferme',
      icon: '🏗️',
      key: K.accoles,
      module: 3,
      set: {
        ...FER,
        dire1: [
          r('Celui où l’on connaît deux données'),
          w(
            'Celui où est la longueur cherchée',
            'Dans $SHB$, il n’y avait qu’un angle : une seule donnée.',
            'autre-triangle',
          ),
          w('Le plus grand', 'La taille ne dit pas ce que l’on connaît.'),
        ],
        dire2: [
          r('Trouvé dans $ASH$, il est devenu une donnée de $SHB$'),
          w(
            'À vérifier le premier calcul',
            'Le petit pan a été coupé avec la valeur de $SH$ : ce n’était pas une vérification.',
          ),
          w('À remplacer l’angle de 40°', 'L’angle de 40° a servi aussi pour couper le petit pan.'),
        ],
        maloList: [
          r('260 cm est le grand pan, dans $ASH$ ; l’angle de 40° est dans $SHB$'),
          w('Il fallait le sinus', 'Même avec le sinus, 260 cm n’est pas un côté de $SHB$.', 'autre-triangle'),
          w(
            'Rien',
            'Posé à 40°, son petit pan de 339 cm monterait à plus de 2 m, bien au-dessus du montant de 130 cm.',
            'autre-triangle',
          ),
        ],
        copy: {
          ask: 'Tom se place au point $P$ de la cour, à 16 m du pied $F$ du mur de l’école. Il voit le bas $M$ de la banderole de la fête sous un angle de 23° et le haut $N$ sous un angle de 29°. 1) Dans le triangle $PFM$ rectangle en $F$, calcule $FM$ au dixième de m. 2) Calcule $FN$. 3) Déduis-en la hauteur de la banderole.',
          lines: [
            'Dans $PFM$ rectangle en $F$ : $FM = 16 \\times$ [[tan|cos|sin]] $23^\\circ \\approx$ [[6,8]] m.',
            'Dans $PFN$ rectangle en $F$ : $FN \\approx$ [[8,9]] m.',
            'La banderole mesure [[FN − FM|FN + FM|FM × FN]], environ [[2,1]] m.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.outil]: {
      icon: '📐',
      title: 'Choisir l’outil',
      idea: 'Avant de calculer, je fais la liste de ce que je connais et de ce que je cherche. Trois longueurs en jeu : le théorème de Pythagore. Un angle en jeu : le cosinus, le sinus ou la tangente.',
      formula: '\\text{trois longueurs} \\to \\text{Pythagore} \\qquad \\text{un angle} \\to \\cos, \\sin, \\tan',
      method: [
        'Je liste ce que je connais et ce que je cherche.',
        'Aucun angle en jeu : le théorème de Pythagore.',
        'Un angle en jeu : le quotient qui tient les deux côtés en jeu.',
      ],
      trap: 'Deux angles et aucune longueur : aucun outil ne marche. Mêmes angles, deux tailles possibles.',
      exam: {
        ask: 'Dans $ABC$ rectangle en $B$, $AB = 2{,}5$ m et $AC = 2{,}8$ m. Quel outil pour $BC$ ?',
        answer: [
          'Deux longueurs connues, la troisième cherchée : le théorème de Pythagore.',
          '$BC^2 = 2{,}8^2 - 2{,}5^2 = 1{,}59$, donc $BC \\approx 1{,}3$ m.',
        ],
      },
      short: 'trois longueurs : Pythagore ; un angle : un quotient',
      lab: { kind: 'outil' },
    },
    [K.resoudre]: {
      icon: '🪚',
      title: 'Résoudre le triangle',
      idea: 'Résoudre un triangle rectangle, c’est trouver ses trois longueurs et ses deux angles aigus à partir de deux données, dont au moins une longueur : une mesure à la fois.',
      formula: '\\widehat{A} + \\widehat{C} = 90^\\circ',
      method: [
        'Je calcule une mesure à la fois.',
        'Je repars des données de l’énoncé quand c’est possible.',
        'L’autre angle aigu : $90^\\circ$ moins le premier.',
      ],
      trap: 'Réutiliser une valeur arrondie : avec le montant arrondi à 154 cm, Pythagore donne une traverse de 111 cm au lieu de 112 cm.',
      exam: {
        ask: 'Un chevron $AC = 300$ cm fait un angle $\\widehat{A} = 18^\\circ$. Calcule $BC$ et $\\widehat{C}$.',
        answer: [
          '$BC = 300 \\times \\sin 18^\\circ \\approx 93$ cm.',
          '$\\widehat{C} = 90^\\circ - 18^\\circ = 72^\\circ$.',
        ],
      },
      short: 'une mesure à la fois, l’autre angle par $90^\\circ$',
      lab: { kind: 'resoudre' },
    },
    [K.accoles]: {
      icon: '🏗️',
      title: 'Deux triangles accolés',
      idea: 'Deux triangles rectangles ont un côté commun : je le calcule dans le triangle où je connais deux données, puis il devient une donnée de l’autre triangle.',
      formula: 'ASH \\to SH \\to SHB',
      method: [
        'Je cherche le triangle où deux données sont connues.',
        'J’y calcule le côté commun.',
        'Je m’en sers dans l’autre triangle.',
      ],
      trap: 'Utiliser dans un triangle une longueur de l’autre : le grand pan de 260 cm n’est pas un côté de $SHB$.',
      exam: {
        ask: 'Un grand pan de 260 cm à 30°, un petit pan à 40°. Combien mesure le petit pan ?',
        answer: [
          'Dans $ASH$ : $SH = 260 \\times \\sin 30^\\circ = 130$ cm.',
          'Dans $SHB$ : $SB = 130 \\div \\sin 40^\\circ \\approx 202$ cm.',
        ],
      },
      short: 'le côté commun passe d’un triangle à l’autre',
      lab: { kind: 'accoles' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    'outil-manquant': { name: 'Un outil dont les données ne sont pas connues' },
    role: { name: 'Le côté adjacent et le côté opposé échangés' },
    operation: { name: 'Multiplier au lieu de diviser, ou le contraire' },
    pythagore: { name: 'Ajouter les carrés pour un côté de l’angle droit, ou oublier la racine' },
    complement: { name: 'L’autre angle aigu pris ailleurs qu’à 90°' },
    arrondi: { name: 'Une valeur arrondie réutilisée' },
    'sans-longueur': { name: 'Deux angles et aucune longueur' },
    'autre-triangle': { name: 'Une donnée de l’autre triangle' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre fiches de chantier à trier, puis le toit du préau.',
    questions: [
      {
        key: K.resoudre,
        q: 'Un triangle rectangle a un angle aigu de $37^\\circ$. L’autre angle aigu mesure…',
        right: '$53^\\circ$',
        wrong: [
          ['$143^\\circ$', 'Cet angle complète à 180° : l’angle droit est oublié.'],
          ['$37^\\circ$', 'Les deux angles aigus ne sont égaux que s’ils font 45°.'],
        ],
      },
      {
        key: K.outil,
        q: '$ABC$ rectangle en $B$ : on connaît $AB$ et $BC$, on cherche $AC$. L’outil est…',
        right: 'le théorème de Pythagore',
        wrong: [
          ['le cosinus', 'Aucun angle n’est connu ni cherché.'],
          ['la tangente', 'La tangente ne tient pas l’hypoténuse $[AC]$.'],
        ],
      },
      {
        key: K.resoudre,
        q: '$AC = 10$ et $\\widehat{A} = 30^\\circ$ ; $[BC]$ est opposé à $\\widehat{A}$. $BC$ vaut…',
        right: '$5$',
        wrong: [
          ['$8{,}7$', 'Le cosinus donne le côté adjacent, pas le côté opposé.'],
          ['$5{,}8$', 'La tangente ne tient pas l’hypoténuse.'],
        ],
      },
      {
        key: K.outil,
        q: 'Les côtés de l’angle droit mesurent $8$ et $6$. L’hypoténuse mesure…',
        right: '$10$',
        wrong: [
          ['$14$', 'On ajoute les carrés, pas les longueurs.'],
          ['$5{,}3$', 'Pour l’hypoténuse, on ajoute les carrés : on ne les soustrait pas.'],
        ],
      },
      {
        key: K.accoles,
        q: 'Deux triangles rectangles ont le côté $[SH]$ en commun. On calcule d’abord $SH$…',
        right: 'dans le triangle à deux données',
        wrong: [
          ['dans le plus grand', 'La taille ne dit pas ce que l’on connaît.'],
          ['dans celui de la question', 'Là, une seule donnée ne suffit pas.'],
        ],
      },
    ],
    // four build sheets, two trays: Pythagoras, or a quotient — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.outil,
        text: '📋 Traverse 1,2 m et montant 3,5 m : le chevron ?',
        choices: [
          r('Pythagore'),
          w('cosinus, sinus ou tangente', 'Aucun angle n’est en jeu : trois longueurs.', 'outil-manquant'),
        ],
      },
      {
        key: K.outil,
        text: '📋 Chevron 4 m à 15° : la traverse ?',
        choices: [
          r('cosinus, sinus ou tangente'),
          w('Pythagore', 'Un angle est connu : Pythagore ne tient aucun angle.', 'outil-manquant'),
        ],
      },
      {
        key: K.outil,
        text: '📋 Montant 1 m et traverse 3 m : l’angle avec la traverse ?',
        choices: [
          r('cosinus, sinus ou tangente'),
          w('Pythagore', 'On cherche un angle : Pythagore ne tient aucun angle.', 'outil-manquant'),
        ],
      },
      {
        key: K.outil,
        text: '📋 Chevron 2,9 m et traverse 2,1 m : le montant ?',
        choices: [
          r('Pythagore'),
          w('cosinus, sinus ou tangente', 'Aucun angle n’est en jeu : trois longueurs.', 'outil-manquant'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    gabarits: {
      hello: 'L’atelier de M. Garnier, au bord de la cour. Sur les tréteaux, un cadre en bois : un triangle rectangle.',
      words: 'Traverse horizontale, montant vertical, chevron en pente. Au mur : les gabarits.',
      goalAuvent: 'L’auvent',
      goalAppentis: 'L’appentis',
      goalPignon: 'Le pignon',
      demo: 'M. Garnier : « Mon gabarit serre un angle par son arc, deux pièces par ses pinces. »',
      auvent: 'Inès : « Chevron de l’auvent 2,8 m, traverse 2,5 m. Le montant, au dixième de m ? »',
      jigQ: 'Pose un gabarit sur le cadre.',
      jigHow: 'Glisse un gabarit du mur sur un coin du cadre, ou clique sur un gabarit puis sur un coin.',
      jigPicked: 'Clique maintenant sur un coin du cadre.',
      atB: 'En $B$, l’angle droit est déjà connu.',
      notCorner: 'Pose l’arc de ce gabarit sur un coin aigu : $A$ ou $C$.',
      holeA: 'En $A$, l’angle n’est ni connu ni cherché : ce gabarit a un trou.',
      holeC: 'En $C$, l’angle n’est ni connu ni cherché : ce gabarit a un trou.',
      holeAB: 'La pince du côté $[AB]$ serre une pièce ni connue ni cherchée.',
      holeBC: 'La pince du côté $[BC]$ serre une pièce ni connue ni cherchée.',
      holeAC: 'La pince du côté $[AC]$ serre une pièce ni connue ni cherchée.',
      pythAngle: 'Ce gabarit tient trois longueurs : une n’est ni connue ni cherchée, et l’angle connu reste dehors.',
      pythAsked: 'Pythagore ne tient aucun angle : l’angle cherché reste dehors.',
      noAsk: 'Ce gabarit ne serre pas la mesure cherchée.',
      locked: 'Le gabarit se verrouille : deux pièces connues, une cherchée.',
      heightQ: 'Quelle hauteur pour le montant ?',
      tenthSmall: 'tape la longueur, au dixième de m',
      tenthNo: 'La scie coupe au dixième de mètre : un seul chiffre après la virgule.',
      gap: (v) => `Ton montant de ${his(v)} m ne touche pas le chevron : il reste un vide.`,
      over: (v) => `Ton montant de ${his(v)} m dépasse le chevron.`,
      auventOk: 'Le chevron repose sur ton montant : la balle roule jusqu’à la gouttière !',
      appentis: 'M. Garnier : « L’appentis : chevron de 3 m à 20°. Le montant, au dixième de m ? »',
      appentisOk: 'Le montant tient le chevron : le petit toit est monté !',
      pignon: 'Tom : « Le pignon de la cabane à outils : traverse 4 m, montant 1,4 m. L’angle en $A$, au degré ? »',
      angleQ: 'Quel angle en $A$ ?',
      degSmall: 'tape l’angle, au degré',
      degNo: 'La scie d’onglet coupe au degré : tape un nombre entier.',
      wedge: (v) => `À ${his(v)}°, ton chevron laisse un coin de lumière au sommet.`,
      pignonOk: 'Le chevron épouse le montant : pas un rai de lumière.',
      dire1Q: 'Sur l’auvent, le gabarit de Pythagore s’est verrouillé parce que…',
      named1: 'Oui : deux longueurs connues, la troisième cherchée. C’est le théorème de Pythagore.',
      dire2Q: 'Un angle est en jeu, connu ou cherché. Quel gabarit ?',
      named2: 'Oui : le cosinus, le sinus ou la tangente, celui qui tient l’angle et les deux côtés en jeu.',
      predict: 'D’autres cadres arrivent. Annonce quel gabarit va se verrouiller AVANT de le poser.',
      predQ: 'Quel gabarit va se verrouiller ?',
      predSmall: 'choisis-en un : il sera posé sur le cadre',
      predNo: 'Ton gabarit ne se verrouille pas. Regarde ses pinces, puis un autre cadre arrive.',
      predOk: 'Bien vu : ton gabarit se verrouille.',
      valQ: 'Que vaut la mesure cherchée ?',
      valNo: (v) => `Avec ${his(v)}, la pièce ne tombe pas juste sur le cadre.`,
      valOk: 'La pièce tombe juste : le cadre est monté.',
      reverse: 'Le gabarit de la tangente est verrouillé en $A$. Les étiquettes attendent sur l’établi.',
      reverseQ: 'Pose deux étiquettes « connu » et une « ? » pour que ce soit le bon outil.',
      reverseHow: 'Glisse une étiquette sur une pièce ou un coin, ou clique sur l’étiquette puis sur la pièce.',
      tagAC: 'La tangente ne tient pas l’hypoténuse.',
      tagC: 'L’arc de la tangente est sur le coin $A$ : l’angle en $C$ reste dehors.',
      tagTaken: 'Une étiquette est déjà là.',
      reverseOk: 'Le gabarit serre tes trois étiquettes : deux connues, une cherchée.',
      trap: 'Tom : « On connaît les deux angles, 30° et 60°. La traverse ? »',
      trapQ: 'Essaie un gabarit sur ce cadre.',
      trapSizes: 'Mêmes angles, deux tailles : il faut au moins une longueur.',
      malo: 'Malo : « Traverse 1,6 m, chevron 2 m. Je fais $BC = 2 \\times \\sin \\widehat{A}$. »',
      maloQ: 'Qu’en dis-tu ?',
      maloOk: 'Oui : l’arc de son gabarit serre un angle que personne ne connaît.',
      maloFixQ: 'Corrige : la hauteur $BC$, en m ?',
      maloFixOk: 'Deux longueurs, la troisième : Pythagore. Le montant mesure 1,2 m.',
      copy: 'Dernière étape de l’atelier : l’auvent de Tom, comme au brevet.',
    },
    decoupe: {
      hello: 'L’établi de découpe. Au mur, une pièce dessinée à l’échelle et sa fiche de coupe.',
      sheet: 'Sur la fiche, cinq cases : trois longueurs, deux angles. M. Garnier en a rempli deux.',
      goalChevron: 'Le chevron de 3 m',
      goalConsole: 'La console',
      g1: 'M. Garnier : « Chevron de 300 cm à 18° de la traverse. Coupe toute la pièce. »',
      slotQ: 'Choisis la mesure à trouver.',
      slotHow: 'Clique sur une case vide de la fiche.',
      pickQ: 'Quelle relation donne cette mesure ?',
      cutQ: 'Règle la butée de la scie.',
      cutSmall: 'tape la longueur, en cm',
      angleCutQ: 'Règle l’onglet de la scie.',
      angleSmall: 'tape l’angle, en degrés',
      sawCm: (v) => `La scie coupe au cm : ${his(v)}.`,
      sawDeg: (v) => `L’onglet coupe au degré : ${his(v)}°.`,
      overBC: (v) => `Ton montant dépasse : ${his(v)} cm, c’est plus que la hauteur sous le chevron.`,
      underBC: (v) => `Ton montant de ${his(v)} cm laisse un vide sous le chevron.`,
      overAB: (v) => `Ta traverse de ${his(v)} cm dépasse le pied du montant.`,
      underAB: (v) => `Ta traverse de ${his(v)} cm n’atteint pas le pied du montant.`,
      overAC: (v) => `Ton chevron de ${his(v)} cm dépasse le haut du montant.`,
      underAC: (v) => `Ton chevron de ${his(v)} cm n’atteint pas le haut du montant.`,
      angleNo: (v) => `À ${his(v)}°, le chevron laisse un coin de lumière contre le montant.`,
      carryQ: 'Porte la pièce dans son contour, sur le panneau.',
      carryHow: 'Glisse la pièce, ou clique dessus.',
      laid: 'La pièce tombe juste dans son contour.',
      cornersQ: 'Arrache les deux coins aigus de la chute et pose-les dans l’angle droit, en $B$.',
      cornersHow: 'Glisse un coin jusqu’en $B$, ou clique dessus.',
      corners: 'Côte à côte, les deux coins remplissent l’angle droit : pas un vide, pas un chevauchement.',
      needA: 'Il faut d’abord l’angle en $A$ : les deux coins viennent du triangle.',
      whole: 'La pièce est complète : la grue la soulève, et la balle roule sur le chevron.',
      g2: 'Tom : « La console : traverse 180 cm, montant 80 cm. Coupe le chevron et ses angles. »',
      rounding: 'Les cases disent « au cm » et « au degré » : la scie arrondit ce que tu tapes.',
      dire1Q: 'Pour l’angle en $C$, pourquoi pas de calculatrice ?',
      named1: 'Oui : les deux angles aigus font 90° à eux deux.',
      dire2Q: 'Combien de données faut-il pour couper toute la pièce ?',
      named2: 'Oui : deux données, dont au moins une longueur.',
      predict: 'D’autres pièces. Annonce la mesure AVANT que la scie ne coupe.',
      eyeQ: 'Fais tourner le chevron autour de $A$ jusqu’à ce qu’il te semble juste.',
      eyeHow: 'Glisse le bout du chevron.',
      predQ: 'Ton annonce, au cm ou au degré ?',
      predSmall: 'tape le nombre',
      predNo: (v) => `Tu as annoncé ${his(v)}. Regarde la pièce coupée à ta mesure, puis une autre pièce arrive.`,
      predOk: 'La pièce tombe juste : bien vu !',
      reverse: 'Inès : « Pour un chevron de 270 cm, quel angle avec la traverse donne un montant de 95 cm ? »',
      reverseQ: 'Quel angle, au degré ?',
      reverseNo: (v) => `À ${his(v)}°, ton chevron ne passe pas par le haut du montant de 95 cm.`,
      reverseOk: 'Ton chevron passe juste par le haut du montant.',
      trap: 'Le pignon raide : un chevron de 190 cm à 54°. Coupe d’abord le montant, au cm.',
      trapBCQ: 'La hauteur du montant ?',
      maloTrav: 'Malo coupe la traverse avec Pythagore, à partir du montant arrondi : 111 cm.',
      loupe: 'Sous la loupe, au pied du montant : un vide d’un centimètre.',
      trapABQ: 'Recoupe la traverse à partir des données de l’énoncé.',
      trapABNo: (v) => `Avec ${his(v)} cm, la loupe montre encore un vide ou un chevauchement.`,
      trapOk: 'La loupe se referme. Une valeur arrondie a servi : l’erreur était passée dans la traverse.',
      malo: 'Malo : « Chevron de 300 cm à 18° : $BC = 300 \\times \\cos 18^\\circ \\approx 285$ cm. »',
      maloQ: 'Qu’a-t-il confondu ?',
      maloOk: 'Oui : pour l’angle de 18°, le montant est le côté opposé. Son montant dépasse le chevron.',
      copy: 'Dernière étape de l’établi : l’appentis, comme au brevet.',
    },
    ferme: {
      hello: 'Au milieu de la cour, la ferme du préau est montée à plat avant que la grue ne la lève.',
      words: 'Une ferme : un montant central, deux pans. Deux triangles rectangles.',
      goalPans: 'Le grand pan, puis le petit',
      goalClock: 'L’horloge de l’école',
      g1: 'M. Garnier : « Grand pan 260 cm à 30°, petit pan à 40°. Le petit pan, au cm ? »',
      triQ: 'Dans quel triangle travailles-tu ?',
      triHow: 'Clique sur un des deux triangles.',
      oneDatum: 'Dans $SHB$, on ne connaît qu’un angle : une seule donnée.',
      twoData: 'Dans $ASH$, deux données : le grand pan et son angle.',
      shQ: 'Coupe le montant $SH$.',
      cmSmall: 'tape la longueur, au cm',
      shGap: (v) => `Ton montant de ${his(v)} cm ne touche pas le haut du grand pan.`,
      shOver: (v) => `Ton montant de ${his(v)} cm dépasse le haut du grand pan.`,
      shOk: 'Le montant tient le haut du grand pan.',
      carryQ: 'Porte le montant, avec son étiquette, dans le triangle $SHB$.',
      carryHow: 'Glisse le montant, ou clique dessus.',
      carryNo: 'Le montant est déjà dans ce triangle : porte-le dans l’autre.',
      carried: 'L’étiquette du montant passe au vert dans $SHB$ : ce triangle a maintenant deux données.',
      sbQ: 'Coupe le petit pan $SB$.',
      panShort: (v) => `Ton petit pan de ${his(v)} cm n’atteint pas la traverse.`,
      panLong: (v) => `Ton petit pan de ${his(v)} cm dépasse la traverse.`,
      trussOk: 'La grue lève la ferme sur le préau, et la balle roule sur les deux pans !',
      clock: 'M. Garnier doit poser un petit toit au-dessus de l’horloge de l’école. Personne ne grimpe.',
      clockTom:
        'Tom se place au point $P$, à 12 m du pied $F$ du mur. Il voit le bas de l’horloge à 28°, le haut à 33°.',
      laserMQ: 'Fais tourner le laser autour de $P$ jusqu’au bas $M$ de l’horloge.',
      laserNQ: 'Fais tourner le laser jusqu’au haut $N$ de l’horloge.',
      laserHow: 'Glisse le bout du faisceau.',
      laserM: 'Continue : le faisceau doit toucher le bas $M$ de l’horloge, à 28°.',
      laserN: 'Continue : le faisceau doit toucher le point $N$, en haut de l’horloge, à 33°.',
      pfQ: 'Porte l’étiquette des 12 m dans le triangle tracé.',
      pfHow: 'Glisse l’étiquette, ou clique dessus.',
      pfIn: 'Les 12 m sont un côté de ce triangle : le côté commun, connu cette fois.',
      fmQ: 'La hauteur $FM$ ?',
      fnQ: 'La hauteur $FN$ ?',
      mSmall: 'tape la longueur, au dixième de m',
      tenthNo: 'Au dixième de mètre : un seul chiffre après la virgule.',
      markNo: (v) => `À ${his(v)} m, ton repère n’est pas sur le bord de l’horloge.`,
      mnQ: 'La hauteur $MN$ de l’horloge ?',
      ribbonNo: (v) => `Ton ruban de ${his(v)} m ne va pas du bas au haut de l’horloge.`,
      clockOk: 'Le ruban va juste du bas au haut de l’horloge : le petit toit aura sa place.',
      dire1Q: 'Par quel triangle commence-t-on ?',
      named1: 'Oui : celui où l’on connaît deux données.',
      dire2Q: 'À quoi a servi $SH$ ?',
      named2: 'Oui : trouvé dans un triangle, il devient une donnée de l’autre.',
      predict: 'D’autres fermes. Annonce la mesure AVANT de les monter.',
      predQ: 'Ton annonce ?',
      predSmall: 'tape le nombre : rien n’est coupé',
      predNo: (v) => `Tu avais annoncé ${his(v)}. Regarde la ferme montée, puis une autre arrive.`,
      predOk: 'Ta mesure tombe juste : bien vu !',
      finalQ: 'Coupe la pièce demandée.',
      finalSmall: 'tape la mesure, au cm ou au degré',
      finalNo: (v) => `Avec ${his(v)}, la pièce ne tombe pas juste sur la ferme.`,
      reverse: 'Inès : « Un faîte à 110 cm de haut, un grand pan à 27°. Quel chevron ? »',
      reverseQ: 'La longueur du grand pan ?',
      reverseNo: (v) => `Ton chevron de ${his(v)} cm à 27° ne monte pas à 110 cm.`,
      reverseOk: 'Ton chevron monte juste à 110 cm.',
      trap: 'Petit pan 210 cm sur 160 cm de traverse, grand pan 250 cm à 33°. Angle du petit pan ?',
      trapCarry: 'Deux données dans $SHB$ : le côté commun n’est pas nécessaire.',
      trapQ: 'L’angle du petit pan, au degré ?',
      angleNo: (v) => `À ${his(v)}°, le petit pan ne retombe pas sur la traverse.`,
      trapOk: 'Les deux triangles s’accordent : $SH$ vaut environ 136 cm des deux côtés.',
      malo: 'Malo : « Pour le petit pan : $\\cos 40^\\circ = \\dfrac{260}{SB}$, donc $SB \\approx 339$ cm. »',
      maloQ: 'Qu’a-t-il mélangé ?',
      maloOk: 'Oui : il a mis dans $SHB$ une longueur de $ASH$.',
      copy: 'Dernière étape de la ferme : la banderole de la fête, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
