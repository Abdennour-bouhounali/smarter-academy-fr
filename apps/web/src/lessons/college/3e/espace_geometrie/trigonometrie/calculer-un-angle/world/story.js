/**
 * « La base nautique » — the STORY of `calculer-un-angle` in its flat world `sailing-base` (kit2d): everything the engine
 * plays, nothing it draws. Design: docs/reports/DESIGN_2D_CALCULER_UN_ANGLE.md.
 * A seaside sailing base opens its summer season. Lengths are known everywhere — a kite's line, a gangway's plate, the
 * distances on a sea chart — and every time, someone needs an ANGLE. Zéro walks on the beach and the quay, then sits at
 * the tiller (Lou and Yanis of the kite club, Mme Kerbrat the harbour master, Sacha the sailing monitor; Tom's mistakes
 * are discussed), one key a place (`yard.js › K`):
 *   1 « Le cerf-volant »          (P1, mesure) the kite turned about its stake: one angle for one quotient; the club's
 *                                  calculator and its arc keys climb back from the quotient to the angle;
 *   2 « La passerelle du port »   (P2, ligne) the gangway on its tide: the angle asked decides the roles of the sides, so
 *                                  the line; a ghost gangway at the angle his fraction gives lands on the hinge, or not;
 *   3 « Le cap »                  (P3, arrondir) no triangle drawn on the sea: the set square builds it; the heading at
 *                                  the precision of the instrument that steers it, the boat sails it.
 * The opening question — the visitors' gangway, 6 m, 2,5 m drop — is proved at the end as a brevet copy (24,6° ≈ 25°).
 * Every number is computed again by `story.test.js` with its own oracle. Rules: a wrong answer is told by HIS value,
 * never followed by the right one; no clock; choices dealt anew. French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** The three keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { mesure: 'mesure', ligne: 'ligne', arrondir: 'arrondir' };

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
/** HIS number as a sentence writes it (a comma, a minus sign « − »), at most `d` decimals. */
const his = (v, d = 4) => {
  const t = Math.round(v * 10 ** d) / 10 ** d;
  return `${t < 0 ? '−' : ''}${String(Math.abs(t)).replace('.', ',')}`;
};
/** A length in a sentence, to the decimetre (« 18,7 »; « 7,0 » keeps its zero: a reading of an instrument). */
const read1 = (v) => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');

// ── the numbers of the story, re-computed by `story.test.js` ──
/** The opening question: the visitors' gangway, its plate 6 m, the drop at low tide 2,5 m; the port's limit 30°. */
export const HOOK = { qp: 6, qh: 2.5, limit: 30 };

/**
 * Place 1, the kite: a kite is { L: its line (null: no counter), h: its altimeter, d: its décamètre } — two are known.
 * `same`: Lou's and Yanis's kites (whole-degree targets); `tries`: Lou's 45° and 60°; `kites`: the three of the arc keys;
 * `predict`: the cases dealt; `double`: two sines on a 20 m line; `radian`: Tom's quotient; `copy`: the brevet's kite.
 */
export const KITE_SET = {
  same: [
    { who: 'Lou', L: 24, h: 12, a: 30, start: 12 },
    { who: 'Yanis', L: 30, h: 15, a: 30, start: 50 },
  ],
  tries: { L: 24, h: 18, angles: [45, 60] },
  kites: [
    { L: 20, h: 7, d: null },
    { L: 25, h: null, d: 21 },
    { L: null, h: 9, d: 16 },
  ],
  predict: [
    { L: 40, h: 26, d: null },
    { L: 24, h: null, d: 14 },
    { L: null, h: 9, d: 20 },
    { L: 50, h: 18, d: null },
  ],
  double: { L: 20, sines: [0.35, 0.7] },
  radian: { L: 20, h: 7 },
  copy: { L: 32, h: 12 },
};

/**
 * Place 2, the gangway: a gangway is { qh: the drop (the tide scale), hp: the run (the deck's tape), qp: the plate } and
 * which of them are KNOWN (`known`: the sides' names QH, HP, QP); `corner`: the angle asked, at P (with the pontoon) or
 * at Q (with the wall). `cases` are played at P then at Q; `predict` dealt; D the reverse; E three lengths; F the copy.
 */
const run = (qp, qh) => Math.round(Math.sqrt(qp * qp - qh * qh) * 1e9) / 1e9;
export const PORT_SET = {
  cases: [
    { id: 'matin', qp: 7, qh: 2.1, hp: run(7, 2.1), known: ['QH', 'QP'] },
    { id: 'midi', qp: 7, qh: run(7, 6.3), hp: 6.3, known: ['HP', 'QP'], hidden: true },
    { id: 'B', qp: Math.hypot(1.6, 4.8), qh: 1.6, hp: 4.8, known: ['QH', 'HP'] },
  ],
  predict: [
    { id: 'C', qp: 8, qh: run(8, 6.8), hp: 6.8, known: ['QP', 'HP'], corner: 'P', line: 'cos' },
    { id: 'c2', qp: 10, qh: 3.8, hp: run(10, 3.8), known: ['QP', 'QH'], corner: 'P', line: 'sin' },
    { id: 'c3', qp: Math.hypot(2, 5), qh: 2, hp: 5, known: ['HP', 'QH'], corner: 'Q', line: 'tan' },
    { id: 'c4', qp: 7.5, qh: 1.8, hp: run(7.5, 1.8), known: ['QP', 'QH'], corner: 'Q', line: 'cos' },
  ],
  reverse: { qp: 6, a: 26.4 },
  three: { qp: 6.15, qh: 1.35, hp: 6, known: ['QH', 'HP', 'QP'] },
  copy: { qp: 7.5, hp: 6.6 },
};

/**
 * Place 3, the heading: a buoy is { at: [km east, km north] }; the cap is the angle HOB from the north. `yellow` to the
 * degree, `far` to the tenth, `dividers` given by their distance from O and one offset, `predict` dealt, `early` Tom's
 * rounded tangent, `cut` Tom's cut display, `reverse` the compass's 31°, `copy` the brevet's buoy.
 */
export const CAP_SET = {
  yellow: { at: [3, 7], tries: [24, 22] },
  far: { at: [5, 11] },
  dividers: [
    { id: 'bleue', d: 10, east: 4.2, at: [4.2, Math.sqrt(100 - 4.2 * 4.2)], line: 'sin', color: '#4c8cf0' },
    { id: 'verte', d: 11, north: 9.5, at: [Math.sqrt(121 - 9.5 * 9.5), 9.5], line: 'cos', color: '#3fae5a' },
  ],
  predict: [
    [7, 6],
    [2, 7],
    [8, 5],
    [5, 9],
  ],
  early: { at: [3, 7], q: 0.4 },
  cut: { at: [8.9, 11], his: 38 },
  reverse: { cap: 31 },
  copy: { at: [3.5, 8] },
};

const STORY0 = {
  title: 'La base nautique',
  subtitle: 'Une journée d’ouverture, de la plage à la mer',
  lead: '⛵ La base nautique',
  hello:
    'La base nautique ouvre sa saison d’été ! Partout, des longueurs sont connues… et chaque fois, quelqu’un a besoin d’un angle.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `La passerelle des visiteurs mesure ${HOOK.qp} m. À marée basse, le ponton est ${read1(HOOK.qh)} m plus bas que le quai. Quel angle la passerelle fait-elle avec le ponton ?`,
    answers: [
      ['25', 'Environ 25°'],
      ['38', 'Environ 38°'],
      ['65', 'Environ 65°'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de la journée. En route pour la base nautique !',
    right: '25',
    key: K.ligne,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: '$\\sin \\widehat{QPH} = \\dfrac{2{,}5}{6}$, donc $\\widehat{QPH} \\approx 25^\\circ$',
    closeSay: 'Dernière étape : la passerelle des visiteurs, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'La passerelle des visiteurs $[QP]$ mesure 6 m ; à marée basse, $QH = 2{,}5$ m, avec $QHP$ rectangle en H. Le port exige au plus $30^\\circ$ entre la passerelle et le ponton. 1) Quel quotient de $\\widehat{QPH}$ ces longueurs donnent-elles ? 2) Calcule cet angle au dixième, puis au degré. 3) La règle est-elle respectée ?',
      lines: [
        '$[QH]$ est [[opposé|adjacent]] à $\\widehat{QPH}$, $[QP]$ l’hypoténuse : [[le sinus|le cosinus|la tangente]].',
        '$\\widehat{QPH} \\approx$ [[24,6]] ° au dixième, soit [[25]] ° au degré.',
        'L’angle est [[inférieur|supérieur]] à $30^\\circ$ : la passerelle est [[réglementaire|trop raide]].',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. « Arrondir un nombre
  //    décimal » is taught by no lesson of the platform alone: its name only ──
  check: {
    title: 'Le check-up',
    intro: 'Un check-up d’abord : les côtés d’un triangle rectangle, les trois quotients, un arrondi.',
    topics: {
      trigo: {
        name: 'Cosinus, sinus et tangente d’un angle',
        path: '/courses/college/3e/espace_geometrie/cosinus-sinus-tangente',
      },
      arrondi: { name: 'Arrondir un nombre décimal' },
    },
    questions: [
      {
        topic: 'trigo',
        q: 'Pour un angle aigu d’un triangle rectangle, le côté qui lui fait face s’appelle…',
        right: 'le côté opposé',
        wrong: [
          ['le côté adjacent', 'Le côté adjacent touche l’angle : il ne lui fait pas face.'],
          ['l’hypoténuse', 'L’hypoténuse fait face à l’angle droit.'],
        ],
      },
      {
        topic: 'trigo',
        q: 'Le quotient du côté opposé par le côté adjacent est…',
        right: 'la tangente',
        wrong: [
          ['le sinus', 'Le sinus divise le côté opposé par l’hypoténuse.'],
          ['le cosinus', 'Le cosinus divise le côté adjacent par l’hypoténuse.'],
        ],
      },
      {
        topic: 'trigo',
        q: 'Le triangle $EFG$ est rectangle en $F$. $\\cos \\widehat{FEG}$ est égal à…',
        right: '$\\dfrac{EF}{EG}$',
        wrong: [
          ['$\\dfrac{FG}{EG}$', '$[FG]$ fait face à l’angle en $E$ : c’est le côté opposé.'],
          ['$\\dfrac{FG}{EF}$', 'Ce quotient n’a pas l’hypoténuse $[EG]$ en bas.'],
        ],
      },
      {
        topic: 'trigo',
        q: 'Côté opposé 3 cm, hypoténuse 6 cm : le sinus vaut…',
        right: '$0{,}5$',
        wrong: [
          ['$2$', 'Le quotient est renversé : un sinus ne dépasse jamais 1.'],
          ['$0{,}3$', '$0{,}3$, c’est $3 \\div 10$.'],
        ],
      },
      {
        topic: 'arrondi',
        q: '$7{,}38$ arrondi au dixième donne…',
        right: '$7{,}4$',
        wrong: [
          ['$7{,}3$', 'Le chiffre des centièmes, 8, fait monter le dixième.'],
          ['$7$', '$7$ est arrondi à l’unité, pas au dixième.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'cerfvolant',
      name: 'Le cerf-volant',
      icon: '🪁',
      key: K.mesure,
      module: 1,
      set: {
        ...KITE_SET,
        dire1: [
          r('Le même quotient : $\\dfrac{12}{24} = \\dfrac{15}{30} = 0{,}5$'),
          w('La même différence', '$24 - 12 = 12$ et $30 - 15 = 15$ : les différences ne sont pas les mêmes.'),
          w('Le même vent', 'Le vent ne change pas l’altimètre : la ligne et la hauteur le font.'),
        ],
        dire2: [
          r('$\\sin^{-1}$ : elle part d’un quotient et donne un angle'),
          w('$\\sin$ : elle donne l’angle', '$\\sin$ a donné 0,006108 : un quotient, pas un angle.', 'touche'),
          w(
            'On multiplie le quotient par 90',
            '$0{,}5 \\times 90 = 45$, et le cerf-volant de Lou était à $30^\\circ$.',
            'proportion',
          ),
        ],
        why: [
          r('Le quotient des deux longueurs, puis la touche arc qui remonte à l’angle'),
          w(
            'L’angle est proportionnel à la hauteur',
            'À $45^\\circ$, la ligne de Lou ne montait qu’à 17,0 m, pas à 18 m.',
            'proportion',
          ),
          w(
            'Le quotient est déjà l’angle',
            'Un quotient n’est pas un angle : la touche arc le change en angle.',
            'touche',
          ),
        ],
        doubleList: [
          r('Plus haut, mais pas au double de l’angle'),
          w('Au double : $41^\\circ$', '$\\sin 41^\\circ \\approx 0{,}656$ : ce n’est pas 0,7.', 'proportion'),
          w('Au même angle', 'Un sinus plus grand donne un angle plus grand.'),
        ],
        tomList: [
          r('Il a renversé le quotient : un sinus ne dépasse jamais 1'),
          w('La calculatrice est en panne', 'Avec $\\dfrac{7}{20}$, elle répond.'),
          w('Il fallait $\\cos^{-1}$', '$\\cos^{-1}$ refuse aussi un nombre plus grand que 1.', 'renverse'),
        ],
        copy: {
          ask: 'Le cerf-volant de Lou est attaché à un piquet par une ligne tendue de 32 m. Son altimètre indique 12 m. On note $\\alpha$ l’angle de la ligne avec le sable. 1) Quel quotient de $\\alpha$ ces deux longueurs donnent-elles ? 2) Calcule $\\alpha$, arrondi au degré.',
          lines: [
            'La hauteur, [[opposée|adjacente]] à $\\alpha$, sur l’hypoténuse : [[le sinus|le cosinus|la tangente]].',
            '$\\dfrac{12}{32} =$ [[0,375]], je tape [[$\\sin^{-1}$|$\\sin$|$\\cos^{-1}$]].',
            'La ligne fait environ [[22]] ° avec le sable.',
          ],
        },
      },
    },
    {
      id: 'passerelle',
      name: 'La passerelle du port',
      icon: '⚓',
      key: K.ligne,
      module: 2,
      set: {
        ...PORT_SET,
        dire1: [
          r('Le côté opposé : elle ne touche pas P'),
          w('Le côté adjacent', 'Le côté adjacent touche P : c’est la longueur sur le pont.', 'role'),
          w('L’hypoténuse', 'L’hypoténuse fait face à l’angle droit : c’est la passerelle.'),
        ],
        dire2: [
          r('Elle touche maintenant l’angle : elle est devenue adjacente'),
          w('L’angle est plus grand', 'La taille de l’angle ne choisit pas le quotient.'),
          w('L’hypoténuse a changé', 'La passerelle fait toujours face à l’angle droit.'),
        ],
        // « Laquelle des trois touches ? » for each passerelle dealt: the right line, and why each other one is not
        lineLists: [
          [
            r('Le cosinus : le pont et la passerelle'),
            w('Le sinus', 'Le pont touche l’angle au ponton : il n’est pas en face.', 'role'),
            w('La tangente', 'La tangente n’a pas la passerelle : ici, sa longueur est connue.', 'ligne'),
          ],
          [
            r('Le sinus : la hauteur et la passerelle'),
            w('Le cosinus', 'La hauteur ne touche pas l’angle au ponton : elle est en face.', 'role'),
            w('La tangente', 'La tangente compare la hauteur au pont, et le pont n’est pas connu.', 'ligne'),
          ],
          [
            r('La tangente : le pont et la hauteur'),
            w('Le sinus', 'La passerelle n’est pas connue ici.', 'ligne'),
            w('Le cosinus', 'La passerelle n’est pas connue ici.', 'ligne'),
          ],
          [
            r('Le cosinus : la hauteur et la passerelle'),
            w('Le sinus', 'Au mur, la hauteur touche l’angle : elle est adjacente.', 'role'),
            w('La tangente', 'La tangente n’a pas la passerelle, dont la plaque est lisible.', 'ligne'),
          ],
        ],
        tomList: [
          r('Il a nommé les côtés pour l’autre angle'),
          w('Il a renversé le quotient', '$\\dfrac{2{,}1}{7}$ est plus petit que 1.', 'renverse'),
          w('Rien', 'Son calcul donne $17{,}5^\\circ$ : c’est l’angle avec le ponton.', 'role'),
        ],
        copy: {
          ask: 'Sur le ponton F, la passerelle $[QP]$ mesure 7,5 m ; à marée basse, son pied P est à 6,6 m du mur, au point H du ponton. Le triangle $QHP$ est rectangle en H. 1) Calcule l’angle $\\widehat{QPH}$ que la passerelle fait avec le ponton, arrondi au degré. 2) Déduis-en l’angle $\\widehat{PQH}$ qu’elle fait avec le mur.',
          lines: [
            'Pour $\\widehat{QPH}$, $[PH]$ est le côté [[adjacent|opposé]] : j’écris [[le cosinus|le sinus|la tangente]].',
            '$\\widehat{QPH} \\approx$ [[28]] °.',
            'Les deux angles aigus font $90^\\circ$ : $\\widehat{PQH} \\approx$ [[62]] °.',
          ],
        },
      },
    },
    {
      id: 'cap',
      name: 'Le cap',
      icon: '🧭',
      key: K.arrondir,
      module: 3,
      set: {
        ...CAP_SET,
        dire1: [
          r('Le chiffre des dixièmes est 1 : 23,19… est plus près de 23'),
          w('On prend toujours le degré au-dessus', 'Ton bateau à $24^\\circ$ est passé à 107 m.', 'couper'),
          w(
            'On coupe après la virgule',
            'Couper donne 23 ici par chance : le chiffre qui suit décide, pas la virgule.',
            'couper',
          ),
        ],
        dire2: [
          r('Celui des centièmes'),
          w('Celui des dixièmes', 'Le dixième est le chiffre que l’on garde.', 'couper'),
          w('Le dernier chiffre affiché', 'On regarde le chiffre juste après celui que l’on garde.', 'couper'),
        ],
        earlyList: [
          r('Il a arrondi le quotient avant de remonter à l’angle'),
          w('Il a pris la mauvaise touche', '$\\tan^{-1}$ est la bonne touche pour $\\dfrac{3}{7}$.'),
          w('Il a mal arrondi le cap', '21,8 donne bien 22 : c’est avant qu’il s’est trompé.', 'arrondi-tot'),
        ],
        cutList: [
          r('Il a coupé au lieu d’arrondir'),
          w('Il a pris la mauvaise touche', 'La touche est la bonne : l’affichage est juste.'),
          w('Il fallait le dixième', 'Le compas est gradué en degrés : un nombre entier.', 'couper'),
        ],
        copy: {
          ask: 'La bouée B est à 3,5 km à l’est de H, à 8 km au nord du port O ($OHB$ rectangle en H). 1) Calcule le cap $\\widehat{HOB}$ au dixième de degré, pour le pilote automatique. 2) Donne-le au degré, pour le compas.',
          lines: [
            '$[HB]$ est [[opposé|adjacent]] au cap, $[OH]$ [[adjacent|opposé]] : [[la tangente|le sinus|le cosinus]].',
            'Au dixième de degré, le cap est [[23,6]] °.',
            'Au degré, le compas indique [[24]] °.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.mesure]: {
      icon: '🪁',
      title: 'Remonter à l’angle',
      idea: 'À chaque cosinus, sinus ou tangente correspond un seul angle aigu : la calculatrice remonte du quotient à l’angle.',
      formula: '\\sin \\alpha = \\dfrac{10}{20} = 0{,}5 \\quad \\alpha = \\sin^{-1}(0{,}5) = 30^\\circ',
      method: [
        'J’écris le quotient des deux longueurs.',
        'La touche $\\sin^{-1}$, $\\cos^{-1}$ ou $\\tan^{-1}$ (arcsin, arccos, arctan) remonte du quotient à l’angle.',
        'La calculatrice est en degrés.',
      ],
      trap: 'Taper $\\sin(0{,}5)$ : on obtient $0{,}0087$, un quotient. La touche $\\sin$ part d’un angle.',
      exam: {
        ask: 'Calcule la mesure de l’angle aigu $\\alpha$ tel que $\\sin \\alpha = 0{,}5$, arrondie au degré.',
        answer: ['$\\alpha = \\sin^{-1}(0{,}5)$', '$\\alpha = 30^\\circ$'],
      },
      short: 'la touche arc remonte à l’angle',
      lab: { kind: 'kite' },
    },
    [K.ligne]: {
      icon: '⚓',
      title: 'Choisir le quotient',
      idea: 'Pour l’angle cherché, je nomme les deux côtés connus : ils désignent le quotient.',
      formula: '\\sin \\widehat{QPH} = \\dfrac{QH}{QP} \\quad \\cos \\widehat{PQH} = \\dfrac{QH}{QP}',
      method: [
        'Adjacent et hypoténuse : le cosinus.',
        'Opposé et hypoténuse : le sinus.',
        'Opposé et adjacent : la tangente. Les deux angles aigus font $90^\\circ$ à eux deux.',
      ],
      trap: 'Nommer les côtés pour l’autre angle aigu : en Q, la hauteur $[QH]$ touche l’angle, elle est adjacente.',
      exam: {
        ask: 'Quel quotient permet de calculer l’angle $\\widehat{PQH}$, si l’on connaît $QH$ et $QP$ ?',
        answer: [
          '$[QH]$ touche l’angle en Q : adjacent. $[QP]$ : hypoténuse.',
          'Le cosinus : $\\cos \\widehat{PQH} = \\dfrac{QH}{QP}$.',
        ],
      },
      short: 'les deux côtés connus désignent le quotient',
      lab: { kind: 'gangway' },
    },
    [K.arrondir]: {
      icon: '🧭',
      title: 'Arrondir la mesure',
      idea: 'La calculatrice donne une valeur approchée de l’angle ; on l’écrit avec $\\approx$.',
      formula:
        '\\widehat{HOB} \\approx 23{,}198\\,590^\\circ : \\; 23^\\circ \\text{ au degré}, \\; 23{,}2^\\circ \\text{ au dixième}',
      method: [
        'Au degré, je regarde le chiffre des dixièmes ; au dixième de degré, celui des centièmes.',
        'De 0 à 4 je garde, de 5 à 9 je monte.',
        'Je garde le quotient exact dans la calculatrice : je n’arrondis qu’à la fin.',
      ],
      trap: 'Arrondir le quotient d’abord, ou couper l’affichage : $38{,}976\\ldots$ coupé donne 38, et le bateau passe à 241 m.',
      exam: {
        ask: 'La calculatrice affiche $38{,}976006\\ldots$ Arrondis au degré, puis au dixième de degré.',
        answer: [
          'Au degré : le chiffre des dixièmes est 9, donc $39^\\circ$.',
          'Au dixième : le chiffre des centièmes est 7, donc $39{,}0^\\circ$.',
        ],
      },
      short: 'le chiffre suivant décide',
      lab: { kind: 'compass' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    touche: { name: 'La touche directe tapée sur un quotient' },
    proportion: { name: 'L’angle pris proportionnel au quotient' },
    renverse: { name: 'Le quotient renversé : plus grand que 1, « Erreur »' },
    radian: { name: 'La calculatrice qui n’est pas en degrés' },
    role: { name: 'Les côtés nommés pour l’autre angle' },
    ligne: { name: 'Un quotient avec une longueur que personne ne connaît' },
    couper: { name: 'L’affichage coupé, ou le mauvais voisin' },
    'arrondi-tot': { name: 'Le quotient arrondi avant la touche' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre carnets à trier, puis la passerelle des visiteurs.',
    questions: [
      {
        key: K.mesure,
        q: '$\\sin^{-1}(0{,}5)$ vaut…',
        right: '$30^\\circ$',
        wrong: [
          ['$60^\\circ$', '$60^\\circ$, c’est $\\cos^{-1}(0{,}5)$.'],
          ['$0{,}0087$', '$0{,}0087$, c’est $\\sin(0{,}5)$ : un quotient.'],
        ],
      },
      {
        key: K.ligne,
        q: 'Côté opposé et côté adjacent connus : quel quotient ?',
        right: 'la tangente',
        wrong: [
          ['le sinus', 'Le sinus a besoin de l’hypoténuse.'],
          ['le cosinus', 'Le cosinus a besoin de l’hypoténuse.'],
        ],
      },
      {
        key: K.arrondir,
        q: '$47{,}38^\\circ$ arrondi au degré…',
        right: '$47^\\circ$',
        wrong: [
          ['$48^\\circ$', 'Le chiffre des dixièmes est 3 : on garde 47.'],
          ['$47{,}4^\\circ$', '$47{,}4$ est arrondi au dixième.'],
        ],
      },
      {
        key: K.mesure,
        q: '$\\tan \\alpha = 1$ : l’angle aigu $\\alpha$ mesure…',
        right: '$45^\\circ$',
        wrong: [
          ['$90^\\circ$', 'Un angle aigu d’un triangle rectangle est plus petit que $90^\\circ$.'],
          ['$1^\\circ$', '1 est la tangente, pas l’angle.'],
        ],
      },
      {
        key: K.ligne,
        q: '$ABC$ rectangle en $B$, $AB = 4$ cm, $BC = 11$ cm : $\\widehat{BAC}$ au degré…',
        right: '$70^\\circ$',
        wrong: [
          ['$20^\\circ$', 'C’est l’autre angle aigu, $\\widehat{BCA}$.'],
          ['$21^\\circ$', '$AB$ et $BC$ ne sont pas un côté et l’hypoténuse : pas de sinus ici.'],
        ],
      },
    ],
    // four notebooks, two trays: an angle sought (an arc key) or a length sought (a direct key)
    sort: [
      {
        key: K.mesure,
        text: '📓 Une ligne de cerf-volant de 28 m fait $40^\\circ$ avec le sable. Sa hauteur ?',
        choices: [
          r('Une longueur : une touche directe'),
          w('Un angle : une touche arc', 'L’angle est donné : on cherche une longueur.', 'touche'),
        ],
      },
      {
        key: K.mesure,
        text: '📓 Une ligne de 26 m, un altimètre à 11 m. L’angle de la ligne ?',
        choices: [
          r('Un angle : une touche arc'),
          w('Une longueur : une touche directe', 'Les deux longueurs sont connues : on cherche l’angle.', 'touche'),
        ],
      },
      {
        key: K.ligne,
        text: '📓 Une passerelle doit faire $20^\\circ$ avec un ponton 1,5 m sous le quai. Sa longueur ?',
        choices: [
          r('Une longueur : une touche directe'),
          w('Un angle : une touche arc', 'L’angle est imposé : on cherche la longueur.', 'touche'),
        ],
      },
      {
        key: K.arrondir,
        text: '📓 Une bouée 3 km à l’est et 11 km au nord du port. Le cap ?',
        choices: [
          r('Un angle : une touche arc'),
          w('Une longueur : une touche directe', 'Le cap est un angle.', 'touche'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    cerfvolant: {
      hello: 'Voici la plage de la base nautique. Le club de cerf-volant prépare son concours de figures.',
      words: 'Le cerf-volant tient à un piquet dans le sable ; son altimètre lit sa hauteur.',
      goalSame: 'Le même angle',
      goalKey: 'La touche qui remonte',
      lou: 'Lou : « Ma ligne fait 24 m. Mon altimètre doit lire 12 m pour le concours. Mets mon cerf-volant à 12 m ! »',
      turnQ: (h) => `Tourne le cerf-volant autour du piquet : son altimètre doit lire ${his(h)} m.`,
      turnHow: 'Glisse le cerf-volant : il tourne autour du piquet, degré par degré.',
      kiteOff: (a, read, h) => `À ${his(a)}°, l’altimètre lit ${read1(read)} m : il faut ${his(h)} m.`,
      louOk: 'L’altimètre lit 12,0 m, le rapporteur $30^\\circ$ : Lou est prête !',
      yanis: 'Yanis : « La mienne fait 30 m. Je veux 15 m. »',
      yanisOk: 'Encore $30^\\circ$ ! $\\dfrac{12}{24} = 0{,}5$ et $\\dfrac{15}{30} = 0{,}5$.',
      lou45: 'Lou : « Et pour 18 m avec MA ligne, c’est $45^\\circ$ ? »',
      angleQ: (a) => `Tourne le cerf-volant de Lou à ${a}°.`,
      angleOff: (a, want) => `Le rapporteur lit ${his(a)}° : Lou veut essayer ${want}°.`,
      at45: 'À $45^\\circ$, l’altimètre lit 17,0 m, pas 18 m. Essaie plus haut.',
      at60: 'À $60^\\circ$, il lit 20,8 m. L’angle n’est pas proportionnel à la hauteur.',
      yanisKey: 'Yanis : « Par essais, c’est long. Ma calculatrice sait remonter d’un quotient à l’angle. »',
      kite1: 'Un nouveau cerf-volant : ligne de 20 m, altimètre à 7 m.',
      kite2: 'Yanis : « Ma ligne fait 25 m. Du piquet au point sous mon cerf-volant, le décamètre lit 21 m. »',
      kite3: 'Lou : « Le mien n’a pas de compteur sur sa ligne. Altimètre à 9 m, décamètre à 16 m. »',
      okKite: [
        '$\\sin^{-1}(0{,}35) = 20{,}487315\\ldots$ : à cet angle, l’altimètre lit bien 7 m.',
        '$\\cos^{-1}(0{,}84) = 32{,}859880\\ldots$ : à cet angle, le décamètre lit bien 21 m.',
        '$\\tan^{-1}(0{,}5625) = 29{,}357753\\ldots$ : à cet angle, l’altimètre lit bien 9 m.',
      ],
      fracQ: 'Porte les deux mesures dans la fraction de la calculatrice : elle affiche leur quotient.',
      fracHow: 'Glisse une étiquette dans une case, ou clique dessus.',
      keyQ: 'Appuie sur la touche qui donne l’angle : le cerf-volant y volera.',
      keyHow: 'Clique sur une touche de la calculatrice.',
      direct: 'C’est un quotient, pas un angle : le cerf-volant serait couché. Une touche directe part d’un angle.',
      error: 'La calculatrice affiche Erreur : un sinus ou un cosinus ne dépasse jamais 1.',
      offAlt: (a, read, h) => `À ${his(a, 1)}°, l’altimètre lirait ${read1(read)} m, pas ${his(h)} m.`,
      offDeca: (a, read, d) => `À ${his(a, 1)}°, le décamètre lirait ${read1(read)} m, pas ${his(d)} m.`,
      dire1Q: '24 m et 12 m, 30 m et 15 m : pourquoi le même angle ?',
      named1: 'Oui : le même quotient donne le même angle.',
      dire2Q: 'Pour remonter du quotient à l’angle, quelle touche ?',
      named2: 'Oui : la touche $\\sin^{-1}$, que l’on appelle aussi arcsin.',
      predict: 'À toi d’annoncer l’angle au degré près : le club fait voler ton angle, puis celui de la calculatrice.',
      predictQ: (c) =>
        `${c.L === null ? '' : `Ligne de ${his(c.L)} m`}${c.L !== null && (c.h ?? c.d) !== null ? ', ' : ''}${c.h === null ? '' : `altimètre à ${his(c.h)} m`}${c.h !== null && c.d !== null ? ', ' : ''}${c.d === null ? '' : `décamètre à ${his(c.d)} m`}. Quel angle, au degré près ?`,
      predictSmall: 'tape l’angle, en degrés',
      predNo: (v, what, read, want) =>
        `À ${his(v)}°, ${what} lirait ${read1(read)} m, pas ${his(want)} m. Regarde la calculatrice, puis un autre cerf-volant arrive.`,
      predOk: 'Ton angle et celui de la calculatrice tombent sur le même degré : bien vu !',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : le quotient, puis la touche arc.',
      double: 'Deux cerfs-volants sur des lignes de 20 m : le sinus du premier vaut 0,35, celui du second 0,7.',
      doubleQ: 'Le second vole-t-il au double de l’angle du premier ?',
      doubleOk:
        '$20{,}5^\\circ$ et $44{,}4^\\circ$ : le sinus double, l’angle ne double pas. Le double serait $41^\\circ$.',
      radian: 'Tom a tapé $\\sin^{-1}(0{,}35)$. Sa calculatrice affiche 0,357571 : son cerf-volant est presque couché.',
      radianQ: 'Trouve ce qui cloche sur la calculatrice de Tom.',
      radianHow: 'Clique sur une touche.',
      radStill: 'Toujours 0,357571 : ce n’est pas la touche. Regarde le haut de l’écran.',
      radOk: 'La calculatrice doit être en degrés : 20,487315… Le cerf-volant remonte.',
      tom: 'Tom a tapé $\\sin^{-1}\\left(\\dfrac{20}{7}\\right)$ : sa calculatrice affiche Erreur.',
      tomQ: 'Qu’a-t-il fait ?',
      tomOk: 'Oui : il a renversé le quotient.',
      tomFixQ: 'Remets les deux mesures à leur place dans la fraction de Tom.',
      tomFixed: '$\\sin^{-1}(0{,}35) = 20{,}487315\\ldots$ : le cerf-volant de Tom vole.',
      copy: 'Dernière étape de la plage : le cerf-volant de Lou, comme au brevet.',
    },
    passerelle: {
      hello: 'Voici le port de la base. Le ponton flotte : il monte et descend avec la marée.',
      words: 'La passerelle tourne sur sa charnière Q, au quai ; son pied P roule sur le ponton.',
      goalPonton: 'L’angle avec le ponton',
      goalMur: 'L’angle avec le mur',
      kerbrat: 'Mme Kerbrat, capitaine du port : « Il me faut l’angle de la passerelle avec le ponton. »',
      matin: 'Ce matin, l’échelle de marée indique 2,1 m. La plaque de la passerelle dit 7 m.',
      midi: 'À midi, la marée a baissé ; un bateau cache l’échelle. Le ruban du ponton indique 6,3 m.',
      caseB: 'La passerelle B : sa plaque est usée, sa longueur illisible. Échelle : 1,6 m ; ruban : 4,8 m.',
      buildQ: 'Construis la fraction : choisis son nom, porte les deux mesures, puis pose la passerelle.',
      buildHow: 'Clique sur un nom ; glisse une étiquette dans une case.',
      poseBtn: 'Poser la passerelle ▸',
      unknown: 'Cette longueur, personne ne la connaît.',
      full: 'Choisis un nom et remplis les deux cases avant de poser.',
      error: 'La calculatrice affiche Erreur : un sinus ou un cosinus ne dépasse jamais 1.',
      highP: (top, qh) =>
        `Ta passerelle monterait à ${read1(top)} m : le quai n’est qu’à ${his(qh, 2)} m au-dessus du ponton.`,
      lowP: (cm) => `Elle s’arrête ${cm} cm sous le quai : elle ne touche pas la charnière.`,
      wallP: (y, qh) => `Elle toucherait le mur à ${read1(y)} m au-dessus du ponton : le quai est à ${his(qh, 2)} m.`,
      deepQ: (depth, qh) =>
        `Ta passerelle descendrait à ${read1(depth)} m sous le quai : le ponton n’est qu’à ${his(qh, 2)} m.`,
      shortQ: (depth) => `Elle s’arrête à ${read1(depth)} m sous le quai : elle n’atteint pas le ponton.`,
      deckQ: (x, hp) => `Elle toucherait le ponton à ${read1(x)} m du mur : son pied est à ${his(hp, 2)} m.`,
      okDeck: [
        '$\\sin \\widehat{QPH} = \\dfrac{2{,}1}{7}$ : elle se pose. Angle avec le ponton : $17{,}5^\\circ$.',
        '$\\cos \\widehat{QPH} = \\dfrac{6{,}3}{7}$ : elle se pose. Angle avec le ponton : $25{,}8^\\circ$.',
        '$\\tan \\widehat{QPH} = \\dfrac{1{,}6}{4{,}8}$ : elle se pose. Angle avec le ponton : $18{,}4^\\circ$.',
      ],
      mur: 'Mme Kerbrat : « Le serrurier règle le cadran de la charnière : il lui faut l’angle avec le MUR. »',
      murColors: 'L’angle est maintenant en Q : regarde les couleurs des côtés changer.',
      relayQ: 'Ta fraction du matin est encore là. Pose-la pour l’angle en Q.',
      roleMiss: 'En Q, la même fraction donne $17{,}5^\\circ$ : la passerelle pendrait à 6,7 m sous le quai.',
      okWall: [
        '$\\cos \\widehat{PQH} = \\dfrac{2{,}1}{7}$ : elle se pose sur le ponton. Angle avec le mur : $72{,}5^\\circ$.',
        '$\\sin \\widehat{PQH} = \\dfrac{6{,}3}{7}$ : elle se pose. Angle avec le mur : $64{,}2^\\circ$.',
        '$\\tan \\widehat{PQH} = \\dfrac{4{,}8}{1{,}6}$ : elle se pose. Angle avec le mur : $71{,}6^\\circ$.',
      ],
      dire1Q: 'Pour l’angle avec le ponton, la hauteur lue sur l’échelle est…',
      named1: 'Oui : au point P, la hauteur est le côté opposé.',
      dire2Q: 'Pour l’angle avec le mur, la même hauteur a donné un cosinus. Pourquoi ?',
      named2: 'Oui : l’angle cherché décide du rôle de chaque côté.',
      predict: 'D’autres passerelles. Choisis d’abord la touche, à vue d’œil, puis annonce l’angle au degré près.',
      caseIntro: [
        'La passerelle C : plaque 8 m, ruban 6,8 m. L’angle avec le ponton ?',
        'Une passerelle de 10 m, échelle 3,8 m. L’angle avec le ponton ?',
        'Une passerelle sans plaque : ruban 5 m, échelle 2 m. L’angle avec le mur ?',
        'Une passerelle de 7,5 m, échelle 1,8 m. L’angle avec le mur ?',
      ],
      lineQ: 'Laquelle des trois touches ?',
      angleQ: 'L’angle, au degré près ?',
      angleSmall: 'tape l’angle, en degrés',
      predNo: (v) =>
        `Ta passerelle à ${his(v)}° ne se pose pas : regarde celle de la calculatrice. Une autre passerelle arrive.`,
      predOk: 'Ta passerelle se pose : bien vu !',
      otherQ: (corner) => `Et l’angle avec ${corner === 'P' ? 'le mur' : 'le ponton'}, sans calculatrice ?`,
      otherNo: (a, v) => `Avec ${his(a)}° et ${his(v)}°, les deux angles aigus feraient ${his(a + v)}°, pas 90°.`,
      otherOk: 'Oui : les deux angles aigus font $90^\\circ$ à eux deux.',
      reverse: 'Le cadran de la passerelle D : elle fait $26{,}4^\\circ$ avec le ponton.',
      reverseQ: 'Et avec le mur, sans calculatrice ?',
      reverseSmall: 'tape l’angle, en degrés',
      reverseNo: (v) =>
        `Avec ${his(v)}°, les deux angles aigus feraient ${his(26.4 + v)}° : le triangle n’aurait pas d’angle droit.`,
      reverseOk: '$26{,}4 + 63{,}6 = 90$ : le cadran de la charnière tourne à $63{,}6^\\circ$.',
      three: 'Passerelle E : plaque 6,15 m, échelle 1,35 m, ruban 6 m. Tom : « Lesquelles prendre ? »',
      threeOk: 'Deux côtés suffisent ; avec trois, les trois quotients donnent le même angle : $12{,}7^\\circ$.',
      tom: 'Pour l’angle avec le mur, Tom a écrit $\\sin \\widehat{PQH} = \\dfrac{2{,}1}{7}$.',
      tomQ: 'Qu’a-t-il fait ?',
      tomOk: 'Oui : il a nommé les côtés pour l’autre angle.',
      tomFixQ: 'Change le nom de la fraction de Tom.',
      tomFixed:
        '$\\cos \\widehat{PQH} = \\dfrac{2{,}1}{7}$ : la passerelle se pose. Angle avec le mur : $72{,}5^\\circ$.',
      copy: 'Dernière étape du port : la passerelle F, comme au brevet.',
    },
    cap: {
      hello: 'Zéro s’assoit à la barre du petit voilier. Vue d’en haut, la mer devient une carte.',
      words: 'Le cap, c’est l’angle entre le nord et la route du bateau. On le mesure depuis le méridien du port O.',
      goalDeg: 'Le cap au degré',
      goalTenth: 'Le cap au dixième',
      sacha: 'Sacha : « La bouée jaune. Le compas du bateau est gradué en degrés : donne-moi le cap. »',
      noTri: 'Aucun triangle n’est dessiné sur la mer : construis-le avec l’équerre.',
      squareQ: 'Fais glisser l’équerre le long du méridien, jusqu’à ce que son bord passe par la bouée.',
      squareHow: 'Glisse l’équerre, ou clique sur le méridien.',
      squareOff: (n) => `À ${his(n)} km au nord, le bord de l’équerre ne passe pas par la bouée.`,
      triLit: 'Le triangle OHB s’allume : il est rectangle en H, sur le méridien.',
      buildQ: 'Construis la fraction du cap : son nom, puis les deux mesures.',
      buildHow: 'Clique sur un nom ; glisse une étiquette dans une case.',
      calcBtn: 'Calculer le cap ▸',
      full: 'Choisis un nom et remplis les deux cases avant de calculer.',
      unknown: 'Cette longueur, personne ne la connaît.',
      error: 'La calculatrice affiche Erreur : un sinus ou un cosinus ne dépasse jamais 1.',
      capOff: (a) => `Cette fraction donne ${his(a, 1)}° : la route passerait loin de la bouée.`,
      compassQ: 'Le compas prend un nombre entier de degrés. Quel cap ?',
      compassSmall: 'tape le cap, en degrés',
      compassInt: 'Le compas est gradué en degrés : un nombre entier.',
      passed: (m) => `Tu es passé à ${Math.round(m)} m de la bouée.`,
      yellowOk: 'Cap $23^\\circ$ : bouée touchée ! Sacha l’attrape au passage.',
      far: 'Sacha : « Pour l’île du large, on passe en pilote automatique : il prend un chiffre après la virgule. »',
      pilotQ: 'Quel cap pour le pilote automatique ?',
      pilotSmall: 'tape le cap, au dixième de degré',
      pilotTenth: 'Le pilote attend le dixième.',
      pilotOne: 'Le pilote prend un seul chiffre après la virgule.',
      notNearest: (d1, d2) =>
        `Ton repère est à ${his(d1, 3)} de l’aiguille, l’autre à ${his(d2, 3)} : ce n’est pas le repère le plus proche.`,
      farOk: 'Cap 24,4 : le bateau touche la bouée du large.',
      dividers: 'Deux bouées sont données par leur distance au port : le compas à pointes la mesure.',
      divQ: 'Ouvre le compas à pointes, de O jusqu’à la bouée.',
      divHow: 'Glisse la pointe jusqu’à la bouée.',
      blue: 'La bouée bleue : à 10 km du port, et 4,2 km à l’est.',
      green: 'La bouée verte : à 11 km du port, et 9,5 km au nord.',
      divOk: ['Cap 24,8 : le bateau touche la bouée bleue.', 'Cap 30,3 : le bateau touche la bouée verte.'],
      dire1Q: 'Le compas, au degré : pourquoi 23 et pas 24 ?',
      named1: 'Oui : le chiffre des dixièmes décide.',
      dire2Q: 'Au dixième, quel chiffre décide ?',
      named2: 'Oui : le chiffre juste après celui que l’on garde.',
      predict: 'D’autres bouées. À vue d’œil d’abord, puis annonce le cap au degré : ton cap part en premier.',
      estimateQ: 'Le cap sera plus près de 30° ou de 60° ?',
      estimate: [
        ['30', 'plus près de 30°'],
        ['60', 'plus près de 60°'],
      ],
      predSquareQ: 'Place l’équerre pour cette bouée.',
      predQ: 'Quel cap, au degré près ?',
      predSmall: 'tape le cap, en degrés',
      predNo: (v, m) =>
        `Cap ${his(v)} : tu passes à ${Math.round(m)} m de la bouée. Regarde le cap exact, puis une autre bouée arrive.`,
      predOk: 'Ton cap touche la bouée : bien vu !',
      early: 'Tom arrondit d’abord : $3 \\div 7 \\approx 0{,}4$, puis $\\tan^{-1}(0{,}4) = 21{,}8^\\circ$, cap 22.',
      earlyRun: 'Son bateau passe à 159 m de la bouée jaune.',
      earlyQ: 'Qu’a-t-il fait ?',
      earlyOk: 'Oui : il a arrondi le quotient avant de remonter à l’angle.',
      cut: 'La bouée rouge : la calculatrice affiche 38,976006… Tom tape 38.',
      cutRun: 'Son bateau passe à 241 m de la bouée rouge.',
      cutQ: 'Qu’a fait Tom ?',
      cutOk: 'Oui : il a coupé au lieu d’arrondir.',
      cutFixQ: 'Donne le bon cap au compas.',
      cutNo: (v, m) => `Cap ${his(v)} : le bateau passe à ${Math.round(m)} m de la bouée rouge.`,
      cutFixed: 'Cap 39 : le bateau passe à 6 m de la bouée rouge.',
      reverse: 'Le compas indique $31^\\circ$. Quels caps exacts peuvent donner $31^\\circ$ ?',
      revLowQ: 'Glisse l’aiguille rouge sur le plus petit cap exact qui donne 31°.',
      revHow: 'Glisse l’aiguille sur la loupe.',
      revHighQ: 'Glisse-la maintenant sur le premier cap, au-dessus, qui ne donne plus 31°.',
      revOff: (v, c) => `À ${his(v, 2)}, le compas indique ${c}°.`,
      revLower: (v) => `À ${his(v, 2)}, le compas indique bien 31° : et un peu plus bas ?`,
      revLowOk: '30,5 donne déjà 31 : c’est le plus petit.',
      revHighOk: '31,5 donne 32 : les caps de 30,5 inclus à 31,5 exclu donnent 31°.',
      copy: 'Dernière étape en mer : le cap du voilier, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
