/**
 * « Le club d’agility » — the STORY of `cosinus-sinus-tangente` in its flat world `agility-club` (kit2d): everything
 * the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_COSINUS_SINUS_TANGENTE.md.
 * The neighbourhood's dog club rebuilds its agility course for its open day; Mme Roche, the carpenter, leads the
 * volunteers (Rayan, Lina; Noé's mistakes are discussed). Every obstacle seen from the side is a right triangle. Zéro
 * walks from place to place, always forward, one key a place:
 *   1 « L’atelier des cales »  (P1, cotes)    coloured tapes laid on a wedge's sides; the wedge tipped about its right
 *                                              angle: the tapes stay on the wood, the roles move;
 *   2 « La palissade »         (P2, rapports) props stood under the same board: the same quotients, then their names
 *                                              and their letters;
 *   3 « L’escalier du chalet »  (P3, choisir)  a tarp laid on the side neither known nor wanted: the quotient lights;
 *   4 « La passerelle »         (P4, longueur) the calculation composed on the club's phone, the plank cut at HIS length
 *                                              and assembled; multiply or divide; to the tenth; then Zéro runs it.
 * The opening question — the length of Rayan's board, 45 cm high at 20° — is proved at the end as a brevet copy
 * (45 ÷ sin 20° ≈ 132 cm). Every number is computed again by `story.test.js` with its own oracle. Rules: a wrong answer
 * is told by HIS value, never followed by the right one; no clock; choices dealt anew. French typography by `deep()`.
 */
import { voiceOf } from './voice';

/** The four keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { cotes: 'cotes', rapports: 'rapports', choisir: 'choisir', longueur: 'longueur' };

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
const his = (v) => String(Math.round(v * 1000) / 1000).replace('.', ',');

// ── the numbers of the story, re-computed by `story.test.js` ──
// the opening question: Rayan's wedge, its board up to 45 cm at 20° from the ground
export const HOOK = { high: 45, angle: 20 };
// place 1: the wedge (80, 60, 100), the long wedge (120, 50, 130), the « table basse » (60, 80, 100), the copy's KLM
export const ATELIER_SET = {
  wedge: { ground: 80, upright: 60 },
  long: { ground: 120, upright: 50 },
  table: { a: 60, b: 80 },
  copy: { KL: 96, LM: 40 },
};
// place 2: the palissade (ground 200, height 150), its props, the predictions, the reverse, the trap, Noé, the copy
export const PAL_SET = {
  ground: 200,
  height: 150,
  props: [40, 120, 160],
  predict: [
    { b: 225, g: 180, ask: 'h', right: 135 },
    { b: 75, g: 60, ask: 'h', right: 45 },
    { g: 100, ask: 'h', right: 75 },
    { b: 175, ask: 'g', right: 140, h: 105 },
  ],
  reverse: { h: 105, g: 140 },
  trap: { height: 300, prop: 40 },
  noe: [250, 150],
  copy: { PQ: 120, QR: 35, PR: 125 },
};
// place 3: the stair sets — `foot`: the angle at the foot A; `at`: the angle looked at; `known`: [side, cm]
export const STAIR_SET = {
  cases: [
    { foot: 30, at: 'A', known: ['AC', 300], wanted: 'BC' },
    { foot: 32, at: 'A', known: ['AB', 240], wanted: 'BC' },
    { foot: 28, at: 'A', known: ['BC', 90], wanted: 'AC' },
    { foot: 35, at: 'A', known: ['AC', 260], wanted: 'AB' },
  ],
  top: { foot: 32, at: 'C', known: ['AB', 240], wanted: 'AC' },
  predict: [
    { foot: 25, at: 'A', known: ['AC', 280], wanted: 'AB' },
    { foot: 30, at: 'A', known: ['AB', 180], wanted: 'AC' },
    { foot: 22, at: 'A', known: ['BC', 70], wanted: 'AB' },
  ],
  reverse: { foot: 34, at: 'A', known: null, wanted: 'BC', run: 230 },
  noe: { foot: 26, at: 'A', known: ['AC', 310], wanted: 'BC' },
  copy: { rail: 320, angle: 38 },
};
// place 4: the pieces to cut — `known`: [role, cm], `wanted`: a role; `scene`: where on the passerelle
export const PASS_SET = {
  tasks: {
    hurdle: { id: 'hurdle', angle: 20, known: ['hyp', 160], wanted: 'opp' },
    left: {
      id: 'left',
      angle: 19,
      known: ['opp', 60],
      wanted: 'hyp',
      scene: 'left',
      miss: { '×sin': 'leftTimes', '÷cos': 'leftCos' },
    },
    right: {
      id: 'right',
      angle: 23,
      known: ['opp', 60],
      wanted: 'adj',
      scene: 'right',
      miss: { '×tan': 'rightTimes' },
    },
    table: { id: 'table', angle: 17, known: ['hyp', 200], wanted: 'adj', miss: { '÷cos': 'tableDiv' } },
    reverse: { id: 'reverse', angle: 20, known: ['hyp', 200], wanted: 'opp' },
    noe: { id: 'noeCut', angle: 22, known: ['adj', 120], wanted: 'hyp', miss: { '×cos': 'noeTimes' } },
  },
  predict: [
    { id: 'pred0', angle: 16, known: ['opp', 60], wanted: 'hyp', scene: 'left' },
    { id: 'pred1', angle: 15, known: ['opp', 45], wanted: 'hyp' },
    { id: 'pred2', angle: 25, known: ['hyp', 180], wanted: 'opp' },
    { id: 'pred3', angle: 21, known: ['adj', 120], wanted: 'opp' },
  ],
  noe: { rounded: 200, wrong: 111.3 },
  copy: { ground: 130, angle: 24 },
};
// the last round's sort: four slips, none of their (length ; angle) played in a place
export const SORT = [
  { len: 240, angle: 14, op: '×' },
  { len: 55, angle: 15, op: '÷' },
  { len: 150, angle: 10, op: '×' },
  { len: 120, angle: 18, op: '÷' },
];

const STORY0 = {
  title: 'Le club d’agility',
  subtitle: 'Une journée de chantier au club canin du quartier',
  lead: '🐕 Le club d’agility',
  hello:
    'Samedi, le club canin ouvre son nouveau parcours d’agility ! Aujourd’hui, les bénévoles construisent les obstacles en bois.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `Rayan construit une cale pour les chiots du club. Sa planche doit monter à ${HOOK.high} cm de haut, avec une pente de ${HOOK.angle}° par rapport au sol. Quelle longueur de planche doit-il couper ?`,
    answers: [
      ['132', 'environ 132 cm'],
      ['48', 'environ 48 cm'],
      ['124', 'environ 124 cm'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de la journée. En route pour le club !',
    right: '132',
    key: K.longueur,
    proved: '$\\sin 20^\\circ = \\dfrac{45}{AC}$, donc $AC = 45 \\div \\sin 20^\\circ \\approx 132$ cm',
    closeSay: 'Dernière étape : la cale de Rayan, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'La cale de Rayan : $ABC$ rectangle en $B$, la planche $[AC]$, le montant $BC = 45$ cm, $\\widehat{BAC} = 20^\\circ$. 1) Nomme l’hypoténuse et le côté opposé à l’angle $\\widehat{BAC}$. 2) Écris le quotient qui relie $BC$, $AC$ et l’angle $\\widehat{BAC}$. 3) Calcule la longueur de la planche, arrondie au centimètre.',
      lines: [
        'L’hypoténuse est le côté [[AC|AB|BC]] ; le côté opposé à $\\widehat{BAC}$ est le côté [[BC|AB|AC]].',
        'Le [[sinus|cosinus|tangente]] de $\\widehat{BAC}$ : en haut [[BC|AB|AC]], en bas [[AC|AB|BC]].',
        '$AC = 45$ [[÷|×]] [[sin|cos|tan]] $20^\\circ$, soit environ [[132]] cm.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. Both lessons are 4e ones, not
  //    built: their names alone ──
  check: {
    title: 'Le check-up',
    intro: 'Avant le chantier, un check-up : le triangle rectangle, deux quotients, un arrondi.',
    topics: {
      pythagore: { name: 'Le théorème de Pythagore' },
      cosinus: { name: 'Le cosinus d’un angle aigu (4e)' },
    },
    questions: [
      {
        topic: 'pythagore',
        q: 'Dans un triangle rectangle, l’hypoténuse est…',
        right: 'le côté en face de l’angle droit',
        wrong: [
          ['le côté le plus court', 'L’hypoténuse est le plus long des trois côtés.'],
          ['un côté de l’angle droit', 'Les côtés de l’angle droit le touchent ; l’hypoténuse est en face.'],
        ],
      },
      {
        topic: 'pythagore',
        q: 'Les côtés de l’angle droit mesurent 6 cm et 8 cm. L’hypoténuse mesure…',
        right: '10 cm',
        wrong: [
          ['14 cm', '14, c’est 6 plus 8 : Pythagore additionne les carrés.'],
          ['48 cm', '48, c’est 6 fois 8 : Pythagore additionne les carrés.'],
        ],
      },
      {
        topic: 'cosinus',
        q: '$\\dfrac{x}{5} = 0{,}6$, donc $x$ vaut…',
        right: '$3$',
        wrong: [
          ['$0{,}12$', '$0{,}12$, c’est $0{,}6$ divisé par 5.'],
          ['$8{,}3$', '$8{,}3$, c’est 5 divisé par $0{,}6$.'],
        ],
      },
      {
        topic: 'cosinus',
        q: '$\\dfrac{12}{x} = 0{,}8$, donc $x$ vaut…',
        right: '$15$',
        wrong: [
          ['$9{,}6$', '$9{,}6$, c’est 12 multiplié par $0{,}8$.'],
          ['$0{,}8$', '$\\dfrac{12}{0{,}8}$ ne vaut pas $0{,}8$.'],
        ],
      },
      {
        topic: 'cosinus',
        q: '7,46 arrondi au dixième, c’est…',
        right: '7,5',
        wrong: [
          ['7,4', '7,46 est plus près de 7,5 que de 7,4.'],
          ['7', 'Au dixième, on garde un chiffre après la virgule.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'atelier',
      name: 'L’atelier',
      icon: '🪵',
      key: K.cotes,
      module: 1,
      set: {
        ...ATELIER_SET,
        dire1: [
          r('Le côté adjacent et le côté opposé ont échangé leurs rôles'),
          w('L’hypoténuse a changé', 'La planche est toujours en face de l’angle droit.', 'hypotenuse'),
          w(
            'Rien : les côtés n’ont pas bougé',
            'Le côté de 80 cm touchait l’angle de la pente ; maintenant, il est en face.',
            'roles',
          ),
        ],
        dire2: [
          r('Elle est en face de l’angle droit : c’est le plus long côté'),
          w(
            'C’est le côté posé au sol',
            'Couchée autrement, la cale a un autre côté au sol, et la planche reste l’hypoténuse.',
            'hypotenuse',
          ),
          w('C’est le côté le plus court', 'Avec 100 cm, la planche est le plus long des trois.', 'hypotenuse'),
        ],
        predict: [
          { wedge: 'long', from: 0, to: 90, ask: 'adj' },
          { wedge: 'long', from: 90, to: 0, ask: 'opp' },
          { wedge: 'wedge', from: 0, to: 0, ask: 'opp' },
          { wedge: 'wedge', from: 0, to: 0, at: 'A', letters: true, ask: 'adj' },
          { wedge: 'wedge', from: 0, to: 0, at: 'C', letters: true, ask: 'adj' },
        ],
        trapList: [
          r('Non : c’est l’hypoténuse, en face de l’angle droit'),
          w('Oui : il touche l’angle', 'Il touche l’angle, mais il est en face de l’angle droit.', 'hypotenuse'),
        ],
        noeList: [
          r('$[AB]$ ne touche pas le sommet $C$ : il est en face de l’angle en $C$'),
          w('Il a raison : le côté adjacent est toujours au sol', 'Le côté au sol touche $A$, pas $C$.', 'roles'),
          w('L’adjacent de $\\widehat{ACB}$ est $[AC]$', '$[AC]$ est en face de l’angle droit.', 'hypotenuse'),
        ],
        copy: {
          ask: 'La cale de Lina est un triangle $KLM$ rectangle en $L$ : la planche est $[KM]$, le sol $KL = 96$ cm, le montant $LM = 40$ cm. 1) Nomme l’hypoténuse et calcule la longueur de la planche. 2) Pour l’angle $\\widehat{LKM}$, nomme le côté adjacent et le côté opposé. 3) Même question pour l’angle $\\widehat{KML}$.',
          lines: [
            'L’hypoténuse est le côté [[KM|KL|LM]] : elle est en face de l’angle droit.',
            'D’après le théorème de Pythagore, $KM^2 = 96^2 + 40^2 =$ [[10816]], donc la planche mesure [[104]] cm.',
            'Pour $\\widehat{LKM}$ : adjacent [[KL|LM|KM]], opposé [[LM|KL|KM]].',
            'Pour $\\widehat{KML}$ : adjacent [[LM|KL|KM]], opposé [[KL|LM|KM]].',
          ],
        },
      },
    },
    {
      id: 'palissade',
      name: 'La palissade',
      icon: '🧗',
      key: K.rapports,
      module: 2,
      set: {
        ...PAL_SET,
        dire1: [
          r('Ils sont sous la même planche : l’angle avec le sol est le même'),
          w(
            'Parce qu’ils sont espacés régulièrement',
            'À 40, 120 et 160 cm, ils ne le sont pas, et le quotient est le même.',
          ),
          w(
            'Parce que la hauteur et la planche grandissent de la même quantité',
            'De 30 à 90, la hauteur prend 60 cm ; de 50 à 150, la planche prend 100 cm.',
          ),
        ],
        dire2: [
          r('Son angle avec le sol n’est pas le même : ses quotients changent'),
          w('Elle est trop petite', 'Couchée sur 80 cm, elle est aussi petite, et elle colle.'),
          w('Sa planche est plus courte', 'C’est la même planche de 100 cm dans les deux cas.'),
        ],
        trapList: [
          r('Non : hauteur ÷ planche n’est plus 0,6, l’angle a changé'),
          w('Oui : tout a été doublé', 'Le sol, lui, est resté à 200 cm.', 'envers'),
        ],
        noeList: [
          r('Un sinus ne dépasse jamais 1 : il a mis l’hypoténuse en haut'),
          w('Il a pris le cosinus', 'Le cosinus a le sol en haut : 150 n’y est pas.', 'envers'),
          w('C’est juste', 'Son quotient vaut plus de 1.', 'envers'),
        ],
        copy: {
          ask: 'La palissade des chiots est un triangle $PQR$ rectangle en $Q$ : $PQ = 120$ cm au sol, $QR = 35$ cm, $PR = 125$ cm. 1) Pour l’angle $\\widehat{QPR}$, écris le cosinus, le sinus et la tangente sous forme de fraction. 2) Donne leurs valeurs décimales, la tangente arrondie au centième.',
          lines: [
            '$\\cos \\widehat{QPR}$ : en haut [[PQ|QR|PR]], en bas [[PR|PQ|QR]] ; il vaut [[0,96]].',
            '$\\sin \\widehat{QPR}$ : en haut [[QR|PQ|PR]], en bas [[PR|PQ|QR]] ; il vaut [[0,28]].',
            '$\\tan \\widehat{QPR}$ : en haut [[QR|PQ|PR]], en bas [[PQ|QR|PR]] ; elle vaut environ [[0,29]].',
          ],
        },
      },
    },
    {
      id: 'escalier',
      name: 'L’escalier',
      icon: '🪜',
      key: K.choisir,
      module: 3,
      set: {
        ...STAIR_SET,
        dire1: [
          r('C’est celui que l’on ne connaît pas et que l’on ne cherche pas'),
          w(
            'C’est toujours l’hypoténuse',
            'Avec la main courante de 300 cm, l’hypoténuse était la longueur connue.',
            'cote-de-trop',
          ),
          w(
            'C’est le plus court',
            'Avec la course de 240 cm connue, on a couvert la main courante, le plus long.',
            'cote-de-trop',
          ),
        ],
        dire2: [
          r('Je nomme, pour l’angle donné, les deux côtés qui restent : ils désignent le quotient'),
          w(
            'Je prends toujours le sinus',
            'Course connue, hauteur cherchée : le sinus contient la main courante, que l’on a couverte.',
            'cote-de-trop',
          ),
          w('Je regarde la taille de l’angle', 'Avec 30° et 32°, on n’a pas pris le même.', 'cote-de-trop'),
        ],
        trapList: [
          r('Non : le triangle n’est pas rectangle'),
          w('Oui, comme pour les marches', 'Ici, l’angle au pied du poteau mesure 100°, pas 90°.', 'pas-rectangle'),
        ],
        noeList: [
          r('La tangente contient $AB$, que l’on ne connaît pas et que l’on ne cherche pas'),
          w('Il fallait $\\dfrac{AB}{BC}$', 'À l’envers, $AB$ y est encore.', 'cote-de-trop'),
          w('C’est juste', 'L’égalité aurait deux inconnues, $BC$ et $AB$.', 'cote-de-trop'),
        ],
        copy: {
          ask: 'Une main courante de 3,2 m longe un escalier ; elle fait un angle de 38° avec le sol. On veut la longueur de l’escalier au sol, $d$. 1) Pour l’angle de 38°, quel rôle a la main courante ? et la longueur au sol ? 2) Quel quotient faut-il utiliser ? Écris l’égalité, en cm.',
          lines: [
            'La main courante est [[l’hypoténuse|le côté adjacent|le côté opposé]].',
            'La longueur au sol est le côté [[adjacent|opposé]] à l’angle de 38°.',
            'On utilise le [[cosinus|sinus|tangente]] : $d$ en haut, en bas [[320]] cm.',
          ],
        },
      },
    },
    {
      id: 'passerelle',
      name: 'La passerelle',
      icon: '🐕',
      key: K.longueur,
      module: 4,
      set: {
        ...PASS_SET,
        dire1: [
          r('Quand la longueur cherchée est en haut du quotient'),
          w('Quand on cherche l’hypoténuse', 'La planche de 184,3 cm était l’hypoténuse, et on a divisé.', 'operation'),
          w(
            'Quand l’angle est petit',
            '20° et 19° sont proches : une fois on a multiplié, une fois divisé.',
            'operation',
          ),
        ],
        dire2: [
          r('L’hypoténuse doit être le plus long côté'),
          w('Elle doit être un nombre entier', '184,3 cm ne l’est pas, et la planche colle.'),
          w(
            'Elle doit être plus petite que la longueur connue',
            'La planche de 184,3 cm est plus longue que les 60 cm de hauteur, et elle colle.',
            'operation',
          ),
        ],
        trapList: [
          r('Il a arrondi le sinus avant de diviser'),
          w('Il a divisé au lieu de multiplier', 'Diviser était juste : la longueur cherchée est en bas.', 'operation'),
          w('Rien : 200 cm, c’est assez près', 'La planche dépasse de 15,7 cm.', 'arrondi'),
        ],
        noeList: [
          r('$AC$ est en bas du quotient : il fallait diviser'),
          w('Il fallait le sinus', 'Le sol touche l’angle : c’est bien le cosinus.', 'operation'),
          w('C’est juste', 'Une planche de 111,3 cm ne couvre pas 120 cm de sol.', 'operation'),
        ],
        copy: {
          ask: 'Le club construit aussi une petite passerelle pour les chiots. Sa rampe est un triangle $DEF$ rectangle en $E$ : elle occupe $DE = 1{,}3$ m au sol et fait un angle $\\widehat{EDF} = 24^\\circ$. 1) Quel quotient relie $DE$, $EF$ et l’angle ? 2) Calcule la hauteur $EF$, en cm, arrondie au dixième.',
          lines: [
            'Dans le triangle $DEF$ rectangle en $E$, on utilise la [[tangente|sinus|cosinus]] : $EF$ en haut, en bas [[130]] cm.',
            'Donc $EF = DE$ [[×|÷]] [[tan|sin|cos]] $24^\\circ$.',
            'La rampe monte à environ [[57,9]] cm.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.cotes]: {
      icon: '🪵',
      title: 'Nommer les trois côtés',
      idea: 'Dans un triangle rectangle, l’hypoténuse est en face de l’angle droit. Pour un angle aigu, le côté adjacent touche cet angle, le côté opposé est en face.',
      formula:
        '[AC] : \\text{hypoténuse} \\quad [AB] : \\text{adjacent à } \\widehat{BAC} \\quad [BC] : \\text{opposé}',
      method: [
        'Je repère l’angle droit : l’hypoténuse est en face.',
        'Je repère l’angle regardé : le côté qui le touche est adjacent.',
        'Le dernier côté, en face de l’angle, est opposé.',
      ],
      trap: 'Garder les mêmes noms quand on change d’angle : pour $\\widehat{ACB}$, $[AB]$ devient le côté opposé.',
      exam: {
        ask: 'Le triangle $EFG$ est rectangle en $F$. Pour l’angle $\\widehat{FEG}$, nomme l’hypoténuse, le côté adjacent et le côté opposé.',
        answer: ['L’hypoténuse est $[EG]$, en face de l’angle droit.', 'Adjacent : $[EF]$ ; opposé : $[FG]$.'],
      },
      short: 'hypoténuse, adjacent, opposé',
      lab: { kind: 'cotes', first: [80, 60] },
    },
    [K.rapports]: {
      icon: '🧗',
      title: 'Cosinus, sinus, tangente',
      idea: 'Pour un angle aigu d’un triangle rectangle, trois quotients ne dépendent que de l’angle : le cosinus, le sinus et la tangente.',
      formula:
        '\\cos = \\dfrac{\\text{adj.}}{\\text{hyp.}} \\quad \\sin = \\dfrac{\\text{opp.}}{\\text{hyp.}} \\quad \\tan = \\dfrac{\\text{opp.}}{\\text{adj.}}',
      method: [
        'Je nomme les côtés pour l’angle regardé.',
        'Cosinus : adjacent sur hypoténuse ; sinus : opposé sur hypoténuse.',
        'Tangente : opposé sur adjacent.',
      ],
      trap: 'Mettre l’hypoténuse en haut : $\\dfrac{250}{150}$ vaut plus de 1, et un sinus ne dépasse jamais 1.',
      exam: {
        ask: 'Le triangle $ABC$ est rectangle en $B$, avec $AB = 8$ cm, $BC = 6$ cm et $AC = 10$ cm. Calcule $\\cos \\widehat{BAC}$, $\\sin \\widehat{BAC}$ et $\\tan \\widehat{BAC}$.',
        answer: [
          '$\\cos \\widehat{BAC} = \\dfrac{8}{10} = 0{,}8$ ; $\\sin \\widehat{BAC} = \\dfrac{6}{10} = 0{,}6$.',
          '$\\tan \\widehat{BAC} = \\dfrac{6}{8} = 0{,}75$.',
        ],
      },
      short: 'trois quotients d’un angle',
      lab: { kind: 'rapports', first: [150, 120] },
    },
    [K.choisir]: {
      icon: '🪜',
      title: 'Choisir le bon quotient',
      idea: 'Le côté connu et le côté cherché désignent le quotient : celui qui contient les deux. Le troisième côté reste de côté.',
      formula: '\\text{connu} + \\text{cherché} \\;\\longrightarrow\\; \\text{le quotient qui les contient}',
      method: [
        'Je nomme, pour l’angle donné, le côté connu et le côté cherché.',
        'Je laisse de côté le troisième.',
        'Hypoténuse et adjacent : cosinus ; hypoténuse et opposé : sinus ; opposé et adjacent : tangente.',
      ],
      trap: 'Un quotient qui contient un côté ni connu ni cherché : $\\tan 30^\\circ = \\dfrac{BC}{AB}$ quand on connaît $AC$ a deux inconnues.',
      exam: {
        ask: 'On connaît un angle aigu et son côté adjacent ; on cherche l’hypoténuse. Quel quotient utiliser ?',
        answer: [
          'Adjacent connu, hypoténuse cherchée : le cosinus.',
          '$\\cos \\widehat{A} = \\dfrac{\\text{adjacent}}{\\text{hypoténuse}}$.',
        ],
      },
      short: 'connu et cherché désignent le quotient',
      lab: { kind: 'choisir' },
    },
    [K.longueur]: {
      icon: '🪚',
      title: 'Calculer une longueur',
      idea: 'J’écris l’égalité du quotient choisi. Si la longueur cherchée est en haut, je multiplie ; si elle est en bas, je divise.',
      formula: '\\sin 20^\\circ = \\dfrac{BC}{160} \\Rightarrow BC = 160 \\times \\sin 20^\\circ',
      method: [
        'Je choisis le quotient et j’écris son égalité.',
        'Cherchée en haut : je multiplie ; en bas : je divise.',
        'La calculatrice en degrés, puis j’arrondis à la fin.',
      ],
      trap: 'Multiplier quand la longueur cherchée est en bas : $60 \\times \\sin 19^\\circ \\approx 19{,}5$, une hypoténuse plus courte que 60 cm.',
      exam: {
        ask: 'Le triangle $ABC$ est rectangle en $B$, $AB = 8$ m et $\\widehat{BAC} = 40^\\circ$. Calcule $AC$, arrondie au dixième.',
        answer: [
          '$\\cos 40^\\circ = \\dfrac{8}{AC}$ : $AC$ est en bas, je divise.',
          '$AC = 8 \\div \\cos 40^\\circ \\approx 10{,}4$ m.',
        ],
      },
      short: 'en haut je multiplie, en bas je divise',
      lab: { kind: 'longueur', first: [20, 160] },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    roles: { name: 'Garder l’adjacent et l’opposé quand l’angle change' },
    hypotenuse: { name: 'Prendre pour hypoténuse un côté de l’angle droit' },
    envers: { name: 'Un quotient à l’envers : un sinus ou un cosinus plus grand que 1' },
    'tangente-hyp': { name: 'L’hypoténuse dans la tangente' },
    'cote-de-trop': { name: 'Un quotient avec un côté ni connu ni cherché' },
    operation: { name: 'Multiplier quand la longueur cherchée est en bas, ou l’inverse' },
    arrondi: { name: 'Arrondir trop tôt, ou vers le bas' },
    'pas-rectangle': { name: 'Un quotient dans un triangle qui n’est pas rectangle' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre fiches de coupe à trier, puis la cale de Rayan.',
    questions: [
      {
        key: K.cotes,
        q: '$ABC$ est rectangle en $B$. Le côté opposé à $\\widehat{BAC}$ est…',
        right: '$[BC]$',
        wrong: [
          ['$[AB]$', '$[AB]$ touche le sommet $A$.'],
          ['$[AC]$', '$[AC]$ est en face de l’angle droit.'],
        ],
      },
      {
        key: K.rapports,
        q: 'La tangente d’un angle aigu, c’est…',
        right: 'opposé sur adjacent',
        wrong: [
          ['adjacent sur opposé', 'Ce quotient est à l’envers.'],
          ['opposé sur hypoténuse', 'Opposé sur hypoténuse, c’est le sinus.'],
        ],
      },
      {
        key: K.choisir,
        q: 'On connaît l’hypoténuse, on cherche le côté adjacent : on utilise…',
        right: 'le cosinus',
        wrong: [
          ['le sinus', 'Le sinus ne contient pas le côté adjacent.'],
          ['la tangente', 'La tangente ne contient pas l’hypoténuse.'],
        ],
      },
      {
        key: K.longueur,
        q: '$\\sin 30^\\circ = 0{,}5$ et $\\sin 30^\\circ = \\dfrac{BC}{8}$. $BC$ vaut…',
        right: '$4$',
        wrong: [
          ['$16$', '$BC$ est en haut : on multiplie 8 par $0{,}5$.'],
          ['$8{,}5$', 'On multiplie, on n’ajoute pas.'],
        ],
      },
      {
        key: K.longueur,
        q: '$\\cos 60^\\circ = 0{,}5$ et $\\cos 60^\\circ = \\dfrac{3}{AC}$. $AC$ vaut…',
        right: '$6$',
        wrong: [
          ['$1{,}5$', '$AC$ est en bas : on divise 3 par $0{,}5$.'],
          ['$3{,}5$', 'On divise, on n’ajoute pas.'],
        ],
      },
    ],
    // four cutting slips, two trays: multiply or divide — each choice a reason
    sort: [
      {
        key: K.longueur,
        text: `🪚 Une planche de ${SORT[0].len} cm à ${SORT[0].angle}° du sol : la hauteur. Je…`,
        choices: [r('multiplie'), w('divise', 'Ici, la hauteur cherchée est en haut du sinus.', 'operation')],
      },
      {
        key: K.longueur,
        text: `🪚 Une hauteur de ${SORT[1].len} cm, une pente de ${SORT[1].angle}° : la planche. Je…`,
        choices: [r('divise'), w('multiplie', 'Ici, la planche cherchée est en bas du sinus.', 'operation')],
      },
      {
        key: K.longueur,
        text: `🪚 ${SORT[2].len} cm au sol, une pente de ${SORT[2].angle}° : la hauteur. Je…`,
        choices: [r('multiplie'), w('divise', 'Ici, la hauteur cherchée est en haut de la tangente.', 'operation')],
      },
      {
        key: K.longueur,
        text: `🪚 ${SORT[3].len} cm au sol, une pente de ${SORT[3].angle}° : la planche. Je…`,
        choices: [r('divise'), w('multiplie', 'Ici, la planche cherchée est en bas du cosinus.', 'operation')],
      },
    ],
  },
  // ── what each place SAYS and SHOWS (a function: a sentence built on his own numbers, shown, never voiced) ──
  talk: {
    atelier: {
      hello: 'Voici l’atelier du club. Devant lui, sur l’herbe, une cale de bois pour les chiots.',
      goalTapes: 'Les bandes de couleur',
      goalTip: 'La cale couchée',
      blue: 'Mme Roche : « La bande bleue va sur l’hypoténuse : le côté en face de l’angle droit. »',
      rollQ: 'Pose la bande bleue sur son côté.',
      rollHow: 'Glisse le rouleau sur un côté de la cale.',
      blueOk: 'Merci ! La planche est l’hypoténuse.',
      green: 'La verte, sur le côté adjacent : il touche l’angle de la pente et n’est pas l’hypoténuse.',
      greenOk: 'Le sol touche l’angle de la pente : c’est le côté adjacent.',
      orange: 'L’orange, sur le côté opposé : celui qui est en face de l’angle de la pente.',
      orangeOk: 'Le montant est en face de l’angle : c’est le côté opposé.',
      whyHypAdj: 'Ce côté touche l’angle droit : il n’est pas en face de lui.',
      whyHypOpp: 'Ce côté touche l’angle droit : il n’est pas en face de lui.',
      whyAdjOpp: 'Ce côté ne touche pas l’angle marqué : il est en face de lui.',
      whyAdjHyp: 'Ce côté touche l’angle, mais il est en face de l’angle droit : c’est l’hypoténuse.',
      whyOppAdj: 'Ce côté touche l’angle marqué : il n’est pas en face de lui.',
      whyOppHyp: 'Ce côté est en face de l’angle droit : c’est l’hypoténuse.',
      lina: 'Lina : « Elle est trop douce pour les grands chiens. Couche-la sur son montant : elle sera plus raide. »',
      tipQ: 'Couche la cale sur son montant.',
      tipHow: 'Tire le coin du haut par-dessus, ou appuie sur le bouton.',
      tipBtn: '⤾ Coucher',
      tipped: 'Mme Roche : « Les bandes n’ont pas bougé. Pour ce nouvel angle, déplace les étiquettes. »',
      tagQ: 'Déplace les étiquettes « adjacent » et « opposé ».',
      tagHow: 'Glisse une étiquette sur un côté.',
      hypStays: 'La planche est toujours en face de l’angle droit.',
      tagsOk: 'Mêmes bandes, nouveaux rôles : le nouvel angle a son côté adjacent et son côté opposé.',
      dire1Q: 'La cale couchée : qu’est-ce qui a changé ?',
      named1: 'Oui : l’adjacent et l’opposé ont échangé leurs rôles.',
      dire2Q: 'Comment reconnaître l’hypoténuse, quel que soit l’angle regardé ?',
      named2: 'Oui : en face de l’angle droit, et c’est le plus long côté.',
      predict: 'Voici la longue cale. Annonce le rôle d’un côté AVANT que la cale bouge.',
      pred0Q: 'On va la coucher sur son côté de 50 cm. Touche le côté qui sera adjacent à l’angle de la pente.',
      pred1Q: 'On la remet sur son côté de 120 cm. Touche le côté qui sera opposé à l’angle de la pente.',
      pred2Q: 'La première cale, sur son côté de 80 cm. Touche le côté opposé à l’angle de la pente.',
      pred3Q: 'La cale s’appelle $ABC$, rectangle en $B$. Pour $\\widehat{BAC}$, touche le côté adjacent.',
      pred4Q: 'Pour $\\widehat{ACB}$, touche le côté adjacent.',
      predHow: 'Touche un côté de la cale.',
      predOk: 'La bande tombe sur ton côté : bien vu !',
      reverse: 'Lina veut que le côté opposé à l’angle de la pente mesure 50 cm.',
      reverseQ: 'Sur quel côté couches-tu la longue cale ?',
      readyBtn: 'C’est prêt ✓',
      reverseOk: 'Couchée sur 120 cm, le côté de 50 cm se dresse en face de l’angle : le côté opposé.',
      reverseNo: 'Le côté de 50 cm est au sol : il touche l’angle de la pente.',
      table: 'Rayan montre la table basse du club : le plateau repose sur deux montants, l’angle droit en haut.',
      tableQ: 'Pour l’angle au sol à gauche, le côté au sol est-il adjacent ?',
      tableOk: 'Oui : posé au sol, c’est quand même l’hypoténuse.',
      tableTapeQ: 'Pose la bande bleue sur l’hypoténuse de la table.',
      tableTaped: 'L’hypoténuse peut être au sol : elle reste en face de l’angle droit.',
      noe: 'Noé : « Pour $\\widehat{ACB}$, le côté adjacent est $[AB]$, comme pour $\\widehat{BAC}$. »',
      noeQ: 'Qu’en dis-tu ?',
      noeOk: 'Oui : $[AB]$ est en face de l’angle en $C$.',
      noeTagQ: 'Corrige l’étiquette de Noé.',
      noeFixed: 'Pour $\\widehat{ACB}$, le côté adjacent est $[BC]$.',
      noeAC: '$[AC]$ est en face de l’angle droit : c’est l’hypoténuse.',
      noeAB: '$[AB]$ ne touche pas le sommet $C$.',
      copy: 'Dernière étape de l’atelier : la cale de Lina, comme au brevet.',
    },
    palissade: {
      hello: 'Voici la palissade, le mur en pente des chiens. Sa planche ne tient que par ses deux bouts.',
      goalProps: 'Trois étais',
      goalWedge: 'La cale sous la palissade',
      goalNames: 'Les noms, puis les lettres',
      three: 'Mme Roche : « Un étai à 40 cm du pied, un à 120 cm, un à 160 cm. »',
      propQ: (g) => `Pose un étai à ${his(g)} cm du pied.`,
      propHow: 'Glisse un étai depuis la pile, le long de la règle.',
      propWhere: (g, want) => `Ton étai est à ${his(g)} cm du pied, pas à ${his(want)} cm. Glisse-le encore.`,
      compute: 'Pour chaque étai, calcule hauteur ÷ planche.',
      cellQ: (title, g) => `L’étai à ${his(g)} cm : ${title} ?`,
      cellSmall: 'tape le quotient',
      cellNo: (den, v, num, ground) =>
        `${his(den)} fois ${his(v)} font ${his(Math.round(den * v * 1000) / 1000)} : ${ground ? 'le sol' : 'l’étai'} mesure ${his(num)} cm.`,
      sameCol: 'Trois étais, trois fois 0,6 : le même quotient.',
      filled: 'Les autres lignes se remplissent toutes seules : encore le même nombre.',
      filled2: 'Sous la même planche, chaque colonne garde son quotient.',
      wedge: 'Mme Roche : « La cale de l’atelier : glisse-la sous le pied de la palissade. »',
      wedgeQ: 'Glisse la cale sous le pied de la planche.',
      wedgeHow: 'Glisse la cale jusqu’au pied de la palissade.',
      flush: 'Couchée sur 80 cm, sa planche colle à la palissade : mêmes quotients que le carnet.',
      tipIt: 'Couche-la sur son autre côté.',
      tipQ: 'Couche la cale sur son montant.',
      tipBtn: '⤾ Coucher',
      sticks: 'Elle dépasse au-dessus de la planche : plus raide, d’autres quotients.',
      sameAngle: 'Même angle, mêmes quotients.',
      names: 'Mme Roche : « Ces quotients ne dépendent que de l’angle. Ils ont un nom. »',
      hangQ: (word) => `Accroche la plaque « ${word} » sur sa colonne.`,
      hangHow: 'Glisse la plaque sur une colonne du carnet.',
      hangNocos: 'Ta colonne n’a pas le sol au-dessus de la planche.',
      hangNosin: 'Ta colonne n’a pas la hauteur au-dessus de la planche.',
      hangNotan: 'Ta colonne n’a pas la hauteur au-dessus du sol.',
      cosName: 'Le cosinus, tu le connais : côté adjacent sur hypoténuse.',
      sinName: 'Le sinus : côté opposé sur hypoténuse.',
      tanName: 'La tangente : côté opposé sur côté adjacent.',
      hungAll: 'Les trois colonnes ont leur nom.',
      letters: 'La palissade prend ses lettres : $ABC$, rectangle en $B$, le pied en $A$, le haut en $C$.',
      fracQ: 'Écris les trois quotients de $\\widehat{BAC}$ avec les lettres.',
      fracHow: 'Glisse un côté de la palissade dans une case.',
      fracSame: 'Ta fraction a deux fois le même côté.',
      fracTanHyp: 'Ta tangente contient $AC$, l’hypoténuse.',
      fracCosOver: 'Ton cosinus vaut plus de 1 : un cosinus ne dépasse jamais 1.',
      fracSinOver: 'Ton sinus vaut plus de 1 : un sinus ne dépasse jamais 1.',
      fracCosBC: 'Ton cosinus contient $BC$ : il ne touche pas l’angle en $A$.',
      fracSinAB: 'Ton sinus contient $AB$ : il touche l’angle en $A$.',
      fracTanUp: 'Ta tangente est à l’envers : le côté opposé va en haut.',
      fracSinCBC: 'Pour l’angle en $C$, $BC$ touche le sommet : il est adjacent.',
      fracSinCOver: 'Ton sinus vaut plus de 1 : l’hypoténuse va en bas.',
      fracOk: 'Les trois quotients de $\\widehat{BAC}$ sont écrits.',
      topAngle: 'Et pour l’angle du haut, $\\widehat{ACB}$ ?',
      fracCQ: 'Écris le sinus de $\\widehat{ACB}$.',
      fracCOk: 'Pour l’angle du haut, le côté opposé est $[AB]$.',
      dire1Q: 'Pourquoi les trois étais donnent-ils le même quotient hauteur ÷ planche ?',
      named1: 'Oui : même planche, même angle, mêmes quotients.',
      dire2Q: 'Couchée sur son côté de 60 cm, la cale ne colle pas sous la palissade. Pourquoi ?',
      named2: 'Oui : un autre angle, d’autres quotients.',
      predict: 'D’autres étais. Annonce leur longueur AVANT de les poser.',
      estimateQ: 'Le prochain étai touchera la planche à 225 cm du pied. À vue d’œil, sa hauteur…',
      estimate: [
        ['plus', 'plus d’un mètre'],
        ['moins', 'moins d’un mètre'],
      ],
      pred0Q: 'L’étai touche la planche à 225 cm du pied. Quelle hauteur doit-il avoir ?',
      pred1Q: 'Un étai touche la planche à 75 cm du pied. Quelle hauteur ?',
      pred2Q: 'Un étai à 100 cm du pied, sur le sol. Quelle hauteur ?',
      pred3Q: 'Un étai de 105 cm touche la planche à 175 cm du pied. À combien du pied est-il posé ?',
      predSmall: 'tape le nombre, en cm',
      predRange: 'La palissade ne monte qu’à 150 cm.',
      predRangeG: 'Le sol de la palissade mesure 200 cm.',
      predNoG: (v, near) =>
        `Ton étai à ${his(v)} cm du pied ${near ? 'soulève la planche' : 'laisse un jour sous la planche'}. Regarde, puis un autre étai arrive.`,
      predShort: (v) => `Ton étai de ${his(v)} cm laisse un jour sous la planche. Regarde, puis un autre étai arrive.`,
      predTall: (v) => `Ton étai de ${his(v)} cm soulève la planche, elle grince. Regarde, puis un autre étai arrive.`,
      predOk: 'Ton étai touche la planche pile : bien vu !',
      reverse: 'Il reste un étai de 105 cm.',
      reverseQ: 'À combien du pied le poses-tu ?',
      reverseSmall: 'tape la distance, ou glisse l’étai',
      reverseField: 'étai à',
      reverseRange: 'Le sol de la palissade va de 10 à 190 cm.',
      reverseNear: (g) => `À ${his(g)} cm du pied, ton étai de 105 cm soulève la planche.`,
      reverseFar: (g) => `À ${his(g)} cm du pied, il reste un jour entre ton étai et la planche.`,
      reverseOk: 'À 140 cm du pied, l’étai de 105 cm touche la planche : 105 sur 140, c’est 0,75.',
      trap: 'Noé : « Je monte le sommet à 300 cm sans toucher au sol : même pente, non ? »',
      trapLook: 'La planche mesure maintenant 360,6 cm. La cale ne colle plus, et l’étai à 40 cm mesure 60 cm.',
      trapQ: 'Même pente ?',
      trapOk: 'Oui : le sol est resté à 200 cm, l’angle a changé, les quotients aussi.',
      noe: 'Noé écrit : « $\\sin \\widehat{BAC} = \\dfrac{250}{150}$ ».',
      noeQ: 'Qu’en dis-tu ?',
      noeOk: 'Oui : l’hypoténuse va en bas.',
      swapQ: 'Remets la fraction de Noé à l’endroit.',
      swapHow: 'Glisse un nombre sur l’autre.',
      swapped: '$\\dfrac{150}{250} = 0{,}6$ : le sinus du carnet.',
      copy: 'Dernière étape de la palissade : celle des chiots, comme au brevet.',
    },
    escalier: {
      hello: 'Voici le chalet du club. Les bénévoles posent une main courante le long de son escalier extérieur.',
      goalCover: 'Le côté de trop',
      goalTop: 'L’angle d’en haut',
      case0: 'Mme Roche : « Main courante 300 cm, angle 30° ; on cherche la hauteur. Couvre le côté inutile. »',
      case0Ok: 'La main courante connue et la hauteur cherchée restent : le sinus s’allume.',
      case1: 'Un autre escalier : la course au sol, 240 cm, est connue ; l’angle mesure 32°. On cherche la hauteur.',
      case1Ok: 'La course et la hauteur : la tangente s’allume.',
      case2: 'Un petit escalier : la hauteur, 90 cm, est connue ; l’angle mesure 28°. On cherche la main courante.',
      case2Ok: 'La hauteur et la main courante : le sinus.',
      case3: 'Le grand escalier : main courante 260 cm connue, angle 35°. On cherche la course au sol.',
      case3Ok: 'La main courante et la course : le cosinus.',
      tarpQ: 'Pose la bâche sur le côté dont on n’a pas besoin.',
      tarpHow: 'Glisse la bâche sur un côté de l’escalier.',
      tarpKnown: 'Sous ta bâche, il y a la seule longueur que tu connais. Il reste deux côtés inconnus.',
      tarpWanted: 'Ta bâche cache la longueur que l’on cherche.',
      top: 'Lina : l’angle d’en haut, au poteau, mesure 58°. Course 240 cm connue, main courante cherchée.',
      topOk: 'Pour l’angle d’en haut, la course est en face : le côté opposé. Le sinus s’allume.',
      dire1Q: 'Comment as-tu choisi le côté à couvrir ?',
      named1: 'Oui : ni connu ni cherché.',
      dire2Q: 'La bâche posée, comment trouves-tu le quotient ?',
      named2: 'Oui : les deux côtés qui restent désignent le quotient.',
      predict: 'Plus de bâche à la main : choisis le quotient d’abord.',
      pred0Q: 'Main courante 280 cm connue, angle 25°, course cherchée. Quel quotient ?',
      pred1Q: 'Course 180 cm connue, angle 30°, main courante cherchée. Quel quotient ?',
      pred2Q: 'Hauteur 70 cm connue, angle 22°, course cherchée. Quel quotient ?',
      predSmall: 'la bâche ira sur le côté que ton quotient laisse',
      predKnown: (eq) => `$${eq}$ : la longueur connue est sous la bâche. Un autre escalier arrive.`,
      predWanted: (eq) => `$${eq}$ : la longueur cherchée est sous la bâche. Un autre escalier arrive.`,
      predOk: 'La bâche tombe sur le côté de trop : bien vu !',
      reverse: 'Pour calculer la hauteur avec la tangente, quelle longueur faut-il mesurer ?',
      meterQ: 'Pose le mètre sur le côté à mesurer.',
      meterHow: 'Glisse le mètre sur un côté de l’escalier.',
      meterOk: 'La course : la tangente contient l’opposé et l’adjacent.',
      meterHyp: 'La tangente ne contient pas l’hypoténuse.',
      meterRise: 'C’est la hauteur que l’on cherche : on ne peut pas la mesurer d’abord.',
      trap: 'Au jardin, le poteau d’une main courante penche dans un talus : l’angle à son pied mesure 100°.',
      trapQ: 'Peut-on utiliser le sinus ici ?',
      trapOk: 'Oui : sans angle droit, pas de cosinus, de sinus ni de tangente.',
      noe: 'Noé écrit $\\tan \\widehat{BAC} = \\dfrac{BC}{AB}$ : l’hypoténuse est connue, l’opposé cherché.',
      noeQ: 'Qu’en dis-tu ?',
      noeOk: 'Oui : $AB$ n’est ni connu ni cherché.',
      noeFixed: 'La bâche sur $[AB]$ : le sinus.',
      copy: 'Dernière étape de l’escalier : une autre main courante, comme au brevet.',
    },
    passerelle: {
      hello: 'Voici la passerelle : un plateau à 60 cm de haut sur ses tréteaux. Ses deux rampes manquent.',
      goalHurdle: 'La planche du stock',
      goalLeft: 'La rampe de gauche',
      goalRight: 'La rampe de droite',
      goalRun: 'Le premier passage',
      hurdle: 'Mme Roche : « Planche de 160 cm à 20° sur la haie : à quelle hauteur ? Coupe l’étai, au dixième. »',
      hurdleQ: 'L’étai sous la planche de 160 cm : quelle longueur couper ?',
      hurdleOk: 'L’étai porte la planche pile à 20°.',
      phoneQ: 'Compose le calcul sur le téléphone du club.',
      phoneHow: 'Glisse la longueur connue sur l’écran, puis × ou ÷, puis sin, cos ou tan.',
      phoneFirst: 'Glisse d’abord la longueur connue sur l’écran.',
      phoneOp: 'Choisis d’abord × ou ÷.',
      cutQ: 'Quelle longueur couper ?',
      cutSmall: 'tape la longueur au dixième, puis scie',
      cutField: 'couper à',
      sawBtn: 'Scier 🪚',
      tenthOnly: 'La scie coupe au millimètre : un seul chiffre après la virgule.',
      stockMax: 'La planche du stock mesure 230 cm.',
      roundDown: (L, long) => `Ta planche de ${his(L)} cm laisse un jour : ${long} est plus près de l’autre dixième.`,
      hypShort: (L, len) =>
        `Ta planche de ${his(L)} cm est plus courte que le côté de ${his(len)} cm : l’hypoténuse est le plus long côté.`,
      legLong: (L, len) => `Ta pièce de ${his(L)} cm est plus longue que la planche de ${his(len)} cm.`,
      angleOff: (L, ang, angle) =>
        `Ta pièce de ${his(L)} cm fait un angle d’environ ${ang}° avec le sol, pas ${angle}°.`,
      left: 'Le plateau est à 60 cm. La rampe de gauche fait 19° avec le sol. Quelle longueur de planche ?',
      leftQ: 'La rampe de gauche : quelle longueur de planche couper ?',
      leftOk: 'La planche se pose et clique : la rampe de gauche est en place.',
      leftTimes: 'Ta planche de 19,5 cm est plus courte que la hauteur de 60 cm : l’hypoténuse est le plus long côté.',
      leftCos:
        'Ta planche de 63,5 cm monte bien plus raide que 19° : le côté de 60 cm n’est pas adjacent à l’angle de 19°.',
      right: 'La rampe de droite fait 23° ; quelle longueur au sol occupe-t-elle ?',
      rightQ: 'La rampe de droite : quelle longueur au sol ?',
      rightOk: 'La rampe de droite est en place : la passerelle est entière !',
      rightTimes: 'Ta rampe de 25,5 cm au sol monterait bien plus raide que 23°.',
      run: 'Premier passage ! Zéro court sur la passerelle, Biscotte derrière lui.',
      runQ: 'Cours sur la passerelle et saute les deux haies.',
      runHow: '→ pour courir, Espace pour sauter, ou les boutons.',
      runBtn: 'Courir →',
      jumpBtn: 'Sauter ⤒',
      runSignField: 'premier passage',
      runOk: 'Biscotte aboie de joie : la passerelle tient !',
      table: 'Lina : « Rampe de la table : une planche de 200 cm à 17°. Quel sol couvre-t-elle ? »',
      tableQ: 'La rampe de la table : quelle longueur au sol ?',
      tableOk: 'La planche couvre pile sa longueur de sol.',
      tableDiv: 'Au sol, 209,1 cm : plus long que la planche de 200 cm qui le couvre.',
      dire1Q: 'Quand multiplie-t-on ?',
      named1: 'Oui : cherchée en haut, on multiplie ; en bas, on divise.',
      dire2Q: 'Comment vérifier une longueur trouvée ?',
      named2: 'Oui : l’hypoténuse est toujours le plus long côté.',
      predict: 'Rayan baisse la rampe de gauche à 16°. Annonce la planche AVANT de la poser.',
      estimateQ: 'Une rampe de 16° jusqu’au plateau de 60 cm. À vue d’œil, la planche…',
      estimate: [
        ['plus', 'plus de 2 m'],
        ['moins', 'moins de 2 m'],
      ],
      pred0Q: 'La rampe à 16° jusqu’au plateau de 60 cm : quelle planche ?',
      pred1Q: 'Une rampe de 15° jusqu’à 45 cm de haut : quelle planche ?',
      pred2Q: 'Une planche de 180 cm posée à 25° : à quelle hauteur arrive-t-elle ?',
      pred3Q: '120 cm au sol, une pente de 21° : quelle hauteur ?',
      predOk: 'Ta pièce se pose pile : bien vu !',
      reverse: 'Lina a une planche de 2 m et veut une pente de 20°. À quelle hauteur doit être le plateau ?',
      reverseQ: 'Les pieds des tréteaux : quelle hauteur couper ?',
      reverseOk: 'Le plateau à la bonne hauteur : la planche de 2 m fait 20° avec le sol.',
      trap: 'Noé : « $\\sin 19^\\circ \\approx 0{,}3$, donc $60 \\div 0{,}3 = 200$ cm. »',
      trapLaid: 'La scie coupe la planche de Noé, 200 cm, et la pose : elle dépasse du plateau de 15,7 cm.',
      trapQ: 'Qu’a-t-il fait ?',
      trapOk: 'Oui : on garde la valeur du téléphone, et on arrondit à la fin.',
      noe: 'Noé, sol 120 cm : « $AC = 120 \\times \\cos 22^\\circ \\approx 111{,}3$ cm. » Sa planche est plus courte que le sol.',
      noeQ: 'Qu’en dis-tu ?',
      noeOk: 'Oui : $AC$ est en bas du cosinus.',
      noeCutQ: 'Coupe la bonne planche pour Noé.',
      noeTimes: 'Ta planche de 111,3 cm ne couvre pas 120 cm de sol.',
      noeFixed: 'La planche couvre les 120 cm de sol à 22°.',
      copy: 'Dernière étape de la passerelle : celle des chiots, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
